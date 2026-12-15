import { useEffect, useState } from 'react';
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { api, errorMessage } from '../api/client';
import { StatsCard } from '../components/StatsCard';
import { TransactionFilters } from '../components/TransactionFilters';
import { useAuth } from '../context/useAuth';
import type { DashboardData, Transaction } from '../types';
import {
  buildTransactionQueryString,
  defaultTransactionFilters,
  formatDate,
  formatMoney,
  type TransactionFilterState,
} from '../utils/finance';

const colors = ['#0f9f75', '#f28b7d', '#f4b860', '#4f76d4', '#2aa5a1', '#8a9d96'];
const axisFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [recent, setRecent] = useState<Transaction[]>([]);
  const [filters, setFilters] = useState<TransactionFilterState>(
    defaultTransactionFilters,
  );
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const summaryFilters = {
      type: filters.type,
      category: filters.category,
      from: filters.from,
      to: filters.to,
    };
    const dashboardQuery = buildTransactionQueryString(summaryFilters);
    const recentQuery = buildTransactionQueryString(summaryFilters, { limit: 5 });

    Promise.all([
      api.get<DashboardData>(`/transactions/dashboard${dashboardQuery}`),
      api.get<{ items: Transaction[] }>(`/transactions${recentQuery}`),
    ])
      .then(([summary, transactions]) => {
        if (cancelled) return;
        setData(summary.data);
        setRecent(transactions.data.items);
        setError('');
      })
      .catch((reason) => {
        if (!cancelled) setError(errorMessage(reason));
      });

    return () => {
      cancelled = true;
    };
  }, [filters]);

  if (error) return <div className="page error">{error}</div>;
  if (!data) return <div className="page loading">Loading dashboard...</div>;

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <p>Overview</p>
          <h1>{user?.name ? `Welcome back, ${user.name}` : 'Financial dashboard'}</h1>
        </div>
      </header>
      <TransactionFilters
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(defaultTransactionFilters)}
      />
      <section className="stats">
        <StatsCard label="Total income" value={formatMoney(data.income)} />
        <StatsCard label="Total expenses" value={formatMoney(data.expenses)} />
        <StatsCard label="Current balance" value={formatMoney(data.balance)} />
      </section>
      <section className="chart-grid">
        <article className="card">
          <h2>Expenses by category</h2>
          {data.categoryExpenses.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={data.categoryExpenses} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90}>
                  {data.categoryExpenses.map((_, index) => <Cell key={index} fill={colors[index % colors.length]} />)}
                </Pie>
                <Tooltip formatter={(value) => formatMoney(Number(value))} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <p className="empty">No matching expenses to visualize.</p>}
        </article>
        <article className="card">
          <h2>Monthly trends</h2>
          {data.monthly.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.monthly}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => axisFormatter.format(Number(value) / 100)} />
                <Tooltip formatter={(value) => formatMoney(Number(value))} />
                <Legend />
                <Bar dataKey="income" fill="#0f9f75" radius={[5, 5, 0, 0]} />
                <Bar dataKey="expenses" fill="#e65b55" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="empty">No matching transactions for monthly trends.</p>}
        </article>
      </section>
      <section className="card">
        <h2>Recent transactions</h2>
        {recent.length ? (
          <div className="transaction-list">
            {recent.map((item) => (
              <div key={item._id}>
                <span>
                  <b>{item.category}</b>
                  <small>
                    {formatDate(item.date)}
                    {item.note ? ` · ${item.note}` : ''}
                  </small>
                </span>
                <strong className={item.type}>
                  {item.type === 'income' ? '+' : '-'}
                  {formatMoney(item.amountInMinorUnits)}
                </strong>
              </div>
            ))}
          </div>
        ) : <p className="empty">No transactions match the current filters.</p>}
      </section>
    </div>
  );
}
