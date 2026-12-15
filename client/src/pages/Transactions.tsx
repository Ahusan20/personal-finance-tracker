import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { api, errorMessage } from '../api/client';
import { RecurringPanel } from '../components/RecurringPanel';
import { TransactionFilters } from '../components/TransactionFilters';
import { TransactionForm } from '../components/TransactionForm';
import type { Transaction, TransactionType } from '../types';
import {
  buildTransactionQueryString,
  defaultTransactionFilters,
  formatDate,
  formatMoney,
  type TransactionFilterState,
} from '../utils/finance';

type Input = {
  type: TransactionType;
  amountInMinorUnits: number;
  category: string;
  note: string;
  date: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export function Transactions() {
  const [items, setItems] = useState<Transaction[]>([]);
  const [editing, setEditing] = useState<Transaction>();
  const [filters, setFilters] = useState<TransactionFilterState>(
    defaultTransactionFilters,
  );
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const query = buildTransactionQueryString(filters, { page, limit: 20 });
      const response = await api.get<{
        items: Transaction[];
        pagination?: Pagination;
      }>(`/transactions${query}`);
      const nextItems = response.data.items;
      if (nextItems.length === 0 && page > 1) {
        setPage((current) => Math.max(1, current - 1));
        return;
      }
      setItems(nextItems);
      setPagination(
        response.data.pagination ?? {
          page,
          limit: 20,
          total: nextItems.length,
          totalPages: nextItems.length > 0 ? 1 : 0,
        },
      );
      setError('');
    } catch (reason) {
      setError(errorMessage(reason));
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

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
      const query = buildTransactionQueryString(filters);
      const response = await api.get(`/transactions/export.${format}${query}`, {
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
        <div className="export-actions">
          <button type="button" onClick={() => void downloadExport('csv')}>Export CSV</button>
          <button type="button" onClick={() => void downloadExport('pdf')}>Export PDF</button>
        </div>
      </header>
      <TransactionFilters
        filters={filters}
        showSort
        onChange={(next) => {
          setFilters(next);
          setPage(1);
        }}
        onReset={() => {
          setFilters(defaultTransactionFilters);
          setPage(1);
        }}
      />
      <div className="transaction-layout">
        <section className="card">
          <h2>{editing ? 'Edit transaction' : 'Add transaction'}</h2>
          <TransactionForm initial={editing} onSubmit={save} />
          {editing && (
            <button
              type="button"
              className="text-button"
              onClick={() => setEditing(undefined)}
            >
              Cancel edit
            </button>
          )}
        </section>
        <section className="card">
          <div className="card-title-row">
            <h2>History</h2>
            {pagination.total > 0 && (
              <span className="record-count">{pagination.total} total</span>
            )}
          </div>
          {error && <div className="error">{error}</div>}
          {loading ? (
            <div className="loading">Loading transactions...</div>
          ) : items.length ? (
            <>
              <div className="transaction-list">
                {items.map((item) => (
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
                    <div className="row-actions">
                      <button type="button" onClick={() => setEditing(item)}>Edit</button>
                      <button type="button" onClick={() => void remove(item._id)}>Delete</button>
                    </div>
                  </div>
                ))}
              </div>
              {pagination.totalPages > 1 && (
                <div className="pagination">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                  >
                    Previous
                  </button>
                  <span>
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() =>
                      setPage((current) => Math.min(pagination.totalPages, current + 1))
                    }
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : <p className="empty">No transactions match this filter.</p>}
        </section>
      </div>
      <div className="recurring-section">
        <RecurringPanel />
      </div>
    </div>
  );
}
