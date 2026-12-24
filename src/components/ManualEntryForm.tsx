import { useRef, useState, type FormEvent } from 'react'
import type { CreditDemoProfile } from '../data/demoProfiles'
import {
  validateManualProfile,
  type ManualProfileErrors,
  type ManualProfileField,
  type ManualProfileFormValues,
} from '../utils/manualProfileValidation'
import type { SavedProfileResponse } from '../utils/profileApi'

export type SavedProfileStatus =
  | 'idle'
  | 'loading'
  | 'found'
  | 'not_found'
  | 'unavailable'

export interface ApiFeedback {
  tone: 'success' | 'error' | 'info'
  message: string
}

interface ManualEntryFormProps {
  values: ManualProfileFormValues
  onChange: (values: ManualProfileFormValues) => void
  onSubmitProfile: (profile: CreditDemoProfile) => void
  onSaveProfile: (
    profile: CreditDemoProfile,
  ) => Promise<{ ok: boolean; fields?: ManualProfileErrors }>
  onLoadSaved: () => void
  onDeleteSaved: () => Promise<void>
  onCancel: () => void
  isPublicDemo: boolean
  savedStatus: SavedProfileStatus
  savedProfile: SavedProfileResponse | null
  apiBusy: boolean
  apiFeedback: ApiFeedback | null
}

const FIELDS: Array<{
  name: ManualProfileField
  label: string
  placeholder: string
  min: number
  hint?: string
}> = [
  {
    name: 'creditCardLimit',
    label: 'Card limit (₹)',
    placeholder: 'e.g. 50000',
    min: 1,
    hint: 'Must be greater than ₹0',
  },
  {
    name: 'outstandingCardBalance',
    label: 'Card balance (₹)',
    placeholder: 'e.g. 30000',
    min: 0,
    hint: 'Current unpaid amount on the card',
  },
  {
    name: 'cashAfterEssentials',
    label: 'Cash available (₹)',
    placeholder: 'e.g. 18000',
    min: 0,
    hint: 'Money left after essential expenses',
  },
  {
    name: 'unpaidEmiDue',
    label: 'EMI due (₹)',
    placeholder: 'e.g. 8000',
    min: 0,
    hint: 'Monthly loan instalment. Enter 0 if none.',
  },
]

const FIELD_ORDER: ManualProfileField[] = [
  'creditCardLimit',
  'outstandingCardBalance',
  'cashAfterEssentials',
  'unpaidEmiDue',
]

