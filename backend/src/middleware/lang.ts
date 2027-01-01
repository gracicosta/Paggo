import type { NextFunction, Request, Response } from 'express';
import { requestLang } from '../utils/i18n.js';

/**
 * Resolve o idioma do pedido (Accept-Language) uma vez por requisição e guarda
 * em res.locals.lang ('pt' | 'en'). Rotas usam msg(res, chave) do utils/i18n.
 */
export function lang(req: Request, res: Response, next: NextFunction): void {
  res.locals.lang = requestLang(req);
  next();
}
