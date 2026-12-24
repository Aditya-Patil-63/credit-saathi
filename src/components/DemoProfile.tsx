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
  const items = [
    {
      label: 'Credit card limit',
      value: profile.creditCardLimit,
    },
    {
      label: 'Outstanding card balance',
      value: profile.outstandingCardBalance,
    },
    {
      label: 'Cash available after essential expenses',
      value: profile.cashAfterEssentials,
    },
    {
      label: 'Unpaid EMI due before her next salary',
      value: profile.unpaidEmiDue,
    },
  ]

  return (
    <section
      className="profile-section"
      aria-labelledby={`profile-${profile.id}-heading`}
    >
      <h2 id={`profile-${profile.id}-heading`} className="profile-heading">
        {profile.name}’s Profile
      </h2>

      <dl className="profile-grid">
        {items.map((item) => (
          <div key={item.label} className="profile-item">
            <dt className="profile-label">{item.label}</dt>
            <dd className="profile-value">{formatINR(item.value)}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
