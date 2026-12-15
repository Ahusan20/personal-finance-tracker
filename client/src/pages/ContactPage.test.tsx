import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { api } from '../api/client';
import { ContactPage } from './ContactPage';

vi.mock('../api/client', () => ({
  api: {
    post: vi.fn(),
  },
  errorMessage: () => 'Unable to reach the server.',
}));

describe('ContactPage', () => {
  it('submits a valid contact message', async () => {
    const user = userEvent.setup();
    vi.mocked(api.post).mockResolvedValue({
      data: { message: 'Your message has been received.' },
    });

    render(
      <MemoryRouter>
        <ContactPage />
      </MemoryRouter>,
    );

    await user.type(screen.getByLabelText('Name'), 'Test User');
    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.type(screen.getByLabelText('Subject'), 'Budget question');
    await user.type(screen.getByLabelText('Message'), 'How do monthly budgets work?');
    await user.click(screen.getByRole('button', { name: 'Send message' }));

    await waitFor(() => expect(api.post).toHaveBeenCalled());
    expect(api.post).toHaveBeenCalledWith('/contact', {
      name: 'Test User',
      email: 'test@example.com',
      subject: 'Budget question',
      message: 'How do monthly budgets work?',
      website: '',
    });
    expect(screen.getByRole('status')).toHaveTextContent('received');
  });
});
