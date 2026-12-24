import { useState, type FormEvent } from 'react'
import type { CreditDemoProfile } from '../data/demoProfiles'
import {
  validateManualProfile,
  type ManualProfileErrors,
  type ManualProfileField,
  type ManualProfileFormValues,
} from '../utils/manualProfileValidation'

interface ManualEntryFormProps {
  values: ManualProfileFormValues
  onChange: (values: ManualProfileFormValues) => void
  onSubmitProfile: (profile: CreditDemoProfile) => void
  onCancel: () => void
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
    label: 'Credit card limit (₹)',
    placeholder: 'e.g. 50000',
    min: 1,
    hint: 'Must be greater than ₹0',
  },
  {
    name: 'outstandingCardBalance',
    label: 'Outstanding card balance (₹)',
    placeholder: 'e.g. 30000',
    min: 0,
  },
  {
    name: 'cashAfterEssentials',
    label: 'Cash available after essentials (₹)',
    placeholder: 'e.g. 18000',
    min: 0,
  },
  {
    name: 'unpaidEmiDue',
    label: 'Unpaid EMI due before the next salary (₹)',
    placeholder: 'e.g. 8000',
    min: 0,
    hint: 'Enter 0 if you have no EMI due',
  },
]

export function ManualEntryForm({
  values,
  onChange,
  onSubmitProfile,
  onCancel,
}: ManualEntryFormProps) {
  const [errors, setErrors] = useState<ManualProfileErrors>({})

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
      return
    }
    setErrors({})
    onSubmitProfile(validation.profile)
  }

  return (
    <section className="manual-section" aria-labelledby="manual-entry-heading">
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
                    error ? errorId : field.hint ? hintId : undefined
                  }
                />
                {error ? (
                  <p id={errorId} className="field-error" role="alert">
                    {error}
                  </p>
                ) : field.hint ? (
                  <p id={hintId} className="field-hint">
                    {field.hint}
                  </p>
                ) : null}
              </div>
            )
          })}
        </div>

        <div className="manual-actions">
          <button type="submit" className="btn-primary">
            Run simulation
          </button>
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Return to demos
          </button>
        </div>

        <p className="simulator-note">
          These figures stay in memory only for this session. Nothing is saved
          or sent to a server.
        </p>
      </form>
    </section>
  )
}
