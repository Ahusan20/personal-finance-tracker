import {
  LogOut,
  LayoutDashboard,
  Menu,
  MessageSquareText,
  Monitor,
  Moon,
  ReceiptText,
  Sun,
  WalletCards,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useTheme } from '../context/useTheme';
import { PwaInstallButton } from './PwaInstallButton';

export function AppShell() {
  const { user, logout, setMonthlyReportEnabled } = useAuth();
  const { mode, setMode } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/login');
  };

  const cycleTheme = () => {
    const next = mode === 'system' ? 'light' : mode === 'light' ? 'dark' : 'system';
    setMode(next);
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-top">
          <div className="brand">
            <img src="/pennywise-icon.svg" alt="" />
            <span>Pennywise</span>
          </div>
          <nav aria-label="Main navigation">
            <NavLink to="/dashboard" aria-label="Dashboard" onClick={() => setMenuOpen(false)}>
              <LayoutDashboard size={18} /> <span>Dashboard</span>
            </NavLink>
            <NavLink to="/transactions" aria-label="Transactions" onClick={() => setMenuOpen(false)}>
              <ReceiptText size={18} /> <span>Transactions</span>
            </NavLink>
            <NavLink to="/budgets" aria-label="Budgets" onClick={() => setMenuOpen(false)}>
              <WalletCards size={18} /> <span>Budgets</span>
            </NavLink>
            <NavLink to="/contact" aria-label="Contact us" onClick={() => setMenuOpen(false)}>
              <MessageSquareText size={18} /> <span>Contact us</span>
            </NavLink>
          </nav>
          <button
            className="mobile-menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close account menu' : 'Open account menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        <div className={`sidebar-user ${menuOpen ? 'open' : ''}`}>
          <span>{user?.name}</span>
          <PwaInstallButton />
          <label className="report-toggle">
            <input
              type="checkbox"
              checked={user?.monthlyReportEnabled ?? true}
              onChange={(event) => void setMonthlyReportEnabled(event.target.checked)}
            />
            <span>Monthly email report</span>
          </label>
          <button className="theme-button" type="button" onClick={cycleTheme}>
            {mode === 'system' ? <Monitor size={17} /> : mode === 'light' ? <Sun size={17} /> : <Moon size={17} />}
            {mode === 'system' ? 'System theme' : mode === 'light' ? 'Light theme' : 'Dark theme'}
          </button>
          <button type="button" onClick={() => void handleLogout()}>
            <LogOut size={17} /> Logout
          </button>
        </div>
      </aside>
      <main><Outlet /></main>
    </div>
  );
}
