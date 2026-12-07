import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_ACCOUNTS } from '../data/accounts';
import { INITIAL_SAVINGS_GOALS, INITIAL_UPCOMING_BILLS } from '../data/goalsAndBills';
import { INITIAL_RECIPIENTS } from '../data/recipients';
import { INITIAL_TRANSACTIONS } from '../data/transactions';
import { INITIAL_TRANSFERS } from '../data/transfers';
import {
  formatCurrentTime,
  generateAssistantReply,
  INITIAL_CHAT_MESSAGES,
} from '../services/chatService';
import {
  safeReadStorage,
  safeRemoveStorage,
  safeWriteStorage,
  STORAGE_KEYS,
} from '../services/storageService';
import type {
  BankAccount,
  ChatMessage,
  Recipient,
  SavingsGoal,
  Transaction,
  TransferMethod,
  TransferRecord,
  UpcomingBill,
} from '../types/banking';
import { generateReferenceId } from '../utils/formatters';

export interface ExecuteTransferPayload {
  mode: TransferMethod;
  fromAccountId: string;
  toAccountId?: string;
  recipientId?: string;
  newRecipient?: { name: string; email: string };
  amountCents: number;
  message?: string;
}

interface BankingContextValue {
  accounts: BankAccount[];
  transactions: Transaction[];
  recipients: Recipient[];
  transfers: TransferRecord[];
  chatMessages: ChatMessage[];
  goals: SavingsGoal[];
  upcomingBills: UpcomingBill[];
  balanceVisible: boolean;
  toggleBalanceVisible: () => void;
  executeTransfer: (payload: ExecuteTransferPayload) => TransferRecord;
  addUserChatMessage: (text: string) => void;
  generateAndAddAssistantReply: (text: string) => void;
  sendChatMessage: (text: string) => void;
  clearChatMessages: () => void;
  resetDemoData: () => void;
}

function isArrayOfObjects<T>(val: unknown): val is T[] {
  return Array.isArray(val) && val.every((item) => item && typeof item === 'object');
}

const BankingContext = createContext<BankingContextValue | undefined>(undefined);

