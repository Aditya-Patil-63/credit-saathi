import type { CreditDemoProfile } from '../data/demoProfiles'

/**
 * Pure helper that derives Arjun's effective demo profile after recording
 * his overdue EMI as paid. Because it computes from the original base profile
 * and a boolean flag, repeated calls can never deduct the EMI more than once.
 */
export function getEffectiveDemoProfileAfterEmiPayment(
  baseProfile: CreditDemoProfile,
  isEmiPaid: boolean,
): CreditDemoProfile {
  if (!isEmiPaid) {
    return baseProfile
  }

  return {
    ...baseProfile,
    cashAfterEssentials: Math.max(
      0,
      baseProfile.cashAfterEssentials - baseProfile.unpaidEmiDue,
    ),
    unpaidEmiDue: 0,
    emiStatus: 'upcoming',
    emiLabel: 'EMI recorded as paid',
    intro: `${baseProfile.name}’s overdue EMI is recorded as paid. Check how much ${baseProfile.subjectPronoun.toLowerCase()} can safely put toward ${baseProfile.possessivePronoun} credit card.`,
  }
}
