import {
  ArrowLeftRight,
  LayoutGrid,
  MessageSquare,
  Send,
  TrendingUp,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import './MobileNavigation.css';

const MOBILE_TABS = [
  { to: '/dashboard', label: 'Home', icon: LayoutGrid },
  { to: '/transactions', label: 'Activity', icon: ArrowLeftRight },
  { to: '/investments', label: 'Invest', icon: TrendingUp },
  { to: '/transfer', label: 'Transfer', icon: Send },
  { to: '/chat', label: 'Assist', icon: MessageSquare },
];

export function MobileNavigation() {
  return (
    <nav className="nova-mobile-nav mobile-only" aria-label="Mobile bottom navigation">
      <ul>
        {MOBILE_TABS.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              className={({ isActive }) =>
                `nova-mobile-nav-link ${isActive ? 'is-active' : ''}`
              }
            >
              <Icon size={20} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
