import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import { AuthContext } from '../context/auth-context';
import { Dashboard } from './Dashboard';

vi.mock('../api/client', () => ({
  api: {
    get: vi.fn(),
  },
  errorMessage: () => 'Request failed',
}));

describe('Dashboard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(api.get).mockImplementation(async (url: string) => {
      if (url.startsWith('/transactions/dashboard')) {
        return {
          data: {
            income: 50_000,
            expenses: 12_000,
            balance: 38_000,
            categoryExpenses: [{ name: 'Food', value: 12_000 }],
            monthly: [{ month: '2026-12', income: 50_000, expenses: 12_000 }],
          },
        };
      }
      return {
        data: {
          items: [
            {
              _id: 'tx-1',
              type: 'expense',
              amountInMinorUnits: 12_000,
              category: 'Food',
              note: 'Groceries',
              date: '2026-12-10T12:00:00.000Z',
            },
          ],
        },
      };
    });
  });

  it('greets the user, shows stats cards, and updates filters', async () => {
    const user = userEvent.setup();
    render(
      <AuthContext.Provider
        value={{
          user: {
            id: 'u1',
            name: 'Ahusan',
            email: 'ahusan@example.com',
            monthlyReportEnabled: true,
          },
          loading: false,
          login: vi.fn(),
          register: vi.fn(),
          googleLogin: vi.fn(),
          logout: vi.fn(),
          setMonthlyReportEnabled: vi.fn(),
        }}
      >
        <Dashboard />
      </AuthContext.Provider>,
    );

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Welcome back, Ahusan' })).toBeInTheDocument();
    });

    expect(screen.getByText('$500.00')).toBeInTheDocument();
    expect(screen.getByText('$120.00')).toBeInTheDocument();
    expect(screen.getByText('$380.00')).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Category'), 'Food');
    await waitFor(() => {
      expect(api.get).toHaveBeenCalledWith('/transactions/dashboard?category=Food');
    });
  });
});
