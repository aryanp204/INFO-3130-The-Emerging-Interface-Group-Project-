import {
  CRYPTO_HOLDINGS,
  INVESTMENT_ACCOUNTS,
  PORTFOLIO_RETURN_CENTS,
  PORTFOLIO_RETURN_PERCENT,
  PORTFOLIO_TOTAL_CENTS,
} from '../data/investments';
import type {
  BankAccount,
  ChatMessage,
  SavingsGoal,
  Transaction,
  UpcomingBill,
} from '../types/banking';
import { computeSmartInsights, getTotalDepositBalanceCents } from '../utils/calculations';
import { formatCurrency, formatDate, formatSignedCurrency } from '../utils/formatters';

export interface ChatContextData {
  accounts: BankAccount[];
  transactions: Transaction[];
  goals: SavingsGoal[];
  upcomingBills: UpcomingBill[];
}

export const SUGGESTED_CHAT_QUESTIONS: string[] = [
  'What is my account balance?',
  'How much did I spend this month?',
  'Show my recent transactions.',
  'How do I send money?',
  'What is my investment portfolio worth?',
  'How do I contact customer support?',
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-welcome',
    sender: 'assistant',
    text: "Hi Alex! I can help with spending, transfers and your NOVA accounts. What's on your mind?",
    timestamp: '9:38 a.m.',
  },
];

