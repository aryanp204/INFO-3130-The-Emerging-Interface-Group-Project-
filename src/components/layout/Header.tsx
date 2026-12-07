import { Globe, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import './Header.css';

interface HeaderProps {
  breadcrumbLabel: string;
}

export function Header({ breadcrumbLabel }: HeaderProps) {
  const { user, toggleLanguage, signOut } = useAuth();
  const { openPanel, hasActiveCustomizations } = useAccessibility();
  const navigate = useNavigate();

  const handleSignOut = () => {
    signOut();
    navigate('/', { replace: true });
  };

  return (
    <header className="nova-header">
      {/* Desktop Top Bar */}
      <div className="nova-header-desktop desktop-only">
        <nav className="nova-breadcrumb" aria-label="Breadcrumb">
          <Link to="/dashboard" className="nova-breadcrumb-root">
            NOVA Bank
          </Link>
          <span className="nova-breadcrumb-sep" aria-hidden="true">
            /
          </span>
          <span className="nova-breadcrumb-current" aria-current="page">
            {breadcrumbLabel}
          </span>
        </nav>

        <div className="nova-header-actions">
          <button
            type="button"
            className="nova-header-chip"
            onClick={toggleLanguage}
            title="Switch display language (English / French)"
          >
            <Globe size={15} aria-hidden="true" />
            <span>{user.language === 'EN' ? 'EN · CA' : 'FR · CA'}</span>
            <span className="sr-only"> — Switch language</span>
          </button>

          <button
            type="button"
            className={`nova-header-aa-btn ${hasActiveCustomizations ? 'is-active' : ''}`}
            onClick={openPanel}
          >
            <span className="nova-aa-pill" aria-hidden="true">
              Aa
            </span>
            <span>Accessible</span>
            <span className="sr-only"> banking settings</span>
          </button>

          <div className="nova-profile-chip" aria-label={`Signed in as ${user.fullName}`}>
            <span className="nova-avatar" aria-hidden="true">
              {user.initials}
            </span>
            <span className="nova-profile-name">{user.fullName}</span>
          </div>
        </div>
      </div>

      {/* Mobile Top Header matching M02–M06 */}
      <div className="nova-header-mobile mobile-only">
        <Link to="/dashboard" className="nova-mobile-brand">
          <span className="nova-mobile-brand-bold">NOVA</span>
          <span className="nova-mobile-brand-slash" aria-hidden="true">
            /
          </span>
          <span className="nova-mobile-brand-sub">Bank</span>
        </Link>

        <div className="nova-mobile-header-actions">
          <button
            type="button"
            className={`nova-mobile-aa-btn ${hasActiveCustomizations ? 'is-active' : ''}`}
            onClick={openPanel}
            aria-label="Aa — Open accessible banking settings"
          >
            Aa
          </button>
          <button
            type="button"
            className="nova-mobile-signout-btn"
            onClick={handleSignOut}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
