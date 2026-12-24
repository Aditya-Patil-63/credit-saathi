import type { DemoProfileData } from '../data/demoProfiles'

interface DemoProfileProps {
  profile: DemoProfileData
}

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function formatINR(amount: number): string {
  return inrFormatter.format(amount)
}

export function DemoProfile({ profile }: DemoProfileProps) {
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

  const items = [
    {
      label: 'Credit card limit',
      value: profile.creditCardLimit,
      isOverdue: false,
    },
    {
      label: 'Outstanding card balance',
      value: profile.outstandingCardBalance,
      isOverdue: false,
    },
    {
      label: 'Cash available after essential expenses',
      value: profile.cashAfterEssentials,
      isOverdue: false,
    },
    {
      label: profile.emiLabel,
      value: profile.unpaidEmiDue,
      isOverdue: profile.emiStatus === 'overdue',
    },
  ]

  return (
    <section
      className="profile-section"
      aria-labelledby={`profile-${profile.id}-heading`}
    >
      <h2 id={`profile-${profile.id}-heading`} className="profile-heading">
        {profile.id === 'manual' ? 'Your Profile' : `${profile.name}’s Profile`}
      </h2>

      <dl className="profile-grid">
        {items.map((item) => (
          <div
            key={item.label}
            className={`profile-item${item.isOverdue ? ' profile-item-overdue' : ''}`}
          >
            <dt className="profile-label">{item.label}</dt>
            <dd className="profile-value">{formatINR(item.value)}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
