import mongoose, { InferSchemaType, Model } from 'mongoose';

export const expenseCategories = [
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

const budgetSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    category: { type: String, enum: expenseCategories, required: true },
    amountInMinorUnits: { type: Number, required: true, min: 1 },
    periodStart: { type: Date, required: true },
    periodEnd: { type: Date, required: true },
  },
  { timestamps: true },
);

budgetSchema.index(
  { userId: 1, category: 1, periodStart: 1 },
  { unique: true },
);

export type BudgetDocument = InferSchemaType<typeof budgetSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const Budget: Model<BudgetDocument> =
  mongoose.models.Budget ?? mongoose.model<BudgetDocument>('Budget', budgetSchema);
