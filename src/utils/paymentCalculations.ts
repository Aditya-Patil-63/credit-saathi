import type { CreditDemoProfile } from '../data/demoProfiles'

export type CashOutcomeStatus = 'shortfall' | 'exact' | 'surplus'

export interface PaymentSimulationResult {
  estimatedUtilisationPct: number
  cashBeforeEmi: number
  cashAfterEmi: number
  cashOutcomeStatus: CashOutcomeStatus
  cashOutcomeLabel: string
  displayCashAmount: number
}

export function calculatePaymentSimulation(
  profile: CreditDemoProfile,
  payment: number,
): PaymentSimulationResult {
  const estimatedUtilisationPct =
    profile.creditCardLimit > 0
      ? ((profile.outstandingCardBalance - payment) / profile.creditCardLimit) *
        100
      : 0

  const cashBeforeEmi = profile.cashAfterEssentials - payment
  const cashAfterEmi = cashBeforeEmi - profile.unpaidEmiDue

  if (cashAfterEmi < 0) {
    return {
      estimatedUtilisationPct,
      cashBeforeEmi,
      cashAfterEmi,
      cashOutcomeStatus: 'shortfall',
      cashOutcomeLabel: 'EMI shortfall',
      displayCashAmount: Math.abs(cashAfterEmi),
    }
  }

  if (cashAfterEmi === 0) {
    return {
      estimatedUtilisationPct,
      cashBeforeEmi,
      cashAfterEmi,
      cashOutcomeStatus: 'exact',
      cashOutcomeLabel: 'EMI covered, no cash left',
      displayCashAmount: 0,
    }
  }

  return {
    estimatedUtilisationPct,
    cashBeforeEmi,
    cashAfterEmi,
    cashOutcomeStatus: 'surplus',
    cashOutcomeLabel: 'Cash left after EMI',
    displayCashAmount: cashAfterEmi,
  }
}
