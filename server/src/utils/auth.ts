import type { Request } from 'express';
import { HttpError } from './httpError.js';

type AuthenticatedRequest = Request & {
  user?: { id: string };
};

export function setAuthenticatedUser(req: Request, id: string): void {
  (req as AuthenticatedRequest).user = { id };
}

export function getAuthenticatedUserId(req: Request): string {
  const user = (req as AuthenticatedRequest).user;
  if (!user) throw new HttpError(401, 'Authentication required.', 'UNAUTHORIZED');
  return user.id;
}
