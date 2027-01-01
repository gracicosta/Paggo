import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { createApp } from '../src/app.js';
import { InMemoryUserStore } from '../src/repositories/userRepository.js';
import { InMemoryCategoryStore } from '../src/repositories/categoryRepository.js';
import { InMemoryTransactionStore } from '../src/repositories/transactionRepository.js';

/**
 * Issue #24: categorias personalizadas — CRUD em /categories, slug `custom-*`,
 * transações aceitam a categoria da pessoa, excluir move gastos para "outros"
 * e o plano grátis cria no máximo FREE_CUSTOM_CATEGORIES (3).
 */

async function startTestServer() {
  const store = new InMemoryUserStore();
  const categories = new InMemoryCategoryStore();
  const transactions = new InMemoryTransactionStore((uid) => categories.slugs(uid));
  const server = http.createServer(createApp(store, transactions, categories));
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const { port } = server.address() as AddressInfo;
  return {
    baseUrl: `http://127.0.0.1:${port}/api`,
    categories,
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
      name: 'Ana Categorias',
      email: `ana.${Math.random().toString(36).slice(2, 8)}@paggo.com`,
      password: 'SenhaForte123',
      cpf: '529.982.247-25',
      birthDate: '1970-02-02',
      provider: 'email',
    }),
  });
  return ((await res.json()) as { token: string }).token;
}

const postCategory = (baseUrl: string, token: string, name: string, icon = 'dog') =>
  fetch(`${baseUrl}/categories`, {
    method: 'POST',
    headers: jsonHeaders(token),
    body: JSON.stringify({ name, icon }),
  });

/** Hoje em America/Sao_Paulo — mesma data que a API aceita como "não futura". */
const today = () =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

test('criar, listar, editar e excluir categoria personalizada', async () => {
  const { baseUrl, close } = await startTestServer();
  try {
    const token = await registerAndToken(baseUrl);

    const created = await postCategory(baseUrl, token, 'Pets');
    assert.equal(created.status, 201);
    const { item } = (await created.json()) as { item: { id: string; slug: string; name: string; icon: string; custom: boolean } };
    assert.equal(item.slug, 'custom-pets');
    assert.equal(item.icon, 'dog');
    assert.equal(item.custom, true);

    const list = await fetch(`${baseUrl}/categories`, { headers: jsonHeaders(token) });
    const { items } = (await list.json()) as { items: { slug: string }[] };
    assert.ok(items.some((c) => c.slug === 'custom-pets'));

    const renamed = await fetch(`${baseUrl}/categories/${item.id}`, {
      method: 'PATCH',
      headers: jsonHeaders(token),
      body: JSON.stringify({ name: 'Bichinhos', icon: 'paw' }),
    });
    assert.equal(renamed.status, 200);
    const patched = ((await renamed.json()) as { item: { name: string; icon: string; slug: string } }).item;
    assert.equal(patched.name, 'Bichinhos');
    assert.equal(patched.icon, 'paw');
    assert.equal(patched.slug, 'custom-pets', 'slug não muda ao renomear');

    const removed = await fetch(`${baseUrl}/categories/${item.id}`, { method: 'DELETE', headers: jsonHeaders(token) });
    assert.equal(removed.status, 204);
    const after = await fetch(`${baseUrl}/categories`, { headers: jsonHeaders(token) });
    assert.ok(!((await after.json()) as { items: { slug: string }[] }).items.some((c) => c.slug === 'custom-pets'));
  } finally {
    await close();
  }
});

test('transação aceita a categoria da pessoa e a exclusão move os gastos para Outros', async () => {
  const { baseUrl, close } = await startTestServer();
  try {
    const token = await registerAndToken(baseUrl);
    const { item } = (await (await postCategory(baseUrl, token, 'Pets')).json()) as { item: { id: string; slug: string } };

    const tx = await fetch(`${baseUrl}/transactions`, {
      method: 'POST',
      headers: jsonHeaders(token),
      body: JSON.stringify({ kind: 'despesa', amount: 80, date: today(), description: 'ração', category: item.slug }),
    });
    assert.equal(tx.status, 201);
    const saved = ((await tx.json()) as { item: { category: string } }).item;
    assert.equal(saved.category, 'custom-pets', 'gasto ficou na categoria criada, não caiu na sugestão');

    // Excluir a categoria: o gasto não some, passa para "outros".
    await fetch(`${baseUrl}/categories/${item.id}`, { method: 'DELETE', headers: jsonHeaders(token) });
    const list = await fetch(`${baseUrl}/transactions`, { headers: jsonHeaders(token) });
    const { items } = (await list.json()) as { items: { category: string }[] };
    assert.equal(items.find((t) => t.category !== undefined)?.category, 'outros');
  } finally {
    await close();
  }
});

