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
};

export type DashboardData = {
  income: number;
  expenses: number;
  balance: number;
  categoryExpenses: Array<{ name: string; value: number }>;
  monthly: Array<{ month: string; income: number; expenses: number }>;
};
