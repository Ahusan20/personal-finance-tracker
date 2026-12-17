import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../context/auth-context';
import { ThemeProvider } from '../context/ThemeContext';
import { AppShell } from './AppShell';

describe('AppShell', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
  });

  it('toggles the mobile account menu so logout remains accessible', async () => {
    const user = userEvent.setup();
    const logout = vi.fn().mockResolvedValue(undefined);

    render(
      <ThemeProvider>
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
            logout,
            setMonthlyReportEnabled: vi.fn(),
          }}
        >
          <MemoryRouter initialEntries={['/dashboard']}>
            <Routes>
              <Route element={<AppShell />}>
                <Route path="/dashboard" element={<div>Dash</div>} />
              </Route>
              <Route path="/login" element={<div>Login</div>} />
            </Routes>
          </MemoryRouter>
        </AuthContext.Provider>
      </ThemeProvider>,
    );

    const toggle = screen.getByRole('button', { name: 'Open account menu' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggle);
    expect(screen.getByRole('button', { name: 'Close account menu' })).toHaveAttribute('aria-expanded', 'true');

    await user.click(screen.getByRole('button', { name: /Logout/i }));
    expect(logout).toHaveBeenCalledTimes(1);
  });
});
