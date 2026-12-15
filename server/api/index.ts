import type { VercelRequest, VercelResponse } from '@vercel/node';
import { app } from '../src/app.js';
import { connectDatabase } from '../src/config/db.js';

let databaseConnection: Promise<void> | undefined;

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  try {
    databaseConnection ??= connectDatabase();
    await databaseConnection;
  } catch (error) {
    // Allow subsequent requests to retry if a cold-start connection fails.
    databaseConnection = undefined;
    throw error;
  }
  app(req, res);
}
