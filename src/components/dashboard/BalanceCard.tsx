import { Eye, EyeOff } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

interface BalanceCardProps {
  totalCents: number;
  visible: boolean;
  onToggleVisibility: () => void;
}

export function BalanceCard({
  totalCents,
  visible,
  onToggleVisibility,
}: BalanceCardProps) {
  return (
    <section
      className="card-navy balance-hero-card"
      aria-label="Total available deposit balance"
    >
      <div className="balance-hero-top">
        <span className="balance-hero-eyebrow">TOTAL AVAILABLE BALANCE</span>
        <div className="balance-hero-controls">
          <span className="balance-hero-currency">CAD</span>
          <button
            type="button"
            className="balance-visibility-btn"
            onClick={onToggleVisibility}
            aria-label={visible ? 'Hide account balances' : 'Show account balances'}
            aria-pressed={!visible}
            title={visible ? 'Hide balances' : 'Show balances'}
          >
            {visible ? (
              <Eye size={17} aria-hidden="true" />
            ) : (
              <EyeOff size={17} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <p className="balance-hero-amount tabular-nums" aria-live="polite">
        {visible ? formatCurrency(totalCents) : '$ ••••••'}
      </p>

      <p className="balance-hero-sub">
        Across 3 deposit accounts · Credit excluded
      </p>
    </section>
  );
}
