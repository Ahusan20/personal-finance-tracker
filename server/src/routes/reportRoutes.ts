import { Router } from 'express';
import { sendMonthlyReportController } from '../controllers/reportController.js';
import { requireCron } from '../middleware/cron.js';

export const reportRoutes = Router();
reportRoutes.get('/monthly/send', requireCron, sendMonthlyReportController);
