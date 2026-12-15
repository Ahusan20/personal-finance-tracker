import type { NextFunction, Request, Response } from 'express';
import { sendMonthlyReports } from '../services/reportService.js';

export async function sendMonthlyReportController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const now = new Date();
    now.setUTCMonth(now.getUTCMonth() - 1);
    const month =
      typeof req.query.month === 'string'
        ? req.query.month
        : now.toISOString().slice(0, 7);
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Invalid month.' },
      });
    }
    res.json(await sendMonthlyReports(month));
  } catch (error) {
    next(error);
  }
}
