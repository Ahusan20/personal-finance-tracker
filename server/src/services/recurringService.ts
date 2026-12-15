import mongoose from 'mongoose';
import {
  RecurringTransaction,
  recurringFrequencies,
} from '../models/RecurringTransaction.js';
import { categories, Transaction } from '../models/Transaction.js';
import { HttpError } from '../utils/httpError.js';

export type RecurringInput = {
  type: 'income' | 'expense';
  amountInMinorUnits: number;
  category: (typeof categories)[number];
  note: string;
  frequency: (typeof recurringFrequencies)[number];
  nextRun: string;
};

export async function createRecurring(userId: string, input: RecurringInput) {
  return RecurringTransaction.create({
    ...input,
    userId,
    nextRun: new Date(input.nextRun),
  });
}

export async function listRecurring(userId: string) {
  return RecurringTransaction.find({ userId })
    .sort({ nextRun: 1 })
    .lean();
}

export async function deleteRecurring(userId: string, id: string): Promise<void> {
  const item = await RecurringTransaction.findOneAndDelete({
    _id: id,
    userId,
  });
  if (!item) throw new HttpError(404, 'Recurring transaction was not found.', 'NOT_FOUND');
}

export async function processRecurring(now = new Date()) {
  const due = await RecurringTransaction.find({
    active: true,
    nextRun: { $lte: now },
  });

  let created = 0;
  for (const recurring of due) {
    let nextRun = new Date(recurring.nextRun);
    let iterations = 0;
    while (nextRun <= now && iterations < 100) {
      await Transaction.create({
        userId: recurring.userId,
        type: recurring.type,
        amountInMinorUnits: recurring.amountInMinorUnits,
        category: recurring.category,
        note: recurring.note,
        date: nextRun,
      });
      created += 1;
      nextRun = nextRecurringDate(nextRun, recurring.frequency);
      iterations += 1;
    }
    await RecurringTransaction.updateOne(
      { _id: recurring._id },
      { nextRun },
    );
  }
  return { created };
}

function nextRecurringDate(
  current: Date,
  frequency: (typeof recurringFrequencies)[number],
): Date {
  const next = new Date(current);
  if (frequency === 'daily') {
    next.setUTCDate(next.getUTCDate() + 1);
  } else if (frequency === 'weekly') {
    next.setUTCDate(next.getUTCDate() + 7);
  } else {
    const day = next.getUTCDate();
    next.setUTCDate(1);
    next.setUTCMonth(next.getUTCMonth() + 1);
    const lastDay = new Date(
      Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0),
    ).getUTCDate();
    next.setUTCDate(Math.min(day, lastDay));
  }
  return next;
}
