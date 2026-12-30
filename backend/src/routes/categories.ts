import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, userIdOf, type AuthenticatedRequest } from '../middleware/auth.js';
import type { CategoryStore } from '../repositories/categoryRepository.js';
import type { TransactionStore } from '../repositories/transactionRepository.js';
import type { UserStore } from '../repositories/userRepository.js';
import { FREE_CUSTOM_CATEGORIES } from '../utils/planLimits.js';
import { CUSTOM_CATEGORY_PREFIX, slugifyCategory } from '../utils/categorize.js';
import { langOf, msg, msgOf, zodErrorMap, type Lang } from '../utils/i18n.js';

const createSchema = (lang: Lang) =>
  z.object({
    name: z.string().trim().min(1, msgOf(lang, 'categories.nameRequired')).max(40),
    icon: z.string().trim().min(1, msgOf(lang, 'categories.iconRequired')).max(40),
  });

const updateSchema = (lang: Lang) =>
  z
    .object({
      name: z.string().trim().min(1, msgOf(lang, 'categories.nameRequired')).max(40).optional(),
      icon: z.string().trim().min(1, msgOf(lang, 'categories.iconRequired')).max(40).optional(),
    })
    .refine((v) => v.name !== undefined || v.icon !== undefined, {
      message: msgOf(lang, 'categories.nothingToUpdate'),
    });

/**
 * /categories — as categorias que a pessoa cria ficam na tabela Category com slug
 * `custom-*` (nunca colide com as do app). Editar/excluir só vale para elas:
 * as fixas do app são traduzidas pelo front e não se apagam.
 */
export function createCategoriesRouter(categories: CategoryStore, transactions: TransactionStore, users: UserStore): Router {
  const router = Router();
  router.use(requireAuth);

  /** GET /categories — todas do usuário (fixas usadas + custom), cada uma com `custom`. */
  router.get('/categories', async (req: AuthenticatedRequest, res, next) => {
    try {
      const userId = userIdOf(req);
      if (!userId) { res.status(401).json({ error: msg(res, 'common.invalidSession') }); return; }
      res.json({ items: await categories.list(userId) });
    } catch (err) { next(err); }
  });

  /** POST /categories {name, icon} — cor quem escolhe é o Paggo (paleta do app). */
  router.post('/categories', async (req: AuthenticatedRequest, res, next) => {
    try {
      const userId = userIdOf(req);
      if (!userId) { res.status(401).json({ error: msg(res, 'common.invalidSession') }); return; }
      const lang = langOf(res);
      const parsed = createSchema(lang).safeParse(req.body, { errorMap: zodErrorMap(lang) });
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? msg(res, 'categories.invalid') });
        return;
      }
      // Duplicada avisa antes do teto do plano — "já existe" é a resposta certa nos dois casos.
      const slug = `${CUSTOM_CATEGORY_PREFIX}${slugifyCategory(parsed.data.name) || 'x'}`;
      if (await categories.findBySlug(userId, slug)) {
        res.status(409).json({ error: msg(res, 'categories.duplicate') });
        return;
      }
      const user = await users.findById(userId);
      if (user?.plan !== 'premium' && (await categories.countCustom(userId)) >= FREE_CUSTOM_CATEGORIES) {
        res.status(403).json({
          error: msg(res, 'plan.customCategories', { n: FREE_CUSTOM_CATEGORIES }),
          planLimit: true,
        });
        return;
      }
      const item = await categories.create(userId, parsed.data);
      if (!item) { res.status(409).json({ error: msg(res, 'categories.duplicate') }); return; }
      res.status(201).json({ item });
    } catch (err) { next(err); }
  });

  /** PATCH /categories/:id {name?, icon?} — só as criadas pela pessoa. */
  router.patch('/categories/:id', async (req: AuthenticatedRequest, res, next) => {
    try {
      const userId = userIdOf(req);
      if (!userId) { res.status(401).json({ error: msg(res, 'common.invalidSession') }); return; }
      const lang = langOf(res);
      const parsed = updateSchema(lang).safeParse(req.body, { errorMap: zodErrorMap(lang) });
      if (!parsed.success) {
        res.status(400).json({ error: parsed.error.issues[0]?.message ?? msg(res, 'categories.invalid') });
        return;
      }
      const existing = await categories.findById(userId, String(req.params.id));
      if (!existing) { res.status(404).json({ error: msg(res, 'categories.notFound') }); return; }
      if (!existing.custom) { res.status(403).json({ error: msg(res, 'categories.onlyCustom') }); return; }
      const item = await categories.update(userId, existing.id, parsed.data);
      if (!item) { res.status(404).json({ error: msg(res, 'categories.notFound') }); return; }
      res.json({ item });
    } catch (err) { next(err); }
  });

  /** DELETE /categories/:id — os gastos não somem: passam para "Outros" (o limite sai junto). */
  router.delete('/categories/:id', async (req: AuthenticatedRequest, res, next) => {
    try {
      const userId = userIdOf(req);
      if (!userId) { res.status(401).json({ error: msg(res, 'common.invalidSession') }); return; }
      const existing = await categories.findById(userId, String(req.params.id));
      if (!existing) { res.status(404).json({ error: msg(res, 'categories.notFound') }); return; }
      if (!existing.custom) { res.status(403).json({ error: msg(res, 'categories.onlyCustom') }); return; }
      await transactions.reassignCategory(userId, existing.slug, 'outros');
      await categories.remove(userId, existing.id);
      res.status(204).end();
    } catch (err) { next(err); }
  });

  return router;
}
