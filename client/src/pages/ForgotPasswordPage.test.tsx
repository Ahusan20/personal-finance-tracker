import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import { ForgotPasswordPage } from './ForgotPasswordPage';

vi.mock('../api/client', () => ({
  api: {
    post: vi.fn(),
  },
  errorMessage: () => 'Unable to reach the server.',
}));

describe('ForgotPasswordPage', () => {
  it('requests a password reset link', async () => {
    const user = userEvent.setup();
    vi.mocked(api.post).mockResolvedValue({ data: {} });

    render(
      <MemoryRouter>
        <ForgotPasswordPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.click(screen.getByRole('button', { name: 'Send reset link' }));

    await waitFor(() => expect(api.post).toHaveBeenCalled());
    expect(api.post).toHaveBeenCalledWith('/auth/forgot-password', {
      email: 'test@example.com',
    });
    expect(screen.getByRole('status')).toHaveTextContent('If an account exists');
  });
});
