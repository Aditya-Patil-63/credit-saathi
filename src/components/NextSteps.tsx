import type { DemoProfileData } from '../data/demoProfiles'
import { generateNextSteps } from '../utils/creditPlan'

interface NextStepsProps {
  profile: DemoProfileData
}

export function NextSteps({ profile }: NextStepsProps) {
  const actions = generateNextSteps(profile)

  return (
    <section
      className="next-steps-section"
      aria-labelledby="next-steps-heading"
    >
      <div className="next-steps-header">
        <h2 id="next-steps-heading" className="profile-heading">
          {profile.hasCreditHistory
            ? 'Before this card payment'
            : 'Your next steps'}
        </h2>
        {profile.hasCreditHistory && (
          <span className="next-steps-subtitle">
            {profile.id === 'manual'
              ? 'Based on your entered profile, not the slider'
              : 'Based on the demo profile, not the slider'}
          </span>
        )}
      </div>

      <ol className="next-steps-list">
        {actions.map((action) => (
          <li
            key={action.id}
            className={`next-step-item next-step-${action.tone}`}
          >
            <div className="next-step-top">
              <span className="next-step-badge">{action.badge}</span>
              <h3 className="next-step-title">{action.title}</h3>
            </div>
            <p className="next-step-description">{action.description}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
