import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import { ResetPasswordPage } from './ResetPasswordPage';

vi.mock('../api/client', () => ({
  api: {
    post: vi.fn(),
  },
  errorMessage: () => 'Unable to reach the server.',
}));

describe('ResetPasswordPage', () => {
  it('submits the reset token and new password', async () => {
    const user = userEvent.setup();
    vi.mocked(api.post).mockResolvedValue({ data: {} });

    render(
      <MemoryRouter initialEntries={['/reset-password/reset-token']}>
        <Routes>
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          <Route path="/login" element={<div>Login</div>} />
        </Routes>
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText('New password'), 'new-password123');
    await user.type(screen.getByLabelText('Confirm password'), 'new-password123');
    await user.click(screen.getByRole('button', { name: 'Reset password' }));

    await waitFor(() => expect(api.post).toHaveBeenCalled());
    expect(api.post).toHaveBeenCalledWith('/auth/reset-password', {
      token: 'reset-token',
      password: 'new-password123',
    });
    expect(await screen.findByText('Login')).toBeInTheDocument();
  });
});
