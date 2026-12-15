import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import { RecurringPanel } from './RecurringPanel';

vi.mock('../api/client', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
  errorMessage: () => 'Request failed',
}));

describe('RecurringPanel', () => {
  beforeEach(() => {
    vi.mocked(api.get).mockResolvedValue({ data: { recurring: [] } });
    vi.mocked(api.post).mockResolvedValue({ data: {} });
  });

  it('adds a monthly recurring transaction', async () => {
    const user = userEvent.setup();
    render(<RecurringPanel />);
    await waitFor(() => expect(api.get).toHaveBeenCalled());

    await user.type(screen.getByLabelText('Amount'), '25');
    await user.click(screen.getByRole('button', { name: 'Add recurring transaction' }));

    await waitFor(() => expect(api.post).toHaveBeenCalled());
    expect(api.post).toHaveBeenCalledWith('/recurring', expect.objectContaining({
      type: 'expense',
      amountInMinorUnits: 2500,
      category: 'Food',
      frequency: 'monthly',
    }));
  });
});
