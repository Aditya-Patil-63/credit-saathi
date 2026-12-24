export type EmiStatus = 'upcoming' | 'overdue'

export interface CreditDemoProfile {
  id: string
  name: string
  hasCreditHistory: true
  possessivePronoun: 'her' | 'his'
  subjectPronoun: 'She' | 'He'
  intro: string
  creditCardLimit: number
  outstandingCardBalance: number
  cashAfterEssentials: number
  unpaidEmiDue: number
  emiStatus: EmiStatus
  emiLabel: string
}

export interface NoCreditDemoProfile {
  id: string
  name: string
  hasCreditHistory: false
  intro: string
  cashAfterEssentials: number
  creditHistoryNote: string
}

export type DemoProfileData = CreditDemoProfile | NoCreditDemoProfile

export const riyaProfile: CreditDemoProfile = {
  id: 'riya',
  name: 'Riya',
  hasCreditHistory: true,
  possessivePronoun: 'her',
  subjectPronoun: 'She',
  intro:
    'If Riya pays her credit card today, will she still have enough for her next EMI?',
  creditCardLimit: 50000,
  outstandingCardBalance: 30000,
  cashAfterEssentials: 18000,
  unpaidEmiDue: 8000,
  emiStatus: 'upcoming',
  emiLabel: 'Upcoming EMI',
}

export const arjunProfile: CreditDemoProfile = {
  id: 'arjun',
  name: 'Arjun',
  hasCreditHistory: true,
  possessivePronoun: 'his',
  subjectPronoun: 'He',
  intro:
    'If Arjun pays his credit card today, will he still have enough for his overdue EMI?',
  creditCardLimit: 40000,
  outstandingCardBalance: 12000,
  cashAfterEssentials: 16000,
  unpaidEmiDue: 4000,
  emiStatus: 'overdue',
  emiLabel: 'Overdue EMI',
}

export const meeraProfile: NoCreditDemoProfile = {
  id: 'meera',
  name: 'Meera',
  hasCreditHistory: false,
  intro: 'Meera has available cash but no credit card or EMI history on file.',
  cashAfterEssentials: 12000,
  creditHistoryNote: 'No established credit history',
}

export const demoProfiles: DemoProfileData[] = [
  riyaProfile,
  arjunProfile,
  meeraProfile,
]
