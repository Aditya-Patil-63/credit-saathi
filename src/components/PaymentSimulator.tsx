import { useState } from 'react'
import type { CreditDemoProfile } from '../data/demoProfiles'
import { calculatePaymentSimulation } from '../utils/paymentCalculations'

interface PaymentSimulatorProps {
  profile: CreditDemoProfile
  initialPayment: number
}

const MIN_PAYMENT = 0
const PAYMENT_STEP = 500

const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

function formatINR(amount: number): string {
  return inrFormatter.format(amount)
}

function formatPercentage(value: number): string {
  return `${Number.isInteger(value) ? value : value.toFixed(1)}%`
}

function getExplanation(
  profile: CreditDemoProfile,
  result: ReturnType<typeof calculatePaymentSimulation>,
): string {
  const emiWord = profile.emiStatus === 'overdue' ? 'overdue EMI' : 'EMI'
  const isManual = profile.id === 'manual'
  const base = isManual
    ? `After this payment, you would have ${formatINR(result.cashBeforeEmi)} left for your ${formatINR(profile.unpaidEmiDue)} ${emiWord}.`
    : `After this payment, ${profile.name} would have ${formatINR(result.cashBeforeEmi)} left for ${profile.possessivePronoun} ${formatINR(profile.unpaidEmiDue)} ${emiWord}.`

  if (result.cashOutcomeStatus === 'shortfall') {
    return isManual
      ? `${base} You would be ${formatINR(result.displayCashAmount)} short.`
      : `${base} ${profile.subjectPronoun} would be ${formatINR(result.displayCashAmount)} short.`
  }

  if (result.cashOutcomeStatus === 'exact') {
    return `${base} The ${emiWord} is covered, with no cash left.`
  }

  return `${base} ${formatINR(result.displayCashAmount)} would remain after the ${emiWord}.`
}

export function PaymentSimulator({
  profile,
  initialPayment,
}: PaymentSimulatorProps) {
  const maxPayment = Math.min(
    profile.outstandingCardBalance,
    profile.cashAfterEssentials,
  )
  const safeInitial = Math.min(Math.max(initialPayment, MIN_PAYMENT), maxPayment)
  const [payment, setPayment] = useState<number>(safeInitial)
  const result = calculatePaymentSimulation(profile, payment)
  const explanation = getExplanation(profile, result)

  return (
    <section
      className="simulator-section"
      aria-labelledby="payment-simulator-heading"
    >
      <div className="simulator-header">
        <label
          id="payment-simulator-heading"
          htmlFor="simulated-card-payment"
          className="simulator-label"
        >
          Simulated card payment
        </label>
        <output
          htmlFor="simulated-card-payment"
          className="simulator-amount"
          aria-live="polite"
        >
          {formatINR(payment)}
        </output>
      </div>

      <input
        id="simulated-card-payment"
        type="range"
        min={MIN_PAYMENT}
        max={maxPayment}
        step={PAYMENT_STEP}
        value={payment}
        onChange={(event) => setPayment(Number(event.target.value))}
        className="simulator-slider"
      />

      <div className="slider-bounds" aria-hidden="true">
        <span>{formatINR(MIN_PAYMENT)}</span>
        <span>{formatINR(maxPayment)}</span>
      </div>

      <div className="results-grid" aria-live="polite">
        <div className="result-card result-neutral">
          <span className="result-label">Estimated card utilisation</span>
          <strong className="result-value">
            {formatPercentage(result.estimatedUtilisationPct)}
          </strong>
        </div>

        <div className={`result-card result-${result.cashOutcomeStatus}`}>
          <span className="result-label">{result.cashOutcomeLabel}</span>
          <strong className="result-value">
            {formatINR(result.displayCashAmount)}
          </strong>
        </div>
      </div>

      <p
        className={`simulator-explanation simulator-explanation-${result.cashOutcomeStatus}`}
        aria-live="polite"
      >
        {explanation}
      </p>

      <p className="simulator-note">
        {profile.id === 'manual'
          ? 'Temporary simulation in memory only. Slider values are never saved; only clicking “Save on this computer” stores your four profile amounts locally.'
          : `Read-only simulation based on ${profile.name}’s saved profile. It does not change ${profile.possessivePronoun} profile or predict a credit score.`}
      </p>
    </section>
  )
}
