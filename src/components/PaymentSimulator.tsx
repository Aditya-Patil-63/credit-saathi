import { useState } from 'react'
import type { CreditDemoProfile } from '../data/demoProfiles'
import { calculatePaymentSimulation } from '../utils/paymentCalculations'

interface PaymentSimulatorProps {
  profile: CreditDemoProfile
  initialPayment: number
  isPublicDemo?: boolean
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

function validateTypedPayment(
  raw: string,
  profile: CreditDemoProfile,
  maxPayment: number,
): { value: number; error: string | null } {
  const trimmed = raw.trim()
  if (trimmed === '') {
    return {
      value: 0,
      error: 'Enter a payment amount (use 0 for no payment).',
    }
  }
  const parsed = Number(trimmed)
  if (!Number.isFinite(parsed)) {
    return {
      value: 0,
      error: 'Enter a valid rupee amount.',
    }
  }
  if (parsed < MIN_PAYMENT) {
    return {
      value: 0,
      error: 'Payment amount cannot be negative.',
    }
  }
  if (parsed > maxPayment) {
    const limitReason =
      profile.cashAfterEssentials <= profile.outstandingCardBalance
        ? `available cash (${formatINR(profile.cashAfterEssentials)})`
        : `card balance (${formatINR(profile.outstandingCardBalance)})`
    return {
      value: maxPayment,
      error: `Payment cannot exceed ${limitReason}.`,
    }
  }
  return { value: parsed, error: null }
}

function getExplanation(
  profile: CreditDemoProfile,
  payment: number,
  result: ReturnType<typeof calculatePaymentSimulation>,
): string {
  const isManual = profile.id === 'manual'

  if (profile.unpaidEmiDue === 0) {
    if (payment === 0) {
      return isManual
        ? `No card payment simulated. You have ${formatINR(result.cashBeforeEmi)} available and no unpaid EMI.`
        : `No card payment simulated. ${profile.name} has ${formatINR(result.cashBeforeEmi)} available and no unpaid EMI.`
    }
    return isManual
      ? `After this payment, you would have ${formatINR(result.displayCashAmount)} remaining and no unpaid EMI.`
      : `After this payment, ${profile.name} would have ${formatINR(result.displayCashAmount)} remaining and no unpaid EMI.`
  }

  const emiWord = profile.emiStatus === 'overdue' ? 'overdue EMI' : 'EMI'
  const base = isManual
    ? `After this payment, you would have ${formatINR(result.cashBeforeEmi)} left for your ${formatINR(profile.unpaidEmiDue)} ${emiWord}.`
    : `After this payment, ${profile.name} would have ${formatINR(result.cashBeforeEmi)} left for ${profile.possessivePronoun} ${formatINR(profile.unpaidEmiDue)} ${emiWord}.`

  if (result.cashOutcomeStatus === 'shortfall') {
    return isManual
      ? `${base} You would be ${formatINR(result.displayCashAmount)} short.`
      : `${base} ${profile.subjectPronoun} would be ${formatINR(result.displayCashAmount)} short.`
  }

  if (result.cashOutcomeStatus === 'exact') {
    return isManual
      ? `${base} Exactly enough for your ${emiWord}.`
      : `${base} Exactly enough for ${profile.possessivePronoun} ${emiWord}.`
  }

  return `${base} ${formatINR(result.displayCashAmount)} would remain after the ${emiWord}.`
}

export function PaymentSimulator({
  profile,
  initialPayment,
  isPublicDemo = false,
}: PaymentSimulatorProps) {
  const maxPayment = Math.min(
    profile.outstandingCardBalance,
    profile.cashAfterEssentials,
  )
  const safeInitial = Math.min(Math.max(initialPayment, MIN_PAYMENT), maxPayment)
  const [payment, setPayment] = useState<number>(safeInitial)
  const [paymentText, setPaymentText] = useState<string>(String(safeInitial))
  const [paymentError, setPaymentError] = useState<string | null>(null)

  const result = calculatePaymentSimulation(profile, payment)
  const explanation = getExplanation(profile, payment, result)
  const cashLabel =
    profile.unpaidEmiDue === 0 && result.cashOutcomeStatus === 'surplus'
      ? 'Cash remaining'
      : result.cashOutcomeLabel

  function handleSliderChange(nextValue: number) {
    setPayment(nextValue)
    setPaymentText(String(nextValue))
    setPaymentError(null)
  }

  function handleTextChange(raw: string) {
    setPaymentText(raw)
    const check = validateTypedPayment(raw, profile, maxPayment)
    setPaymentError(check.error)
    if (!check.error) {
      setPayment(check.value)
    }
  }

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
        <div className="payment-input-wrap">
          <span className="payment-currency" aria-hidden="true">
            ₹
          </span>
          <input
            id="simulated-card-payment-input"
            type="number"
            inputMode="decimal"
            min={MIN_PAYMENT}
            max={maxPayment}
            step="any"
            value={paymentText}
            onChange={(event) => handleTextChange(event.target.value)}
            className={`payment-number-input${paymentError ? ' field-input-error' : ''}`}
            aria-label="Exact simulated card payment in rupees"
            aria-invalid={Boolean(paymentError)}
            aria-describedby={paymentError ? 'payment-input-error' : undefined}
          />
        </div>
      </div>

      {paymentError && (
        <p id="payment-input-error" className="field-error payment-error" role="alert">
          {paymentError}
        </p>
      )}

      <input
        id="simulated-card-payment"
        type="range"
        min={MIN_PAYMENT}
        max={maxPayment}
        step={PAYMENT_STEP}
        value={Math.min(payment, maxPayment)}
        onChange={(event) => handleSliderChange(Number(event.target.value))}
        className="simulator-slider"
      />

      <div className="slider-bounds" aria-hidden="true">
        <span>{formatINR(MIN_PAYMENT)}</span>
        <span>{formatINR(maxPayment)}</span>
      </div>

      <div className="results-grid" aria-live="polite">
        <div className={`result-card result-${result.cashOutcomeStatus}`}>
          <span className="result-label">{cashLabel}</span>
          <strong className="result-value">
            {formatINR(result.displayCashAmount)}
          </strong>
        </div>

        <div className="result-card result-neutral">
          <span className="result-label">Estimated card utilisation</span>
          <strong className="result-value">
            {formatPercentage(result.estimatedUtilisationPct)}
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
          ? isPublicDemo
            ? 'Your figures aren’t saved. Refreshing clears them. No credit score is predicted.'
            : 'Temporary simulation in memory only. Slider values are never saved; only clicking “Save on this computer” stores your four profile amounts locally.'
          : `Read-only simulation based on ${profile.name}’s demo profile. It does not change the profile or predict a credit score.`}
      </p>
    </section>
  )
}
