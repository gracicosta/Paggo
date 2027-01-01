import { ApiUnavailableError, apiRequest, isDemoSession, readAuthToken } from './apiClient';
import { CUSTOM_CATEGORY_COLORS } from '../data/customCategoryIcons';
import { tr } from '../i18n';
import { customMsg } from '../i18n/messages/categories';
import { STORAGE_KEYS, readJson, writeJson } from './storage';
import type { AuthUser } from '../types/auth';

/**
 * Categorias criadas pela pessoa (#24). O servidor guarda na tabela Category com slug
 * `custom-<nome>` e é a verdade quando há sessão; o localStorage é o espelho que abre
 * a tela sem esperar e segura o modo offline/demonstração.
 */

/** Categoria criada pela pessoa, como sai do GET /categories (o campo `custom` é sempre true). */
export interface CustomCategory {
  /** Id da linha no servidor (prefixo "local-" quando criada sem sessão). */
  id: string;
  /** O que vai salvo na transação: "custom-pets", "custom-minhas-ferias"… */
  slug: string;
  name: string;
  icon: string;
  color: string;
}

const canSend = () => Boolean(readAuthToken()) && !isDemoSession();

// ---------- registro em memória + avisos ----------

let registry: CustomCategory[] = [];
const listeners = new Set<() => void>();

/** Categorias customizadas ativas nesta sessão (referência estável entre mudanças). */
export const getCustomCategories = () => registry;

/** Assina mudanças nas categorias (useSyncExternalStore consome isso). Devolve a limpeza. */
export function onCategoriesChanged(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const setRegistry = (user: AuthUser | null, next: CustomCategory[]) => {
  registry = next;
  if (user) writeJson(STORAGE_KEYS.customCategories(user.id), next);
  for (const l of listeners) l();
};

/** Carrega o espelho local quando troca de conta (antes da resposta da API). */
export function loadCustomCategories(user: AuthUser | null) {
  const local = user ? readJson<CustomCategory[]>(STORAGE_KEYS.customCategories(user.id), []) : [];
  setRegistry(null, local);
}

/** Traz a lista do servidor e substitui o espelho. Falha silenciosa: fica o que tem. */
export async function refreshCustomCategories(user: AuthUser | null) {
  if (!user || !canSend()) {
    loadCustomCategories(user);
    return;
  }
  try {
    const res = await apiRequest<{ items: (CustomCategory & { custom: boolean })[] }>('/categories');
    setRegistry(user, (res.items ?? []).filter((c) => c.custom).map(({ id, slug, name, icon, color }) => ({ id, slug, name, icon, color })));
  } catch {
    /* API fora: o espelho local segue valendo */
  }
}

// ---------- escrita ----------

const slugify = (name: string) =>
  name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);

const localCreate = (user: AuthUser | null, name: string, icon: string): CustomCategory => {
  const slug = `custom-${slugify(name) || 'x'}`;
  if (registry.some((c) => c.slug === slug)) throw new Error(tr(customMsg.duplicate));
  const item: CustomCategory = {
    id: `local-${slug}`,
    slug,
    name: name.trim(),
    icon,
    color: CUSTOM_CATEGORY_COLORS[registry.length % CUSTOM_CATEGORY_COLORS.length],
  };
  setRegistry(user, [...registry, item]);
  return item;
};

/** Cria a categoria e já devolve pronta para usar (o slug serve direto na transação). */
export async function createCustomCategory(user: AuthUser | null, name: string, icon: string): Promise<CustomCategory> {
  if (!canSend()) return localCreate(user, name, icon);
  try {
    const res = await apiRequest<{ item: CustomCategory }>('/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, icon }),
    });
    const item = res.item;
    setRegistry(user, [...registry, item]);
    return item;
  } catch (err) {
    if (err instanceof ApiUnavailableError) return localCreate(user, name, icon);
    throw err;
  }
}

export async function updateCustomCategory(user: AuthUser | null, cat: CustomCategory, input: { name?: string; icon?: string }) {
  const apply = () => setRegistry(user, registry.map((c) => (c.id === cat.id ? { ...c, ...input } : c)));
  if (cat.id.startsWith('local-') || !canSend()) {
    apply();
    return;
  }
  try {
    await apiRequest(`/categories/${cat.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
  } catch (err) {
    if (!(err instanceof ApiUnavailableError)) throw err;
  }
  apply();
}

/**
 * Apaga a categoria. No servidor os gastos já passam para "outros" e o limite some;
 * quem chama precisa espelhar isso nas transações/limites locais (ver SettingsPage).
 */
export async function deleteCustomCategory(user: AuthUser | null, cat: CustomCategory) {
  const apply = () => setRegistry(user, registry.filter((c) => c.id !== cat.id));
  if (cat.id.startsWith('local-') || !canSend()) {
    apply();
    return;
  }
  try {
    await apiRequest(`/categories/${cat.id}`, { method: 'DELETE' });
  } catch (err) {
    if (!(err instanceof ApiUnavailableError)) throw err;
  }
  apply();
}
