import type { BankAccount, Recipient, TransferMethod } from '../types/banking';
import { parseDollarsToCents } from '../utils/formatters';

export interface TransferValidationInput {
  mode: TransferMethod;
  fromAccount?: BankAccount;
  toAccount?: BankAccount;
  selectedRecipientId: string;
  isAddingNewRecipient: boolean;
  newRecipientName: string;
  newRecipientEmail: string;
  amountInput: string;
  recipients: Recipient[];
}

export interface TransferValidationErrors {
  fromAccountId?: string;
  toAccountId?: string;
  recipient?: string;
  newRecipientName?: string;
  newRecipientEmail?: string;
  amount?: string;
}

export interface TransferValidationResult {
  isValid: boolean;
  errors: TransferValidationErrors;
  amountCents: number | null;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateTransferInput(
  input: TransferValidationInput
): TransferValidationResult {
  const errors: TransferValidationErrors = {};

  if (!input.fromAccount) {
    errors.fromAccountId = 'Please select a sending account.';
  } else if (!input.fromAccount.isDeposit) {
    errors.fromAccountId = 'Transfers can only be sent from deposit accounts.';
  }

  if (input.mode === 'Interac e-Transfer') {
    if (input.isAddingNewRecipient) {
      if (!input.newRecipientName.trim()) {
        errors.newRecipientName = 'Enter the new recipient’s full name.';
      }
      if (!input.newRecipientEmail.trim()) {
        errors.newRecipientEmail = 'Enter the recipient’s email address.';
      } else if (!EMAIL_REGEX.test(input.newRecipientEmail.trim())) {
        errors.newRecipientEmail = 'Enter a valid email address (e.g. name@example.com).';
      }
    } else {
      const exists = input.recipients.some((r) => r.id === input.selectedRecipientId);
      if (!exists) {
        errors.recipient = 'Please select a recipient or add a new one.';
      }
    }
  } else {
    if (!input.toAccount) {
      errors.toAccountId = 'Please select a destination account.';
    } else if (input.fromAccount && input.toAccount.id === input.fromAccount.id) {
      errors.toAccountId = 'Destination account must be different from the sending account.';
    }
  }

  const trimmedAmount = input.amountInput.trim();
  const parsedCents = parseDollarsToCents(trimmedAmount);

  if (!trimmedAmount) {
    errors.amount = 'Enter a transfer amount in CAD.';
  } else if (trimmedAmount.startsWith('-')) {
    errors.amount = 'Transfer amount must be greater than $0.00.';
  } else if (parsedCents === null) {
    errors.amount = 'Enter a valid dollar amount (up to 2 decimal places, e.g. 125.00).';
  } else if (parsedCents <= 0) {
    errors.amount = 'Transfer amount must be greater than $0.00.';
  } else if (input.fromAccount && parsedCents > input.fromAccount.balanceCents) {
    errors.amount = 'Insufficient funds in the selected sending account.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    amountCents: parsedCents,
  };
}
