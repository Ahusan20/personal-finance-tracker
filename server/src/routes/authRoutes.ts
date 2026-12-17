import { Router } from 'express';
import {
  forgotPasswordController,
  googleLoginController,
  loginController,
  logoutController,
  meController,
  monthlyReportController,
  registerController,
  resetPasswordController,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';

export const authRoutes = Router();
authRoutes.post('/register', registerController);
authRoutes.post('/login', loginController);
authRoutes.post('/forgot-password', forgotPasswordController);
authRoutes.post('/reset-password', resetPasswordController);
authRoutes.post('/google', googleLoginController);
authRoutes.post('/logout', logoutController);
authRoutes.get('/me', requireAuth, meController);
authRoutes.patch('/monthly-report', requireAuth, monthlyReportController);