export function BankingProvider({ children }: { children: React.ReactNode }) {
  const [accounts, setAccounts] = useState<BankAccount[]>(() =>
    safeReadStorage(
      STORAGE_KEYS.ACCOUNTS,
      INITIAL_ACCOUNTS,
      isArrayOfObjects<BankAccount>
    )
  );

  const [transactions, setTransactions] = useState<Transaction[]>(() =>
    safeReadStorage(
      STORAGE_KEYS.TRANSACTIONS,
      INITIAL_TRANSACTIONS,
      isArrayOfObjects<Transaction>
    )
  );

  const [recipients, setRecipients] = useState<Recipient[]>(() =>
    safeReadStorage(
      STORAGE_KEYS.RECIPIENTS,
      INITIAL_RECIPIENTS,
      isArrayOfObjects<Recipient>
    )
  );

  const [transfers, setTransfers] = useState<TransferRecord[]>(() =>
    safeReadStorage(
      STORAGE_KEYS.TRANSFERS,
      INITIAL_TRANSFERS,
      isArrayOfObjects<TransferRecord>
    )
  );

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() =>
    safeReadStorage(
      STORAGE_KEYS.CHAT_MESSAGES,
      INITIAL_CHAT_MESSAGES,
      isArrayOfObjects<ChatMessage>
    )
  );

  const [balanceVisible, setBalanceVisible] = useState<boolean>(() =>
    safeReadStorage(
      STORAGE_KEYS.BALANCE_VISIBLE,
      true,
      (val): val is boolean => typeof val === 'boolean'
    )
  );

  const [goals] = useState<SavingsGoal[]>(INITIAL_SAVINGS_GOALS);
  const [upcomingBills] = useState<UpcomingBill[]>(INITIAL_UPCOMING_BILLS);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.ACCOUNTS, accounts);
  }, [accounts]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.TRANSACTIONS, transactions);
  }, [transactions]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.RECIPIENTS, recipients);
  }, [recipients]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.TRANSFERS, transfers);
  }, [transfers]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.CHAT_MESSAGES, chatMessages);
  }, [chatMessages]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.BALANCE_VISIBLE, balanceVisible);
  }, [balanceVisible]);

  const toggleBalanceVisible = useCallback(() => {
    setBalanceVisible((prev) => !prev);
  }, []);

  const executeTransfer = useCallback(
    (payload: ExecuteTransferPayload): TransferRecord => {
      const fromAccount = accounts.find((a) => a.id === payload.fromAccountId);
      if (!fromAccount) {
        throw new Error('Selected sending account was not found.');
      }

      const toAccount = payload.toAccountId
        ? accounts.find((a) => a.id === payload.toAccountId)
        : undefined;

      const todayIso = '2026-12-07';
      const referenceId = generateReferenceId();
      const feeCents = 0;
      const totalDebitCents = payload.amountCents + feeCents;

      let recipientName: string;
      let recipientEmail: string | undefined;

      if (payload.mode === 'Interac e-Transfer') {
        if (payload.newRecipient) {
          const cleanName = payload.newRecipient.name.trim();
          const cleanEmail = payload.newRecipient.email.trim().toLowerCase();
          recipientName = cleanName;
          recipientEmail = cleanEmail;

          const alreadyExists = recipients.some(
            (r) => r.email.toLowerCase() === cleanEmail
          );
          if (!alreadyExists) {
            const addedRecipient: Recipient = {
              id: `rec-${Date.now()}`,
              name: cleanName,
              email: cleanEmail,
              isCustom: true,
            };
            setRecipients((prev) => [...prev, addedRecipient]);
          }
        } else {
          const found = recipients.find((r) => r.id === payload.recipientId);
          recipientName = found?.name ?? 'Recipient';
          recipientEmail = found?.email;
        }
      } else {
        recipientName = toAccount
          ? `${toAccount.name} (${toAccount.maskedNumber})`
          : 'Destination Account';
      }

      // Update balances atomically
      setAccounts((prev) =>
        prev.map((acc) => {
          if (acc.id === payload.fromAccountId) {
            return {
              ...acc,
              balanceCents: Math.max(0, acc.balanceCents - totalDebitCents),
            };
          }
          if (payload.mode === 'Internal Transfer' && acc.id === payload.toAccountId) {
            return {
              ...acc,
              balanceCents: acc.balanceCents + payload.amountCents,
            };
          }
          return acc;
        })
      );

      // Create new transfer history record
      const newTransfer: TransferRecord = {
        id: `TRF-${Date.now()}`,
        referenceId,
        fromAccountId: fromAccount.id,
        fromAccountName: fromAccount.name,
        toAccountId: toAccount?.id,
        recipientName,
        recipientEmail,
        method: payload.mode,
        date: todayIso,
        amountCents: payload.amountCents,
        feeCents,
        status: 'Completed',
        message: payload.message?.trim() || undefined,
      };

      setTransfers((prev) => [newTransfer, ...prev]);

      // Create corresponding transaction entry/entries
      const outgoingTx: Transaction = {
        id: `TXN-${Date.now()}-OUT`,
        accountId: fromAccount.id,
        merchant:
          payload.mode === 'Interac e-Transfer'
            ? `Interac e-Transfer — ${recipientName}`
            : `Transfer to ${toAccount?.name ?? 'Account'}`,
        date: todayIso,
        category: 'Transfer',
        amountCents: -payload.amountCents,
        status: 'Posted',
        type: 'debit',
        referenceId,
        note: payload.message?.trim() || `${payload.mode} sent`,
      };

      const newTransactions: Transaction[] = [outgoingTx];

      if (payload.mode === 'Internal Transfer' && toAccount) {
        newTransactions.push({
          id: `TXN-${Date.now()}-IN`,
          accountId: toAccount.id,
          merchant: `Transfer from ${fromAccount.name}`,
          date: todayIso,
          category: 'Transfer',
          amountCents: payload.amountCents,
          status: 'Posted',
          type: 'credit',
          referenceId,
          note: payload.message?.trim() || 'Internal account transfer received',
        });
      }

      setTransactions((prev) => [...newTransactions, ...prev]);

      return newTransfer;
    },
    [accounts, recipients]
  );

  const addUserChatMessage = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: ChatMessage = {
      id: `msg-user-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      sender: 'user',
      text: trimmed,
      timestamp: formatCurrentTime(),
    };
    setChatMessages((prev) => [...prev, userMsg]);
  }, []);

  const generateAndAddAssistantReply = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const replyMsg = generateAssistantReply(trimmed, {
        accounts,
        transactions,
        goals,
        upcomingBills,
      });
      setChatMessages((prev) => [...prev, replyMsg]);
    },
    [accounts, transactions, goals, upcomingBills]
  );

  const sendChatMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      const userMsg: ChatMessage = {
        id: `msg-user-${Date.now()}`,
        sender: 'user',
        text: trimmed,
        timestamp: formatCurrentTime(),
      };

      const replyMsg = generateAssistantReply(trimmed, {
        accounts,
        transactions,
        goals,
        upcomingBills,
      });

      setChatMessages((prev) => [...prev, userMsg, replyMsg]);
    },
    [accounts, transactions, goals, upcomingBills]
  );

  const clearChatMessages = useCallback(() => {
    setChatMessages(INITIAL_CHAT_MESSAGES);
  }, []);

  const resetDemoData = useCallback(() => {
    safeRemoveStorage(STORAGE_KEYS.ACCOUNTS, 'local');
    safeRemoveStorage(STORAGE_KEYS.TRANSACTIONS, 'local');
    safeRemoveStorage(STORAGE_KEYS.RECIPIENTS, 'local');
    safeRemoveStorage(STORAGE_KEYS.TRANSFERS, 'local');
    safeRemoveStorage(STORAGE_KEYS.CHAT_MESSAGES, 'local');
    safeRemoveStorage(STORAGE_KEYS.BALANCE_VISIBLE, 'local');

    setAccounts(INITIAL_ACCOUNTS);
    setTransactions(INITIAL_TRANSACTIONS);
    setRecipients(INITIAL_RECIPIENTS);
    setTransfers(INITIAL_TRANSFERS);
    setChatMessages(INITIAL_CHAT_MESSAGES);
    setBalanceVisible(true);
  }, []);

  return (
    <BankingContext.Provider
      value={{
        accounts,
        transactions,
        recipients,
        transfers,
        chatMessages,
        goals,
        upcomingBills,
        balanceVisible,
        toggleBalanceVisible,
        executeTransfer,
        addUserChatMessage,
        generateAndAddAssistantReply,
        sendChatMessage,
        clearChatMessages,
        resetDemoData,
      }}
    >
      {children}
    </BankingContext.Provider>
  );
}

export function useBanking(): BankingContextValue {
  const ctx = useContext(BankingContext);
  if (!ctx) {
    throw new Error('useBanking must be used within BankingProvider');
  }
  return ctx;
}
