import { useState } from 'react';
import { ArrowUpRight, Info, TrendingDown, TrendingUp } from 'lucide-react';
import {
  Area,
  AreaChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StatusBadge } from '../components/common/StatusBadge';
import { AppLayout } from '../components/layout/AppLayout';
import {
  CRYPTO_HOLDINGS,
  INVESTMENT_ACCOUNTS,
  INVESTMENT_TRANSACTIONS,
  PORTFOLIO_HISTORY,
  PORTFOLIO_RETURN_CENTS,
  PORTFOLIO_RETURN_PERCENT,
  PORTFOLIO_TOTAL_CENTS,
} from '../data/investments';
import type { TimePeriod } from '../types/banking';
import { formatCurrency, formatDate } from '../utils/formatters';
import './Investments.css';

const TIME_PERIODS: TimePeriod[] = ['1M', '3M', '6M', '1Y', 'ALL'];

export function Investments() {
  const [period, setPeriod] = useState<TimePeriod>('6M');
  const chartData = PORTFOLIO_HISTORY[period];
  const cryptoTotalCents = CRYPTO_HOLDINGS.reduce((s, c) => s + c.valueCents, 0);

  const allocationData = INVESTMENT_ACCOUNTS.map((acc) => ({
    name: acc.name,
    valueDollars: acc.balanceCents / 100,
    percent: ((acc.balanceCents / PORTFOLIO_TOTAL_CENTS) * 100).toFixed(1),
    color: acc.color,
  }));

  const startPoint = chartData[0];
  const endPoint = chartData[chartData.length - 1];

  return (
    <AppLayout pageTitle="Investments" breadcrumbLabel="Investments">
      <div className="investments-page">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Investments</h1>
            <p className="page-subtitle">Your future, in focus.</p>
          </div>
          <p className="inv-disclaimer-pill">
            <Info size={14} aria-hidden="true" />
            <span>Fictional market data for educational simulation</span>
          </p>
        </div>

        {/* Top Row: Portfolio Value Card + Performance Chart */}
        <div className="inv-top-grid">
          <section
            className="card-navy inv-hero-card"
            aria-label="Total investment portfolio value"
          >
            <span className="balance-hero-eyebrow">TOTAL PORTFOLIO VALUE</span>
            <p className="inv-hero-amount tabular-nums">
              {formatCurrency(PORTFOLIO_TOTAL_CENTS)}
            </p>
            <p className="inv-hero-return tabular-nums">
              +{formatCurrency(PORTFOLIO_RETURN_CENTS)} (+{PORTFOLIO_RETURN_PERCENT}%)
            </p>
            <p className="balance-hero-sub">
              Past 6 months · Includes all investment accounts (CAD)
            </p>
          </section>

          <section className="card card-padded" aria-labelledby="perf-heading">
            <div className="inv-perf-header">
              <div>
                <h2 id="perf-heading" className="section-title">
                  Portfolio performance
                </h2>
                <p className="inv-perf-sub">
                  {period} trend · {formatCurrency(startPoint.valueCents)} to{' '}
                  {formatCurrency(endPoint.valueCents)}
                </p>
              </div>

              <div className="inv-period-tabs" role="group" aria-label="Chart time period">
                {TIME_PERIODS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`inv-period-btn ${period === p ? 'is-active' : ''}`}
                    aria-pressed={period === p}
                    onClick={() => setPeriod(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="inv-line-chart-wrap" aria-hidden="true">
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart
                  data={chartData}
                  accessibilityLayer={false}
                  margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="novaPortfolioFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4F46E5" stopOpacity={0.18} />
                      <stop offset="100%" stopColor="#4F46E5" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="label"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 12 }}
                  />
                  <YAxis
                    domain={['dataMin - 400', 'dataMax + 300']}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    tickFormatter={(v: number) => `$${(v / 1000).toFixed(1)}k`}
                  />
                  <Tooltip
                    formatter={(value) => [
                      `$${Number(value ?? 0).toLocaleString('en-CA', {
                        minimumFractionDigits: 2,
                      })} CAD`,
                      'Portfolio value',
                    ]}
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E2E8F0',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="valueDollars"
                    stroke="#4F46E5"
                    strokeWidth={2.5}
                    fill="url(#novaPortfolioFill)"
                    dot={{ r: 3, fill: '#4F46E5' }}
                    activeDot={{ r: 5, fill: '#4338CA' }}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Accessible Text Summary for Chart */}
            <p className="sr-only">
              Portfolio performance for period {period}: grew from{' '}
              {formatCurrency(startPoint.valueCents)} ({startPoint.label}) to{' '}
              {formatCurrency(endPoint.valueCents)} ({endPoint.label}).
            </p>
          </section>
        </div>

        {/* 4 Investment Account Cards */}
        <section aria-label="Investment accounts" className="inv-accounts-grid">
          {INVESTMENT_ACCOUNTS.map((acc) => (
            <div key={acc.id} className="card inv-account-card">
              <div className="inv-account-top">
                <span className="inv-account-name">{acc.name}</span>
                <ArrowUpRight size={15} className="inv-account-arrow" aria-hidden="true" />
              </div>
              <p className="inv-account-balance tabular-nums">
                {formatCurrency(acc.balanceCents)}
              </p>
              <span className="inv-account-sub">{acc.subtitle}</span>
            </div>
          ))}
        </section>

        {/* Middle Row: Allocation Donut + Crypto Holdings */}
        <div className="inv-mid-grid">
          <section className="card card-padded" aria-labelledby="alloc-heading">
            <h2 id="alloc-heading" className="section-title">
              Portfolio allocation
            </h2>
            <div className="inv-alloc-body">
              <div
                className="inv-donut-wrap"
                role="img"
                aria-label="Portfolio allocation donut chart: TFSA 44.7%, RRSP 34.7%, Non-Registered 12.5%, Cryptocurrency 8.1%"
              >
                <ResponsiveContainer width={160} height={160}>
                  <PieChart accessibilityLayer={false}>
                    <Pie
                      data={allocationData}
                      dataKey="valueDollars"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={46}
                      outerRadius={70}
                      paddingAngle={2}
                      isAnimationActive={false}
                    >
                      {allocationData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) => `$${Number(val ?? 0).toLocaleString('en-CA')} CAD`}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <ul className="inv-alloc-legend">
                {allocationData.map((item) => (
                  <li key={item.name} className="inv-alloc-legend-row">
                    <span className="inv-legend-left">
                      <span
                        className="inv-legend-dot"
                        style={{ backgroundColor: item.color }}
                        aria-hidden="true"
                      />
                      <span>{item.name}</span>
                    </span>
                    <span className="inv-legend-pct tabular-nums">{item.percent}%</span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="inv-card-note">Calculated from live investment balances.</p>
          </section>

          <section className="card card-padded" aria-labelledby="crypto-heading">
            <div className="section-heading-row">
              <h2 id="crypto-heading" className="section-title">
                Crypto holdings
              </h2>
              <strong className="inv-crypto-total tabular-nums">
                {formatCurrency(cryptoTotalCents)}
              </strong>
            </div>

            <ul className="inv-crypto-list">
              {CRYPTO_HOLDINGS.map((coin) => {
                const isUp = coin.changePercent >= 0;
                return (
                  <li key={coin.id} className="inv-crypto-row">
                    <div className="inv-crypto-left">
                      <span className="inv-crypto-symbol">{coin.symbol}</span>
                      <div>
                        <p className="inv-crypto-name">{coin.name}</p>
                        <p className="inv-crypto-qty tabular-nums">
                          {coin.quantity} {coin.symbol}
                        </p>
                      </div>
                    </div>

                    <div className="inv-crypto-right">
                      <strong className="tabular-nums">
                        {formatCurrency(coin.valueCents)}
                      </strong>
                      <span
                        className={`inv-crypto-change tabular-nums ${
                          isUp ? 'text-positive' : 'text-danger'
                        }`}
                      >
                        {isUp ? (
                          <TrendingUp size={12} aria-hidden="true" />
                        ) : (
                          <TrendingDown size={12} aria-hidden="true" />
                        )}
                        <span>
                          {isUp ? '+' : ''}
                          {coin.changePercent.toFixed(2)}%
                        </span>
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>

            <p className="inv-card-note">
              Simulated educational crypto balances — prices do not reflect live market feeds.
            </p>
          </section>
        </div>

        {/* Investment Transaction History */}
        <section className="card tx-results-card" aria-labelledby="inv-history-heading">
          <div className="tx-results-header">
            <h2 id="inv-history-heading" className="section-title">
              Investment history
            </h2>
            <span className="tx-count-badge">
              {INVESTMENT_TRANSACTIONS.length} orders
            </span>
          </div>

          <div className="tx-table-wrap desktop-only">
            <table className="tx-table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Asset</th>
                  <th scope="col">Type</th>
                  <th scope="col">Account</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="tx-col-right">
                    Amount (CAD)
                  </th>
                </tr>
              </thead>
              <tbody>
                {INVESTMENT_TRANSACTIONS.map((item) => (
                  <tr key={item.id}>
                    <td className="tx-cell-muted">{formatDate(item.date)}</td>
                    <td>
                      <span className="tx-merchant-name">{item.asset}</span>
                      {item.ticker && (
                        <span className="inv-ticker-tag">{item.ticker}</span>
                      )}
                    </td>
                    <td>{item.type}</td>
                    <td>{item.account}</td>
                    <td>
                      <StatusBadge status={item.status} tone="positive" />
                    </td>
                    <td className="tx-col-right tx-amount-cell tabular-nums">
                      {formatCurrency(item.amountCents)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="tx-mobile-list mobile-only">
            {INVESTMENT_TRANSACTIONS.map((item) => (
              <li key={item.id} className="inv-mobile-order">
                <div className="tx-mobile-row-top">
                  <span className="tx-merchant-name">
                    {item.asset}
                    {item.ticker ? ` (${item.ticker})` : ''}
                  </span>
                  <strong className="tabular-nums">
                    {formatCurrency(item.amountCents)}
                  </strong>
                </div>
                <div className="tx-mobile-row-bottom">
                  <span className="tx-mobile-meta">
                    {formatDate(item.date, true)} · {item.type} · {item.account}
                  </span>
                  <StatusBadge status={item.status} tone="positive" />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <p className="tx-footnote">
          Educational disclaimer: All investment balances, portfolio returns, asset prices, and cryptocurrency figures are fictional and simulated for academic demonstration.
        </p>
      </div>
    </AppLayout>
  );
}
