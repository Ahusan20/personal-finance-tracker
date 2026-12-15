import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import { Budgets } from './Budgets';

vi.mock('../api/client', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
  errorMessage: () => 'Request failed',
}));

describe('Budgets', () => {
  beforeEach(() => {
    vi.mocked(api.get).mockResolvedValue({ data: { budgets: [] } });
    vi.mocked(api.post).mockResolvedValue({ data: {} });
  });

  it('saves a monthly budget in minor units', async () => {
    const user = userEvent.setup();
    render(<Budgets />);
    await waitFor(() => expect(api.get).toHaveBeenCalled());

    await user.type(screen.getByLabelText('Monthly limit'), '100');
    await user.click(screen.getByRole('button', { name: 'Save budget' }));

    await waitFor(() => expect(api.post).toHaveBeenCalled());
    expect(api.post).toHaveBeenCalledWith('/budgets', {
      category: 'Food',
      amountInMinorUnits: 10_000,
      month: new Date().toISOString().slice(0, 7),
    });
  });
});
