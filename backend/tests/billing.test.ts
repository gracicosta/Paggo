import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { createApp } from '../src/app.js';
import { InMemoryUserStore } from '../src/repositories/userRepository.js';

/**
 * Issue #23: assinatura Premium pelo Mercado Pago (preapproval).
 * Os testes sobem um MP falso (MP_API_URL) para o fluxo inteiro rodar local:
 * checkout → webhook autoriza → cancelamento → expiração no /auth/me.
 */

async function startTestServer() {
  const store = new InMemoryUserStore();
  const server = http.createServer(createApp(store));
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const { port } = server.address() as AddressInfo;
  return {
    store,
    baseUrl: `http://127.0.0.1:${port}/api`,
    close: () => new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve()))),
  };
}

/** Mercado Pago falso: /preapproval cria, GET/PUT /preapproval/:id consultam e cancelam. */
async function startMpStub() {
  const state = { status: 'pending', externalReference: '', calls: [] as string[] };
  const server = http.createServer((req, res) => {
    state.calls.push(`${req.method} ${req.url}`);
    if (req.method === 'POST' && req.url === '/preapproval') {
      let body = '';
      req.on('data', (c) => (body += c));
      req.on('end', () => {
        state.externalReference = JSON.parse(body).external_reference;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ id: 'pre_stub_1', status: 'pending', init_point: 'https://mp.stub/checkout/pre_stub_1' }));
      });
      return;
    }
    if (req.method === 'GET' && req.url === '/preapproval/pre_stub_1') {
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          id: 'pre_stub_1',
          status: state.status,
          external_reference: state.externalReference,
          init_point: 'https://mp.stub/checkout/pre_stub_1',
          next_payment_date: '2027-01-29T12:00:00.000Z',
        }),
      );
      return;
    }
    if (req.method === 'PUT' && req.url === '/preapproval/pre_stub_1') {
      state.status = 'cancelled';
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ id: 'pre_stub_1', status: 'cancelled', next_payment_date: '2027-01-29T12:00:00.000Z' }));
      return;
    }
    res.statusCode = 404;
    res.end('{}');
  });
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const { port } = server.address() as AddressInfo;
  return {
    state,
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve()))),
  };
}

const jsonHeaders = (token?: string) => ({
  'Content-Type': 'application/json',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

async function registerAndToken(baseUrl: string) {
  const res = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: jsonHeaders(),
    body: JSON.stringify({
      name: 'Bia Premium',
      email: `bia.${Math.random().toString(36).slice(2, 8)}@paggo.com`,
      password: 'SenhaForte123',
      cpf: '529.982.247-25',
      birthDate: '1970-02-02',
      provider: 'email',
    }),
  });
  return ((await res.json()) as { token: string }).token;
}

test('sem MP_ACCESS_TOKEN o checkout responde 503 (o app avisa "em breve")', async () => {
  const { baseUrl, close } = await startTestServer();
  try {
    delete process.env.MP_ACCESS_TOKEN;
    const token = await registerAndToken(baseUrl);
    const res = await fetch(`${baseUrl}/billing/checkout`, { method: 'POST', headers: jsonHeaders(token) });
    assert.equal(res.status, 503);
  } finally {
    await close();
  }
});

test('fluxo completo: checkout → webhook liga o Premium → cancelar para a renovação → expira', async () => {
  const mp = await startMpStub();
  const { store, baseUrl, close } = await startTestServer();
  const prevToken = process.env.MP_ACCESS_TOKEN;
  const prevUrl = process.env.MP_API_URL;
  process.env.MP_ACCESS_TOKEN = 'TEST-stub';
  process.env.MP_API_URL = mp.url;
  try {
    const token = await registerAndToken(baseUrl);

    // Checkout: devolve a página de pagamento do MP.
    const checkout = await fetch(`${baseUrl}/billing/checkout`, { method: 'POST', headers: jsonHeaders(token) });
    assert.equal(checkout.status, 200);
    assert.equal(((await checkout.json()) as { url: string }).url, 'https://mp.stub/checkout/pre_stub_1');

    // Clicar "Assinar" de novo reaproveita a assinatura pendente (não cria outra).
    const again = await fetch(`${baseUrl}/billing/checkout`, { method: 'POST', headers: jsonHeaders(token) });
    assert.equal(again.status, 200);
    assert.equal(mp.state.calls.filter((c) => c === 'POST /preapproval').length, 1);

    // O webhook do MP autoriza → plan vira premium com a data da renovação.
    mp.state.status = 'authorized';
    const hook = await fetch(`${baseUrl}/billing/webhook`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type: 'subscription_preapproval', data: { id: 'pre_stub_1' } }),
    });
    assert.equal(hook.status, 200);

    const me = await fetch(`${baseUrl}/auth/me`, { headers: jsonHeaders(token) });
    const user = ((await me.json()) as { user: { id: string; plan: string; premiumRenewsAt?: string; premiumAutoRenew?: boolean } }).user;
    assert.equal(user.plan, 'premium');
    assert.equal(user.premiumAutoRenew, true);
    assert.match(user.premiumRenewsAt ?? '', /^2027-01-29/);

    // Cancelar: para a renovação mas continua Premium até o fim do mês pago.
    const cancel = await fetch(`${baseUrl}/billing/cancel`, { method: 'POST', headers: jsonHeaders(token) });
    assert.equal(cancel.status, 200);
    const me2 = await fetch(`${baseUrl}/auth/me`, { headers: jsonHeaders(token) });
    const user2 = ((await me2.json()) as { user: { plan: string; premiumAutoRenew?: boolean; premiumRenewsAt?: string } }).user;
    assert.equal(user2.plan, 'premium', 'cancelou mas o mês pago ainda vale');
    assert.equal(user2.premiumAutoRenew, false);

    // Período pago encerrado → o próximo /auth/me devolve o plano grátis.
    await store.saveBilling(user.id, { premiumRenewsAt: new Date(Date.now() - 86400_000) });
    const me3 = await fetch(`${baseUrl}/auth/me`, { headers: jsonHeaders(token) });
    assert.equal(((await me3.json()) as { user: { plan: string } }).user.plan, 'free');
  } finally {
    process.env.MP_ACCESS_TOKEN = prevToken ?? '';
    if (prevUrl === undefined) delete process.env.MP_API_URL;
    else process.env.MP_API_URL = prevUrl;
    await close();
    await mp.close();
  }
});

test('cancelar sem assinatura responde 400; webhook com assinatura errada responde 401', async () => {
  const { baseUrl, close } = await startTestServer();
  const prevSecret = process.env.MP_WEBHOOK_SECRET;
  process.env.MP_WEBHOOK_SECRET = 'segredo-teste';
  try {
    const token = await registerAndToken(baseUrl);
    const cancel = await fetch(`${baseUrl}/billing/cancel`, { method: 'POST', headers: jsonHeaders(token) });
    assert.equal(cancel.status, 400);
    assert.equal(((await cancel.json()) as { code: string }).code, 'no_subscription');

    const badSig = await fetch(`${baseUrl}/billing/webhook`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-signature': 'ts=1700000000,v1=deadbeef',
        'x-request-id': 'req-1',
      },
      body: JSON.stringify({ type: 'subscription_preapproval', data: { id: 'pre_x' } }),
    });
    assert.equal(badSig.status, 401);
  } finally {
    if (prevSecret === undefined) delete process.env.MP_WEBHOOK_SECRET;
    else process.env.MP_WEBHOOK_SECRET = prevSecret;
    await close();
  }
});
