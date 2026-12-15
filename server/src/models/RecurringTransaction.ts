import mongoose, { InferSchemaType, Model } from 'mongoose';
import { categories } from './Transaction.js';

export const recurringFrequencies = ['daily', 'weekly', 'monthly'] as const;

const recurringTransactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: { type: String, enum: ['income', 'expense'], required: true },
    amountInMinorUnits: { type: Number, required: true, min: 1 },
    category: { type: String, enum: categories, required: true },
    note: { type: String, trim: true, maxlength: 250, default: '' },
    frequency: { type: String, enum: recurringFrequencies, required: true },
    nextRun: { type: Date, required: true, index: true },
    active: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

recurringTransactionSchema.index({ active: 1, nextRun: 1 });

export type RecurringTransactionDocument =
  InferSchemaType<typeof recurringTransactionSchema> & {
    _id: mongoose.Types.ObjectId;
  };

export const RecurringTransaction: Model<RecurringTransactionDocument> =
  mongoose.models.RecurringTransaction ??
  mongoose.model<RecurringTransactionDocument>(
    'RecurringTransaction',
    recurringTransactionSchema,
  );
