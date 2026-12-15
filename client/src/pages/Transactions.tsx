import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api, errorMessage } from '../api/client';
import { TransactionForm } from '../components/TransactionForm';
import { RecurringPanel } from '../components/RecurringPanel';
import type { Transaction, TransactionType } from '../types';

type Input = {
  type: TransactionType;
  amountInMinorUnits: number;
  category: string;
  note: string;
  date: string;
};

export function Transactions() {
  const [items, setItems] = useState<Transaction[]>([]);
  const [editing, setEditing] = useState<Transaction>();
  const [filter, setFilter] = useState<'all' | TransactionType>('all');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const response = await api.get<{ items: Transaction[] }>(
        `/transactions?limit=100${filter === 'all' ? '' : `&type=${filter}`}`,
      );
      setItems(response.data.items);
      setError('');
    } catch (reason) {
      setError(errorMessage(reason));
    }
  }, [filter]);

  useEffect(() => {
    // Data loading intentionally updates state after an asynchronous request.
    // oxlint-disable-next-line react/set-state-in-effect
    void load();
  }, [load]);

  const save = async (input: Input) => {
    try {
      if (editing) await api.patch(`/transactions/${editing._id}`, input);
      else await api.post('/transactions', input);
      toast.success(editing ? 'Transaction updated' : 'Transaction added');
      setEditing(undefined);
      await load();
    } catch (reason) {
      toast.error(errorMessage(reason));
      throw reason;
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await api.delete(`/transactions/${id}`);
      toast.success('Transaction deleted');
      await load();
    } catch (reason) {
      toast.error(errorMessage(reason));
    }
  };

  const downloadExport = async (format: 'csv' | 'pdf') => {
    try {
      const response = await api.get(`/transactions/export.${format}`, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.download = `pennywise-transactions.${format}`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success(`${format.toUpperCase()} export ready`);
    } catch (reason) {
      toast.error(errorMessage(reason));
    }
  };

  return (
    <div className="page">
      <header className="page-header">
        <div><p>Manage money</p><h1>Transactions</h1></div>
        <select value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)}>
          <option value="all">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expenses</option>
        </select>
        <div className="export-actions">
          <button type="button" onClick={() => void downloadExport('csv')}>Export CSV</button>
          <button type="button" onClick={() => void downloadExport('pdf')}>Export PDF</button>
        </div>
      </header>
      <div className="transaction-layout">
        <section className="card">
          <h2>{editing ? 'Edit transaction' : 'Add transaction'}</h2>
          <TransactionForm initial={editing} onSubmit={save} />
          {editing && <button className="text-button" onClick={() => setEditing(undefined)}>Cancel edit</button>}
        </section>
        <section className="card">
          <h2>History</h2>
          {error && <div className="error">{error}</div>}
          {items.length ? (
            <div className="transaction-list">
              {items.map((item) => (
                <div key={item._id}>
                  <span><b>{item.category}</b><small>{item.note || new Date(item.date).toLocaleDateString()}</small></span>
                  <strong className={item.type}>{item.type === 'income' ? '+' : '-'}${(item.amountInMinorUnits / 100).toFixed(2)}</strong>
                  <div className="row-actions">
                    <button onClick={() => setEditing(item)}>Edit</button>
                    <button onClick={() => void remove(item._id)}>Delete</button>
                  </div>
                  <div className="recurring-section">
                    <RecurringPanel />
                  </div>
                </div>
              ))}
            </div>
          ) : <p className="empty">No transactions match this filter.</p>}
        </section>
      </div>
    </div>
  );
}
