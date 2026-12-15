import type { NextFunction, Request, Response } from 'express';
import {
  budgetProgress,
  deleteBudget,
  updateBudget,
  upsertBudget,
} from '../services/budgetService.js';
import { getAuthenticatedUserId } from '../utils/auth.js';
import { budgetMonthSchema, budgetSchema } from '../utils/validation.js';

export async function upsertController(req: Request, res: Response, next: NextFunction) {
  try {
    const input = budgetSchema.parse(req.body);
    const budget = await upsertBudget(getAuthenticatedUserId(req), input);
    res.status(201).json({ budget });
  } catch (error) {
    next(error);
  }
}

export async function updateController(req: Request, res: Response, next: NextFunction) {
  try {
    const input = budgetSchema.parse(req.body);
    const budget = await updateBudget(
      getAuthenticatedUserId(req),
      String(req.params.id),
      input,
    );
    res.json({ budget });
  } catch (error) {
    next(error);
  }
}

export async function deleteController(req: Request, res: Response, next: NextFunction) {
  try {
    await deleteBudget(getAuthenticatedUserId(req), String(req.params.id));
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function progressController(req: Request, res: Response, next: NextFunction) {
  try {
    const { month } = budgetMonthSchema.parse(req.query);
    res.json({ budgets: await budgetProgress(getAuthenticatedUserId(req), month) });
  } catch (error) {
    next(error);
  }
}
