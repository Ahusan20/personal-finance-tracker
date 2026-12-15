import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { Transaction, TransactionType } from '../types';
import { expenseCategories, incomeCategories } from '../utils/finance';

const schema = z.object({
  type: z.enum(['income', 'expense']),
  amount: z.number().positive().max(1_000_000_000),
  category: z.string().min(1),
  note: z.string().max(250),
  date: z.string().min(1),
});

type FormValues = z.infer<typeof schema>;

type Props = {
  initial?: Transaction;
  onSubmit(values: {
    type: TransactionType;
    amountInMinorUnits: number;
    category: string;
    note: string;
    date: string;
  }): Promise<void>;
};

export function TransactionForm({ initial, onSubmit }: Props) {
  const { register, handleSubmit, watch, reset, setValue, formState: { errors, isSubmitting } } =
    // React Hook Form is intentionally used as the form state library.
    // oxlint-disable-next-line react/incompatible-library
    useForm<FormValues>({
      resolver: zodResolver(schema),
      defaultValues: {
        type: initial?.type ?? 'expense',
        amount: initial ? initial.amountInMinorUnits / 100 : undefined,
        category: initial?.category ?? '',
        note: initial?.note ?? '',
        date: initial ? initial.date.slice(0, 10) : new Date().toISOString().slice(0, 10),
      },
    });

  useEffect(() => {
    reset({
      type: initial?.type ?? 'expense',
      amount: initial ? initial.amountInMinorUnits / 100 : undefined,
      category: initial?.category ?? '',
      note: initial?.note ?? '',
      date: initial ? initial.date.slice(0, 10) : new Date().toISOString().slice(0, 10),
    });
  }, [initial, reset]);

  const type = watch('type');
  const currentCategory = watch('category');
  const categories = type === 'income' ? incomeCategories : expenseCategories;

  useEffect(() => {
    if (currentCategory && !(categories as readonly string[]).includes(currentCategory)) {
      setValue('category', '');
    }
  }, [categories, currentCategory, setValue]);

  return (
    <form className="transaction-form" onSubmit={handleSubmit(async (values) => {
      await onSubmit({
        type: values.type,
        amountInMinorUnits: Math.round(values.amount * 100),
        category: values.category,
        note: values.note,
        date: new Date(`${values.date}T12:00:00.000Z`).toISOString(),
      });
      if (!initial) reset();
    })}>
      <div className="field">
        <label htmlFor="type">Type</label>
        <select id="type" {...register('type')}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="amount">Amount</label>
        <input id="amount" type="number" step="0.01" {...register('amount', { valueAsNumber: true })} />
        {errors.amount && <small>{errors.amount.message}</small>}
      </div>
      <div className="field">
        <label htmlFor="category">Category</label>
        <select id="category" {...register('category')}>
          <option value="">Select category</option>
          {categories.map((category) => <option key={category}>{category}</option>)}
        </select>
        {errors.category && <small>{errors.category.message}</small>}
      </div>
      <div className="field">
        <label htmlFor="date">Date</label>
        <input id="date" type="date" {...register('date')} />
        {errors.date && <small>{errors.date.message}</small>}
      </div>
      <div className="field">
        <label htmlFor="note">Note</label>
        <input id="note" type="text" maxLength={250} {...register('note')} />
      </div>
      <button className="primary" disabled={isSubmitting}>
        {initial ? 'Save changes' : 'Add transaction'}
      </button>
    </form>
  );
}
