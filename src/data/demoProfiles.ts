export interface DemoProfileData {
  id: string
  name: string
  creditCardLimit: number
  outstandingCardBalance: number
  cashAfterEssentials: number
  unpaidEmiDue: number
}

export const riyaProfile: DemoProfileData = {
  id: 'riya',
  name: 'Riya',
  creditCardLimit: 50000,
  outstandingCardBalance: 30000,
  cashAfterEssentials: 18000,
  unpaidEmiDue: 8000,
}