export function formatCurrentTime(): string {
  return new Intl.DateTimeFormat('en-CA', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
    .format(new Date())
    .replace('AM', 'a.m.')
    .replace('PM', 'p.m.');
}

export function generateAssistantReply(
  userQuery: string,
  context: ChatContextData
): ChatMessage {
  const q = userQuery.trim().toLowerCase();
  const timestamp = formatCurrentTime();
  const id = `msg-assistant-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  const totalDepositCents = getTotalDepositBalanceCents(context.accounts);
  const chequing = context.accounts.find((a) => a.id === 'acc-chequing');
  const savings = context.accounts.find((a) => a.id === 'acc-savings');
  const business = context.accounts.find((a) => a.id === 'acc-business');
  const visa = context.accounts.find((a) => a.id === 'acc-visa');
  const insights = computeSmartInsights(
    context.transactions,
    context.goals,
    context.upcomingBills
  );

  // 1. Account balances
  if (
    q.includes('balance') ||
    q.includes('how much money') ||
    q.includes('chequing') ||
    q.includes('savings account') ||
    q.includes('visa')
  ) {
    return {
      id,
      sender: 'assistant',
      timestamp,
      text: `Your total available deposit balance is ${formatCurrency(
        totalDepositCents,
        true
      )} across 3 deposit accounts: Everyday Chequing (${formatCurrency(
        chequing?.balanceCents ?? 0
      )}), High-Interest Savings (${formatCurrency(
        savings?.balanceCents ?? 0
      )}), and Business Chequing (${formatCurrency(
        business?.balanceCents ?? 0
      )}). Your NOVA Rewards Visa has an outstanding balance of ${formatCurrency(
        visa?.balanceCents ?? 0
      )}.`,
      links: [
        { label: 'View dashboard overview', to: '/dashboard' },
        { label: 'Transfer between accounts', to: '/transfer' },
      ],
    };
  }

  // 2. Spending summary / December spending / Dining
  if (
    q.includes('spend') ||
    q.includes('spent') ||
    q.includes('dining') ||
    q.includes('budget') ||
    q.includes('december') ||
    q.includes('expense')
  ) {
    const comparisonPhrase = insights.isSpendingLower
      ? `${insights.monthDiffPercent}% less than November`
      : `${insights.monthDiffPercent}% more than November`;

    const diningPhrase =
      insights.diningDiffCents >= 0
        ? `Dining is down ${formatCurrency(insights.diningDiffCents)}`
        : `Dining is up ${formatCurrency(Math.abs(insights.diningDiffCents))}`;

    return {
      id,
      sender: 'assistant',
      timestamp,
      text: `You've spent ${formatCurrency(
        insights.decemberTotalCents
      )} in December — ${comparisonPhrase} (${formatCurrency(
        insights.novemberTotalCents
      )}). ${diningPhrase} compared to last month. Nice progress!`,
      highlightCard: {
        eyebrow: 'MAKE YOUR PROGRESS COUNT',
        body: `Your Emergency Fund is ${insights.emergencyFundPercent}% funded (${formatCurrency(
          context.goals[0]?.currentCents ?? 400000
        )} of ${formatCurrency(
          context.goals[0]?.targetCents ?? 500000
        )}), and you have ${insights.upcomingBillsCount} upcoming bills totaling ${formatCurrency(
          insights.upcomingBillsTotalCents
        )}.`,
        link: { label: 'Open spending & transactions →', to: '/transactions' },
      },
    };
  }

  // 3. Recent transactions
  if (q.includes('transaction') || q.includes('activity') || q.includes('recent')) {
    const topThree = [...context.transactions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 3)
      .map(
        (tx) =>
          `${tx.merchant} (${formatDate(tx.date, true)}): ${formatSignedCurrency(
            tx.amountCents
          )}`
      )
      .join(' · ');

    return {
      id,
      sender: 'assistant',
      timestamp,
      text: `Here are your most recent transactions: ${topThree}. You can filter by account, category, date range, or export a CSV statement on the Transactions page.`,
      links: [{ label: 'Go to Transactions', to: '/transactions' }],
    };
  }

  // 4. Financial advice guardrail (checked before general investment keywords)
  if (
    q.includes('should i') ||
    q.includes('recommend') ||
    q.includes('advice') ||
    q.includes('buy ') ||
    q.includes('sell ') ||
    q.includes('loan') ||
    q.includes('mortgage')
  ) {
    return {
      id,
      sender: 'assistant',
      timestamp,
      text: 'NOVA Assist is a simulated educational assistant for an academic UI prototype and cannot provide personalized financial, tax, or investment advice. I can, however, show your current account balances, December spending, or simulated portfolio breakdown.',
      links: [
        { label: 'View Dashboard', to: '/dashboard' },
        { label: 'View Investments', to: '/investments' },
      ],
    };
  }

  // 5. Crypto holdings
  if (q.includes('crypto') || q.includes('bitcoin') || q.includes('ethereum') || q.includes('solana')) {
    const breakdown = CRYPTO_HOLDINGS.map(
      (c) => `${c.name} (${c.symbol}): ${formatCurrency(c.valueCents)}`
    ).join(', ');
    return {
      id,
      sender: 'assistant',
      timestamp,
      text: `Your fictional Cryptocurrency account holds $1,500.00 CAD across ${breakdown}. All market prices and returns shown in NOVA Bank are simulated for educational purposes.`,
      links: [{ label: 'View Investments & Crypto', to: '/investments' }],
    };
  }

  // 6. Investment portfolio
  if (
    q.includes('invest') ||
    q.includes('portfolio') ||
    q.includes('tfsa') ||
    q.includes('rrsp') ||
    q.includes('stock') ||
    q.includes('etf')
  ) {
    const acctSummary = INVESTMENT_ACCOUNTS.map(
      (a) => `${a.name}: ${formatCurrency(a.balanceCents)}`
    ).join(' · ');
    return {
      id,
      sender: 'assistant',
      timestamp,
      text: `Your total simulated investment portfolio is worth ${formatCurrency(
        PORTFOLIO_TOTAL_CENTS,
        true
      )}, up +${formatCurrency(PORTFOLIO_RETURN_CENTS)} (+${PORTFOLIO_RETURN_PERCENT}%) over the past 6 months. Breakdown: ${acctSummary}.`,
      links: [{ label: 'Open Investments', to: '/investments' }],
    };
  }

  // 7. Transfer / Send money / Interac
  if (
    q.includes('send') ||
    q.includes('transfer') ||
    q.includes('interac') ||
    q.includes('e-transfer') ||
    q.includes('pay someone')
  ) {
    return {
      id,
      sender: 'assistant',
      timestamp,
      text: 'To send a simulated Interac e-Transfer or move funds between your NOVA accounts: open Transfer Funds, choose your sending account, select or add a recipient, enter the CAD amount, check the live Safe Transfer Preview, and confirm on the Review screen.',
      links: [{ label: 'Go to Transfer Funds', to: '/transfer' }],
    };
  }

  // 8. Savings goals
  if (q.includes('goal') || q.includes('emergency') || q.includes('vacation') || q.includes('save')) {
    const goalsText = context.goals
      .map(
        (g) =>
          `${g.name}: ${formatCurrency(g.currentCents)} of ${formatCurrency(
            g.targetCents
          )} (${Math.round((g.currentCents / g.targetCents) * 100)}%)`
      )
      .join(' · ');
    return {
      id,
      sender: 'assistant',
      timestamp,
      text: `Here is your current savings goal progress: ${goalsText}. You can move extra funds into High-Interest Savings anytime using Transfer Funds.`,
      links: [
        { label: 'View goals on Dashboard', to: '/dashboard' },
        { label: 'Move money to Savings', to: '/transfer' },
      ],
    };
  }

  // 9. Accessibility
  if (
    q.includes('accessib') ||
    q.includes('contrast') ||
    q.includes('larger text') ||
    q.includes('font size') ||
    q.includes('motion') ||
    q.includes('aa')
  ) {
    return {
      id,
      sender: 'assistant',
      timestamp,
      text: 'NOVA Bank includes Accessible Banking Mode on every page. Click the "Aa" button in the top header (or Accessibility in the sidebar) to toggle Larger Text, High Contrast Mode, or Reduced Motion, or reset to standard display.',
    };
  }

  // 10. Customer support
  if (
    q.includes('support') ||
    q.includes('contact') ||
    q.includes('help') ||
    q.includes('phone') ||
    q.includes('agent') ||
    q.includes('human')
  ) {
    return {
      id,
      sender: 'assistant',
      timestamp,
      text: 'For this educational banking prototype, simulated member support is available Monday–Friday, 8:00 a.m. to 8:00 p.m. EST at 1-800-555-NOVA (demo number). Please remember never to share passwords, PINs, or security codes.',
    };
  }

  // Fallback
  return {
    id,
    sender: 'assistant',
    timestamp,
    text: "I can help with your NOVA account balances, December spending summaries, recent transactions, simulated Interac e-Transfers, investments, savings goals, accessibility settings, or support info. Try choosing one of the suggested questions!",
    links: [
      { label: 'Overview', to: '/dashboard' },
      { label: 'Transactions', to: '/transactions' },
      { label: 'Transfer Funds', to: '/transfer' },
    ],
  };
}