export function ManualEntryForm({
  values,
  onChange,
  onSubmitProfile,
  onSaveProfile,
  onLoadSaved,
  onDeleteSaved,
  onCancel,
  isPublicDemo,
  savedStatus,
  savedProfile,
  apiBusy,
  apiFeedback,
}: ManualEntryFormProps) {
  const [errors, setErrors] = useState<ManualProfileErrors>({})
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const inputRefs = useRef<Partial<Record<ManualProfileField, HTMLInputElement | null>>>({})

  function focusFirstInvalid(fieldErrors: ManualProfileErrors) {
    const firstField = FIELD_ORDER.find((field) => Boolean(fieldErrors[field]))
    if (firstField) {
      inputRefs.current[firstField]?.focus()
    }
  }

  function handleFieldChange(field: ManualProfileField, nextValue: string) {
    onChange({
      ...values,
      [field]: nextValue,
    })

    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const validation = validateManualProfile(values)
    if (!validation.valid) {
      setErrors(validation.errors)
      focusFirstInvalid(validation.errors)
      return
    }
    setErrors({})
    onSubmitProfile(validation.profile)
  }

  async function handleSaveClick() {
    const validation = validateManualProfile(values)
    if (!validation.valid) {
      setErrors(validation.errors)
      focusFirstInvalid(validation.errors)
      return
    }
    setErrors({})
    const result = await onSaveProfile(validation.profile)
    if (!result.ok && result.fields && Object.keys(result.fields).length > 0) {
      setErrors(result.fields)
      focusFirstInvalid(result.fields)
    }
  }

  async function handleConfirmDelete() {
    await onDeleteSaved()
    setConfirmingDelete(false)
  }

  return (
    <section className="manual-section" aria-labelledby="manual-entry-heading">
      {!isPublicDemo && (
        <>
          <div className="saved-profile-panel" aria-live="polite">
            <div className="saved-profile-header">
              <span className="saved-profile-title">Saved on this computer</span>
              {savedStatus === 'loading' && (
                <span className="saved-profile-meta">Checking…</span>
              )}
              {savedStatus === 'not_found' && (
                <span className="saved-profile-meta">No saved profile</span>
              )}
              {savedStatus === 'unavailable' && (
                <span className="saved-profile-meta saved-profile-meta-warn">
                  API unavailable
                </span>
              )}
              {savedStatus === 'found' && savedProfile && (
                <span className="saved-profile-meta saved-profile-meta-ok">
                  Saved profile available
                </span>
              )}
            </div>

            {savedStatus === 'found' && (
              <div className="saved-profile-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={apiBusy}
                  onClick={onLoadSaved}
                >
                  Load saved profile
                </button>

                {confirmingDelete ? (
                  <div
                    className="confirm-delete-group"
                    role="group"
                    aria-label="Confirm delete saved profile"
                  >
                    <span className="confirm-delete-text">
                      Delete saved profile?
                    </span>
                    <button
                      type="button"
                      className="btn-danger"
                      disabled={apiBusy}
                      onClick={handleConfirmDelete}
                    >
                      Confirm delete
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      disabled={apiBusy}
                      onClick={() => setConfirmingDelete(false)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="btn-danger-outline"
                    disabled={apiBusy}
                    onClick={() => setConfirmingDelete(true)}
                  >
                    Delete saved profile
                  </button>
                )}
              </div>
            )}

            {savedStatus === 'unavailable' && (
              <p className="saved-profile-description">
                The local profile API is unavailable right now. You can still
                enter your figures and check your payment temporarily.
              </p>
            )}

            {savedStatus === 'not_found' && (
              <p className="saved-profile-description">
                No saved profile was found on this computer. Use “Save on this
                computer” below if you want to store your four amounts locally.
              </p>
            )}
          </div>

          {apiFeedback && (
            <p
              className={`api-feedback api-feedback-${apiFeedback.tone}`}
              role={apiFeedback.tone === 'error' ? 'alert' : 'status'}
            >
              {apiFeedback.message}
            </p>
          )}
        </>
      )}

      <h2 id="manual-entry-heading" className="profile-heading">
        Enter your figures
      </h2>

      <form className="manual-form" onSubmit={handleSubmit} noValidate>
        <div className="manual-grid">
          {FIELDS.map((field) => {
            const error = errors[field.name]
            const errorId = `${field.name}-error`
            const hintId = `${field.name}-hint`

            return (
              <div key={field.name} className="field-group">
                <label htmlFor={field.name} className="field-label">
                  {field.label}
                </label>
                <input
                  ref={(el) => {
                    inputRefs.current[field.name] = el
                  }}
                  id={field.name}
                  name={field.name}
                  type="number"
                  inputMode="decimal"
                  min={field.min}
                  step="any"
                  required
                  placeholder={field.placeholder}
                  value={values[field.name]}
                  onChange={(event) =>
                    handleFieldChange(field.name, event.target.value)
                  }
                  className={`field-input${error ? ' field-input-error' : ''}`}
                  aria-invalid={Boolean(error)}
                  aria-describedby={
                    error
                      ? field.hint
                        ? `${hintId} ${errorId}`
                        : errorId
                      : field.hint
                        ? hintId
                        : undefined
                  }
                />
                {field.hint && (
                  <p id={hintId} className="field-hint">
                    {field.hint}
                  </p>
                )}
                {error && (
                  <p id={errorId} className="field-error" role="alert">
                    {error}
                  </p>
                )}
              </div>
            )
          })}
        </div>

        <div className="manual-actions">
          <button type="submit" className="btn-primary">
            Check my payment
          </button>
          {!isPublicDemo && (
            <>
              <button
                type="button"
                className="btn-secondary"
                disabled={apiBusy}
                onClick={handleSaveClick}
              >
                {apiBusy ? 'Saving…' : 'Save on this computer'}
              </button>
              <button type="button" className="btn-link" onClick={onCancel}>
                Return to demos
              </button>
            </>
          )}
        </div>

        {isPublicDemo ? (
          <p className="public-privacy-note">
            Your figures aren’t saved. Refreshing clears them.
          </p>
        ) : (
          <>
            <p className="save-explanation">
              “Save on this computer” replaces any previously saved profile in
              the local SQLite database. Slider values and demo profiles are
              never saved.
            </p>
            <p className="simulator-note">
              <strong>Privacy:</strong> “Check my payment” stays temporary in
              memory only. Only clicking “Save on this computer” stores your
              four profile amounts locally on this computer; you can delete them
              anytime.
            </p>
          </>
        )}
      </form>
    </section>
  )
}