test('slug custom que não existe cai na categorização automática', async () => {
  const { baseUrl, close } = await startTestServer();
  try {
    const token = await registerAndToken(baseUrl);
    const tx = await fetch(`${baseUrl}/transactions`, {
      method: 'POST',
      headers: jsonHeaders(token),
      body: JSON.stringify({ kind: 'despesa', amount: 40, date: today(), description: 'pizza no ifood', category: 'custom-fantasma' }),
    });
    assert.equal(tx.status, 201);
    const saved = ((await tx.json()) as { item: { category: string } }).item;
    assert.equal(saved.category, 'alimentacao', 'slug inexistente usa a sugestão pela descrição');
  } finally {
    await close();
  }
});

test('plano grátis cria no máximo 3 categorias; duplicada dá 409', async () => {
  const { baseUrl, close } = await startTestServer();
  try {
    const token = await registerAndToken(baseUrl);
    for (const name of ['Pets', 'Presentes', 'Café']) {
      assert.equal((await postCategory(baseUrl, token, name)).status, 201);
    }
    const fourth = await postCategory(baseUrl, token, 'Plantas');
    assert.equal(fourth.status, 403);
    assert.equal(((await fourth.json()) as { planLimit: boolean }).planLimit, true);

    const dup = await postCategory(baseUrl, token, 'Pets!');
    assert.equal(dup.status, 409);
  } finally {
    await close();
  }
});

test('não dá para editar nem excluir as categorias do app', async () => {
  const { baseUrl, categories, close } = await startTestServer();
  try {
    const token = await registerAndToken(baseUrl);
    // A linha da categoria fixa do app (no Postgres nasce ao usar a categoria).
    const me = await fetch(`${baseUrl}/auth/me`, { headers: jsonHeaders(token) });
    const meId = ((await me.json()) as { user: { id: string } }).user.id;
    categories.seedBuiltin(meId, 'alimentacao');
    const list = (await (await fetch(`${baseUrl}/categories`, { headers: jsonHeaders(token) })).json()) as {
      items: { id: string; slug: string; custom: boolean }[];
    };
    const fixed = list.items.find((c) => c.slug === 'alimentacao');
    assert.ok(fixed && !fixed.custom, 'categoria do app listada como não-custom');

    const patched = await fetch(`${baseUrl}/categories/${fixed!.id}`, {
      method: 'PATCH',
      headers: jsonHeaders(token),
      body: JSON.stringify({ name: 'Comidinha' }),
    });
    assert.equal(patched.status, 403);
    const removed = await fetch(`${baseUrl}/categories/${fixed!.id}`, { method: 'DELETE', headers: jsonHeaders(token) });
    assert.equal(removed.status, 403);

    const ghost = await fetch(`${baseUrl}/categories/cat_inexistente`, { method: 'DELETE', headers: jsonHeaders(token) });
    assert.equal(ghost.status, 404);
  } finally {
    await close();
  }
});

test('erros do CRUD saem em inglês com Accept-Language: en', async () => {
  const { baseUrl, close } = await startTestServer();
  try {
    const token = await registerAndToken(baseUrl);
    const res = await fetch(`${baseUrl}/categories`, {
      method: 'POST',
      headers: { ...jsonHeaders(token), 'Accept-Language': 'en' },
      body: JSON.stringify({ name: '', icon: '' }),
    });
    assert.equal(res.status, 400);
    assert.equal(((await res.json()) as { error: string }).error, 'Enter the category name.');
  } finally {
    await close();
  }
});
