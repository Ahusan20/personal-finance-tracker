import type { NextFunction, Request, Response } from 'express';
import {
  createRecurring,
  deleteRecurring,
  listRecurring,
  processRecurring,
} from '../services/recurringService.js';
import { getAuthenticatedUserId } from '../utils/auth.js';
import { recurringSchema } from '../utils/validation.js';

export async function createRecurringController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const input = recurringSchema.parse(req.body);
    const item = await createRecurring(getAuthenticatedUserId(req), input);
    res.status(201).json({ recurring: item });
  } catch (error) {
    next(error);
  }
}

export async function listRecurringController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    res.json({ recurring: await listRecurring(getAuthenticatedUserId(req)) });
  } catch (error) {
    next(error);
  }
}

export async function deleteRecurringController(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    await deleteRecurring(getAuthenticatedUserId(req), String(req.params.id));
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

export async function processRecurringController(
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    res.json(await processRecurring());
  } catch (error) {
    next(error);
  }
}
