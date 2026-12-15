import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env.js';
import { HttpError } from '../utils/httpError.js';

export function requireCron(req: Request, _res: Response, next: NextFunction): void {
  if (!env.cronSecret) {
    return next(new HttpError(503, 'Cron authentication is not configured.', 'CRON_NOT_CONFIGURED'));
  }
  if (req.headers.authorization !== `Bearer ${env.cronSecret}`) {
    return next(new HttpError(401, 'Cron authentication required.', 'UNAUTHORIZED'));
  }
  next();
}
