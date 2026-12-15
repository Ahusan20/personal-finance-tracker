import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TransactionForm } from './TransactionForm';

describe('TransactionForm', () => {
  it('submits a positive expense in minor units', async () => {
    const submit = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<TransactionForm onSubmit={submit} />);

    await user.type(screen.getByLabelText('Amount'), '12.34');
    await user.selectOptions(screen.getByLabelText('Category'), 'Food');
    await user.click(screen.getByRole('button', { name: 'Add transaction' }));

    await expect(submit).toHaveBeenCalled();
    expect(submit.mock.calls[0][0]).toMatchObject({
      type: 'expense',
      amountInMinorUnits: 1234,
      category: 'Food',
    });
  });
});
