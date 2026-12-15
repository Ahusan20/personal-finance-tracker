import { Router } from 'express';
import {
  createController,
  dashboardController,
  deleteController,
  listController,
  updateController,
} from '../controllers/transactionController.js';
import { requireAuth } from '../middleware/auth.js';

export const transactionRoutes = Router();
transactionRoutes.use(requireAuth);
transactionRoutes.get('/dashboard', dashboardController);
transactionRoutes.get('/', listController);
transactionRoutes.post('/', createController);
transactionRoutes.patch('/:id', updateController);
transactionRoutes.delete('/:id', deleteController);
