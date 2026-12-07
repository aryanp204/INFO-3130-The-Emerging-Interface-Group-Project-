import { CheckCircle2, Clock, XCircle } from 'lucide-react';
import './StatusBadge.css';

export type BadgeStatus = 'Posted' | 'Pending' | 'Cancelled' | 'Completed';

interface StatusBadgeProps {
  status: BadgeStatus;
  tone?: 'neutral' | 'positive';
}

export function StatusBadge({ status, tone = 'neutral' }: StatusBadgeProps) {
  const variant =
    status === 'Cancelled'
      ? 'cancelled'
      : status === 'Pending'
      ? 'pending'
      : status === 'Completed' || tone === 'positive'
      ? 'positive'
      : 'posted';

  return (
    <span className={`status-badge status-badge-${variant}`}>
      {variant === 'cancelled' && <XCircle size={12} aria-hidden="true" />}
      {variant === 'pending' && <Clock size={12} aria-hidden="true" />}
      {(variant === 'positive' || variant === 'posted') && (
        <CheckCircle2 size={12} aria-hidden="true" />
      )}
      <span>{status}</span>
    </span>
  );
}
