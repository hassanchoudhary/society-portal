import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard, FileText, CreditCard, Receipt, Bell, User, LogOut, Menu, X,
  Users, AlertTriangle, Wallet, PlusCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SOCIETY } from '../config';
import PlotMark from './PlotMark';

const memberNav = [
  { to: '/member', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/member/pay', label: 'Pay installment', icon: CreditCard },
  { to: '/member/payments', label: 'Receipts', icon: Receipt },
  { to: '/member/notices', label: 'Notices', icon: Bell },
  { to: '/member/profile', label: 'My profile', icon: User },
];

const adminNav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/files', label: 'Files', icon: FileText },
  { to: '/admin/files/new', label: 'New booking', icon: PlusCircle },
  { to: '/admin/members', label: 'Members', icon: Users },
  { to: '/admin/payments', label: 'Payments', icon: Wallet },
  { to: '/admin/defaulters', label: 'Defaulters', icon: AlertTriangle },
  { to: '/admin/notices', label: 'Notices', icon: Bell },
];

export default function Layout({ role }) {
  const { member, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const nav = role === 'admin' ? adminNav : memberNav;

  const doLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="shell">
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <PlotMark size={34} />
          <div>
            <strong>{SOCIETY.name}</strong>
            <span>{role === 'admin' ? 'Site office' : 'Member portal'}</span>
          </div>
          <button className="icon-btn sidebar-close" onClick={() => setOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>
        <nav>
          {nav.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={() => setOpen(false)}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="who">
            <span className="avatar">{(role === 'admin' ? 'SO' : member?.name || '?').slice(0, 2).toUpperCase()}</span>
            <div>
              <strong>{role === 'admin' ? 'Site Office' : member?.name}</strong>
              <span>{role === 'admin' ? 'Administrator' : member?.cnic}</span>
            </div>
          </div>
          <button className="logout" onClick={doLogout}>
            <LogOut size={16} /> Log out
          </button>
        </div>
      </aside>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}
      <div className="main">
        <header className="topbar">
          <button className="icon-btn" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <span className="topbar-title">{SOCIETY.name}</span>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
