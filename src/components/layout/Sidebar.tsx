import {
  ArrowLeftRight,
  LayoutGrid,
  LogOut,
  MessageSquare,
  Send,
  TrendingUp,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import './Sidebar.css';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutGrid },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/investments', label: 'Investments', icon: TrendingUp },
  { to: '/transfer', label: 'Transfer', icon: Send },
  { to: '/chat', label: 'Assist', icon: MessageSquare },
];

export function Sidebar() {
  const { signOut } = useAuth();
  const { openPanel, hasActiveCustomizations } = useAccessibility();
  const navigate = useNavigate();

  const handleSignOut = () => {
    signOut();
    navigate('/', { replace: true });
  };

  return (
    <aside className="nova-sidebar desktop-only" aria-label="Primary sidebar">
      <div className="nova-sidebar-brand">
        <NavLink to="/dashboard" className="nova-brand-link">
          <span className="nova-brand-mark">NOVA</span>
          <span className="nova-brand-slash" aria-hidden="true">
            /
          </span>
          <span className="nova-brand-sub">Bank</span>
        </NavLink>
        <p className="nova-brand-tagline">Canadian Digital Banking</p>
      </div>

      <nav className="nova-sidebar-nav" aria-label="Main navigation">
        <ul>
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `nova-sidebar-link ${isActive ? 'is-active' : ''}`
                }
              >
                <Icon size={18} aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="nova-sidebar-footer">
        <div className="nova-sidebar-demo-note">
          <span>Educational prototype</span>
          <span className="nova-sidebar-demo-sub">Simulated Canadian CAD data</span>
        </div>

        <button
          type="button"
          className="nova-sidebar-action"
          onClick={openPanel}
        >
          <span className="nova-aa-badge" aria-hidden="true">
            Aa
          </span>
          <span>
            Accessibility{hasActiveCustomizations ? ' (On)' : ''}
          </span>
        </button>

        <button
          type="button"
          className="nova-sidebar-action nova-sidebar-signout"
          onClick={handleSignOut}
        >
          <LogOut size={16} aria-hidden="true" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
