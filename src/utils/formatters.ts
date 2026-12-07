import type { Transaction } from '../types/banking';

/**
 * Formats integer cents as CAD currency (e.g. $24,850.75).
 */
export function formatCurrency(cents: number, includeCode = false): string {
  const absDollars = Math.abs(cents) / 100;
  const formatted = new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(absDollars);

  const prefix = cents < 0 ? '-' : '';
  return includeCode ? `${prefix}${formatted} CAD` : `${prefix}${formatted}`;
}

/**
 * Formats signed integer cents with explicit + or - sign (e.g. +$3,850.00 or -$86.42).
 */
export function formatSignedCurrency(cents: number): string {
  const absDollars = Math.abs(cents) / 100;
  const formatted = new Intl.NumberFormat('en-CA', {
    style: 'currency',
    currency: 'CAD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(absDollars);

  if (cents > 0) return `+${formatted}`;
  if (cents < 0) return `-${formatted}`;
  return formatted;
}

/**
 * Parses a decimal dollar input string into integer cents.
 * Returns null if the string is empty, non-numeric, or has more than 2 decimals.
 */
export function parseDollarsToCents(input: string): number | null {
  const trimmed = input.trim().replace(/[$,\s]/g, '');
  if (!trimmed) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(trimmed)) return null;
  const parts = trimmed.split('.');
  const dollars = Number(parts[0]);
  const cents = parts[1] ? Number(parts[1].padEnd(2, '0')) : 0;
  const total = dollars * 100 + cents;
  return Number.isSafeInteger(total) ? total : null;
}

/**
 * Formats ISO date string YYYY-MM-DD as readable Canadian date (e.g. Dec 7, 2026).
 */
export function formatDate(isoDate: string, compact = false): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return isoDate;
  }
  const [year, month, day] = parts;
  const dateObj = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('en-CA', {
    month: 'short',
    day: 'numeric',
    ...(compact ? {} : { year: 'numeric' }),
  }).format(dateObj);
}

/**
 * Masks an account number given its last 4 digits.
 */
export function maskAccountNumber(last4: string): string {
  return `•••• ${last4}`;
}

/**
 * Generates a unique simulated NOVA reference number.
 */
export function generateReferenceId(): string {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `NOVA-${randomDigits}`;
}

/**
 * Escapes a single CSV field according to RFC 4180.
 */
function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Generates a CSV string from a list of transactions and account names.
 */
export function generateTransactionsCsv(
  transactions: Transaction[],
  accountMap: Record<string, string>
): string {
  const headers = [
    'Transaction ID',
    'Date',
    'Account',
    'Merchant',
    'Category',
    'Type',
    'Status',
    'Amount (CAD)',
    'Reference ID',
  ];

  const rows = transactions.map((tx) => [
    tx.id,
    tx.date,
    accountMap[tx.accountId] ?? tx.accountId,
    tx.merchant,
    tx.category,
    tx.type === 'credit' ? 'Income / Credit' : 'Expense / Debit',
    tx.status,
    (tx.amountCents / 100).toFixed(2),
    tx.referenceId ?? '',
  ]);

  return [headers, ...rows]
    .map((row) => row.map((cell) => escapeCsvCell(String(cell))).join(','))
    .join('\r\n');
}
