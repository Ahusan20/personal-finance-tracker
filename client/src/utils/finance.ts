import type { TransactionType } from '../types';

export const incomeCategories = [
  'Salary',
  'Freelance',
  'Investment',
  'Other Income',
] as const;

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

export const allCategories = [...incomeCategories, ...expenseCategories] as const;

export type TransactionFilterState = {
  type: 'all' | TransactionType;
  category: string;
  from: string;
  to: string;
  sort: 'date_desc' | 'date_asc';
};

export const defaultTransactionFilters: TransactionFilterState = {
  type: 'all',
  category: '',
  from: '',
  to: '',
  sort: 'date_desc',
};

const moneyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

export function formatMoney(minorUnits: number): string {
  return moneyFormatter.format(minorUnits / 100);
}

export function formatDate(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return dateFormatter.format(parsed);
}

export function buildTransactionQueryString(
  filters: Partial<TransactionFilterState>,
  extra: Record<string, string | number | undefined> = {},
): string {
  const params = new URLSearchParams();
  if (filters.type && filters.type !== 'all') params.set('type', filters.type);
  if (filters.category) params.set('category', filters.category);
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);
  if (filters.sort) params.set('sort', filters.sort);

  for (const [key, value] of Object.entries(extra)) {
    if (value !== undefined && value !== '') params.set(key, String(value));
  }

  const query = params.toString();
  return query ? `?${query}` : '';
}
