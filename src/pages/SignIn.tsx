import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import { Navigate, useNavigate } from 'react-router-dom';
import { AccessibilityPanel } from '../components/accessibility/AccessibilityPanel';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { useAccessibility } from '../context/AccessibilityContext';
import { useAuth } from '../context/AuthContext';
import './SignIn.css';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function SignIn() {
  const { isAuthenticated, signIn } = useAuth();
  const { openPanel, resetPreferences, hasActiveCustomizations } = useAccessibility();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [formError, setFormError] = useState('');

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [openAccountOpen, setOpenAccountOpen] = useState(false);

  useEffect(() => {
    document.title = 'Sign in | NOVA Bank';
  }, []);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    let hasError = false;

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setEmailError('Email address is required.');
      hasError = true;
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setEmailError('Enter a valid email address (e.g. alex.morgan@example.ca).');
      hasError = true;
    } else {
      setEmailError('');
    }

    if (!password) {
      setPasswordError('Password is required.');
      hasError = true;
    } else {
      setPasswordError('');
    }

    if (hasError) {
      setFormError('');
      return;
    }

    const result = signIn(trimmedEmail, password, rememberMe);
    if (!result.ok) {
      setFormError(result.error ?? 'Unable to sign in.');
      return;
    }

    navigate('/dashboard', { replace: true });
  };

  const fillDemoCredentials = () => {
    setEmail('alex.morgan@example.ca');
    setPassword('Demo1234');
    setEmailError('');
    setPasswordError('');
    setFormError('');
  };

  return (
    <div className="signin-page">
      <a href="#signin-main" className="skip-link">
        Skip to sign-in form
      </a>

      {/* Mobile Header matching M01 */}
      <header className="signin-mobile-header mobile-only">
        <div className="signin-mobile-brand">
          <span className="signin-brand-bold">NOVA</span>
          <span className="signin-brand-muted" aria-hidden="true">
            /
          </span>
          <span className="signin-brand-muted">Bank</span>
        </div>
        <button
          type="button"
          className={`nova-mobile-aa-btn ${hasActiveCustomizations ? 'is-active' : ''}`}
          onClick={openPanel}
          aria-label="Aa — Open accessible banking settings"
        >
          Aa
        </button>
      </header>

      <div className="signin-split">
        {/* Desktop Left Dark Navy Branding Section (D01) */}
        <section className="signin-brand-panel desktop-only" aria-label="NOVA Bank overview">
          <div className="signin-brand-top">
            <div className="signin-brand-logo">
              <span className="signin-logo-bold">NOVA</span>
              <span className="signin-logo-muted" aria-hidden="true">
                /
              </span>
              <span className="signin-logo-muted">Bank</span>
            </div>
            <p className="signin-logo-sub">Canadian Digital Banking</p>
          </div>

          <div className="signin-hero-content">
            <h2 className="signin-hero-title">
              Your money.
              <br />
              More possibility.
            </h2>
            <p className="signin-hero-desc">
              Everyday banking, clear spending insights, and simulated Interac e-Transfers built for modern Canadian banking.
            </p>

            {/* HTML/CSS Purple NOVA Debit Card */}
            <figure
              className="nova-debit-card"
              aria-label="Illustration of a purple NOVA Visa debit card ending in 4821"
            >
              <div className="nova-debit-card-top">
                <span className="nova-debit-wordmark">NOVA</span>
                <Wifi size={20} className="nova-debit-contactless" aria-hidden="true" />
              </div>
              <div className="nova-debit-number tabular-nums">
                •••• &nbsp;•••• &nbsp;•••• &nbsp;4821
              </div>
              <div className="nova-debit-card-bottom">
                <span>ALEX MORGAN</span>
                <span className="nova-debit-network">VISA</span>
              </div>
            </figure>

            <ul className="signin-highlights">
              <li>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>CDIC-style simulated deposit protection overview</span>
              </li>
              <li>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Zero-fee Interac e-Transfer® educational simulation</span>
              </li>
              <li>
                <CheckCircle2 size={16} aria-hidden="true" />
                <span>Accessible banking controls built for every screen</span>
              </li>
            </ul>
          </div>

          <p className="signin-brand-footer">
            INFO-3130 Educational Banking Prototype · Simulated Canadian CAD data only
          </p>
        </section>

        {/* Sign-In Form Section (D01 Right / M01 Main) */}
        <main id="signin-main" className="signin-form-panel" tabIndex={-1}>
          <div className="signin-form-container">
            <p className="eyebrow eyebrow-primary signin-eyebrow">
              YOUR NEXT CHAPTER STARTS HERE
            </p>
            <h1 className="signin-heading">Welcome back.</h1>
            <p className="signin-subheading">Sign in to your NOVA Bank account.</p>

            {/* Clear Demo Credentials Hint */}
            <div className="signin-demo-hint" role="note" aria-label="Demo sign-in credentials">
              <div>
                <strong>Demo credentials (educational prototype):</strong>
                <div className="signin-demo-creds">
                  <span>Email: <code>alex.morgan@example.ca</code></span>
                  <span>Password: <code>Demo1234</code></span>
                </div>
              </div>
              <Button variant="secondary" size="sm" onClick={fillDemoCredentials}>
                Fill demo
              </Button>
            </div>

            {formError && (
              <div className="alert-banner alert-banner-error" role="alert">
                <AlertCircle size={18} aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="signin-form">
              <div className="field-group">
                <label htmlFor="signin-email" className="field-label">
                  Email address
                </label>
                <input
                  id="signin-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  className="field-control"
                  placeholder="alex.morgan@example.ca"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError('');
                  }}
                  aria-invalid={Boolean(emailError)}
                  aria-describedby={emailError ? 'signin-email-error' : undefined}
                />
                {emailError && (
                  <p id="signin-email-error" className="field-error" role="alert">
                    {emailError}
                  </p>
                )}
              </div>

              <div className="field-group">
                <label htmlFor="signin-password" className="field-label">
                  Password
                </label>
                <input
                  id="signin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  className="field-control"
                  placeholder="Enter your demo password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError('');
                  }}
                  aria-invalid={Boolean(passwordError)}
                  aria-describedby={passwordError ? 'signin-password-error' : undefined}
                />
                {passwordError && (
                  <p id="signin-password-error" className="field-error" role="alert">
                    {passwordError}
                  </p>
                )}
              </div>

              <label className="signin-checkbox-row">
                <input
                  type="checkbox"
                  checked={showPassword}
                  onChange={(e) => setShowPassword(e.target.checked)}
                />
                <span>Show password</span>
              </label>

              <div className="signin-remember-row">
                <label className="signin-checkbox-row">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  className="signin-text-link"
                  onClick={() => {
                    setForgotEmail(email);
                    setForgotSent(false);
                    setForgotOpen(true);
                  }}
                >
                  Forgot password?
                </button>
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth>
                Sign in securely
              </Button>
            </form>

            <p className="signin-security-note">
              <Lock size={14} aria-hidden="true" />
              <span>Protected with encryption and two-step verification.</span>
            </p>

            <div className="signin-open-account-row">
              <span>New to NOVA?</span>
              <button
                type="button"
                className="signin-text-link"
                onClick={() => setOpenAccountOpen(true)}
              >
                Open an account <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>

            {/* Accessible Banking Section matching D01 / M01 */}
            <div className="signin-a11y-card">
              <button
                type="button"
                className="signin-a11y-trigger"
                onClick={openPanel}
              >
                <span className="signin-a11y-badge" aria-hidden="true">
                  Aa
                </span>
                <span className="signin-a11y-copy">
                  <strong>Accessible banking</strong>
                  <span>Larger text. High-contrast colours.</span>
                </span>
              </button>
              <button
                type="button"
                className="signin-text-link signin-reset-display"
                onClick={resetPreferences}
              >
                Standard display
              </button>
            </div>

            <p className="signin-edu-disclaimer">
              <ShieldCheck size={14} aria-hidden="true" />
              <span>
                Educational UI prototype for INFO-3130. All balances and transactions are simulated; never enter real banking credentials.
              </span>
            </p>
          </div>
        </main>
      </div>

      {/* Simulated Forgot Password Dialog */}
      <Modal
        isOpen={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Reset demo password"
        subtitle="Educational simulation — no email is actually sent."
      >
        {!forgotSent ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setForgotSent(true);
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
          >
            <div className="field-group">
              <label htmlFor="forgot-email" className="field-label">
                Account email address
              </label>
              <input
                id="forgot-email"
                type="email"
                className="field-control"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="alex.morgan@example.ca"
                required
              />
            </div>
            <div className="alert-banner alert-banner-info">
              <span>
                For this demo prototype, use <strong>alex.morgan@example.ca</strong> and password <strong>Demo1234</strong>.
              </span>
            </div>
            <Button type="submit" fullWidth>
              Send simulated reset instructions
            </Button>
          </form>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="alert-banner alert-banner-success" role="status">
              <span>
                Simulated reset confirmation generated for{' '}
                <strong>{forgotEmail || 'alex.morgan@example.ca'}</strong>. Return to sign in using demo password <strong>Demo1234</strong>.
              </span>
            </div>
            <Button onClick={() => setForgotOpen(false)} fullWidth>
              Back to sign in
            </Button>
          </div>
        )}
      </Modal>

      {/* Open Account Info Dialog */}
      <Modal
        isOpen={openAccountOpen}
        onClose={() => setOpenAccountOpen(false)}
        title="Open a NOVA Bank account"
        subtitle="Academic UI Prototype Information"
      >
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-secondary)' }}>
          NOVA Bank is an educational front-end interface built for{' '}
          <strong>INFO-3130 – The Emerging Interface</strong>. New account applications are disabled in this demo.
        </p>
        <div className="alert-banner alert-banner-info">
          <span>
            To explore all six pages immediately, sign in with the preconfigured demo profile:{' '}
            <strong>alex.morgan@example.ca</strong> / <strong>Demo1234</strong>.
          </span>
        </div>
        <Button
          onClick={() => {
            fillDemoCredentials();
            setOpenAccountOpen(false);
          }}
          fullWidth
        >
          Fill demo credentials & continue
        </Button>
      </Modal>

      <AccessibilityPanel />
    </div>
  );
}
