import type { VercelRequest, VercelResponse } from '@vercel/node';
import { app } from '../src/app.js';
import { connectDatabase } from '../src/config/db.js';

declare global {
  namespace Express {
    interface Request {
      user?: { id: string };
    }
  }
}

let databaseConnection: Promise<void> | undefined;

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  databaseConnection ??= connectDatabase();
  await databaseConnection;
  app(req, res);
}
