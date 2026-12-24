import type { CreditDemoProfile } from '../data/demoProfiles'
import type {
  ManualProfileErrors,
  ManualProfileFormValues,
} from './manualProfileValidation'

export interface SavedProfileResponse {
  creditCardLimit: number
  outstandingCardBalance: number
  cashAfterEssentials: number
  unpaidEmiDue: number
  updatedAt: string
}

export type FetchProfileResult =
  | { status: 'found'; profile: SavedProfileResponse }
  | { status: 'not_found' }
  | { status: 'error'; message: string }

export type SaveProfileResult =
  | { status: 'saved'; profile: SavedProfileResponse }
  | { status: 'invalid'; message: string; fields: ManualProfileErrors }
  | { status: 'error'; message: string }

export type DeleteProfileResult =
  | { status: 'deleted' }
  | { status: 'not_found' }
  | { status: 'error'; message: string }

const API_BASE = '/api/profile'
const UNAVAILABLE_MESSAGE =
  'Local profile API is unavailable. You can still run temporary simulations.'

export async function fetchSavedProfile(): Promise<FetchProfileResult> {
  try {
    const response = await fetch(API_BASE, { method: 'GET' })
    if (response.status === 404) {
      return { status: 'not_found' }
    }
    if (!response.ok) {
      return { status: 'error', message: UNAVAILABLE_MESSAGE }
    }
    const profile = (await response.json()) as SavedProfileResponse
    return { status: 'found', profile }
  } catch {
    return { status: 'error', message: UNAVAILABLE_MESSAGE }
  }
}

export async function saveProfileToApi(
  profile: CreditDemoProfile,
): Promise<SaveProfileResult> {
  try {
    const response = await fetch(API_BASE, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        creditCardLimit: profile.creditCardLimit,
        outstandingCardBalance: profile.outstandingCardBalance,
        cashAfterEssentials: profile.cashAfterEssentials,
        unpaidEmiDue: profile.unpaidEmiDue,
      }),
    })

    if (response.status === 400) {
      const body = (await response.json()) as {
        error?: string
        fields?: ManualProfileErrors
      }
      return {
        status: 'invalid',
        message: body.error ?? 'Invalid profile input.',
        fields: body.fields ?? {},
      }
    }

    if (!response.ok) {
      return {
        status: 'error',
        message:
          'Could not save profile on this computer. Your calculation still works temporarily.',
      }
    }

    const saved = (await response.json()) as SavedProfileResponse
    return { status: 'saved', profile: saved }
  } catch {
    return {
      status: 'error',
      message:
        'Could not reach the local profile API. Nothing was saved, but you can still run temporary simulations.',
    }
  }
}

export async function deleteSavedProfile(): Promise<DeleteProfileResult> {
  try {
    const response = await fetch(API_BASE, { method: 'DELETE' })
    if (response.status === 404) {
      return { status: 'not_found' }
    }
    if (!response.ok) {
      return {
        status: 'error',
        message: 'Could not delete the saved profile. Please try again.',
      }
    }
    return { status: 'deleted' }
  } catch {
    return {
      status: 'error',
      message:
        'Could not reach the local profile API to delete the saved profile.',
    }
  }
}

export function savedProfileToFormValues(
  profile: SavedProfileResponse,
): ManualProfileFormValues {
  return {
    creditCardLimit: String(profile.creditCardLimit),
    outstandingCardBalance: String(profile.outstandingCardBalance),
    cashAfterEssentials: String(profile.cashAfterEssentials),
    unpaidEmiDue: String(profile.unpaidEmiDue),
  }
}

export function savedProfileToCreditProfile(
  profile: SavedProfileResponse,
): CreditDemoProfile {
  return {
    id: 'manual',
    name: 'You',
    hasCreditHistory: true,
    possessivePronoun: 'her',
    subjectPronoun: 'She',
    intro:
      'If you pay your credit card today, will you still have enough for your next EMI?',
    creditCardLimit: profile.creditCardLimit,
    outstandingCardBalance: profile.outstandingCardBalance,
    cashAfterEssentials: profile.cashAfterEssentials,
    unpaidEmiDue: profile.unpaidEmiDue,
    emiStatus: 'upcoming',
    emiLabel: 'Upcoming EMI',
  }
}
