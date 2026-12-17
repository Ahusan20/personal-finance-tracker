import { z } from 'zod';
import { categories } from '../models/Transaction.js';
import { expenseCategories as budgetExpenseCategories } from '../models/Budget.js';
import { recurringFrequencies } from '../models/RecurringTransaction.js';

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(50),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(8).max(72),
});

export const loginSchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  password: z.string().min(1).max(72),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8).max(72),
});

export const googleLoginSchema = z.object({
  credential: z.string().min(1),
});

const incomeCategories = ['Salary', 'Freelance', 'Investment', 'Other Income'];
const transactionExpenseCategories = categories.filter(
  (category) => !incomeCategories.includes(category),
);

function validateCategoryForType(
  value: { type: 'income' | 'expense'; category: string },
  context: z.RefinementCtx,
): void {
  const allowed = value.type === 'income' ? incomeCategories : transactionExpenseCategories;
  if (!allowed.includes(value.category)) {
    context.addIssue({
      code: 'custom',
      path: ['category'],
      message: `Category does not match ${value.type}.`,
    });
  }
}

export const transactionSchema = z.object({
  type: z.enum(['income', 'expense']),
  amountInMinorUnits: z.number().int().positive(),
  category: z.enum(categories),
  note: z.string().trim().max(250).default(''),
  date: z.string().datetime(),
}).superRefine(validateCategoryForType);

export const dashboardQuerySchema = z.object({
  from: z.string().date().optional(),
  to: z.string().date().optional(),
  category: z.enum(categories).optional(),
  type: z.enum(['income', 'expense']).optional(),
});

export const transactionQuerySchema = dashboardQuerySchema.extend({
  sort: z.enum(['date_desc', 'date_asc']).default('date_desc'),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

export const budgetSchema = z.object({
  category: z.enum(budgetExpenseCategories),
  amountInMinorUnits: z.number().int().positive(),
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
});

export const budgetMonthSchema = z.object({
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(50),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  subject: z.string().trim().min(3).max(120),
  message: z.string().trim().min(10).max(2000),
  website: z.string().max(0).optional(),
});

export const recurringSchema = z.object({
  type: z.enum(['income', 'expense']),
  amountInMinorUnits: z.number().int().positive(),
  category: z.enum(categories),
  note: z.string().trim().max(250).default(''),
  frequency: z.enum(recurringFrequencies),
  nextRun: z.string().datetime(),
}).superRefine(validateCategoryForType);
