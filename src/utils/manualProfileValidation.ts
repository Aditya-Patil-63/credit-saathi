import type { CreditDemoProfile } from '../data/demoProfiles'

export interface ManualProfileFormValues {
  creditCardLimit: string
  outstandingCardBalance: string
  cashAfterEssentials: string
  unpaidEmiDue: string
}

export type ManualProfileField = keyof ManualProfileFormValues

export type ManualProfileErrors = Partial<Record<ManualProfileField, string>>

export type ManualProfileValidationResult =
  | { valid: true; profile: CreditDemoProfile }
  | { valid: false; errors: ManualProfileErrors }

function parseAmount(raw: string): number | null {
  const trimmed = raw.trim()
  if (trimmed === '') {
    return null
  }
  const value = Number(trimmed)
  if (!Number.isFinite(value)) {
    return Number.NaN
  }
  return value
}

export function validateManualProfile(
  values: ManualProfileFormValues,
): ManualProfileValidationResult {
  const errors: ManualProfileErrors = {}

  const limit = parseAmount(values.creditCardLimit)
  if (limit === null) {
    errors.creditCardLimit = 'Enter your credit card limit.'
  } else if (Number.isNaN(limit)) {
    errors.creditCardLimit = 'Enter a valid number for credit card limit.'
  } else if (limit <= 0) {
    errors.creditCardLimit = 'Credit card limit must be greater than ₹0.'
  }

  const balance = parseAmount(values.outstandingCardBalance)
  if (balance === null) {
    errors.outstandingCardBalance = 'Enter your outstanding card balance.'
  } else if (Number.isNaN(balance)) {
    errors.outstandingCardBalance =
      'Enter a valid number for outstanding card balance.'
  } else if (balance < 0) {
    errors.outstandingCardBalance =
      'Outstanding card balance cannot be negative.'
  }

  const cash = parseAmount(values.cashAfterEssentials)
  if (cash === null) {
    errors.cashAfterEssentials = 'Enter your cash available after essentials.'
  } else if (Number.isNaN(cash)) {
    errors.cashAfterEssentials =
      'Enter a valid number for cash available after essentials.'
  } else if (cash < 0) {
    errors.cashAfterEssentials = 'Cash available cannot be negative.'
  }

  const emi = parseAmount(values.unpaidEmiDue)
  if (emi === null) {
    errors.unpaidEmiDue = 'Enter your unpaid EMI due (use 0 if none).'
  } else if (Number.isNaN(emi)) {
    errors.unpaidEmiDue = 'Enter a valid number for unpaid EMI due.'
  } else if (emi < 0) {
    errors.unpaidEmiDue = 'Unpaid EMI due cannot be negative.'
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors }
  }

  return {
    valid: true,
    profile: {
      id: 'manual',
      name: 'You',
      hasCreditHistory: true,
      possessivePronoun: 'her',
      subjectPronoun: 'She',
      intro:
        'If you pay your credit card today, will you still have enough for your next EMI?',
      creditCardLimit: limit as number,
      outstandingCardBalance: balance as number,
      cashAfterEssentials: cash as number,
      unpaidEmiDue: emi as number,
      emiStatus: 'upcoming',
      emiLabel: 'Upcoming EMI',
    },
  }
}
