import { describe, expect, it } from 'vitest';
import { INITIAL_ACCOUNTS } from '../data/accounts';
import { INITIAL_SAVINGS_GOALS, INITIAL_UPCOMING_BILLS } from '../data/goalsAndBills';
import {
  CRYPTO_HOLDINGS,
  INVESTMENT_ACCOUNTS,
  INVESTMENT_TRANSACTIONS,
  PORTFOLIO_TOTAL_CENTS,
} from '../data/investments';
import { INITIAL_RECIPIENTS } from '../data/recipients';
import { INITIAL_TRANSACTIONS } from '../data/transactions';
import { INITIAL_TRANSFERS } from '../data/transfers';
import { generateAssistantReply } from '../services/chatService';
import { validateTransferInput } from '../services/transferService';
import {
  computeSmartInsights,
  filterAndSortTransactions,
  getSpendingBreakdown,
  getTotalDepositBalanceCents,
} from '../utils/calculations';
import {
  formatCurrency,
  generateTransactionsCsv,
  parseDollarsToCents,
} from '../utils/formatters';

describe('Financial calculations and seeded data integrity', () => {
  it('computes exact deposit balance ($24,850.75) excluding Visa credit balance', () => {
    const total = getTotalDepositBalanceCents(INITIAL_ACCOUNTS);
    expect(total).toBe(2485075);
    expect(formatCurrency(total, true)).toBe('$24,850.75 CAD');
  });

  it('computes exact December spending ($1,842.65) and category breakdown', () => {
    const buckets = getSpendingBreakdown(INITIAL_TRANSACTIONS, '2026-12');
    const sum = buckets.reduce((acc, b) => acc + b.amountCents, 0);
    expect(sum).toBe(184265);

    const insights = computeSmartInsights(
      INITIAL_TRANSACTIONS,
      INITIAL_SAVINGS_GOALS,
      INITIAL_UPCOMING_BILLS
    );
    expect(insights.decemberTotalCents).toBe(184265);
    expect(insights.novemberTotalCents).toBe(209392);
    expect(insights.isSpendingLower).toBe(true);
    expect(insights.monthDiffPercent).toBe(12);
    expect(insights.diningDiffCents).toBe(8600);
  });

  it('maintains exact investment and crypto totals plus minimum required records', () => {
    const invTotal = INVESTMENT_ACCOUNTS.reduce((s, a) => s + a.balanceCents, 0);
    expect(invTotal).toBe(PORTFOLIO_TOTAL_CENTS);
    expect(invTotal).toBe(1845000);

    const cryptoTotal = CRYPTO_HOLDINGS.reduce((s, c) => s + c.valueCents, 0);
    expect(cryptoTotal).toBe(150000);

    expect(INVESTMENT_TRANSACTIONS.length).toBeGreaterThanOrEqual(10);
    expect(INITIAL_TRANSFERS.length).toBeGreaterThanOrEqual(10);
    expect(INITIAL_TRANSACTIONS.length).toBeGreaterThanOrEqual(12);
  });

  it('parses valid dollar amounts into integer cents and rejects malformed inputs', () => {
    expect(parseDollarsToCents('125.00')).toBe(12500);
    expect(parseDollarsToCents('$1,250.5')).toBe(125050);
    expect(parseDollarsToCents('12.345')).toBeNull();
    expect(parseDollarsToCents('-10')).toBeNull();
    expect(parseDollarsToCents('abc')).toBeNull();
  });

  it('filters and sorts transactions and builds valid CSV output', () => {
    const groceries = filterAndSortTransactions(INITIAL_TRANSACTIONS, {
      accountId: 'all',
      search: 'Loblaws',
      dateRange: 'all',
      category: 'Groceries',
      flowType: 'expenses',
      sortBy: 'date-desc',
    });
    expect(groceries.length).toBeGreaterThanOrEqual(1);
    expect(groceries[0].merchant).toBe('Loblaws');

    const csv = generateTransactionsCsv(groceries, {
      'acc-chequing': 'Everyday Chequing (•• 4821)',
    });
    expect(csv).toContain('Transaction ID,Date,Account,Merchant,Category');
    expect(csv).toContain('Loblaws');
  });
});

