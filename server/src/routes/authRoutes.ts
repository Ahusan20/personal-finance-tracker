import { Router } from 'express';
import {
  loginController,
  logoutController,
  meController,
  monthlyReportController,
  registerController,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';

export const authRoutes = Router();
authRoutes.post('/register', registerController);
authRoutes.post('/login', loginController);
authRoutes.post('/logout', requireAuth, logoutController);
authRoutes.get('/me', requireAuth, meController);
authRoutes.patch('/monthly-report', requireAuth, monthlyReportController);
