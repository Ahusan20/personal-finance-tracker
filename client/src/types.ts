export type TransactionType = 'income' | 'expense';

export type Transaction = {
  _id: string;
  type: TransactionType;
  amountInMinorUnits: number;
  category: string;
  note: string;
  date: string;
};

export type User = {
  id: string;
  name: string;
  email: string;
  monthlyReportEnabled: boolean;
};

export type DashboardData = {
  income: number;
  expenses: number;
  balance: number;
  categoryExpenses: Array<{ name: string; value: number }>;
  monthly: Array<{ month: string; income: number; expenses: number }>;
};

export type BudgetProgress = {
  id: string;
  category: string;
  amountInMinorUnits: number;
  spentInMinorUnits: number;
  remainingInMinorUnits: number;
  percentage: number;
  isOverBudget: boolean;
  month: string;
};

export type RecurringTransaction = {
  _id: string;
  type: TransactionType;
  amountInMinorUnits: number;
  category: string;
  note: string;
  frequency: 'daily' | 'weekly' | 'monthly';
  nextRun: string;
  active: boolean;
};
