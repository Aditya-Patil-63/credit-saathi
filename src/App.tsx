import { useEffect, useState } from 'react'
import { DemoProfile } from './components/DemoProfile'
import {
  ManualEntryForm,
  type ApiFeedback,
  type SavedProfileStatus,
} from './components/ManualEntryForm'
import { NextSteps } from './components/NextSteps'
import { PaymentSimulator } from './components/PaymentSimulator'
import { ProfileSelector } from './components/ProfileSelector'
import {
  arjunProfile,
  demoProfiles,
  riyaProfile,
  type CreditDemoProfile,
} from './data/demoProfiles'
import { getEffectiveDemoProfileAfterEmiPayment } from './utils/demoEmiAction'
import type {
  ManualProfileErrors,
  ManualProfileFormValues,
} from './utils/manualProfileValidation'
import {
  deleteSavedProfile,
  fetchSavedProfile,
  savedProfileToCreditProfile,
  savedProfileToFormValues,
  saveProfileToApi,
  type SavedProfileResponse,
} from './utils/profileApi'
import './App.css'

const IS_PUBLIC_DEMO = import.meta.env.VITE_PUBLIC_DEMO === 'true'
const RIYA_INITIAL_PAYMENT = 15000
const MANUAL_MODE_ID = 'manual'

const EMPTY_MANUAL_VALUES: ManualProfileFormValues = {
  creditCardLimit: '',
  outstandingCardBalance: '',
  cashAfterEssentials: '',
  unpaidEmiDue: '',
}

