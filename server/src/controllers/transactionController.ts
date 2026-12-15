import type { NextFunction, Request, Response } from 'express';
import {
  createTransaction,
  dashboardSummary,
  deleteTransaction,
  listTransactions,
  updateTransaction,
} from '../services/transactionService.js';
import {
  dashboardQuerySchema,
  transactionQuerySchema,
  transactionSchema,
} from '../utils/validation.js';
import { getAuthenticatedUserId } from '../utils/auth.js';

export async function createController(req: Request, res: Response, next: NextFunction) {
  try {
    const input = transactionSchema.parse(req.body);
    const item = await createTransaction(getAuthenticatedUserId(req), input);
    res.status(201).json({ transaction: item });
  } catch (error) {
    next(error);
  }
}

export async function listController(req: Request, res: Response, next: NextFunction) {
  try {
    const query = transactionQuerySchema.parse(req.query);
    res.json(await listTransactions(getAuthenticatedUserId(req), query));
  } catch (error) {
    next(error);
  }
}

export async function updateController(req: Request, res: Response, next: NextFunction) {
  try {
    const input = transactionSchema.parse(req.body);
    const item = await updateTransaction(
      getAuthenticatedUserId(req),
      String(req.params.id),
      input,
    );
    res.json({ transaction: item });
  } catch (error) {
    next(error);
  }
}

export async function deleteController(req: Request, res: Response, next: NextFunction) {
  try {
    await deleteTransaction(getAuthenticatedUserId(req), String(req.params.id));
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function dashboardController(req: Request, res: Response, next: NextFunction) {
  try {
    const query = dashboardQuerySchema.parse(req.query);
    res.json(await dashboardSummary(getAuthenticatedUserId(req), query));
  } catch (error) {
    next(error);
  }
}
