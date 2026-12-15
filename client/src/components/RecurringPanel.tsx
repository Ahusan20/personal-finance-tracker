import { useCallback, useEffect, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { api, errorMessage } from '../api/client';
import type { RecurringTransaction } from '../types';

const categories = [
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
];

export function RecurringPanel() {
  const [items, setItems] = useState<RecurringTransaction[]>([]);
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [category, setCategory] = useState('Food');
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [nextRun, setNextRun] = useState(
    () => new Date().toISOString().slice(0, 10),
  );
  const [note, setNote] = useState('');

  const load = useCallback(async () => {
    try {
      const response = await api.get<{ recurring: RecurringTransaction[] }>('/recurring');
      setItems(response.data.recurring);
    } catch (reason) {
      toast.error(errorMessage(reason));
    }
  }, []);

  useEffect(() => {
    // Recurring data is loaded asynchronously.
    // oxlint-disable-next-line react/set-state-in-effect
    void load();
  }, [load]);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await api.post('/recurring', {
        type,
        amountInMinorUnits: Math.round(Number(amount) * 100),
        category,
        note,
        frequency,
        nextRun: new Date(`${nextRun}T12:00:00.000Z`).toISOString(),
      });
      setAmount('');
      setNote('');
      toast.success('Recurring transaction added');
      await load();
    } catch (reason) {
      toast.error(errorMessage(reason));
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm('Stop this recurring transaction?')) return;
    try {
      await api.delete(`/recurring/${id}`);
      toast.success('Recurring transaction removed');
      await load();
    } catch (reason) {
      toast.error(errorMessage(reason));
    }
  };

  const availableCategories =
    type === 'income'
      ? categories.slice(0, 4)
      : categories.slice(4);

  return (
    <section className="card recurring-panel">
      <h2>Recurring transactions</h2>
      <form className="transaction-form" onSubmit={save}>
        <div className="contact-field-row">
          <div className="field">
            <label htmlFor="recurring-type">Type</label>
            <select
              id="recurring-type"
              value={type}
              onChange={(event) => {
                const nextType = event.target.value as 'income' | 'expense';
                setType(nextType);
                setCategory(nextType === 'income' ? 'Salary' : 'Food');
              }}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="recurring-category">Category</label>
            <select
              id="recurring-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              {availableCategories.map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
        </div>
        <div className="contact-field-row">
          <div className="field">
            <label htmlFor="recurring-amount">Amount</label>
            <input
              id="recurring-amount"
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="recurring-frequency">Frequency</label>
            <select
              id="recurring-frequency"
              value={frequency}
              onChange={(event) => setFrequency(event.target.value as typeof frequency)}
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
        </div>
        <div className="field">
          <label htmlFor="recurring-next">Next run</label>
          <input
            id="recurring-next"
            type="date"
            value={nextRun}
            onChange={(event) => setNextRun(event.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="recurring-note">Note</label>
          <input
            id="recurring-note"
            value={note}
            maxLength={250}
            onChange={(event) => setNote(event.target.value)}
          />
        </div>
        <button className="primary">Add recurring transaction</button>
      </form>

      {items.length > 0 && (
        <div className="recurring-list">
          {items.map((item) => (
            <article key={item._id}>
              <div>
                <b>{item.category}</b>
                <span>{item.frequency} · {new Date(item.nextRun).toLocaleDateString()}</span>
              </div>
              <strong>${(item.amountInMinorUnits / 100).toFixed(2)}</strong>
              <button onClick={() => void remove(item._id)}>Remove</button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
