import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/error.js';
import { authRoutes } from './routes/authRoutes.js';
import { budgetRoutes } from './routes/budgetRoutes.js';
import { contactRoutes } from './routes/contactRoutes.js';
import { recurringRoutes } from './routes/recurringRoutes.js';
import { reportRoutes } from './routes/reportRoutes.js';
import { transactionRoutes } from './routes/transactionRoutes.js';

export const app = express();

app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: env.clientOrigin, credentials: true }));
app.use(express.json({ limit: '20kb' }));
app.use(cookieParser());

app.use(
  '/api/auth',
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 100, standardHeaders: true }),
  authRoutes,
);
app.use('/api/transactions', transactionRoutes);
app.use('/api/budgets', budgetRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/recurring', recurringRoutes);
app.use('/api/reports', reportRoutes);
app.get('/', (_req, res) => res.json({ status: 'ok', service: 'personal-finance-api' }));
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.use(notFound);
app.use(errorHandler);
