import type { DemoProfileData } from '../data/demoProfiles'

export type CashOutcomeStatus = 'shortfall' | 'exact' | 'surplus'

export interface PaymentSimulationResult {
  estimatedUtilisationPct: number
  cashAfterEmi: number
  cashOutcomeStatus: CashOutcomeStatus
  cashOutcomeLabel: string
  displayCashAmount: number
}

export function calculatePaymentSimulation(
  profile: DemoProfileData,
  payment: number,
): PaymentSimulationResult {
  const estimatedUtilisationPct =
    profile.creditCardLimit > 0
      ? ((profile.outstandingCardBalance - payment) / profile.creditCardLimit) *
        100
      : 0

  const cashAfterEmi =
    profile.cashAfterEssentials - payment - profile.unpaidEmiDue

  if (cashAfterEmi < 0) {
    return {
      estimatedUtilisationPct,
      cashAfterEmi,
      cashOutcomeStatus: 'shortfall',
      cashOutcomeLabel: 'EMI shortfall',
      displayCashAmount: Math.abs(cashAfterEmi),
    }
  }

  if (cashAfterEmi === 0) {
    return {
      estimatedUtilisationPct,
      cashAfterEmi,
      cashOutcomeStatus: 'exact',
      cashOutcomeLabel: 'EMI covered, no cash left',
      displayCashAmount: 0,
    }
  }

  return {
    estimatedUtilisationPct,
    cashAfterEmi,
    cashOutcomeStatus: 'surplus',
    cashOutcomeLabel: 'Cash left after EMI',
    displayCashAmount: cashAfterEmi,
  }
}
