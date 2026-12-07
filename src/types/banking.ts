export type AccountType = 'chequing' | 'savings' | 'business' | 'credit';

export interface BankAccount {
  id: string;
  name: string;
  maskedNumber: string;
  last4: string;
  type: AccountType;
  isDeposit: boolean;
  /** Balance in integer cents. For credit accounts, represents current balance owed. */
  balanceCents: number;
  creditLimitCents?: number;
  subtitle: string;
  apyLabel?: string;
}

export type TransactionCategory =
  | 'Groceries'
  | 'Dining'
  | 'Transport'
  | 'Health'
  | 'Income'
  | 'Shopping'
  | 'Subscription'
  | 'Utilities'
  | 'Transfer'
  | 'Other';

export type TransactionStatus = 'Posted' | 'Pending' | 'Cancelled';
export type TransactionType = 'debit' | 'credit';

export interface Transaction {
  id: string;
  accountId: string;
  merchant: string;
  /** ISO date string YYYY-MM-DD */
  date: string;
  category: TransactionCategory;
  /** Signed integer cents: negative for outflow/expense, positive for inflow/income */
  amountCents: number;
  status: TransactionStatus;
  type: TransactionType;
  referenceId?: string;
  note?: string;
}

export type InvestmentAccountType = 'TFSA' | 'RRSP' | 'Non-Registered' | 'Cryptocurrency';

export interface InvestmentAccount {
  id: string;
  name: InvestmentAccountType;
  subtitle: string;
  balanceCents: number;
  color: string;
}

export interface PortfolioHistoryPoint {
  label: string;
  valueDollars: number;
  valueCents: number;
}

export type TimePeriod = '1M' | '3M' | '6M' | '1Y' | 'ALL';

export interface CryptoHolding {
  id: string;
  symbol: 'BTC' | 'ETH' | 'SOL';
  name: string;
  quantity: number;
  valueCents: number;
  changePercent: number;
}

export type InvestmentTxType = 'Buy' | 'Sell' | 'Dividend' | 'Contribution';

export interface InvestmentTransaction {
  id: string;
  date: string;
  asset: string;
  ticker?: string;
  type: InvestmentTxType;
  account: InvestmentAccountType;
  amountCents: number;
  status: 'Completed' | 'Pending';
}

export interface Recipient {
  id: string;
  name: string;
  email: string;
  isCustom?: boolean;
}

export type TransferMethod = 'Interac e-Transfer' | 'Internal Transfer';
export type TransferStatus = 'Completed' | 'Pending' | 'Cancelled';

export interface TransferRecord {
  id: string;
  referenceId: string;
  fromAccountId: string;
  fromAccountName: string;
  toAccountId?: string;
  recipientName: string;
  recipientEmail?: string;
  method: TransferMethod;
  date: string;
  amountCents: number;
  feeCents: number;
  status: TransferStatus;
  message?: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  currentCents: number;
  targetCents: number;
  dueLabel: string;
}

export interface UpcomingBill {
  id: string;
  merchant: string;
  dueDate: string;
  amountCents: number;
  category: TransactionCategory;
}

export interface ChatActionLink {
  label: string;
  to: string;
}

export interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  timestamp: string;
  highlightCard?: {
    eyebrow: string;
    body: string;
    link?: ChatActionLink;
  };
  links?: ChatActionLink[];
}

export interface AccessibilityPreferences {
  largerText: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
}

export interface UserProfile {
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  initials: string;
  language: 'EN' | 'FR';
}
