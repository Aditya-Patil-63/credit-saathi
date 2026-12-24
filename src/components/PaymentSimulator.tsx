import { useState } from 'react'
import type { DemoProfileData } from '../data/demoProfiles'
import { calculatePaymentSimulation } from '../utils/paymentCalculations'

interface PaymentSimulatorProps {
  profile: DemoProfileData
}

const MIN_PAYMENT = 0
const MAX_PAYMENT = 18000
const PAYMENT_STEP = 500
const INITIAL_PAYMENT = 15000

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
  profile: DemoProfileData,
  result: ReturnType<typeof calculatePaymentSimulation>,
): string {
  const base = `After this payment, ${profile.name} would have ${formatINR(result.cashBeforeEmi)} left for her ${formatINR(profile.unpaidEmiDue)} EMI.`

  if (result.cashOutcomeStatus === 'shortfall') {
    return `${base} She would be ${formatINR(result.displayCashAmount)} short.`
  }

  if (result.cashOutcomeStatus === 'exact') {
    return `${base} The EMI is covered, with no cash left.`
  }

  return `${base} ${formatINR(result.displayCashAmount)} would remain after the EMI.`
}

export function PaymentSimulator({ profile }: PaymentSimulatorProps) {
  const [payment, setPayment] = useState<number>(INITIAL_PAYMENT)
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
        max={MAX_PAYMENT}
        step={PAYMENT_STEP}
        value={payment}
        onChange={(event) => setPayment(Number(event.target.value))}
        className="simulator-slider"
      />

      <div className="slider-bounds" aria-hidden="true">
        <span>{formatINR(MIN_PAYMENT)}</span>
        <span>{formatINR(MAX_PAYMENT)}</span>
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
        Read-only simulation based on Riya’s saved profile. It does not change
        her profile or predict a credit score.
      </p>
    </section>
  )
}
