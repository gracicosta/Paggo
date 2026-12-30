import { Prisma, PrismaClient } from '@prisma/client';
import { randomBytes } from 'node:crypto';
import {
  CATEGORY_NAMES,
  CUSTOM_CATEGORY_PREFIX,
  isCustomCategorySlug,
  slugifyCategory,
} from '../utils/categorize.js';

/**
 * Categoria como sai pela API. `slug` é o id estável usado nas transações;
 * `custom` marca as que a pessoa criou (só essas podem ser editadas/excluídas).
 */
export interface StoredCategory {
  id: string;
  slug: string;
  name: string;
  icon: string;
  color: string;
  background: string;
  monthlyLimit: number;
  custom: boolean;
}

export interface CategoryInput {
  name: string;
  icon: string;
}

export interface CategoryStore {
  /** Todas as categorias do usuário — as do app usadas + as criadas por ele. */
  list(userId: string): Promise<StoredCategory[]>;
  findById(userId: string, id: string): Promise<StoredCategory | null>;
  /** Slugs válidos para o usuário: fixas do app + as criadas por ele. */
  slugs(userId: string): Promise<Set<string>>;
  findBySlug(userId: string, slug: string): Promise<StoredCategory | null>;
  /** Quantas categorias a pessoa já criou (teto do plano grátis). */
  countCustom(userId: string): Promise<number>;
  /** null quando já existe categoria com o mesmo slug. */
  create(userId: string, input: CategoryInput): Promise<StoredCategory | null>;
  update(userId: string, id: string, input: Partial<CategoryInput>): Promise<StoredCategory | null>;
  remove(userId: string, id: string): Promise<void>;
}

type PrismaCategoryRow = Prisma.CategoryGetPayload<object>;

const mapRow = (row: PrismaCategoryRow): StoredCategory => ({
  id: row.id,
  slug: row.slug,
  name: row.name,
  icon: row.icon,
  color: row.color,
  background: row.background,
  monthlyLimit: Number(row.monthlyLimit),
  custom: isCustomCategorySlug(row.slug),
});

/** Paleta de cores para categorias novas — quem escolhe é o Paggo (combina com os gráficos). */
const CUSTOM_COLORS = ['#7c3aed', '#0ea5e9', '#f97316', '#ec4899', '#14b8a6', '#eab308', '#ef4444', '#8b5cf6'];

const customSlug = (name: string) => `${CUSTOM_CATEGORY_PREFIX}${slugifyCategory(name) || randomBytes(3).toString('hex')}`;

export class PrismaCategoryStore implements CategoryStore {
  constructor(private readonly prisma: PrismaClient) {}

  async list(userId: string): Promise<StoredCategory[]> {
    const rows = await this.prisma.category.findMany({ where: { userId }, orderBy: { createdAt: 'asc' } });
    return rows.map(mapRow);
  }

  async findById(userId: string, id: string): Promise<StoredCategory | null> {
    const row = await this.prisma.category.findFirst({ where: { id, userId } });
    return row ? mapRow(row) : null;
  }

  async slugs(userId: string): Promise<Set<string>> {
    const rows = await this.prisma.category.findMany({ where: { userId }, select: { slug: true } });
    return new Set([...Object.keys(CATEGORY_NAMES), ...rows.map((r) => r.slug)]);
  }

  async findBySlug(userId: string, slug: string): Promise<StoredCategory | null> {
    const row = await this.prisma.category.findUnique({ where: { userId_slug: { userId, slug } } });
    return row ? mapRow(row) : null;
  }

  async countCustom(userId: string): Promise<number> {
    return this.prisma.category.count({ where: { userId, slug: { startsWith: CUSTOM_CATEGORY_PREFIX } } });
  }