function App() {
  const [selectedId, setSelectedId] = useState<string>(
    IS_PUBLIC_DEMO ? MANUAL_MODE_ID : riyaProfile.id,
  )
  const [hasSwitched, setHasSwitched] = useState<boolean>(IS_PUBLIC_DEMO)
  const [manualValues, setManualValues] =
    useState<ManualProfileFormValues>(EMPTY_MANUAL_VALUES)
  const [manualProfile, setManualProfile] = useState<CreditDemoProfile | null>(
    null,
  )
  const [isEditingManual, setIsEditingManual] = useState<boolean>(true)
  const [manualRunCount, setManualRunCount] = useState<number>(0)

  const [savedStatus, setSavedStatus] = useState<SavedProfileStatus>('idle')
  const [savedProfile, setSavedProfile] = useState<SavedProfileResponse | null>(
    null,
  )
  const [apiBusy, setApiBusy] = useState<boolean>(false)
  const [apiFeedback, setApiFeedback] = useState<ApiFeedback | null>(null)
  const [confirmDeleteInSim, setConfirmDeleteInSim] = useState<boolean>(false)
  const [arjunEmiPaid, setArjunEmiPaid] = useState<boolean>(false)

  const isManualSelected = selectedId === MANUAL_MODE_ID

  const rawSelectedDemoProfile =
    demoProfiles.find((profile) => profile.id === selectedId) ?? riyaProfile

  const selectedDemoProfile =
    rawSelectedDemoProfile.id === arjunProfile.id
      ? getEffectiveDemoProfileAfterEmiPayment(arjunProfile, arjunEmiPaid)
      : rawSelectedDemoProfile

  useEffect(() => {
    if (IS_PUBLIC_DEMO || !isManualSelected) {
      return
    }
    let cancelled = false

    fetchSavedProfile().then((result) => {
      if (cancelled) {
        return
      }
      if (result.status === 'found') {
        setSavedProfile(result.profile)
        setSavedStatus('found')
      } else if (result.status === 'not_found') {
        setSavedProfile(null)
        setSavedStatus('not_found')
      } else {
        setSavedProfile(null)
        setSavedStatus('unavailable')
      }
    })

    return () => {
      cancelled = true
    }
  }, [isManualSelected])

  function handleSelectDemo(profileId: string) {
    if (!isManualSelected && profileId === selectedId) {
      return
    }
    setSelectedId(profileId)
    setHasSwitched(true)
    setApiFeedback(null)
    setConfirmDeleteInSim(false)
  }

  function handleSelectManual() {
    if (isManualSelected) {
      return
    }
    setSelectedId(MANUAL_MODE_ID)
    if (!IS_PUBLIC_DEMO) {
      setSavedStatus('loading')
    }
    setHasSwitched(true)
    setApiFeedback(null)
    setConfirmDeleteInSim(false)
    if (!manualProfile) {
      setIsEditingManual(true)
    }
  }

  function handleManualSubmit(profile: CreditDemoProfile) {
    setManualProfile(profile)
    setIsEditingManual(false)
    setManualRunCount((count) => count + 1)
    setApiFeedback(null)
    setConfirmDeleteInSim(false)
  }

  async function handleSaveProfile(
    profile: CreditDemoProfile,
  ): Promise<{ ok: boolean; fields?: ManualProfileErrors }> {
    if (IS_PUBLIC_DEMO) {
      return { ok: false }
    }
    setApiBusy(true)
    setApiFeedback(null)
    const result = await saveProfileToApi(profile)
    setApiBusy(false)

    if (result.status === 'saved') {
      setSavedProfile(result.profile)
      setSavedStatus('found')
      setApiFeedback({
        tone: 'success',
        message:
          'Saved on this computer. Any previous saved profile was replaced.',
      })
      return { ok: true }
    }

    if (result.status === 'invalid') {
      setApiFeedback({
        tone: 'error',
        message: result.message,
      })
      return { ok: false, fields: result.fields }
    }

    setSavedStatus('unavailable')
    setApiFeedback({
      tone: 'error',
      message: result.message,
    })
    return { ok: false }
  }

  function handleLoadSaved() {
    if (IS_PUBLIC_DEMO || !savedProfile) {
      return
    }
    setManualValues(savedProfileToFormValues(savedProfile))
    setManualProfile(savedProfileToCreditProfile(savedProfile))
    setIsEditingManual(false)
    setManualRunCount((count) => count + 1)
    setConfirmDeleteInSim(false)
    setApiFeedback({
      tone: 'info',
      message: 'Loaded saved profile. Slider reset to ₹0.',
    })
  }

  async function handleDeleteSaved() {
    if (IS_PUBLIC_DEMO) {
      return
    }
    setApiBusy(true)
    setApiFeedback(null)
    const result = await deleteSavedProfile()
    setApiBusy(false)
    setConfirmDeleteInSim(false)

    if (result.status === 'deleted') {
      setSavedProfile(null)
      setSavedStatus('not_found')
      setApiFeedback({
        tone: 'info',
        message: 'Saved profile deleted from this computer.',
      })
      return
    }

    if (result.status === 'not_found') {
      setSavedProfile(null)
      setSavedStatus('not_found')
      setApiFeedback({
        tone: 'info',
        message: 'No saved profile was found to delete.',
      })
      return
    }

    setApiFeedback({
      tone: 'error',
      message: result.message,
    })
  }

  function handleReturnToDemos() {
    setSelectedId(riyaProfile.id)
    setHasSwitched(true)
    setApiFeedback(null)
    setConfirmDeleteInSim(false)
  }

  const introText = isManualSelected
    ? 'If I pay my credit card today, will I still have enough for my next EMI?'
    : selectedDemoProfile.intro

  const hasSimulator = isManualSelected
    ? !isEditingManual && Boolean(manualProfile)
    : selectedDemoProfile.hasCreditHistory

  return (
    <main className="page">
      <section
        className={`card${hasSimulator ? ' card-wide' : ''}`}
        aria-labelledby="safety-check-heading"
      >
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
          isPublicDemo={IS_PUBLIC_DEMO}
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
              onSaveProfile={handleSaveProfile}
              onLoadSaved={handleLoadSaved}
              onDeleteSaved={handleDeleteSaved}
              onCancel={handleReturnToDemos}
              isPublicDemo={IS_PUBLIC_DEMO}
              savedStatus={savedStatus}
              savedProfile={savedProfile}
              apiBusy={apiBusy}
              apiFeedback={apiFeedback}
            />
          ) : (
            <>
              <div className="manual-view-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setIsEditingManual(true)
                    setConfirmDeleteInSim(false)
                  }}
                >
                  Edit details
                </button>
                {!IS_PUBLIC_DEMO && (
                  <>
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={apiBusy}
                      onClick={() => handleSaveProfile(manualProfile)}
                    >
                      {apiBusy ? 'Saving…' : 'Save on this computer'}
                    </button>
                    {savedStatus === 'found' &&
                      (confirmDeleteInSim ? (
                        <div
                          className="confirm-delete-group"
                          role="group"
                          aria-label="Confirm delete saved profile"
                        >
                          <button
                            type="button"
                            className="btn-danger"
                            disabled={apiBusy}
                            onClick={handleDeleteSaved}
                          >
                            Confirm delete
                          </button>
                          <button
                            type="button"
                            className="btn-secondary"
                            disabled={apiBusy}
                            onClick={() => setConfirmDeleteInSim(false)}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn-danger-outline"
                          disabled={apiBusy}
                          onClick={() => setConfirmDeleteInSim(true)}
                        >
                          Delete saved profile
                        </button>
                      ))}
                    <button
                      type="button"
                      className="btn-link"
                      onClick={handleReturnToDemos}
                    >
                      Return to demos
                    </button>
                  </>
                )}
              </div>

              {!IS_PUBLIC_DEMO && apiFeedback && (
                <p
                  className={`api-feedback api-feedback-${apiFeedback.tone}`}
                  role={apiFeedback.tone === 'error' ? 'alert' : 'status'}
                >
                  {apiFeedback.message}
                </p>
              )}

              <div className="workspace-grid">
                <div className="workspace-left">
                  <DemoProfile profile={manualProfile} />
                </div>
                <div className="workspace-right">
                  <PaymentSimulator
                    key={`manual-${manualRunCount}`}
                    profile={manualProfile}
                    initialPayment={0}
                    isPublicDemo={IS_PUBLIC_DEMO}
                  />
                  <NextSteps profile={manualProfile} />
                </div>
              </div>
            </>
          )
        ) : selectedDemoProfile.hasCreditHistory ? (
          <div className="workspace-grid">
            <div className="workspace-left">
              <DemoProfile
                profile={selectedDemoProfile}
                canRecordEmiPaid={selectedDemoProfile.id === arjunProfile.id}
                isEmiPaid={
                  selectedDemoProfile.id === arjunProfile.id && arjunEmiPaid
                }
                originalCashAmount={
                  selectedDemoProfile.id === arjunProfile.id
                    ? arjunProfile.cashAfterEssentials
                    : undefined
                }
                originalEmiAmount={
                  selectedDemoProfile.id === arjunProfile.id
                    ? arjunProfile.unpaidEmiDue
                    : undefined
                }
                onConfirmEmiPaid={() => setArjunEmiPaid(true)}
                onResetDemo={() => setArjunEmiPaid(false)}
              />
            </div>
            <div className="workspace-right">
              <PaymentSimulator
                key={`${selectedDemoProfile.id}-${selectedDemoProfile.id === arjunProfile.id && arjunEmiPaid ? 'paid' : 'default'}`}
                profile={selectedDemoProfile}
                initialPayment={hasSwitched ? 0 : RIYA_INITIAL_PAYMENT}
                isPublicDemo={IS_PUBLIC_DEMO}
              />
              <NextSteps profile={selectedDemoProfile} />
            </div>
          </div>
        ) : (
          <>
            <DemoProfile profile={selectedDemoProfile} />
            <NextSteps profile={selectedDemoProfile} />
          </>
        )}
      </section>
    </main>
  )
}

export default App
