import type { NextFunction, Request, Response } from 'express';
import {
  createTransaction,
  dashboardSummary,
  deleteTransaction,
  listTransactions,
  updateTransaction,
} from '../services/transactionService.js';
import { transactionQuerySchema, transactionSchema } from '../utils/validation.js';

export async function createController(req: Request, res: Response, next: NextFunction) {
  try {
    const input = transactionSchema.parse(req.body);
    const item = await createTransaction(req.user!.id, input);
    res.status(201).json({ transaction: item });
  } catch (error) {
    next(error);
  }
}

export async function listController(req: Request, res: Response, next: NextFunction) {
  try {
    const query = transactionQuerySchema.parse(req.query);
    res.json(await listTransactions(req.user!.id, query));
  } catch (error) {
    next(error);
  }
}

export async function updateController(req: Request, res: Response, next: NextFunction) {
  try {
    const input = transactionSchema.parse(req.body);
    const item = await updateTransaction(req.user!.id, String(req.params.id), input);
    res.json({ transaction: item });
  } catch (error) {
    next(error);
  }
}

export async function deleteController(req: Request, res: Response, next: NextFunction) {
  try {
    await deleteTransaction(req.user!.id, String(req.params.id));
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function dashboardController(req: Request, res: Response, next: NextFunction) {
  try {
    res.json(await dashboardSummary(req.user!.id));
  } catch (error) {
    next(error);
  }
}
