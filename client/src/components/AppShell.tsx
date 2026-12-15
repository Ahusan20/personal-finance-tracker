import {
  LogOut,
  LayoutDashboard,
  MessageSquareText,
  Monitor,
  Moon,
  ReceiptText,
  Sun,
  WalletCards,
} from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { useTheme } from '../context/useTheme';
import { PwaInstallButton } from './PwaInstallButton';

export function AppShell() {
  const { user, logout, setMonthlyReportEnabled } = useAuth();
  const { mode, setMode } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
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
        <div>
          <div className="brand">
            <img src="/pennywise-icon.svg" alt="" />
            <span>Pennywise</span>
          </div>
          <nav aria-label="Main navigation">
            <NavLink to="/dashboard"><LayoutDashboard size={18} /> Dashboard</NavLink>
            <NavLink to="/transactions"><ReceiptText size={18} /> Transactions</NavLink>
            <NavLink to="/budgets"><WalletCards size={18} /> Budgets</NavLink>
            <NavLink to="/contact"><MessageSquareText size={18} /> Contact us</NavLink>
          </nav>
        </div>
        <div className="sidebar-user">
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
          <button type="button" onClick={() => void handleLogout()}><LogOut size={17} /> Logout</button>
        </div>
      </aside>
      <main><Outlet /></main>
    </div>
  );
}
