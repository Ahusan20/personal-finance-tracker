import mongoose, { InferSchemaType, Model } from 'mongoose';

export const categories = [
  'Salary',
  'Freelance',
  'Investment',
  'Other Income',
  'Housing',
  'Food',
  'Transport',
  'Utilities',
  'Health',
  'Entertainment',
  'Education',
  'Shopping',
  'Other Expense',
] as const;

const transactionSchema = new mongoose.Schema(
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
    date: { type: Date, required: true, index: true },
  },
  { timestamps: true },
);

transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ userId: 1, category: 1 });

export type TransactionDocument = InferSchemaType<typeof transactionSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Transaction: Model<TransactionDocument> =
  mongoose.models.Transaction ??
  mongoose.model<TransactionDocument>('Transaction', transactionSchema);
