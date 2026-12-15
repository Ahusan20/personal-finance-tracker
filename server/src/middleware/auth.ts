import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { setAuthenticatedUser } from '../utils/auth.js';
import { HttpError } from '../utils/httpError.js';

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = req.cookies?.token;
  if (!token) return next(new HttpError(401, 'Authentication required.', 'UNAUTHORIZED'));

  try {
    const payload = jwt.verify(token, env.jwtSecret) as { sub?: string };
    if (!payload.sub) throw new Error('Missing subject');
    setAuthenticatedUser(req, payload.sub);
    next();
  } catch {
    next(new HttpError(401, 'Authentication required.', 'UNAUTHORIZED'));
  }
}
