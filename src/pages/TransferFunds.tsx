import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Plus,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { StatusBadge } from '../components/common/StatusBadge';
import { AppLayout } from '../components/layout/AppLayout';
import { useBanking } from '../context/BankingContext';
import {
  type TransferValidationErrors,
  validateTransferInput,
} from '../services/transferService';
import type { TransferMethod, TransferRecord } from '../types/banking';
import {
  formatCurrency,
  formatDate,
  parseDollarsToCents,
} from '../utils/formatters';
import './TransferFunds.css';

type Step = 1 | 2 | 3;

export function TransferFunds() {
  const { accounts, recipients, transfers, executeTransfer } = useBanking();
  const navigate = useNavigate();

  const depositAccounts = useMemo(
    () => accounts.filter((acc) => acc.isDeposit),
    [accounts]
  );

  const [mode, setMode] = useState<TransferMethod>('Interac e-Transfer');
  const [step, setStep] = useState<Step>(1);

  const [fromAccountId, setFromAccountId] = useState(
    depositAccounts[0]?.id ?? 'acc-chequing'
  );
  const [toAccountId, setToAccountId] = useState(
    depositAccounts[1]?.id ?? 'acc-savings'
  );
  const [selectedRecipientId, setSelectedRecipientId] = useState(
    recipients[0]?.id ?? ''
  );
  const [isAddingNewRecipient, setIsAddingNewRecipient] = useState(false);
  const [newRecipientName, setNewRecipientName] = useState('');
  const [newRecipientEmail, setNewRecipientEmail] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<TransferValidationErrors>({});
  const [completedTransfer, setCompletedTransfer] = useState<TransferRecord | null>(
    null
  );
  const isSubmittingRef = useRef(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fromAccount = depositAccounts.find((a) => a.id === fromAccountId);
  const toAccount = depositAccounts.find((a) => a.id === toAccountId);
  const selectedRecipient = recipients.find((r) => r.id === selectedRecipientId);

  const parsedAmountCents = parseDollarsToCents(amountInput) ?? 0;
  const feeCents = 0;
  const totalDebitCents = parsedAmountCents + feeCents;
  const remainingBalanceCents = fromAccount
    ? fromAccount.balanceCents - totalDebitCents
    : 0;
  const hasInsufficientFunds =
    Boolean(fromAccount) &&
    parsedAmountCents > 0 &&
    parsedAmountCents > (fromAccount?.balanceCents ?? 0);

  const previewRecipientLabel =
    mode === 'Interac e-Transfer'
      ? isAddingNewRecipient
        ? newRecipientName.trim() || 'New recipient'
        : selectedRecipient?.name ?? 'Select recipient'
      : toAccount
      ? `${toAccount.name} (${toAccount.maskedNumber})`
      : 'Select destination';

  const handleModeSwitch = (nextMode: TransferMethod) => {
    setMode(nextMode);
    setStep(1);
    setErrors({});
    setCompletedTransfer(null);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateTransferInput({
      mode,
      fromAccount,
      toAccount,
      selectedRecipientId,
      isAddingNewRecipient,
      newRecipientName,
      newRecipientEmail,
      amountInput,
      recipients,
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setStep(2);
  };

  const handleConfirmTransfer = () => {
    if (isSubmittingRef.current) return;
    const validation = validateTransferInput({
      mode,
      fromAccount,
      toAccount,
      selectedRecipientId,
      isAddingNewRecipient,
      newRecipientName,
      newRecipientEmail,
      amountInput,
      recipients,
    });

    if (!validation.isValid || !validation.amountCents) {
      setErrors(validation.errors);
      setStep(1);
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);

    try {
      const record = executeTransfer({
        mode,
        fromAccountId,
        toAccountId: mode === 'Internal Transfer' ? toAccountId : undefined,
        recipientId:
          mode === 'Interac e-Transfer' && !isAddingNewRecipient
            ? selectedRecipientId
            : undefined,
        newRecipient:
          mode === 'Interac e-Transfer' && isAddingNewRecipient
            ? { name: newRecipientName, email: newRecipientEmail }
            : undefined,
        amountCents: validation.amountCents,
        message,
      });

      setCompletedTransfer(record);
      setStep(3);
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleDownloadReceipt = () => {
    if (!completedTransfer) return;
    const receiptLines = [
      'NOVA BANK — SIMULATED TRANSFER RECEIPT',
      '========================================',
      `Confirmation Reference: ${completedTransfer.referenceId}`,
      `Date: ${completedTransfer.date}`,
      `Method: ${completedTransfer.method}`,
      `From Account: ${completedTransfer.fromAccountName}`,
      `Recipient / Destination: ${completedTransfer.recipientName}`,
      ...(completedTransfer.recipientEmail
        ? [`Recipient Email: ${completedTransfer.recipientEmail}`]
        : []),
      `Amount: ${formatCurrency(completedTransfer.amountCents, true)}`,
      `Transfer Fee: ${formatCurrency(completedTransfer.feeCents, true)}`,
      `Status: ${completedTransfer.status}`,
      ...(completedTransfer.message ? [`Message: ${completedTransfer.message}`] : []),
      '',
      'Educational UI Prototype Notice: No real Interac or bank funds were moved.',
    ].join('\r\n');

    const blob = new Blob([receiptLines], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nova-receipt-${completedTransfer.referenceId}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleStartAnother = () => {
    setStep(1);
    setAmountInput('');
    setMessage('');
    setIsAddingNewRecipient(false);
    setNewRecipientName('');
    setNewRecipientEmail('');
    setErrors({});
    setCompletedTransfer(null);
  };

  return (
    <AppLayout pageTitle="Transfer funds" breadcrumbLabel="Transfer funds">
      <div className="transfer-page">
        <div className="page-header-row">
          <div>
            <h1 className="page-title">Transfer funds</h1>
            <p className="page-subtitle">Send with confidence, not guesswork.</p>
          </div>
        </div>

        {/* Transfer Mode Tabs */}
        <div className="transfer-tabs" role="tablist" aria-label="Transfer method">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'Interac e-Transfer'}
            className={`transfer-tab ${mode === 'Interac e-Transfer' ? 'is-active' : ''}`}
            onClick={() => handleModeSwitch('Interac e-Transfer')}
          >
            Interac e-Transfer
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'Internal Transfer'}
            className={`transfer-tab ${mode === 'Internal Transfer' ? 'is-active' : ''}`}
            onClick={() => handleModeSwitch('Internal Transfer')}
          >
            Between my accounts
          </button>
        </div>

        {/* 3-Step Indicator */}
        <ol className="transfer-stepper" aria-label="Transfer progress">
          {[
            { num: 1, label: 'Details' },
            { num: 2, label: 'Review' },
            { num: 3, label: 'Done' },
          ].map((item) => (
            <li
              key={item.num}
              className={`transfer-step-item ${
                step === item.num
                  ? 'is-current'
                  : step > item.num
                  ? 'is-complete'
                  : ''
              }`}
              aria-current={step === item.num ? 'step' : undefined}
            >
              <span className="transfer-step-num">{item.num}</span>
              <span>{item.label}</span>
            </li>
          ))}
        </ol>

        {/* Main 2-Column Layout: Form/Steps Left + Safe Transfer Preview Right */}
        <div className="transfer-main-grid">
          <section className="card card-padded transfer-form-card" aria-label="Transfer details">
            {step === 1 && (
              <form onSubmit={handleReviewSubmit} noValidate className="transfer-form">
                <div className="transfer-form-heading">
                  <h2 className="section-title">
                    {mode === 'Interac e-Transfer'
                      ? 'Interac e-Transfer®'
                      : 'Transfer between my accounts'}
                  </h2>
                  <p className="field-hint">
                    {mode === 'Interac e-Transfer'
                      ? 'Send securely to anyone in Canada (educational simulation).'
                      : 'Move funds instantly between your NOVA deposit accounts.'}
                  </p>
                </div>

                {/* From Account */}
                <div className="field-group">
                  <label htmlFor="tr-from-account" className="field-label">
                    From account
                  </label>
                  <select
                    id="tr-from-account"
                    className="field-control"
                    value={fromAccountId}
                    onChange={(e) => {
                      setFromAccountId(e.target.value);
                      setErrors((prev) => ({ ...prev, fromAccountId: undefined }));
                    }}
                    aria-invalid={Boolean(errors.fromAccountId)}
                    aria-describedby="tr-available-balance"
                  >
                    {depositAccounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name} · {acc.last4} ({formatCurrency(acc.balanceCents)})
                      </option>
                    ))}
                  </select>
                  <p id="tr-available-balance" className="field-hint tabular-nums">
                    Available:{' '}
                    <strong>
                      {fromAccount
                        ? formatCurrency(fromAccount.balanceCents, true)
                        : '$0.00 CAD'}
                    </strong>
                  </p>
                  {errors.fromAccountId && (
                    <p className="field-error" role="alert">
                      {errors.fromAccountId}
                    </p>
                  )}
                </div>

                {/* Recipient OR Destination Account */}
                {mode === 'Interac e-Transfer' ? (
                  <div className="field-group">
                    <div className="tr-recipient-label-row">
                      <label htmlFor="tr-recipient" className="field-label">
                        Recipient
                      </label>
                      <button
                        type="button"
                        className="tr-add-recipient-btn"
                        onClick={() => {
                          setIsAddingNewRecipient((prev) => !prev);
                          setErrors((prev) => ({
                            ...prev,
                            recipient: undefined,
                            newRecipientName: undefined,
                            newRecipientEmail: undefined,
                          }));
                        }}
                      >
                        <Plus size={14} aria-hidden="true" />
                        <span>
                          {isAddingNewRecipient
                            ? 'Choose saved recipient'
                            : 'Add new recipient'}
                        </span>
                      </button>
                    </div>

                    {!isAddingNewRecipient ? (
                      <>
                        <select
                          id="tr-recipient"
                          className="field-control"
                          value={selectedRecipientId}
                          onChange={(e) => {
                            setSelectedRecipientId(e.target.value);
                            setErrors((prev) => ({ ...prev, recipient: undefined }));
                          }}
                          aria-invalid={Boolean(errors.recipient)}
                        >
                          <option value="">Select a recipient</option>
                          {recipients.map((rec) => (
                            <option key={rec.id} value={rec.id}>
                              {rec.name} · {rec.email}
                            </option>
                          ))}
                        </select>
                        {errors.recipient && (
                          <p className="field-error" role="alert">
                            {errors.recipient}
                          </p>
                        )}
                      </>
                    ) : (
                      <div className="tr-new-recipient-box">
                        <div className="field-group">
                          <label htmlFor="tr-new-name" className="field-label">
                            New recipient name
                          </label>
                          <input
                            id="tr-new-name"
                            type="text"
                            className="field-control"
                            placeholder="e.g. Jordan Lee"
                            value={newRecipientName}
                            onChange={(e) => {
                              setNewRecipientName(e.target.value);
                              setErrors((prev) => ({
                                ...prev,
                                newRecipientName: undefined,
                              }));
                            }}
                            aria-invalid={Boolean(errors.newRecipientName)}
                          />
                          {errors.newRecipientName && (
                            <p className="field-error" role="alert">
                              {errors.newRecipientName}
                            </p>
                          )}
                        </div>

                        <div className="field-group">
                          <label htmlFor="tr-new-email" className="field-label">
                            Recipient email
                          </label>
                          <input
                            id="tr-new-email"
                            type="email"
                            className="field-control"
                            placeholder="jordan.lee@example.com"
                            value={newRecipientEmail}
                            onChange={(e) => {
                              setNewRecipientEmail(e.target.value);
                              setErrors((prev) => ({
                                ...prev,
                                newRecipientEmail: undefined,
                              }));
                            }}
                            aria-invalid={Boolean(errors.newRecipientEmail)}
                          />
                          {errors.newRecipientEmail && (
                            <p className="field-error" role="alert">
                              {errors.newRecipientEmail}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="field-group">
                    <label htmlFor="tr-to-account" className="field-label">
                      To account
                    </label>
                    <select
                      id="tr-to-account"
                      className="field-control"
                      value={toAccountId}
                      onChange={(e) => {
                        setToAccountId(e.target.value);
                        setErrors((prev) => ({ ...prev, toAccountId: undefined }));
                      }}
                      aria-invalid={Boolean(errors.toAccountId)}
                    >
                      {depositAccounts.map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.name} · {acc.last4} ({formatCurrency(acc.balanceCents)})
                        </option>
                      ))}
                    </select>
                    {errors.toAccountId && (
                      <p className="field-error" role="alert">
                        {errors.toAccountId}
                      </p>
                    )}
                  </div>
                )}

                {/* Amount */}
                <div className="field-group">
                  <label htmlFor="tr-amount" className="field-label">
                    Amount (CAD)
                  </label>
                  <div className="tr-amount-input-wrap">
                    <span className="tr-currency-prefix" aria-hidden="true">
                      $
                    </span>
                    <input
                      id="tr-amount"
                      type="text"
                      inputMode="decimal"
                      className="field-control tr-amount-field tabular-nums"
                      placeholder="125.00"
                      value={amountInput}
                      onChange={(e) => {
                        setAmountInput(e.target.value);
                        setErrors((prev) => ({ ...prev, amount: undefined }));
                      }}
                      aria-invalid={Boolean(errors.amount)}
                      aria-describedby={errors.amount ? 'tr-amount-error' : undefined}
                    />
                  </div>
                  {errors.amount && (
                    <p id="tr-amount-error" className="field-error" role="alert">
                      {errors.amount}
                    </p>
                  )}
                </div>

                {/* Optional Message */}
                <div className="field-group">
                  <label htmlFor="tr-message" className="field-label">
                    Message (optional)
                  </label>
                  <input
                    id="tr-message"
                    type="text"
                    className="field-control"
                    placeholder="Dinner split – Saturday"
                    maxLength={120}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>

                <Button type="submit" size="lg" fullWidth>
                  Review transfer
                </Button>

                <p className="tr-form-disclaimer">
                  Simulated transfer only — no real Interac connection or money movement.
                </p>
              </form>
            )}

            {step === 2 && (
              <div className="transfer-review-box">
                <h2 className="section-title">Review transfer details</h2>
                <p className="field-hint">
                  Verify the recipient and amount carefully before confirming.
                </p>

                {mode === 'Interac e-Transfer' && isAddingNewRecipient && (
                  <div className="alert-banner alert-banner-warning" role="alert">
                    <AlertTriangle size={18} aria-hidden="true" />
                    <span>
                      <strong>New recipient warning:</strong> You are sending funds to a newly added contact (
                      {newRecipientEmail.trim()}). Confirm this email address is correct before sending.
                    </span>
                  </div>
                )}

                <dl className="tr-summary-list">
                  <div>
                    <dt>Transfer method</dt>
                    <dd>{mode}</dd>
                  </div>
                  <div>
                    <dt>Sending account</dt>
                    <dd>
                      {fromAccount?.name} ({fromAccount?.maskedNumber})
                    </dd>
                  </div>
                  <div>
                    <dt>
                      {mode === 'Interac e-Transfer' ? 'Recipient' : 'Destination account'}
                    </dt>
                    <dd>{previewRecipientLabel}</dd>
                  </div>
                  {mode === 'Interac e-Transfer' && (
                    <div>
                      <dt>Recipient email</dt>
                      <dd>
                        {isAddingNewRecipient
                          ? newRecipientEmail.trim()
                          : selectedRecipient?.email}
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt>Amount</dt>
                    <dd className="tabular-nums">{formatCurrency(parsedAmountCents, true)}</dd>
                  </div>
                  <div>
                    <dt>Transfer fee</dt>
                    <dd className="tabular-nums">{formatCurrency(feeCents, true)}</dd>
                  </div>
                  <div>
                    <dt>Total debit</dt>
                    <dd className="tabular-nums">
                      <strong>{formatCurrency(totalDebitCents, true)}</strong>
                    </dd>
                  </div>
                  <div>
                    <dt>Remaining balance</dt>
                    <dd className="tabular-nums">
                      {formatCurrency(remainingBalanceCents, true)}
                    </dd>
                  </div>
                  {message.trim() && (
                    <div>
                      <dt>Message</dt>
                      <dd>{message.trim()}</dd>
                    </div>
                  )}
                </dl>

                <div className="tr-review-actions">
                  <Button
                    variant="outline"
                    onClick={() => setStep(1)}
                    disabled={isSubmitting}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="primary"
                    onClick={handleConfirmTransfer}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Processing…' : 'Confirm transfer'}
                  </Button>
                </div>
              </div>
            )}

            {step === 3 && completedTransfer && (
              <div className="transfer-done-box" role="status" aria-live="polite">
                <div className="tr-success-icon" aria-hidden="true">
                  <CheckCircle2 size={32} />
                </div>
                <h2 className="tr-success-title">Transfer successful</h2>
                <p className="tr-success-sub">
                  Your simulated {completedTransfer.method} has been recorded and your account balance has been updated.
                </p>

                <dl className="tr-summary-list">
                  <div>
                    <dt>Confirmation number</dt>
                    <dd className="tabular-nums">
                      <strong>{completedTransfer.referenceId}</strong>
                    </dd>
                  </div>
                  <div>
                    <dt>Recipient</dt>
                    <dd>{completedTransfer.recipientName}</dd>
                  </div>
                  <div>
                    <dt>Amount</dt>
                    <dd className="tabular-nums">
                      <strong>{formatCurrency(completedTransfer.amountCents, true)}</strong>
                    </dd>
                  </div>
                  <div>
                    <dt>Date</dt>
                    <dd>{formatDate(completedTransfer.date)}</dd>
                  </div>
                </dl>

                <div className="tr-done-actions">
                  <Button variant="outline" onClick={handleDownloadReceipt}>
                    <Download size={15} aria-hidden="true" />
                    <span>Download receipt</span>
                  </Button>
                  <Button variant="secondary" onClick={handleStartAnother}>
                    Make another transfer
                  </Button>
                  <Button variant="primary" onClick={() => navigate('/dashboard')}>
                    Return to dashboard
                  </Button>
                </div>
              </div>
            )}
          </section>

          {/* Safe Transfer Preview Panel (D05 Right / M05 Below) */}
          <aside
            className="card-lavender card-padded tr-preview-panel"
            aria-label="Safe transfer preview"
            aria-live="polite"
          >
            <span className="eyebrow eyebrow-primary">SAFE TRANSFER PREVIEW</span>
            <h2 className="tr-preview-heading">Know before you send.</h2>

            {mode === 'Interac e-Transfer' && isAddingNewRecipient ? (
              <div className="tr-preview-badge is-warning">
                <AlertTriangle size={15} aria-hidden="true" />
                <span>New recipient · Double-check email</span>
              </div>
            ) : (
              <div className="tr-preview-badge is-verified">
                <UserCheck size={15} aria-hidden="true" />
                <span>
                  {mode === 'Interac e-Transfer'
                    ? 'Verified saved contact'
                    : 'Your own NOVA account'}
                </span>
              </div>
            )}

            <p className="tr-preview-note">
              {hasInsufficientFunds
                ? 'This amount exceeds your available balance in the selected account.'
                : parsedAmountCents > 0
                ? `Balance stays at ${formatCurrency(
                    remainingBalanceCents
                  )} after this transfer.`
                : 'Enter an amount to preview your fee, total debit, and remaining balance.'}
            </p>

            <dl className="tr-preview-rows">
              <div>
                <dt>Recipient</dt>
                <dd>{previewRecipientLabel}</dd>
              </div>
              <div>
                <dt>Transfer amount</dt>
                <dd className="tabular-nums">{formatCurrency(parsedAmountCents)}</dd>
              </div>
              <div>
                <dt>Transfer fee</dt>
                <dd className="tabular-nums">{formatCurrency(feeCents)}</dd>
              </div>
              <div className="tr-preview-divider">
                <dt>Total debit</dt>
                <dd className="tabular-nums">
                  <strong>{formatCurrency(totalDebitCents)}</strong>
                </dd>
              </div>
              <div>
                <dt>Remaining balance</dt>
                <dd
                  className={`tabular-nums ${
                    hasInsufficientFunds ? 'text-danger' : ''
                  }`}
                >
                  <strong>{formatCurrency(remainingBalanceCents)}</strong>
                </dd>
              </div>
            </dl>

            <p className="tr-preview-security">
              <ShieldCheck size={14} aria-hidden="true" />
              <span>Protected by NOVA Bank educational safe-preview verification.</span>
            </p>
          </aside>
        </div>

        {/* Transfer History */}
        <section className="card tx-results-card" aria-labelledby="tr-history-heading">
          <div className="tx-results-header">
            <h2 id="tr-history-heading" className="section-title">
              Transfer history
            </h2>
            <span className="tx-count-badge">{transfers.length} transfers</span>
          </div>

          <div className="tx-table-wrap desktop-only">
            <table className="tx-table">
              <thead>
                <tr>
                  <th scope="col">Date</th>
                  <th scope="col">Recipient</th>
                  <th scope="col">Method</th>
                  <th scope="col">Reference</th>
                  <th scope="col">Status</th>
                  <th scope="col" className="tx-col-right">
                    Amount (CAD)
                  </th>
                </tr>
              </thead>
              <tbody>
                {transfers.map((tr) => (
                  <tr key={tr.id}>
                    <td className="tx-cell-muted">{formatDate(tr.date)}</td>
                    <td>
                      <span className="tx-merchant-name">{tr.recipientName}</span>
                      <span className="tx-account-sub">From {tr.fromAccountName}</span>
                    </td>
                    <td>{tr.method}</td>
                    <td className="tx-cell-muted tabular-nums">{tr.referenceId}</td>
                    <td>
                      <StatusBadge
                        status={tr.status}
                        tone={tr.status === 'Completed' ? 'positive' : 'neutral'}
                      />
                    </td>
                    <td className="tx-col-right tx-amount-cell tabular-nums">
                      -{formatCurrency(tr.amountCents)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="tx-mobile-list mobile-only">
            {transfers.map((tr) => (
              <li key={tr.id} className="inv-mobile-order">
                <div className="tx-mobile-row-top">
                  <span className="tx-merchant-name">{tr.recipientName}</span>
                  <strong className="tabular-nums">
                    -{formatCurrency(tr.amountCents)}
                  </strong>
                </div>
                <div className="tx-mobile-row-bottom">
                  <span className="tx-mobile-meta">
                    {formatDate(tr.date, true)} · {tr.method} · {tr.referenceId}
                  </span>
                  <StatusBadge
                    status={tr.status}
                    tone={tr.status === 'Completed' ? 'positive' : 'neutral'}
                  />
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </AppLayout>
  );
}
