import mongoose from 'mongoose';
import { Budget, expenseCategories } from '../models/Budget.js';
import { Transaction } from '../models/Transaction.js';
import { HttpError } from '../utils/httpError.js';

export type BudgetInput = {
  category: (typeof expenseCategories)[number];
  amountInMinorUnits: number;
  month: string;
};

function monthBounds(month: string): { periodStart: Date; periodEnd: Date } {
  const [year, monthNumber] = month.split('-').map(Number);
  const periodStart = new Date(Date.UTC(year!, monthNumber! - 1, 1));
  const periodEnd = new Date(Date.UTC(year!, monthNumber!, 1));
  return { periodStart, periodEnd };
}

export async function upsertBudget(userId: string, input: BudgetInput) {
  const { periodStart, periodEnd } = monthBounds(input.month);
  return Budget.findOneAndUpdate(
    { userId, category: input.category, periodStart },
    {
      userId,
      category: input.category,
      amountInMinorUnits: input.amountInMinorUnits,
      periodStart,
      periodEnd,
    },
    { upsert: true, returnDocument: 'after', runValidators: true },
  );
}

export async function updateBudget(
  userId: string,
  id: string,
  input: BudgetInput,
) {
  const { periodStart, periodEnd } = monthBounds(input.month);
  const budget = await Budget.findOneAndUpdate(
    { _id: id, userId },
    {
      category: input.category,
      amountInMinorUnits: input.amountInMinorUnits,
      periodStart,
      periodEnd,
    },
    { returnDocument: 'after', runValidators: true },
  );
  if (!budget) throw new HttpError(404, 'Budget was not found.', 'NOT_FOUND');
  return budget;
}

export async function deleteBudget(userId: string, id: string): Promise<void> {
  const budget = await Budget.findOneAndDelete({ _id: id, userId });
  if (!budget) throw new HttpError(404, 'Budget was not found.', 'NOT_FOUND');
}

export async function budgetProgress(userId: string, month: string) {
  const { periodStart, periodEnd } = monthBounds(month);
  const objectId = new mongoose.Types.ObjectId(userId);
  const [budgets, spending] = await Promise.all([
    Budget.find({ userId: objectId, periodStart }).lean(),
    Transaction.aggregate([
      {
        $match: {
          userId: objectId,
          type: 'expense',
          date: { $gte: periodStart, $lt: periodEnd },
        },
      },
      { $group: { _id: '$category', spent: { $sum: '$amountInMinorUnits' } } },
    ]),
  ]);

  const spentByCategory = new Map(
    spending.map((row) => [row._id as string, row.spent as number]),
  );

  return budgets.map((budget) => {
    const spent = spentByCategory.get(budget.category) ?? 0;
    const remaining = budget.amountInMinorUnits - spent;
    return {
      id: budget._id.toString(),
      category: budget.category,
      amountInMinorUnits: budget.amountInMinorUnits,
      spentInMinorUnits: spent,
      remainingInMinorUnits: remaining,
      percentage: Math.round((spent / budget.amountInMinorUnits) * 100),
      isOverBudget: remaining < 0,
      month,
    };
  });
}
