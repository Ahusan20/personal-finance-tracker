import mongoose from 'mongoose';
import { categories, Transaction } from '../models/Transaction.js';
import { HttpError } from '../utils/httpError.js';

export type TransactionInput = {
  type: 'income' | 'expense';
  amountInMinorUnits: number;
  category: (typeof categories)[number];
  note: string;
  date: string;
};

export type TransactionFilterQuery = {
  from?: string;
  to?: string;
  category?: string;
  type?: 'income' | 'expense';
};

function buildTransactionFilter(
  userId: string,
  query: TransactionFilterQuery,
): Record<string, unknown> {
  const filter: Record<string, unknown> = {
    userId: new mongoose.Types.ObjectId(userId),
  };
  if (query.category) filter.category = query.category;
  if (query.type) filter.type = query.type;
  if (query.from || query.to) {
    const date: Record<string, Date> = {};
    if (query.from) date.$gte = new Date(`${query.from}T00:00:00.000Z`);
    if (query.to) date.$lte = new Date(`${query.to}T23:59:59.999Z`);
    filter.date = date;
  }
  return filter;
}

export async function createTransaction(userId: string, input: TransactionInput) {
  return Transaction.create({ ...input, date: new Date(input.date), userId });
}

export async function listTransactions(
  userId: string,
  query: TransactionFilterQuery & {
    sort: 'date_desc' | 'date_asc';
    page: number;
    limit: number;
  },
) {
  const filter = buildTransactionFilter(userId, query);

  const [items, total] = await Promise.all([
    Transaction.find(filter)
      .sort({ date: query.sort === 'date_desc' ? -1 : 1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .lean(),
    Transaction.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
}

export async function updateTransaction(
  userId: string,
  id: string,
  input: TransactionInput,
) {
  const item = await Transaction.findOneAndUpdate(
    { _id: id, userId },
    { ...input, date: new Date(input.date) },
    { returnDocument: 'after', runValidators: true },
  );
  if (!item) throw new HttpError(404, 'Transaction was not found.', 'NOT_FOUND');
  return item;
}

export async function deleteTransaction(userId: string, id: string): Promise<void> {
  const item = await Transaction.findOneAndDelete({ _id: id, userId });
  if (!item) throw new HttpError(404, 'Transaction was not found.', 'NOT_FOUND');
}

export async function dashboardSummary(
  userId: string,
  query: TransactionFilterQuery = {},
) {
  const match = buildTransactionFilter(userId, query);
  const expenseMatch =
    query.type === 'income'
      ? null
      : buildTransactionFilter(userId, { ...query, type: 'expense' });

  const [[summary], categoryExpenses, monthly] = await Promise.all([
    Transaction.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          income: {
            $sum: {
              $cond: [{ $eq: ['$type', 'income'] }, '$amountInMinorUnits', 0],
            },
          },
          expenses: {
            $sum: {
              $cond: [{ $eq: ['$type', 'expense'] }, '$amountInMinorUnits', 0],
            },
          },
        },
      },
    ]),
    expenseMatch
      ? Transaction.aggregate([
          { $match: expenseMatch },
          { $group: { _id: '$category', value: { $sum: '$amountInMinorUnits' } } },
          { $sort: { value: -1 } },
        ])
      : Promise.resolve([]),
    Transaction.aggregate([
      { $match: match },
      {
        $group: {
          _id: {
            month: { $dateToString: { format: '%Y-%m', date: '$date' } },
            type: '$type',
          },
          value: { $sum: '$amountInMinorUnits' },
        },
      },
      { $sort: { '_id.month': 1 } },
    ]),
  ]);

  const monthMap = new Map<string, { month: string; income: number; expenses: number }>();
  for (const row of monthly as Array<{ _id: { month: string; type: string }; value: number }>) {
    const current = monthMap.get(row._id.month) ?? {
      month: row._id.month,
      income: 0,
      expenses: 0,
    };
    if (row._id.type === 'income') current.income = row.value;
    else current.expenses = row.value;
    monthMap.set(row._id.month, current);
  }

  const income = summary?.income ?? 0;
  const expenses = summary?.expenses ?? 0;
  return {
    income,
    expenses,
    balance: income - expenses,
    categoryExpenses: categoryExpenses.map((row) => ({
      name: row._id as string,
      value: row.value as number,
    })),
    monthly: [...monthMap.values()],
  };
}
