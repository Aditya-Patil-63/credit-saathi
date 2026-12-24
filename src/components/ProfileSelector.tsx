import type { DemoProfileData } from '../data/demoProfiles'

interface ProfileSelectorProps {
  profiles: DemoProfileData[]
  selectedId: string
  onSelect: (profileId: string) => void
  onSelectManual: () => void
  isManualSelected: boolean
}

export function ProfileSelector({
  profiles,
  selectedId,
  onSelect,
  onSelectManual,
  isManualSelected,
}: ProfileSelectorProps) {
  return (
    <nav className="profile-selector" aria-label="Profile options">
      {profiles.map((profile) => {
        const isSelected = !isManualSelected && profile.id === selectedId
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

      <button
        type="button"
        className={`selector-btn selector-btn-manual${isManualSelected ? ' selector-btn-active' : ''}`}
        aria-pressed={isManualSelected}
        onClick={onSelectManual}
      >
        Enter my details
      </button>
    </nav>
  )
}
