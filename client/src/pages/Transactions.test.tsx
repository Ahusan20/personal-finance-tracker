import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import { Transactions } from './Transactions';

vi.mock('../api/client', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
  errorMessage: () => 'Request failed',
}));

describe('Transactions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders recurring panel once regardless of transaction count and shows date and note', async () => {
    vi.mocked(api.get).mockImplementation(async (url: string) => {
      if (url === '/recurring') {
        return { data: { recurring: [] } };
      }
      return {
        data: {
          items: [
            {
              _id: 'tx-1',
              type: 'expense',
              amountInMinorUnits: 2550,
              category: 'Food',
              note: 'Weekly groceries',
              date: '2026-12-10T12:00:00.000Z',
            },
            {
              _id: 'tx-2',
              type: 'income',
              amountInMinorUnits: 100000,
              category: 'Salary',
              note: '',
              date: '2026-12-01T12:00:00.000Z',
            },
          ],
          pagination: { page: 1, limit: 20, total: 2, totalPages: 1 },
        },
      };
    });

    const user = userEvent.setup();
    render(<Transactions />);

    await waitFor(() => {
      expect(screen.getByText('Weekly groceries', { exact: false })).toBeInTheDocument();
    });

    expect(screen.getAllByRole('heading', { name: 'Recurring transactions' })).toHaveLength(1);
    expect(screen.getByText(/Dec 10, 2026/)).toBeInTheDocument();
    expect(screen.getByText(/Weekly groceries/)).toBeInTheDocument();

    const filterRegion = screen.getByRole('region', { name: 'Transaction filters' });
    await user.selectOptions(within(filterRegion).getByLabelText('Category'), 'Food');
    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith(
        expect.stringContaining('category=Food'),
      );
    });
  });

  it('renders recurring panel when there are zero transactions', async () => {
    vi.mocked(api.get).mockImplementation(async (url: string) => {
      if (url === '/recurring') {
        return { data: { recurring: [] } };
      }
      return {
        data: {
          items: [],
          pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
        },
      };
    });

    render(<Transactions />);

    await waitFor(() => {
      expect(screen.getByText('No transactions match this filter.')).toBeInTheDocument();
    });
    expect(screen.getAllByRole('heading', { name: 'Recurring transactions' })).toHaveLength(1);
  });
});
