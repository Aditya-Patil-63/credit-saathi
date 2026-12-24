export interface ProfilePayload {
  creditCardLimit: number
  outstandingCardBalance: number
  cashAfterEssentials: number
  unpaidEmiDue: number
}

export interface ProfilePaise {
  creditCardLimitPaise: number
  outstandingCardBalancePaise: number
  cashAfterEssentialsPaise: number
  unpaidEmiDuePaise: number
}

export type ProfileField = keyof ProfilePayload
export type ProfileValidationErrors = Partial<Record<ProfileField, string>>

export type ProfileValidationResult =
  | { valid: true; data: ProfilePaise }
  | { valid: false; errors: ProfileValidationErrors }

function parseRupeeToPaise(raw: unknown): number | null | typeof Number.NaN {
  if (raw === undefined || raw === null) {
    return null
  }
  if (typeof raw === 'string') {
    if (raw.trim() === '') {
      return null
    }
    const parsed = Number(raw)
    if (!Number.isFinite(parsed)) {
      return Number.NaN
    }
    const scaled = parsed * 100
    if (Math.abs(scaled - Math.round(scaled)) > 1e-6) {
      return Number.NaN
    }
    const paise = Math.round(scaled)
    return Number.isSafeInteger(paise) ? paise : Number.NaN
  }
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) {
      return Number.NaN
    }
    const scaled = raw * 100
    if (Math.abs(scaled - Math.round(scaled)) > 1e-6) {
      return Number.NaN
    }
    const paise = Math.round(scaled)
    return Number.isSafeInteger(paise) ? paise : Number.NaN
  }
  return Number.NaN
}

export function validateProfilePayload(body: unknown): ProfileValidationResult {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return {
      valid: false,
      errors: {
        creditCardLimit: 'Enter your credit card limit.',
        outstandingCardBalance: 'Enter your outstanding card balance.',
        cashAfterEssentials: 'Enter your cash available after essentials.',
        unpaidEmiDue: 'Enter your unpaid EMI due (use 0 if none).',
      },
    }
  }

  const record = body as Record<string, unknown>
  const errors: ProfileValidationErrors = {}

  const limitPaise = parseRupeeToPaise(record.creditCardLimit)
  if (limitPaise === null) {
    errors.creditCardLimit = 'Enter your credit card limit.'
  } else if (Number.isNaN(limitPaise)) {
    errors.creditCardLimit =
      'Enter a valid rupee amount (up to 2 decimal places).'
  } else if (limitPaise <= 0) {
    errors.creditCardLimit = 'Credit card limit must be greater than ₹0.'
  }

  const balancePaise = parseRupeeToPaise(record.outstandingCardBalance)
  if (balancePaise === null) {
    errors.outstandingCardBalance = 'Enter your outstanding card balance.'
  } else if (Number.isNaN(balancePaise)) {
    errors.outstandingCardBalance =
      'Enter a valid rupee amount (up to 2 decimal places).'
  } else if (balancePaise < 0) {
    errors.outstandingCardBalance =
      'Outstanding card balance cannot be negative.'
  }

  const cashPaise = parseRupeeToPaise(record.cashAfterEssentials)
  if (cashPaise === null) {
    errors.cashAfterEssentials = 'Enter your cash available after essentials.'
  } else if (Number.isNaN(cashPaise)) {
    errors.cashAfterEssentials =
      'Enter a valid rupee amount (up to 2 decimal places).'
  } else if (cashPaise < 0) {
    errors.cashAfterEssentials = 'Cash available cannot be negative.'
  }

  const emiPaise = parseRupeeToPaise(record.unpaidEmiDue)
  if (emiPaise === null) {
    errors.unpaidEmiDue = 'Enter your unpaid EMI due (use 0 if none).'
  } else if (Number.isNaN(emiPaise)) {
    errors.unpaidEmiDue =
      'Enter a valid rupee amount (up to 2 decimal places).'
  } else if (emiPaise < 0) {
    errors.unpaidEmiDue = 'Unpaid EMI due cannot be negative.'
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors }
  }

  return {
    valid: true,
    data: {
      creditCardLimitPaise: limitPaise as number,
      outstandingCardBalancePaise: balancePaise as number,
      cashAfterEssentialsPaise: cashPaise as number,
      unpaidEmiDuePaise: emiPaise as number,
    },
  }
}
