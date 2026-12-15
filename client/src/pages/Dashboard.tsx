import { useEffect, useState } from 'react';
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { api, errorMessage } from '../api/client';
import type { DashboardData, Transaction } from '../types';

const colors = ['#0f9f75', '#f28b7d', '#f4b860', '#4f76d4', '#2aa5a1', '#8a9d96'];
const formatMoney = (value: number) => new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
}).format(value / 100);

export function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [recent, setRecent] = useState<Transaction[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get<DashboardData>('/transactions/dashboard'),
      api.get<{ items: Transaction[] }>('/transactions?limit=5'),
    ]).then(([summary, transactions]) => {
      setData(summary.data);
      setRecent(transactions.data.items);
    }).catch((reason) => setError(errorMessage(reason)));
  }, []);

  if (error) return <div className="page error">{error}</div>;
  if (!data) return <div className="page loading">Loading dashboard...</div>;

  return (
    <div className="page">
      <header className="page-header">
        <div><p>Overview</p><h1>Financial dashboard</h1></div>
      </header>
      <section className="stats">
        <article><span>Total income</span><strong>{formatMoney(data.income)}</strong></article>
        <article><span>Total expenses</span><strong>{formatMoney(data.expenses)}</strong></article>
        <article><span>Current balance</span><strong>{formatMoney(data.balance)}</strong></article>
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
          ) : <p className="empty">Add an expense to see your breakdown.</p>}
        </article>
        <article className="card">
          <h2>Monthly trends</h2>
          {data.monthly.length ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={data.monthly}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(value) => `$${value / 100}`} />
                <Tooltip formatter={(value) => formatMoney(Number(value))} />
                <Legend />
                <Bar dataKey="income" fill="#0f9f75" radius={[5, 5, 0, 0]} />
                <Bar dataKey="expenses" fill="#e65b55" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="empty">Add transactions to see monthly trends.</p>}
        </article>
      </section>
      <section className="card">
        <h2>Recent transactions</h2>
        {recent.length ? (
          <div className="transaction-list">
            {recent.map((item) => (
              <div key={item._id}>
                <span><b>{item.category}</b><small>{new Date(item.date).toLocaleDateString()}</small></span>
                <strong className={item.type}>{item.type === 'income' ? '+' : '-'}{formatMoney(item.amountInMinorUnits)}</strong>
              </div>
            ))}
          </div>
        ) : <p className="empty">No transactions yet.</p>}
      </section>
    </div>
  );
}
