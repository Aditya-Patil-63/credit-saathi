import { useState } from 'react'
import type { DemoProfileData } from '../data/demoProfiles'

interface DemoProfileProps {
  profile: DemoProfileData
  canRecordEmiPaid?: boolean
  isEmiPaid?: boolean
  originalCashAmount?: number
  originalEmiAmount?: number
  onConfirmEmiPaid?: () => void
  onResetDemo?: () => void
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function formatINR(amount: number): string {
  return inrFormatter.format(amount)
}

export function DemoProfile({
  profile,
  canRecordEmiPaid = false,
  isEmiPaid = false,
  originalCashAmount,
  originalEmiAmount,
  onConfirmEmiPaid,
  onResetDemo,
}: DemoProfileProps) {
  const [confirmOpen, setConfirmOpen] = useState(false)

  if (!profile.hasCreditHistory) {
    return (
      <section
        className="profile-section"
        aria-labelledby={`profile-${profile.id}-heading`}
      >
        <h2 id={`profile-${profile.id}-heading`} className="profile-heading">
          {profile.name}’s Profile
        </h2>

        <dl className="profile-grid">
          <div className="profile-item">
            <dt className="profile-label">
              Cash available after essential expenses
            </dt>
            <dd className="profile-value">
              {formatINR(profile.cashAfterEssentials)}
            </dd>
          </div>

          <div className="profile-item profile-item-muted">
            <dt className="profile-label">Credit history</dt>
            <dd className="profile-status">{profile.creditHistoryNote}</dd>
          </div>
        </dl>

        <p className="no-history-note">
          Because there is no credit card or EMI data on file, the payment
          calculator is hidden and no credit score is estimated.
        </p>
      </section>
    )
  }

  const cashAfterPayment =
    (originalCashAmount ?? profile.cashAfterEssentials) -
    (originalEmiAmount ?? profile.unpaidEmiDue)

  const items = [
    {
      id: 'limit',
      label: 'Credit card limit',
      value: profile.creditCardLimit,
      isOverdue: false,
      isPaid: false,
    },
    {
      id: 'balance',
      label: 'Outstanding card balance',
      value: profile.outstandingCardBalance,
      isOverdue: false,
      isPaid: false,
    },
    {
      id: 'cash',
      label: 'Cash available after essential expenses',
      value: profile.cashAfterEssentials,
      isOverdue: false,
      isPaid: false,
    },
    {
      id: 'emi',
      label: profile.emiLabel,
      value: profile.unpaidEmiDue,
      isOverdue: profile.emiStatus === 'overdue',
      isPaid: isEmiPaid,
    },
  ]

  function handleConfirm() {
    setConfirmOpen(false)
    if (!isEmiPaid && onConfirmEmiPaid) {
      onConfirmEmiPaid()
    }
  }

  return (
    <section
      className="profile-section"
      aria-labelledby={`profile-${profile.id}-heading`}
    >
      <div className="profile-header-row">
        <h2 id={`profile-${profile.id}-heading`} className="profile-heading">
          {profile.id === 'manual' ? 'Your Profile' : `${profile.name}’s Profile`}
        </h2>
        {isEmiPaid && onResetDemo && (
          <button
            type="button"
            className="btn-link"
            onClick={() => {
              setConfirmOpen(false)
              onResetDemo()
            }}
          >
            Reset demo
          </button>
        )}
      </div>

      <dl className="profile-grid">
        {items.map((item) => (
          <div
            key={item.id}
            className={`profile-item${item.isOverdue ? ' profile-item-overdue' : ''}${item.isPaid ? ' profile-item-paid' : ''}`}
          >
            {item.id === 'emi' && item.isPaid ? (
              <>
                <dt className="profile-label">EMI recorded as paid</dt>
                <dd className="profile-value">
                  {formatINR(originalEmiAmount ?? 0)} paid
                </dd>
                <p className="emi-paid-status">
                  {formatINR(item.value)} still due
                </p>
              </>
            ) : (
              <>
                <dt className="profile-label">{item.label}</dt>
                <dd className="profile-value">{formatINR(item.value)}</dd>

                {item.id === 'emi' && canRecordEmiPaid && !isEmiPaid && (
                  <div className="profile-card-action">
                    <button
                      type="button"
                      className="btn-emi-action"
                      onClick={() => setConfirmOpen(true)}
                    >
                      Record EMI as paid
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        ))}
      </dl>

      {confirmOpen && !isEmiPaid && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="record-emi-dialog-title"
          aria-describedby="record-emi-dialog-desc"
        >
          <div className="modal-dialog">
            <h3 id="record-emi-dialog-title" className="modal-title">
              Confirm demo EMI payment
            </h3>
            <p id="record-emi-dialog-desc" className="modal-description">
              Record a {formatINR(originalEmiAmount ?? profile.unpaidEmiDue)}{' '}
              EMI payment? This will reduce {profile.name}’s available cash from{' '}
              {formatINR(originalCashAmount ?? profile.cashAfterEssentials)} to{' '}
              {formatINR(cashAfterPayment)}.
            </p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={handleConfirm}
              >
                Confirm payment
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setConfirmOpen(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
