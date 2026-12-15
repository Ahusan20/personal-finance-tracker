import { Router } from 'express';
import {
  deleteController,
  progressController,
  updateController,
  upsertController,
} from '../controllers/budgetController.js';
import { requireAuth } from '../middleware/auth.js';

export const budgetRoutes = Router();
budgetRoutes.use(requireAuth);
budgetRoutes.get('/progress', progressController);
budgetRoutes.post('/', upsertController);
budgetRoutes.patch('/:id', updateController);
budgetRoutes.delete('/:id', deleteController);
