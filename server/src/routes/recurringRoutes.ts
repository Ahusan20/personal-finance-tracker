import { Router } from 'express';
import {
  createRecurringController,
  deleteRecurringController,
  listRecurringController,
  processRecurringController,
} from '../controllers/recurringController.js';
import { requireAuth } from '../middleware/auth.js';
import { requireCron } from '../middleware/cron.js';

export const recurringRoutes = Router();

recurringRoutes.get('/process', requireCron, processRecurringController);
recurringRoutes.use(requireAuth);
recurringRoutes.get('/', listRecurringController);
recurringRoutes.post('/', createRecurringController);
recurringRoutes.delete('/:id', deleteRecurringController);
