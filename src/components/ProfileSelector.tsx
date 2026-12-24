import type { DemoProfileData } from '../data/demoProfiles'

interface ProfileSelectorProps {
  profiles: DemoProfileData[]
  selectedId: string
  onSelect: (profileId: string) => void
}

export function ProfileSelector({
  profiles,
  selectedId,
  onSelect,
}: ProfileSelectorProps) {
  return (
    <nav className="profile-selector" aria-label="Demo profiles">
      {profiles.map((profile) => {
        const isSelected = profile.id === selectedId
        return (
          <button
            key={profile.id}
            type="button"
            className={`selector-btn${isSelected ? ' selector-btn-active' : ''}`}
            aria-pressed={isSelected}
            onClick={() => onSelect(profile.id)}
          >
            {profile.name}
          </button>
        )
      })}
    </nav>
  )
}
