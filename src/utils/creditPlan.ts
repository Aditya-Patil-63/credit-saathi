import type { DemoProfileData } from '../data/demoProfiles'
import { calculatePaymentSimulation } from './paymentCalculations.ts'

export type ActionPriority = 'first' | 'normal' | 'lesson'
export type ActionTone = 'danger' | 'warning' | 'success' | 'neutral'

export interface NextStepAction {
  id: string
  badge: string
  title: string
  description: string
  priority: ActionPriority
  tone: ActionTone
}

const ILLUSTRATIVE_UTILISATION_BENCHMARK_PCT = 30

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function formatINR(amount: number): string {
  return inrFormatter.format(amount)
}

function formatPct(value: number): string {
  return `${Number.isInteger(value) ? value : value.toFixed(1)}%`
}

export function generateNextSteps(profile: DemoProfileData): NextStepAction[] {
  if (!profile.hasCreditHistory) {
    return [
      {
        id: 'beginner-due-dates',
        badge: 'Beginner lesson',
        title: 'Understanding payment due dates',
        description:
          'When you use a credit card or loan, each bill includes a payment due date. Paying at least the required amount on or before that due date helps avoid late fees and keeps your future payment record on track. No credit score, deadline, or payment history is assumed here.',
        priority: 'lesson',
        tone: 'neutral',
      },
    ]
  }

  const actions: NextStepAction[] = []
  const isManual = profile.id === 'manual'
  const baseline = calculatePaymentSimulation(profile, 0)

  // 1. Overdue EMI (always ranked first if overdue and > 0)
  if (profile.emiStatus === 'overdue' && profile.unpaidEmiDue > 0) {
    const coverageText =
      baseline.cashOutcomeStatus === 'shortfall'
        ? `Available cash (${formatINR(profile.cashAfterEssentials)}) is ${formatINR(baseline.displayCashAmount)} short before any card payment.`
        : baseline.cashOutcomeStatus === 'exact'
          ? `Available cash (${formatINR(profile.cashAfterEssentials)}) covers it exactly before any card payment, leaving ₹0.`
          : `Available cash (${formatINR(profile.cashAfterEssentials)}) covers it before any card payment, leaving ${formatINR(baseline.displayCashAmount)}.`

    actions.push({
      id: 'overdue-emi',
      badge: 'First priority',
      title: `Address the ${formatINR(profile.unpaidEmiDue)} overdue EMI`,
      description: `An overdue EMI comes before reducing card balances. ${coverageText}`,
      priority: 'first',
      tone: 'danger',
    })
  } else if (profile.unpaidEmiDue > 0) {
    // 2. Upcoming EMI
    const coverageText =
      baseline.cashOutcomeStatus === 'shortfall'
        ? `Before any simulated card payment, available cash (${formatINR(profile.cashAfterEssentials)}) does not cover it — there is a ${formatINR(baseline.displayCashAmount)} shortfall.`
        : baseline.cashOutcomeStatus === 'exact'
          ? `Before any simulated card payment, available cash (${formatINR(profile.cashAfterEssentials)}) covers it exactly with ₹0 left over.`
          : `Before any simulated card payment, available cash (${formatINR(profile.cashAfterEssentials)}) covers it with ${formatINR(baseline.displayCashAmount)} left over.`

    actions.push({
      id: 'upcoming-emi',
      badge: 'Priority 1',
      title: `Plan for the ${formatINR(profile.unpaidEmiDue)} upcoming EMI`,
      description: coverageText,
      priority: 'normal',
      tone:
        baseline.cashOutcomeStatus === 'shortfall'
          ? 'danger'
          : baseline.cashOutcomeStatus === 'exact'
            ? 'warning'
            : 'success',
    })
  } else if (profile.emiLabel === 'EMI recorded as paid') {
    actions.push({
      id: 'emi-recorded-paid',
      badge: 'Updated',
      title: 'EMI recorded as paid',
      description: `The overdue warning has been removed in this demo. Available cash is now ${formatINR(profile.cashAfterEssentials)} and unpaid EMI due is ₹0. Your card balance remains ${formatINR(profile.outstandingCardBalance)}.`,
      priority: 'normal',
      tone: 'success',
    })
  }

  // 3. Card utilisation (using 30% as an illustrative benchmark, not a guaranteed threshold)
  const currentPct = baseline.estimatedUtilisationPct
  const targetBalance =
    (profile.creditCardLimit * ILLUSTRATIVE_UTILISATION_BENCHMARK_PCT) / 100
  const paymentNeeded = Math.max(
    0,
    Math.ceil(profile.outstandingCardBalance - targetBalance),
  )

  if (currentPct > ILLUSTRATIVE_UTILISATION_BENCHMARK_PCT) {
    const check = calculatePaymentSimulation(profile, paymentNeeded)
    const ownerLabel = isManual ? 'your' : `${profile.name}’s`

    if (check.cashOutcomeStatus === 'shortfall') {
      actions.push({
        id: 'card-utilisation',
        badge: 'Illustrative benchmark',
        title: `Card utilisation is ${formatPct(currentPct)}`,
        description: `Reaching the 30% illustrative benchmark (not a guaranteed credit score threshold) would take a ${formatINR(paymentNeeded)} card payment. We do not recommend that payment right now because it would leave a ${formatINR(check.displayCashAmount)} EMI shortfall against ${ownerLabel} available cash.`,
        priority: 'normal',
        tone: 'warning',
      })
    } else if (check.cashOutcomeStatus === 'exact') {
      actions.push({
        id: 'card-utilisation',
        badge: 'Illustrative benchmark',
        title: `Card utilisation is ${formatPct(currentPct)}`,
        description: `Reaching the 30% illustrative benchmark (not a guaranteed credit score threshold) would take a ${formatINR(paymentNeeded)} card payment. That would cover the EMI exactly with ₹0 cash left over.`,
        priority: 'normal',
        tone: 'warning',
      })
    } else {
      actions.push({
        id: 'card-utilisation',
        badge: 'Illustrative benchmark',
        title: `Card utilisation is ${formatPct(currentPct)}`,
        description: `Reaching the 30% illustrative benchmark (not a guaranteed credit score threshold) would take a ${formatINR(paymentNeeded)} card payment. That would still leave ${formatINR(check.displayCashAmount)} after the EMI.`,
        priority: 'normal',
        tone: 'success',
      })
    }
  } else {
    actions.push({
      id: 'card-utilisation',
      badge: 'Illustrative benchmark',
      title: `Card utilisation is ${formatPct(currentPct)}`,
      description: `Current utilisation is at or below the 30% illustrative benchmark (not a guaranteed credit score threshold). No extra card payment is needed to reach that benchmark.`,
      priority: 'normal',
      tone: 'success',
    })
  }

  return actions.slice(0, 3)
}
