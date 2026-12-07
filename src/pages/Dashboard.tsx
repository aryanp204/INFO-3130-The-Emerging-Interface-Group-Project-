import { ArrowRight, CalendarClock, Sparkles, TrendingDown, TrendingUp } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Button } from '../components/common/Button';
import { ProgressBar } from '../components/common/ProgressBar';
import { AccountCard } from '../components/dashboard/AccountCard';
import { BalanceCard } from '../components/dashboard/BalanceCard';
import { AppLayout } from '../components/layout/AppLayout';
import { useBanking } from '../context/BankingContext';
import {
  computeSmartInsights,
  getSpendingBreakdown,
  getTotalDepositBalanceCents,
} from '../utils/calculations';
import {
  formatCurrency,
  formatDate,
  formatSignedCurrency,
} from '../utils/formatters';
import './Dashboard.css';

export function Dashboard() {
  const {
    accounts,
    transactions,
    goals,
    upcomingBills,
    balanceVisible,
    toggleBalanceVisible,
  } = useBanking();
  const navigate = useNavigate();

  const totalDepositCents = getTotalDepositBalanceCents(accounts);
  const spendingBuckets = getSpendingBreakdown(transactions, '2026-12');
  const insights = computeSmartInsights(transactions, goals, upcomingBills);

  const recentFive = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
    .slice(0, 5);

  const handleAccountSelect = (accountId: string) => {
    navigate(`/transactions?account=${encodeURIComponent(accountId)}`);
  };

  return (
    <AppLayout pageTitle="Overview" breadcrumbLabel="Overview">
      <div className="dashboard-page">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Good morning, Alex</h1>
            <p className="page-subtitle">Here&apos;s where you stand today.</p>
          </div>
          <p className="dashboard-date desktop-only">Monday, December 7, 2026</p>
        </div>

        {/* Top Row: Hero Balance + Move Your Money */}
        <div className="dashboard-top-grid">
          <BalanceCard
            totalCents={totalDepositCents}
            visible={balanceVisible}
            onToggleVisibility={toggleBalanceVisible}
          />

          <section className="card card-padded move-money-card" aria-label="Quick money actions">
            <h2 className="section-title">Move your money</h2>
            <p className="move-money-desc">
              Send an Interac e-Transfer® or move funds between your NOVA accounts.
            </p>
            <div className="move-money-actions">
              <Button
                variant="primary"
                onClick={() => navigate('/transfer')}
                className="move-money-btn"
              >
                Send money
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate('/transactions')}
                className="move-money-btn"
              >
                View activity
              </Button>
            </div>
          </section>
        </div>

        {/* Your Accounts */}
        <section aria-labelledby="accounts-heading" className="dashboard-section">
          <div className="section-heading-row">
            <h2 id="accounts-heading" className="section-title">
              Your accounts
            </h2>
            <span className="accounts-count-label">{accounts.length} accounts</span>
          </div>

          <div className="accounts-grid">
            {accounts.map((acc) => (
              <AccountCard
                key={acc.id}
                account={acc}
                balanceVisible={balanceVisible}
                onSelect={handleAccountSelect}
              />
            ))}
          </div>
        </section>

        {/* Middle Row: December Spending + Smart Financial Insights */}
        <div className="dashboard-two-col">
          <section className="card card-padded" aria-labelledby="spending-heading">
            <div className="spending-header-row">
              <div>
                <h2 id="spending-heading" className="spending-card-label">
                  December spending
                </h2>
                <p className="spending-card-total tabular-nums">
                  {formatCurrency(insights.decemberTotalCents)}
                </p>
              </div>
              <span
                className={`spending-trend-pill ${
                  insights.isSpendingLower ? 'is-positive' : 'is-higher'
                }`}
              >
                {insights.isSpendingLower ? (
                  <TrendingDown size={14} aria-hidden="true" />
                ) : (
                  <TrendingUp size={14} aria-hidden="true" />
                )}
                <span>
                  {insights.monthDiffPercent}%{' '}
                  {insights.isSpendingLower ? 'less' : 'more'} vs Nov
                </span>
              </span>
            </div>

            <div className="spending-chart-wrapper" aria-hidden="true">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart
                  data={spendingBuckets}
                  accessibilityLayer={false}
                  margin={{ top: 12, right: 8, left: -16, bottom: 0 }}
                >
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#475569', fontSize: 12 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    tickFormatter={(val: number) => `$${val}`}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(79, 70, 229, 0.06)' }}
                    formatter={(value) => [
                      `$${Number(value ?? 0).toFixed(2)} CAD`,
                      'Spent',
                    ]}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="amountDollars"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={44}
                    isAnimationActive={false}
                  >
                    {spendingBuckets.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Accessible text breakdown for screen readers */}
            <ul className="sr-only">
              {spendingBuckets.map((bucket) => (
                <li key={bucket.name}>
                  {bucket.name}: {formatCurrency(bucket.amountCents)}
                </li>
              ))}
            </ul>
          </section>

          <section
            className="card-lavender card-padded insights-card"
            aria-labelledby="insights-heading"
          >
            <div className="insights-top">
              <span className="eyebrow eyebrow-primary">
                <Sparkles size={12} aria-hidden="true" style={{ display: 'inline', marginRight: 5 }} />
                SMART FINANCIAL INSIGHTS
              </span>
              <h2 id="insights-heading" className="insights-title">
                Small changes. More breathing room.
              </h2>
              <ul className="insights-list">
                <li>
                  Dining this month is{' '}
                  <strong>{formatCurrency(insights.decemberDiningCents)}</strong>
                  {insights.diningDiffCents > 0
                    ? ` — down ${formatCurrency(insights.diningDiffCents)} from November.`
                    : '.'}
                </li>
                <li>
                  Total December spending is{' '}
                  <strong>
                    {insights.monthDiffPercent}%{' '}
                    {insights.isSpendingLower ? 'lower' : 'higher'}
                  </strong>{' '}
                  than November ({formatCurrency(insights.novemberTotalCents)}).
                </li>
                <li>
                  <strong>{insights.upcomingBillsCount} upcoming bills</strong> total{' '}
                  <strong>{formatCurrency(insights.upcomingBillsTotalCents)}</strong> this month.
                </li>
              </ul>
            </div>

            <Link to="/chat" className="inline-action-link">
              <span>Ask NOVA Assist</span>
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </section>
        </div>

        {/* Bottom Row: Recent Transactions + Upcoming Payments & Savings Goals */}
        <div className="dashboard-two-col">
          <section className="card card-padded" aria-labelledby="recent-tx-heading">
            <div className="section-heading-row">
              <h2 id="recent-tx-heading" className="section-title">
                Recent transactions
              </h2>
              <Link to="/transactions" className="inline-action-link">
                <span>View all</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            <ul className="recent-tx-list">
              {recentFive.map((tx) => (
                <li key={tx.id} className="recent-tx-item">
                  <div className="recent-tx-info">
                    <span className="recent-tx-merchant">{tx.merchant}</span>
                    <span className="recent-tx-meta">
                      {formatDate(tx.date, true)} · {tx.category}
                      {tx.status === 'Pending' ? ' · Pending' : ''}
                    </span>
                  </div>
                  <span
                    className={`recent-tx-amount tabular-nums ${
                      tx.amountCents > 0 ? 'text-positive' : 'text-negative'
                    }`}
                  >
                    {formatSignedCurrency(tx.amountCents)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card card-padded goals-card" aria-labelledby="goals-heading">
            <div className="section-heading-row">
              <h2 id="goals-heading" className="section-title">
                Upcoming &amp; savings goals
              </h2>
              <CalendarClock size={16} className="goals-icon" aria-hidden="true" />
            </div>

            <div className="upcoming-bills-strip">
              <div className="upcoming-bills-summary">
                <span className="upcoming-bills-label">Upcoming bills (Dec 15–22)</span>
                <span className="upcoming-bills-total tabular-nums">
                  {formatCurrency(insights.upcomingBillsTotalCents)}
                </span>
              </div>
              <p className="upcoming-bills-names">
                {upcomingBills.map((b) => `${b.merchant} (${formatCurrency(b.amountCents)})`).join(' · ')}
              </p>
            </div>

            <div className="goals-list">
              {goals.map((goal, idx) => {
                const percent = Math.round((goal.currentCents / goal.targetCents) * 100);
                return (
                  <div key={goal.id} className="goal-item">
                    <div className="goal-row">
                      <span className="goal-name">{goal.name}</span>
                      <span className="goal-figures tabular-nums">
                        {formatCurrency(goal.currentCents)} of {formatCurrency(goal.targetCents)}{' '}
                        <strong>({percent}%)</strong>
                      </span>
                    </div>
                    <ProgressBar
                      value={goal.currentCents}
                      max={goal.targetCents}
                      label={`${goal.name} savings progress`}
                      color={idx === 0 ? 'primary' : 'success'}
                    />
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </AppLayout>
  );
}
