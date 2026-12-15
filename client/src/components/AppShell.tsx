import {
  LogOut,
  LayoutDashboard,
  MessageSquareText,
  ReceiptText,
  WalletCards,
} from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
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
          <button type="button" onClick={() => void handleLogout()}><LogOut size={17} /> Logout</button>
        </div>
      </aside>
      <main><Outlet /></main>
    </div>
  );
}
