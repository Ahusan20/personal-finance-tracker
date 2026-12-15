import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { createContactController } from '../controllers/contactController.js';

export const contactRoutes = Router();

contactRoutes.post(
  '/',
  rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    message: {
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many messages were sent. Please try again later.',
      },
    },
  }),
  createContactController,
);
