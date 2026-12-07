import { useState } from 'react';
import { Check, Contrast, Eye, RotateCcw, Sparkles, Type } from 'lucide-react';
import { useAccessibility } from '../../context/AccessibilityContext';
import { useAuth } from '../../context/AuthContext';
import { useBanking } from '../../context/BankingContext';
import { Button } from '../common/Button';
import { Modal } from '../common/Modal';
import './AccessibilityPanel.css';

export function AccessibilityPanel() {
  const {
    preferences,
    isPanelOpen,
    closePanel,
    toggleLargerText,
    toggleHighContrast,
    toggleReducedMotion,
    resetPreferences,
  } = useAccessibility();
  const { isAuthenticated } = useAuth();
  const { resetDemoData } = useBanking();
  const [confirmResetDemo, setConfirmResetDemo] = useState(false);
  const [demoResetMessage, setDemoResetMessage] = useState('');

  const handleClose = () => {
    setConfirmResetDemo(false);
    setDemoResetMessage('');
    closePanel();
  };

  return (
    <Modal
      isOpen={isPanelOpen}
      onClose={handleClose}
      title="Accessible banking mode"
      subtitle="Customize display readability and motion preferences across NOVA Bank."
      maxWidth={500}
    >
      <div className="a11y-options-list">
        <button
          type="button"
          className={`a11y-option-card ${preferences.largerText ? 'is-active' : ''}`}
          aria-pressed={preferences.largerText}
          onClick={toggleLargerText}
        >
          <span className="a11y-option-icon" aria-hidden="true">
            <Type size={20} />
          </span>
          <span className="a11y-option-text">
            <strong>Larger text</strong>
            <span>Increases base font size across cards, tables, and forms.</span>
          </span>
          <span className="a11y-option-status" aria-hidden="true">
            {preferences.largerText ? <Check size={18} /> : 'Off'}
          </span>
        </button>

        <button
          type="button"
          className={`a11y-option-card ${preferences.highContrast ? 'is-active' : ''}`}
          aria-pressed={preferences.highContrast}
          onClick={toggleHighContrast}
        >
          <span className="a11y-option-icon" aria-hidden="true">
            <Contrast size={20} />
          </span>
          <span className="a11y-option-text">
            <strong>High contrast colours</strong>
            <span>Strengthens text contrast, borders, and focus outlines.</span>
          </span>
          <span className="a11y-option-status" aria-hidden="true">
            {preferences.highContrast ? <Check size={18} /> : 'Off'}
          </span>
        </button>

        <button
          type="button"
          className={`a11y-option-card ${preferences.reducedMotion ? 'is-active' : ''}`}
          aria-pressed={preferences.reducedMotion}
          onClick={toggleReducedMotion}
        >
          <span className="a11y-option-icon" aria-hidden="true">
            <Sparkles size={20} />
          </span>
          <span className="a11y-option-text">
            <strong>Reduced motion</strong>
            <span>Disables transitions and animated typing indicators.</span>
          </span>
          <span className="a11y-option-status" aria-hidden="true">
            {preferences.reducedMotion ? <Check size={18} /> : 'Off'}
          </span>
        </button>
      </div>

      <div className="a11y-actions-footer">
        <Button variant="outline" onClick={resetPreferences} fullWidth>
          <RotateCcw size={16} aria-hidden="true" />
          Reset to standard display
        </Button>
      </div>

      {isAuthenticated && (
        <div className="a11y-demo-reset-box">
          <div className="a11y-demo-reset-header">
            <Eye size={16} aria-hidden="true" />
            <span>Demo data controls</span>
          </div>
          <p className="field-hint">
            Restore original fictional balances, transactions, transfers, and NOVA Assist chat history.
          </p>

          {demoResetMessage && (
            <div className="alert-banner alert-banner-success" role="status">
              {demoResetMessage}
            </div>
          )}

          {!confirmResetDemo ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setDemoResetMessage('');
                setConfirmResetDemo(true);
              }}
            >
              Reset Demo Data…
            </Button>
          ) : (
            <div className="a11y-confirm-row">
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  resetDemoData();
                  setConfirmResetDemo(false);
                  setDemoResetMessage('Original demo balances and transactions have been restored.');
                }}
              >
                Confirm reset
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmResetDemo(false)}
              >
                Cancel
              </Button>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
