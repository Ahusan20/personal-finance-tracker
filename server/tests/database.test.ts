import mongoose from 'mongoose';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Budget } from '../src/models/Budget.js';
import { ContactSubmission } from '../src/models/ContactSubmission.js';
import { Transaction } from '../src/models/Transaction.js';
import { User } from '../src/models/User.js';
import { budgetProgress } from '../src/services/budgetService.js';
import {
  createTransaction,
  dashboardSummary,
  deleteTransaction,
  listTransactions,
  updateTransaction,
} from '../src/services/transactionService.js';
import { HttpError } from '../src/utils/httpError.js';
import { createContactSubmission } from '../src/services/contactService.js';

const mongoUri =
  process.env.TEST_MONGODB_URI ?? 'mongodb://127.0.0.1:27017/personal_finance_test';

beforeAll(async () => {
  await mongoose.connect(mongoUri);
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Transaction.deleteMany({}),
    Budget.deleteMany({}),
    ContactSubmission.deleteMany({}),
  ]);
});

afterAll(async () => {
  await mongoose.disconnect();
});

describe('database-backed finance services', () => {
  it('calculates budget progress and over-budget status', async () => {
    const user = await User.create({
      name: 'Budget User',
      email: 'budget@example.com',
      passwordHash: 'hash',
    });
    const userId = user._id.toString();

    await Budget.create({
      userId,
      category: 'Food',
      amountInMinorUnits: 10_000,
      periodStart: new Date('2026-12-01T00:00:00.000Z'),
      periodEnd: new Date('2027-01-01T00:00:00.000Z'),
    });
    await createTransaction(userId, {
      type: 'expense',
      amountInMinorUnits: 6_000,
      category: 'Food',
      note: 'Lunch',
      date: '2026-12-10T12:00:00.000Z',
    });
    await createTransaction(userId, {
      type: 'expense',
      amountInMinorUnits: 7_000,
      category: 'Food',
      note: 'Groceries',
      date: '2026-12-20T12:00:00.000Z',
    });

    const progress = await budgetProgress(userId, '2026-12');
    expect(progress).toHaveLength(1);
    expect(progress[0]).toMatchObject({
      category: 'Food',
      amountInMinorUnits: 10_000,
      spentInMinorUnits: 13_000,
      remainingInMinorUnits: -3_000,
      percentage: 130,
      isOverBudget: true,
    });
  });

  it('isolates transactions and dashboard totals by user', async () => {
    const first = await User.create({
      name: 'First User',
      email: 'first@example.com',
      passwordHash: 'hash',
    });
    const second = await User.create({
      name: 'Second User',
      email: 'second@example.com',
      passwordHash: 'hash',
    });
    const firstId = first._id.toString();
    const secondId = second._id.toString();

    await createTransaction(firstId, {
      type: 'income',
      amountInMinorUnits: 5_000,
      category: 'Salary',
      note: 'Salary',
      date: '2026-12-01T12:00:00.000Z',
    });
    await createTransaction(firstId, {
      type: 'expense',
      amountInMinorUnits: 2_000,
      category: 'Food',
      note: 'Dinner',
      date: '2026-12-02T12:00:00.000Z',
    });

    const secondList = await listTransactions(secondId, {
      sort: 'date_desc',
      page: 1,
      limit: 20,
    });
    expect(secondList.pagination.total).toBe(0);

    const summary = await dashboardSummary(firstId);
    expect(summary).toMatchObject({
      income: 5_000,
      expenses: 2_000,
      balance: 3_000,
    });

    const firstTransaction = await Transaction.findOne({ userId: firstId }).lean();
    await expect(updateTransaction(secondId, firstTransaction!._id.toString(), {
      type: 'expense',
      amountInMinorUnits: 1_000,
      category: 'Food',
      note: 'Unauthorized',
      date: '2026-12-03T12:00:00.000Z',
    })).rejects.toBeInstanceOf(HttpError);
    await expect(deleteTransaction(secondId, firstTransaction!._id.toString()))
      .rejects.toBeInstanceOf(HttpError);
  });

  it('stores a contact submission for review', async () => {
    const submission = await createContactSubmission({
      name: 'Contact User',
      email: 'contact@example.com',
      subject: 'Budget question',
      message: 'How do monthly budgets calculate progress?',
    });

    expect(submission).toMatchObject({
      name: 'Contact User',
      email: 'contact@example.com',
      subject: 'Budget question',
      status: 'new',
    });
  });
});
