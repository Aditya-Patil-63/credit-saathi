import { useState } from 'react'
import { DemoProfile } from './components/DemoProfile'
import { ManualEntryForm } from './components/ManualEntryForm'
import { PaymentSimulator } from './components/PaymentSimulator'
import { ProfileSelector } from './components/ProfileSelector'
import {
  demoProfiles,
  riyaProfile,
  type CreditDemoProfile,
} from './data/demoProfiles'
import type { ManualProfileFormValues } from './utils/manualProfileValidation'
import './App.css'

const RIYA_INITIAL_PAYMENT = 15000
const MANUAL_MODE_ID = 'manual'

const EMPTY_MANUAL_VALUES: ManualProfileFormValues = {
  creditCardLimit: '',
  outstandingCardBalance: '',
  cashAfterEssentials: '',
  unpaidEmiDue: '',
}

function App() {
  const [selectedId, setSelectedId] = useState<string>(riyaProfile.id)
  const [hasSwitched, setHasSwitched] = useState<boolean>(false)
  const [manualValues, setManualValues] =
    useState<ManualProfileFormValues>(EMPTY_MANUAL_VALUES)
  const [manualProfile, setManualProfile] = useState<CreditDemoProfile | null>(
    null,
  )
  const [isEditingManual, setIsEditingManual] = useState<boolean>(true)
  const [manualRunCount, setManualRunCount] = useState<number>(0)

  const isManualSelected = selectedId === MANUAL_MODE_ID

  const selectedDemoProfile =
    demoProfiles.find((profile) => profile.id === selectedId) ?? riyaProfile

  function handleSelectDemo(profileId: string) {
    if (!isManualSelected && profileId === selectedId) {
      return
    }
    setSelectedId(profileId)
    setHasSwitched(true)
  }

  function handleSelectManual() {
    if (isManualSelected) {
      return
    }
    setSelectedId(MANUAL_MODE_ID)
    setHasSwitched(true)
    if (!manualProfile) {
      setIsEditingManual(true)
    }
  }

  function handleManualSubmit(profile: CreditDemoProfile) {
    setManualProfile(profile)
    setIsEditingManual(false)
    setManualRunCount((count) => count + 1)
  }

  function handleReturnToDemos() {
    setSelectedId(riyaProfile.id)
    setHasSwitched(true)
  }

  const introText = isManualSelected
    ? 'Enter your own figures to check whether paying your credit card leaves enough for your next EMI.'
    : selectedDemoProfile.intro

  return (
    <main className="page">
      <section className="card" aria-labelledby="safety-check-heading">
        <div className="top-row">
          <span className="app-name">Credit Saathi</span>
          <span
            className={`demo-badge${isManualSelected ? ' manual-badge' : ''}`}
          >
            {isManualSelected ? 'Manual entry' : 'Simulated demo'}
          </span>
        </div>

        <ProfileSelector
          profiles={demoProfiles}
          selectedId={selectedDemoProfile.id}
          onSelect={handleSelectDemo}
          onSelectManual={handleSelectManual}
          isManualSelected={isManualSelected}
        />

        <h1 id="safety-check-heading" className="heading">
          Payment Safety Check
        </h1>

        <p className="subtitle">{introText}</p>

        {isManualSelected ? (
          isEditingManual || !manualProfile ? (
            <ManualEntryForm
              values={manualValues}
              onChange={setManualValues}
              onSubmitProfile={handleManualSubmit}
              onCancel={handleReturnToDemos}
            />
          ) : (
            <>
              <div className="manual-view-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setIsEditingManual(true)}
                >
                  Edit details
                </button>
                <button
                  type="button"
                  className="btn-link"
                  onClick={handleReturnToDemos}
                >
                  Return to demos
                </button>
              </div>
              <DemoProfile profile={manualProfile} />
              <PaymentSimulator
                key={`manual-${manualRunCount}`}
                profile={manualProfile}
                initialPayment={0}
              />
            </>
          )
        ) : (
          <>
            <DemoProfile profile={selectedDemoProfile} />
            {selectedDemoProfile.hasCreditHistory && (
              <PaymentSimulator
                key={selectedDemoProfile.id}
                profile={selectedDemoProfile}
                initialPayment={hasSwitched ? 0 : RIYA_INITIAL_PAYMENT}
              />
            )}
          </>
        )}
      </section>
    </main>
  )
}

export default App
