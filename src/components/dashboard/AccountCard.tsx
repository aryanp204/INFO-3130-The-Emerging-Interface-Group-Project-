import { ArrowUpRight } from 'lucide-react';
import type { BankAccount } from '../../types/banking';
import { formatCurrency } from '../../utils/formatters';

interface AccountCardProps {
  account: BankAccount;
  balanceVisible: boolean;
  onSelect: (accountId: string) => void;
}

export function AccountCard({
  account,
  balanceVisible,
  onSelect,
}: AccountCardProps) {
  return (
    <button
      type="button"
      className="card account-summary-card"
      onClick={() => onSelect(account.id)}
    >
      <div className="account-card-top">
        <span className="account-card-name">{account.name}</span>
        <ArrowUpRight
          size={16}
          className="account-card-arrow"
          aria-hidden="true"
        />
      </div>

      <div className="account-card-balance tabular-nums">
        {balanceVisible ? formatCurrency(account.balanceCents) : '$ •••••'}
      </div>

      <div className="account-card-bottom">
        <span className="account-card-sub">{account.subtitle}</span>
        <span className="account-card-mask tabular-nums">
          {account.maskedNumber}
        </span>
      </div>
      <span className="sr-only"> — View account transactions</span>
    </button>
  );
}
