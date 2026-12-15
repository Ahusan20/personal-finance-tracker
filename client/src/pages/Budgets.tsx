import { useCallback, useEffect, useState, type FormEvent } from 'react';
import toast from 'react-hot-toast';
import { api, errorMessage } from '../api/client';
import type { BudgetProgress } from '../types';

const expenseCategories = [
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

const formatMoney = (value: number) => new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
}).format(value / 100);

export function Budgets() {
  const [month, setMonth] = useState(
    () => new Date().toISOString().slice(0, 7),
  );
  const [category, setCategory] = useState('Food');
  const [amount, setAmount] = useState('');
  const [budgets, setBudgets] = useState<BudgetProgress[]>([]);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const response = await api.get<{ budgets: BudgetProgress[] }>(
        `/budgets/progress?month=${month}`,
      );
      setBudgets(response.data.budgets);
      setError('');
    } catch (reason) {
      setError(errorMessage(reason));
    }
  }, [month]);

  useEffect(() => {
    // Budget progress is loaded asynchronously for the selected month.
    // oxlint-disable-next-line react/set-state-in-effect
    void load();
  }, [load]);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await api.post('/budgets', {
        category,
        amountInMinorUnits: Math.round(Number(amount) * 100),
        month,
      });
      setAmount('');
      toast.success('Budget saved');
      await load();
    } catch (reason) {
      toast.error(errorMessage(reason));
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm('Delete this monthly budget?')) return;
    try {
      await api.delete(`/budgets/${id}`);
      toast.success('Budget deleted');
      await load();
    } catch (reason) {
      toast.error(errorMessage(reason));
    }
  };

  return (
    <div className="page">
      <header className="page-header">
        <div><p>Plan spending</p><h1>Monthly budgets</h1></div>
        <input
          aria-label="Budget month"
          type="month"
          value={month}
          onChange={(event) => setMonth(event.target.value)}
        />
      </header>
      <div className="transaction-layout">
        <section className="card">
          <h2>Set a budget</h2>
          <form className="transaction-form" onSubmit={save}>
            <div className="field">
              <label htmlFor="budget-category">Category</label>
              <select
                id="budget-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                {expenseCategories.map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="budget-amount">Monthly limit</label>
              <input
                id="budget-amount"
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                required
              />
            </div>
            <button className="primary">Save budget</button>
          </form>
        </section>
        <section className="card">
          <h2>Budget progress</h2>
          {error && <div className="error">{error}</div>}
          {budgets.length ? (
            <div className="budget-list">
              {budgets.map((budget) => (
                <article key={budget.id}>
                  <div>
                    <b>{budget.category}</b>
                    <span>{formatMoney(budget.spentInMinorUnits)} of {formatMoney(budget.amountInMinorUnits)}</span>
                  </div>
                  <div className="progress-track">
                    <span
                      className={budget.isOverBudget ? 'over' : ''}
                      style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                    />
                  </div>
                  <div>
                    <small className={budget.isOverBudget ? 'over-text' : ''}>
                      {budget.isOverBudget
                        ? `${formatMoney(Math.abs(budget.remainingInMinorUnits))} over budget`
                        : `${formatMoney(budget.remainingInMinorUnits)} remaining`}
                    </small>
                    <button onClick={() => void remove(budget.id)}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          ) : <p className="empty">No budgets for this month.</p>}
        </section>
      </div>
    </div>
  );
}