describe('Transfer validation rules', () => {
  const chequing = INITIAL_ACCOUNTS[0];
  const savings = INITIAL_ACCOUNTS[1];

  it('rejects empty, zero, negative, malformed, and insufficient amounts', () => {
    for (const badAmount of ['', '0', '-50', '12.345', '99999.00']) {
      const res = validateTransferInput({
        mode: 'Interac e-Transfer',
        fromAccount: chequing,
        selectedRecipientId: INITIAL_RECIPIENTS[0].id,
        isAddingNewRecipient: false,
        newRecipientName: '',
        newRecipientEmail: '',
        amountInput: badAmount,
        recipients: INITIAL_RECIPIENTS,
      });
      expect(res.isValid).toBe(false);
      expect(res.errors.amount).toBeTruthy();
    }
  });

  it('rejects internal transfers to the same account and invalid new recipient email', () => {
    const sameAcc = validateTransferInput({
      mode: 'Internal Transfer',
      fromAccount: chequing,
      toAccount: chequing,
      selectedRecipientId: '',
      isAddingNewRecipient: false,
      newRecipientName: '',
      newRecipientEmail: '',
      amountInput: '100.00',
      recipients: INITIAL_RECIPIENTS,
    });
    expect(sameAcc.isValid).toBe(false);
    expect(sameAcc.errors.toAccountId).toBeTruthy();

    const badEmail = validateTransferInput({
      mode: 'Interac e-Transfer',
      fromAccount: chequing,
      selectedRecipientId: '',
      isAddingNewRecipient: true,
      newRecipientName: 'Jordan Lee',
      newRecipientEmail: 'not-an-email',
      amountInput: '50.00',
      recipients: INITIAL_RECIPIENTS,
    });
    expect(badEmail.isValid).toBe(false);
    expect(badEmail.errors.newRecipientEmail).toBeTruthy();
  });

  it('accepts valid Interac and internal transfers', () => {
    const valid = validateTransferInput({
      mode: 'Interac e-Transfer',
      fromAccount: chequing,
      selectedRecipientId: INITIAL_RECIPIENTS[0].id,
      isAddingNewRecipient: false,
      newRecipientName: '',
      newRecipientEmail: '',
      amountInput: '125.00',
      recipients: INITIAL_RECIPIENTS,
    });
    expect(valid.isValid).toBe(true);
    expect(valid.amountCents).toBe(12500);

    const validInternal = validateTransferInput({
      mode: 'Internal Transfer',
      fromAccount: chequing,
      toAccount: savings,
      selectedRecipientId: '',
      isAddingNewRecipient: false,
      newRecipientName: '',
      newRecipientEmail: '',
      amountInput: '200.00',
      recipients: INITIAL_RECIPIENTS,
    });
    expect(validInternal.isValid).toBe(true);
    expect(validInternal.amountCents).toBe(20000);
  });
});

describe('NOVA Assist rule-based chatbot', () => {
  const ctx = {
    accounts: INITIAL_ACCOUNTS,
    transactions: INITIAL_TRANSACTIONS,
    goals: INITIAL_SAVINGS_GOALS,
    upcomingBills: INITIAL_UPCOMING_BILLS,
  };

  it('answers spending summary using live December and November totals', () => {
    const reply = generateAssistantReply('How am I doing with spending this month?', ctx);
    expect(reply.text).toContain('$1,842.65');
    expect(reply.text).toContain('12% less than November');
    expect(reply.highlightCard?.eyebrow).toBe('MAKE YOUR PROGRESS COUNT');
  });

  it('answers balance, investments, crypto, and advice guardrails', () => {
    expect(generateAssistantReply('What is my account balance?', ctx).text).toContain(
      '$24,850.75 CAD'
    );
    expect(
      generateAssistantReply('What is my investment portfolio worth?', ctx).text
    ).toContain('$18,450.00 CAD');
    expect(generateAssistantReply('Tell me about my crypto', ctx).text).toContain(
      'Bitcoin (BTC)'
    );
    expect(
      generateAssistantReply('Should I buy Tesla stock right now?', ctx).text
    ).toContain('simulated educational assistant');
  });
});
