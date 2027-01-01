import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import type { UserStore } from './repositories/userRepository.js';
import { InMemoryCategoryStore, type CategoryStore } from './repositories/categoryRepository.js';
import { InMemoryTransactionStore, type TransactionStore } from './repositories/transactionRepository.js';
import { createHealthRouter } from './routes/health.js';
import { createAuthRouter } from './routes/auth.js';
import { createOnboardingRouter } from './routes/onboarding.js';
import { createTransactionsRouter } from './routes/transactions.js';
import { createCategoriesRouter } from './routes/categories.js';
import { createDashboardRouter } from './routes/dashboard.js';
import { createPiggyBanksRouter } from './routes/piggyBanks.js';
import { createAiRouter } from './routes/ai.js';
import { createMarketRouter } from './routes/market.js';
import { createRemindersRouter } from './routes/reminders.js';
import { createBillingRouter } from './routes/billing.js';
import { authRateLimit } from './middleware/rateLimit.js';
import { lang } from './middleware/lang.js';
import { requestLog } from './middleware/requestLog.js';
import { sessionCookieForWeb } from './middleware/sessionCookie.js';
import { msg } from './utils/i18n.js';

export function createApp(store: UserStore, transactions?: TransactionStore, categories?: CategoryStore) {
  const categoryStore = categories ?? new InMemoryCategoryStore();
  // Em memória, o store de transações precisa conhecer as categorias criadas
  // para não cair na sugestão automática num slug `custom-*` válido.
  const transactionStore = transactions ?? new InMemoryTransactionStore((uid) => categoryStore.slugs(uid));
  const app = express();

  // Atrás de proxy (Render), req.ip precisa do IP real do cliente — sem isso o
  // rate limit vê só o IP do proxy e poucas tentativas travam o login de todos.
  if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);

  app.use(helmet());
  app.use(
    cors({
      origin: env.corsOrigin.split(',').map((item) => item.trim()),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(requestLog);
  app.use(lang);

  app.use('/api', createHealthRouter(store));
  app.use('/api/auth', authRateLimit, sessionCookieForWeb, createAuthRouter(store));
  // Billing vem ANTES dos routers com requireAuth global: o webhook do Mercado
  // Pago é público (a autenticidade vem da assinatura x-signature, não de token).
  app.use('/api', createBillingRouter(store));
  app.use('/api', createOnboardingRouter(store));
  app.use('/api', createTransactionsRouter(transactionStore, store, categoryStore));
  app.use('/api', createCategoriesRouter(categoryStore, transactionStore, store));
  app.use('/api', createDashboardRouter(store, transactionStore));
  app.use('/api', createPiggyBanksRouter(store, transactionStore));
  app.use('/api', createAiRouter(store, transactionStore));
  app.use('/api', createMarketRouter());
  app.use('/api', createRemindersRouter(store));

  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    void _next;
    console.error('[paggo-backend]', err);
    res.status(500).json({ error: msg(res, 'common.internalError') });
  });

  return app;
}
