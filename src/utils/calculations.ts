import type {
  BankAccount,
  SavingsGoal,
  Transaction,
  TransactionCategory,
  UpcomingBill,
} from '../types/banking';

export interface SpendingBucket {
  name: 'Food' | 'Shopping' | 'Transport' | 'Bills' | 'Other';
  amountCents: number;
  amountDollars: number;
  color: string;
}

export interface TransactionFilterOptions {
  accountId: string;
  search: string;
  dateRange: 'all' | 'dec-1-7' | 'dec-2026' | 'nov-2026';
  category: 'all' | TransactionCategory;
  flowType: 'all' | 'expenses' | 'income';
  sortBy: 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';
}

export function getTotalDepositBalanceCents(accounts: BankAccount[]): number {
  return accounts
    .filter((acc) => acc.isDeposit)
    .reduce((sum, acc) => sum + acc.balanceCents, 0);
}

/**
 * Returns valid expense transactions (negative amount, not Cancelled, not Income) for YYYY-MM.
 */
export function getMonthlyExpenses(
  transactions: Transaction[],
  yearMonth: string
): Transaction[] {
  return transactions.filter(
    (tx) =>
      tx.date.startsWith(yearMonth) &&
      tx.amountCents < 0 &&
      tx.status !== 'Cancelled' &&
      tx.category !== 'Income'
  );
}

export function getMonthlySpendingCents(
  transactions: Transaction[],
  yearMonth: string
): number {
  return getMonthlyExpenses(transactions, yearMonth).reduce(
    (sum, tx) => sum + Math.abs(tx.amountCents),
    0
  );
}

export function getMonthlyDiningCents(
  transactions: Transaction[],
  yearMonth: string
): number {
  return getMonthlyExpenses(transactions, yearMonth)
    .filter((tx) => tx.category === 'Dining')
    .reduce((sum, tx) => sum + Math.abs(tx.amountCents), 0);
}

export function getSpendingBreakdown(
  transactions: Transaction[],
  yearMonth: string
): SpendingBucket[] {
  const expenses = getMonthlyExpenses(transactions, yearMonth);
  const totals: Record<SpendingBucket['name'], number> = {
    Food: 0,
    Shopping: 0,
    Transport: 0,
    Bills: 0,
    Other: 0,
  };

  for (const tx of expenses) {
    const abs = Math.abs(tx.amountCents);
    if (tx.category === 'Groceries' || tx.category === 'Dining') {
      totals.Food += abs;
    } else if (tx.category === 'Shopping') {
      totals.Shopping += abs;
    } else if (tx.category === 'Transport') {
      totals.Transport += abs;
    } else if (tx.category === 'Utilities' || tx.category === 'Subscription') {
      totals.Bills += abs;
    } else {
      totals.Other += abs;
    }
  }

  return [
    {
      name: 'Food',
      amountCents: totals.Food,
      amountDollars: Number((totals.Food / 100).toFixed(2)),
      color: '#4F46E5',
    },
    {
      name: 'Shopping',
      amountCents: totals.Shopping,
      amountDollars: Number((totals.Shopping / 100).toFixed(2)),
      color: '#818CF8',
    },
    {
      name: 'Transport',
      amountCents: totals.Transport,
      amountDollars: Number((totals.Transport / 100).toFixed(2)),
      color: '#A5B4FC',
    },
    {
      name: 'Bills',
      amountCents: totals.Bills,
      amountDollars: Number((totals.Bills / 100).toFixed(2)),
      color: '#059669',
    },
    {
      name: 'Other',
      amountCents: totals.Other,
      amountDollars: Number((totals.Other / 100).toFixed(2)),
      color: '#CBD5E1',
    },
  ];
}

export interface SmartInsightsSummary {
  decemberTotalCents: number;
  novemberTotalCents: number;
  monthDiffPercent: number;
  isSpendingLower: boolean;
  decemberDiningCents: number;
  diningDiffCents: number;
  upcomingBillsTotalCents: number;
  upcomingBillsCount: number;
  emergencyFundPercent: number;
}

export function computeSmartInsights(
  transactions: Transaction[],
  goals: SavingsGoal[],
  upcomingBills: UpcomingBill[]
): SmartInsightsSummary {
  const decemberTotalCents = getMonthlySpendingCents(transactions, '2026-12');
  const novemberTotalCents = getMonthlySpendingCents(transactions, '2026-11');
  const rawDiffPercent =
    novemberTotalCents > 0
      ? Math.round(((novemberTotalCents - decemberTotalCents) / novemberTotalCents) * 100)
      : 0;

  const decemberDiningCents = getMonthlyDiningCents(transactions, '2026-12');
  const novemberDiningCents = getMonthlyDiningCents(transactions, '2026-11');
  const diningDiffCents = novemberDiningCents - decemberDiningCents;

  const upcomingBillsTotalCents = upcomingBills.reduce(
    (sum, bill) => sum + bill.amountCents,
    0
  );

  const emergencyGoal = goals[0];
  const emergencyFundPercent =
    emergencyGoal && emergencyGoal.targetCents > 0
      ? Math.min(100, Math.round((emergencyGoal.currentCents / emergencyGoal.targetCents) * 100))
      : 0;

  return {
    decemberTotalCents,
    novemberTotalCents,
    monthDiffPercent: Math.abs(rawDiffPercent),
    isSpendingLower: decemberTotalCents <= novemberTotalCents,
    decemberDiningCents,
    diningDiffCents,
    upcomingBillsTotalCents,
    upcomingBillsCount: upcomingBills.length,
    emergencyFundPercent,
  };
}

export function filterAndSortTransactions(
  transactions: Transaction[],
  filters: TransactionFilterOptions
): Transaction[] {
  const normalizedQuery = filters.search.trim().toLowerCase();

  const filtered = transactions.filter((tx) => {
    if (filters.accountId !== 'all' && tx.accountId !== filters.accountId) {
      return false;
    }

    if (filters.category !== 'all' && tx.category !== filters.category) {
      return false;
    }

    if (filters.flowType === 'expenses' && tx.amountCents >= 0) {
      return false;
    }

    if (filters.flowType === 'income' && tx.amountCents <= 0) {
      return false;
    }

    if (filters.dateRange === 'dec-1-7') {
      if (tx.date < '2026-12-01' || tx.date > '2026-12-07') return false;
    } else if (filters.dateRange === 'dec-2026') {
      if (!tx.date.startsWith('2026-12')) return false;
    } else if (filters.dateRange === 'nov-2026') {
      if (!tx.date.startsWith('2026-11')) return false;
    }

    if (normalizedQuery) {
      const amountFormatted = (Math.abs(tx.amountCents) / 100).toFixed(2);
      const matchesMerchant = tx.merchant.toLowerCase().includes(normalizedQuery);
      const matchesCategory = tx.category.toLowerCase().includes(normalizedQuery);
      const matchesAmount = amountFormatted.includes(normalizedQuery);
      const matchesRef = (tx.referenceId ?? '').toLowerCase().includes(normalizedQuery);
      if (!matchesMerchant && !matchesCategory && !matchesAmount && !matchesRef) {
        return false;
      }
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    if (filters.sortBy === 'date-desc') {
      return b.date.localeCompare(a.date) || b.id.localeCompare(a.id);
    }
    if (filters.sortBy === 'date-asc') {
      return a.date.localeCompare(b.date) || a.id.localeCompare(b.id);
    }
    if (filters.sortBy === 'amount-desc') {
      return Math.abs(b.amountCents) - Math.abs(a.amountCents);
    }
    return Math.abs(a.amountCents) - Math.abs(b.amountCents);
  });
}
