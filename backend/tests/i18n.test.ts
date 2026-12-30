import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { createApp } from '../src/app.js';
import { InMemoryUserStore } from '../src/repositories/userRepository.js';
import { resetAiUsage } from '../src/routes/ai.js';

/**
 * Issue #66: a API responde no idioma pedido pelo cabeçalho Accept-Language
 * ("en" → inglês; sem o cabeçalho ou outro idioma → português, como antes).
 */

async function startTestServer() {
  const store = new InMemoryUserStore();
  const server = http.createServer(createApp(store));
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const { port } = server.address() as AddressInfo;
  return {
    baseUrl: `http://127.0.0.1:${port}/api`,
    close: () => new Promise<void>((resolve, reject) => server.close((err) => (err ? reject(err) : resolve()))),
  };
}

const jsonHeaders = (token?: string, lang?: string) => ({
  'Content-Type': 'application/json',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
  ...(lang ? { 'Accept-Language': lang } : {}),
});

async function registerAndToken(baseUrl: string, lang?: string) {
  const res = await fetch(`${baseUrl}/auth/register`, {
    method: 'POST',
    headers: jsonHeaders(undefined, lang),
    body: JSON.stringify({
      name: 'Rita Idioma',
      email: `rita.${Math.random().toString(36).slice(2, 8)}@paggo.com`,
      password: 'SenhaForte123',
      cpf: '529.982.247-25',
      birthDate: '1970-02-02',
      provider: 'email',
    }),
  });
  return ((await res.json()) as { token: string }).token;
}

test('erros da API respondem em inglês com Accept-Language: en', async () => {
  const { baseUrl, close } = await startTestServer();
  try {
    // Login com senha errada (o usuário nem precisa existir — resposta genérica)
    const res = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: jsonHeaders(undefined, 'en'),
      body: JSON.stringify({ email: 'ninguem@paggo.com', password: 'x' }),
    });
    assert.equal(res.status, 401);
    assert.equal(((await res.json()) as { error: string }).error, 'Incorrect email or password.');

    // Token inválido em rota protegida
    const me = await fetch(`${baseUrl}/auth/me`, { headers: jsonHeaders('token.ruim', 'en') });
    assert.equal(me.status, 401);
    assert.equal(((await me.json()) as { error: string }).error, 'Invalid or expired token.');

    // Validação do Zod em inglês
    const reg = await fetch(`${baseUrl}/auth/register`, {
      method: 'POST',
      headers: jsonHeaders(undefined, 'en'),
      body: JSON.stringify({ name: 'Ab', email: 'nao-e-email', password: '12345678', cpf: '52998224725', birthDate: '1990-01-01', provider: 'email' }),
    });
    assert.equal(reg.status, 400);
    assert.equal(((await reg.json()) as { error: string }).error, 'Enter your full name.');
  } finally {
    await close();
  }
});

test('sem Accept-Language (ou outro idioma) tudo continua em português', async () => {
  const { baseUrl, close } = await startTestServer();
  try {
    for (const lang of [undefined, 'fr-FR', 'pt-BR']) {
      const res = await fetch(`${baseUrl}/auth/login`, {
        method: 'POST',
        headers: jsonHeaders(undefined, lang),
        body: JSON.stringify({ email: 'ninguem@paggo.com', password: 'x' }),
      });
      assert.equal(((await res.json()) as { error: string }).error, 'E-mail ou senha incorretos.', `header=${lang}`);
    }
  } finally {
    await close();
  }
});

test('plano e chat da IA respondem em inglês (fallback local, sem Gemini)', async () => {
  resetAiUsage();
  const { baseUrl, close } = await startTestServer();
  try {
    const token = await registerAndToken(baseUrl, 'en');

    const plan = await fetch(`${baseUrl}/ai/plan`, { method: 'POST', headers: jsonHeaders(token, 'en'), body: '{}' });
    assert.equal(plan.status, 200);
    const planBody = (await plan.json()) as { actions: { text: string; detail: string }[] };
    assert.ok(planBody.actions.length > 0);
    assert.ok(!/Guardar|Guarde|Sobrou|Faltam/.test(JSON.stringify(planBody.actions)), 'plano saiu em português');

    const chat = await fetch(`${baseUrl}/assistant/chat`, {
      method: 'POST',
      headers: jsonHeaders(token, 'en'),
      body: JSON.stringify({ message: 'How much did I spend on food?' }),
    });
    assert.equal(chat.status, 200);
    const chatBody = (await chat.json()) as { reply: string };
    assert.match(chatBody.reply, /This month|spent/i, `resposta não veio em inglês: ${chatBody.reply}`);
    assert.doesNotMatch(chatBody.reply, /Este mês|saíram/);
  } finally {
    await close();
  }
});

