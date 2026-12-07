import { useMemo, useState } from 'react';
import { ArrowDownUp, Download, RotateCcw, Search } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { Modal } from '../components/common/Modal';
import { StatusBadge } from '../components/common/StatusBadge';
import { AppLayout } from '../components/layout/AppLayout';
import { useBanking } from '../context/BankingContext';
import type { Transaction, TransactionCategory } from '../types/banking';
import {
  filterAndSortTransactions,
  getTotalDepositBalanceCents,
  type TransactionFilterOptions,
} from '../utils/calculations';
import {
  formatCurrency,
  formatDate,
  formatSignedCurrency,
  generateTransactionsCsv,
} from '../utils/formatters';
import './Transactions.css';

const CATEGORIES: Array<'all' | TransactionCategory> = [
  'all',
  'Groceries',
  'Dining',
  'Transport',
  'Health',
  'Income',
  'Shopping',
  'Subscription',
  'Utilities',
  'Transfer',
  'Other',
];

export function Transactions() {
  const { accounts, transactions, balanceVisible } = useBanking();
  const [searchParams, setSearchParams] = useSearchParams();

  const accountParam = searchParams.get('account') ?? 'all';
  const activeAccountId =
    accountParam === 'all' || accounts.some((a) => a.id === accountParam)
      ? accountParam
      : 'all';

  const [filters, setFilters] = useState<Omit<TransactionFilterOptions, 'accountId'>>({
    search: '',
    dateRange: 'all',
    category: 'all',
    flowType: 'all',
    sortBy: 'date-desc',
  });

  const [selectedTx, setSelectedTx] = useState<Transaction | null>(null);

  const accountMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const acc of accounts) {
      map[acc.id] = `${acc.name} (${acc.maskedNumber})`;
    }
    return map;
  }, [accounts]);

  const selectedAccount = accounts.find((a) => a.id === activeAccountId);
  const displayedBalanceCents = selectedAccount
    ? selectedAccount.balanceCents
    : getTotalDepositBalanceCents(accounts);

  const fullFilters: TransactionFilterOptions = useMemo(
    () => ({
      ...filters,
      accountId: activeAccountId,
    }),
    [filters, activeAccountId]
  );

  const filteredTransactions = useMemo(
    () => filterAndSortTransactions(transactions, fullFilters),
    [transactions, fullFilters]
  );

  const handleAccountChange = (nextAccountId: string) => {
    if (nextAccountId === 'all') {
      searchParams.delete('account');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ account: nextAccountId }, { replace: true });
    }
  };

  const handleResetFilters = () => {
    setFilters({
      search: '',
      dateRange: 'all',
      category: 'all',
      flowType: 'all',
      sortBy: 'date-desc',
    });
    setSearchParams({}, { replace: true });
  };

  const handleDownloadCsv = () => {
    const csvContent = generateTransactionsCsv(filteredTransactions, accountMap);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `nova-bank-transactions-${activeAccountId}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const hasActiveFilters =
    activeAccountId !== 'all' ||
    filters.search !== '' ||
    filters.dateRange !== 'all' ||
    filters.category !== 'all' ||
    filters.flowType !== 'all' ||
    filters.sortBy !== 'date-desc';

  return (
    <AppLayout pageTitle="Transactions" breadcrumbLabel="Transactions">
      <div className="transactions-page">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Transactions</h1>
            <p className="page-subtitle">A clear view of every dollar.</p>
          </div>

          <div className="tx-header-actions">
            <div className="tx-selected-balance" aria-live="polite">
              <span className="tx-balance-label">
                {selectedAccount ? selectedAccount.name : 'Deposit balance'}
              </span>
              <strong className="tx-balance-value tabular-nums">
                {balanceVisible ? formatCurrency(displayedBalanceCents, true) : '$ ••••••'}
              </strong>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadCsv}
              disabled={filteredTransactions.length === 0}
            >
              <Download size={15} aria-hidden="true" />
              <span>Download statement</span>
            </Button>
          </div>
        </div>

        {/* Filter Bar */}
        <section className="tx-filters-panel" aria-label="Transaction filters">
          <div className="tx-filters-primary">
            <div className="tx-filter-item">
              <label htmlFor="tx-account-select" className="sr-only">
                Filter by account
              </label>
              <select
                id="tx-account-select"
                className="field-control"
                value={activeAccountId}
                onChange={(e) => handleAccountChange(e.target.value)}
              >
                <option value="all">All accounts</option>
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} · {acc.last4}
                  </option>
                ))}
              </select>
            </div>

            <div className="tx-filter-item tx-search-wrap">
              <label htmlFor="tx-search-input" className="sr-only">
                Search merchants or amounts
              </label>
              <Search size={16} className="tx-search-icon" aria-hidden="true" />
              <input
                id="tx-search-input"
                type="search"
                className="field-control tx-search-input"
                placeholder="Search merchants or amounts"
                value={filters.search}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, search: e.target.value }))
                }
              />
            </div>

            <div className="tx-filter-item">
              <label htmlFor="tx-date-select" className="sr-only">
                Filter by date range
              </label>
              <select
                id="tx-date-select"
                className="field-control"
                value={filters.dateRange}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    dateRange: e.target.value as TransactionFilterOptions['dateRange'],
                  }))
                }
              >
                <option value="all">All dates</option>
                <option value="dec-1-7">Dec 1–7, 2026</option>
                <option value="dec-2026">December 2026</option>
                <option value="nov-2026">November 2026</option>
              </select>
            </div>

            <div className="tx-filter-item">
              <label htmlFor="tx-category-select" className="sr-only">
                Filter by category
              </label>
              <select
                id="tx-category-select"
                className="field-control"
                value={filters.category}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    category: e.target.value as TransactionFilterOptions['category'],
                  }))
                }
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'all' ? 'All categories' : cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="tx-filters-secondary">
            <div className="tx-secondary-controls">
              <div className="tx-flow-group" role="group" aria-label="Transaction type filter">
                {(
                  [
                    { id: 'all', label: 'All types' },
                    { id: 'expenses', label: 'Expenses' },
                    { id: 'income', label: 'Income' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`tx-chip-btn ${filters.flowType === item.id ? 'is-active' : ''}`}
                    aria-pressed={filters.flowType === item.id}
                    onClick={() =>
                      setFilters((prev) => ({ ...prev, flowType: item.id }))
                    }
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="tx-sort-wrap">
                <ArrowDownUp size={15} aria-hidden="true" />
                <label htmlFor="tx-sort-select" className="sr-only">
                  Sort transactions
                </label>
                <select
                  id="tx-sort-select"
                  className="tx-sort-select"
                  value={filters.sortBy}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      sortBy: e.target.value as TransactionFilterOptions['sortBy'],
                    }))
                  }
                >
                  <option value="date-desc">Newest first</option>
                  <option value="date-asc">Oldest first</option>
                  <option value="amount-desc">Highest amount</option>
                  <option value="amount-asc">Lowest amount</option>
                </select>
              </div>
            </div>

            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={handleResetFilters}>
                <RotateCcw size={14} aria-hidden="true" />
                <span>Reset filters</span>
              </Button>
            )}
          </div>
        </section>

        {/* Results Card */}
        <section className="card tx-results-card" aria-labelledby="tx-activity-heading">
          <div className="tx-results-header">
            <h2 id="tx-activity-heading" className="section-title">
              Recent activity
            </h2>
            <span className="tx-count-badge" aria-live="polite">
              {filteredTransactions.length}{' '}
              {filteredTransactions.length === 1 ? 'transaction' : 'transactions'}
            </span>
          </div>

          {filteredTransactions.length === 0 ? (
            <EmptyState
              title="No matching transactions"
              description="Try adjusting your search keyword, date range, or category filters."
              actionLabel="Reset all filters"
              onAction={handleResetFilters}
            />
          ) : (
            <>
              {/* Desktop Table */}
              <div className="tx-table-wrap desktop-only">
                <table className="tx-table">
                  <thead>
                    <tr>
                      <th scope="col">Merchant</th>
                      <th scope="col">Date</th>
                      <th scope="col">Category</th>
                      <th scope="col">Status</th>
                      <th scope="col" className="tx-col-right">
                        Amount (CAD)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.map((tx) => (
                      <tr
                        key={tx.id}
                        className="tx-table-row"
                        onClick={() => setSelectedTx(tx)}
                      >
                        <td>
                          <button
                            type="button"
                            className="tx-row-trigger"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTx(tx);
                            }}
                          >
                            <span className="tx-merchant-name">{tx.merchant}</span>
                            <span className="tx-account-sub">
                              {accountMap[tx.accountId]}
                            </span>
                          </button>
                        </td>
                        <td className="tx-cell-muted">{formatDate(tx.date)}</td>
                        <td>{tx.category}</td>
                        <td>
                          <StatusBadge
                            status={tx.status}
                            tone={tx.amountCents > 0 ? 'positive' : 'neutral'}
                          />
                        </td>
                        <td
                          className={`tx-col-right tx-amount-cell tabular-nums ${
                            tx.amountCents > 0 ? 'text-positive' : 'text-negative'
                          }`}
                        >
                          {formatSignedCurrency(tx.amountCents)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Transaction Cards matching M03 */}
              <ul className="tx-mobile-list mobile-only">
                {filteredTransactions.map((tx) => (
                  <li key={tx.id} className="tx-mobile-item">
                    <button
                      type="button"
                      className="tx-mobile-btn"
                      onClick={() => setSelectedTx(tx)}
                    >
                      <div className="tx-mobile-row-top">
                        <span className="tx-merchant-name">{tx.merchant}</span>
                        <span
                          className={`tx-amount-cell tabular-nums ${
                            tx.amountCents > 0 ? 'text-positive' : 'text-negative'
                          }`}
                        >
                          {formatSignedCurrency(tx.amountCents)}
                        </span>
                      </div>
                      <div className="tx-mobile-row-bottom">
                        <span className="tx-mobile-meta">
                          {formatDate(tx.date, true)} · {tx.category}
                        </span>
                        <StatusBadge
                          status={tx.status}
                          tone={tx.amountCents > 0 ? 'positive' : 'neutral'}
                        />
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <p className="tx-footnote">
          Showing simulated CAD transaction history. Click any transaction to inspect full details.
        </p>
      </div>

      {/* Transaction Details Modal */}
      <Modal
        isOpen={Boolean(selectedTx)}
        onClose={() => setSelectedTx(null)}
        title={selectedTx?.merchant ?? 'Transaction details'}
        subtitle={
          selectedTx
            ? `${formatDate(selectedTx.date)} · ${selectedTx.category}`
            : undefined
        }
      >
        {selectedTx && (
          <div className="tx-detail-content">
            <div className="tx-detail-amount-box">
              <span className="tx-detail-label">Amount (CAD)</span>
              <strong
                className={`tx-detail-amount tabular-nums ${
                  selectedTx.amountCents > 0 ? 'text-positive' : ''
                }`}
              >
                {formatSignedCurrency(selectedTx.amountCents)}
              </strong>
              <StatusBadge
                status={selectedTx.status}
                tone={selectedTx.amountCents > 0 ? 'positive' : 'neutral'}
              />
            </div>

            <dl className="tx-detail-grid">
              <div>
                <dt>Transaction ID</dt>
                <dd className="tabular-nums">{selectedTx.id}</dd>
              </div>
              <div>
                <dt>Account</dt>
                <dd>{accountMap[selectedTx.accountId]}</dd>
              </div>
              <div>
                <dt>Type</dt>
                <dd>
                  {selectedTx.type === 'credit'
                    ? 'Credit / Deposit'
                    : 'Debit / Expense'}
                </dd>
              </div>
              <div>
                <dt>Reference</dt>
                <dd className="tabular-nums">{selectedTx.referenceId ?? '—'}</dd>
              </div>
              {selectedTx.note && (
                <div className="tx-detail-full">
                  <dt>Description</dt>
                  <dd>{selectedTx.note}</dd>
                </div>
              )}
            </dl>

            <Button variant="outline" onClick={() => setSelectedTx(null)} fullWidth>
              Close details
            </Button>
          </div>
        )}
      </Modal>
    </AppLayout>
  );
}
