import type { SavingsGoal, UpcomingBill } from '../types/banking';

export const INITIAL_SAVINGS_GOALS: SavingsGoal[] = [
  {
    id: 'goal-emergency',
    name: 'Emergency Fund',
    currentCents: 400000,
    targetCents: 500000,
    dueLabel: 'Target: Q1 2027',
  },
  {
    id: 'goal-vacation',
    name: 'Vacation',
    currentCents: 120000,
    targetCents: 250000,
    dueLabel: 'Target: Aug 2027',
  },
];

export const INITIAL_UPCOMING_BILLS: UpcomingBill[] = [
  {
    id: 'bill-netflix',
    merchant: 'Netflix',
    dueDate: '2026-12-15',
    amountCents: 1649,
    category: 'Subscription',
  },
  {
    id: 'bill-spotify',
    merchant: 'Spotify Duo',
    dueDate: '2026-12-18',
    amountCents: 1499,
    category: 'Subscription',
  },
  {
    id: 'bill-rogers',
    merchant: 'Rogers Internet',
    dueDate: '2026-12-22',
    amountCents: 7999,
    category: 'Utilities',
  },
];