test('cota do plano grátis avisa no idioma pedido', async () => {
  resetAiUsage();
  const { baseUrl, close } = await startTestServer();
  try {
    const token = await registerAndToken(baseUrl, 'en');
    // 1º plano passa; o 2º estoura a cota grátis (FREE_PLANS_PER_MONTH = 1)
    await fetch(`${baseUrl}/ai/plan`, { method: 'POST', headers: jsonHeaders(token, 'en'), body: '{}' });
    const res = await fetch(`${baseUrl}/ai/plan`, { method: 'POST', headers: jsonHeaders(token, 'en'), body: '{}' });
    assert.equal(res.status, 403);
    const body = (await res.json()) as { error: string; upgrade: boolean };
    assert.equal(body.upgrade, true);
    assert.match(body.error, /free plan/i);
    assert.doesNotMatch(body.error, /plano grátis/);
  } finally {
    await close();
  }
});

test('idioma do cadastro fica salvo e /auth/me atualiza quando o app troca', async () => {
  const { baseUrl, close } = await startTestServer();
  try {
    const token = await registerAndToken(baseUrl, 'en');

    const en = await fetch(`${baseUrl}/auth/me`, { headers: jsonHeaders(token, 'en') });
    assert.equal(((await en.json()) as { user: { language?: string } }).user.language, 'en');

    // O app voltou em português: /auth/me grava a troca para os lembretes agendados.
    const pt = await fetch(`${baseUrl}/auth/me`, { headers: jsonHeaders(token, 'pt-BR') });
    assert.equal(((await pt.json()) as { user: { language?: string } }).user.language, 'pt');
  } finally {
    await close();
  }
});

test('rótulos de boletos e alerta de limite saem em inglês', async () => {
  const { baseUrl, close } = await startTestServer();
  try {
    const token = await registerAndToken(baseUrl, 'en');
    const today = new Date().getDate();
    // Perfil mínimo: boleto vencido + categoria com teto estourado por um gasto.
    const onboarding = {
      salary: 1000,
      extraIncome: 0,
      fixedBills: [{ id: 'b1', title: 'Luz', value: 100, dueDay: Math.max(1, today - 2), category: 'casa', status: 'Pendente' }],
      subscriptions: [],
      categoryBudgets: [{ id: 'alimentacao', name: 'Alimentação', limit: 100, spent: 0, color: '#000', background: '#fff' }],
      piggyBanks: [],
    };
    const ob = await fetch(`${baseUrl}/onboarding`, { method: 'POST', headers: jsonHeaders(token, 'en'), body: JSON.stringify(onboarding) });
    assert.equal(ob.status, 200);

    const day = Math.min(28, today);
    const tx = await fetch(`${baseUrl}/transactions`, {
      method: 'POST',
      headers: jsonHeaders(token, 'en'),
      body: JSON.stringify({ kind: 'despesa', amount: 120, date: `${new Date().toISOString().slice(0, 8)}${String(day).padStart(2, '0')}`, description: 'mercado', category: 'alimentacao' }),
    });
    assert.equal(tx.status, 201);
    const txBody = (await tx.json()) as { limitAlert: { message: string } | null };
    assert.match(txBody.limitAlert?.message ?? '', /went over|passed 80%/i);

    const bills = await fetch(`${baseUrl}/bills`, { headers: jsonHeaders(token, 'en') });
    const items = ((await bills.json()) as { items: { label: string }[] }).items;
    assert.ok(items.every((b) => !/Venc|Vence/.test(b.label)), `rótulo em português: ${JSON.stringify(items)}`);
  } finally {
    await close();
  }
});