  async create(userId: string, input: CategoryInput): Promise<StoredCategory | null> {
    const slug = customSlug(input.name);
    const taken = await this.prisma.category.findUnique({ where: { userId_slug: { userId, slug } } });
    if (taken) return null;
    const color = CUSTOM_COLORS[(await this.countCustom(userId)) % CUSTOM_COLORS.length];
    const row = await this.prisma.category.create({
      data: { userId, slug, name: input.name.trim(), icon: input.icon.trim(), color, background: `${color}22` },
    });
    return mapRow(row);
  }

  async update(userId: string, id: string, input: Partial<CategoryInput>): Promise<StoredCategory | null> {
    const existing = await this.prisma.category.findFirst({ where: { id, userId } });
    if (!existing) return null;
    const row = await this.prisma.category.update({
      where: { id: existing.id },
      data: {
        ...(input.name !== undefined ? { name: input.name.trim() } : {}),
        ...(input.icon !== undefined ? { icon: input.icon.trim() } : {}),
      },
    });
    return mapRow(row);
  }

  async remove(userId: string, id: string): Promise<void> {
    await this.prisma.category.deleteMany({ where: { id, userId } });
  }
}

/** Repositório em memória para testes automatizados e execução sem PostgreSQL. */
export class InMemoryCategoryStore implements CategoryStore {
  private readonly byUser = new Map<string, StoredCategory[]>();
  private seq = 1;

  /**
   * Registra a linha de uma categoria fixa do app — no Postgres ela nasce ao
   * salvar limites/transações; em memória os testes semeiam explicitamente.
   */
  seedBuiltin(userId: string, slug: string): void {
    const items = this.byUser.get(userId) ?? [];
    if (items.some((c) => c.slug === slug)) return;
    items.push({
      id: `cat_mem_${this.seq++}`,
      slug,
      name: CATEGORY_NAMES[slug] ?? slug,
      icon: '',
      color: '#7c3aed',
      background: '#7c3aed22',
      monthlyLimit: 0,
      custom: false,
    });
    this.byUser.set(userId, items);
  }

  async list(userId: string): Promise<StoredCategory[]> {
    return [...(this.byUser.get(userId) ?? [])];
  }

  async findById(userId: string, id: string): Promise<StoredCategory | null> {
    return (this.byUser.get(userId) ?? []).find((c) => c.id === id) ?? null;
  }

  async slugs(userId: string): Promise<Set<string>> {
    return new Set([...Object.keys(CATEGORY_NAMES), ...(this.byUser.get(userId) ?? []).map((c) => c.slug)]);
  }

  async findBySlug(userId: string, slug: string): Promise<StoredCategory | null> {
    return (this.byUser.get(userId) ?? []).find((c) => c.slug === slug) ?? null;
  }

  async countCustom(userId: string): Promise<number> {
    return (this.byUser.get(userId) ?? []).filter((c) => c.custom).length;
  }

  async create(userId: string, input: CategoryInput): Promise<StoredCategory | null> {
    const items = this.byUser.get(userId) ?? [];
    const slug = customSlug(input.name);
    if (items.some((c) => c.slug === slug)) return null;
    const color = CUSTOM_COLORS[items.filter((c) => c.custom).length % CUSTOM_COLORS.length];
    const item: StoredCategory = {
      id: `cat_mem_${this.seq++}`,
      slug,
      name: input.name.trim(),
      icon: input.icon.trim(),
      color,
      background: `${color}22`,
      monthlyLimit: 0,
      custom: true,
    };
    this.byUser.set(userId, [...items, item]);
    return item;
  }

  async update(userId: string, id: string, input: Partial<CategoryInput>): Promise<StoredCategory | null> {
    const items = this.byUser.get(userId) ?? [];
    const item = items.find((c) => c.id === id);
    if (!item) return null;
    if (input.name !== undefined) item.name = input.name.trim();
    if (input.icon !== undefined) item.icon = input.icon.trim();
    return item;
  }

  async remove(userId: string, id: string): Promise<void> {
    const items = this.byUser.get(userId) ?? [];
    this.byUser.set(userId, items.filter((c) => c.id !== id));
  }
}
