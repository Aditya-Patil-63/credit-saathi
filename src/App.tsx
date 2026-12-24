import { useState } from 'react'
import { DemoProfile } from './components/DemoProfile'
import { PaymentSimulator } from './components/PaymentSimulator'
import { ProfileSelector } from './components/ProfileSelector'
import { demoProfiles, riyaProfile } from './data/demoProfiles'
import './App.css'

const RIYA_INITIAL_PAYMENT = 15000

function App() {
  const [selectedId, setSelectedId] = useState<string>(riyaProfile.id)
  const [hasSwitched, setHasSwitched] = useState<boolean>(false)

  const selectedProfile =
    demoProfiles.find((profile) => profile.id === selectedId) ?? riyaProfile

  function handleSelectProfile(profileId: string) {
    if (profileId === selectedId) {
      return
    }
    setSelectedId(profileId)
    setHasSwitched(true)
  }

  return (
    <main className="page">
      <section className="card" aria-labelledby="safety-check-heading">
        <div className="top-row">
          <span className="app-name">Credit Saathi</span>
          <span className="demo-badge">Simulated demo</span>
        </div>

        <ProfileSelector
          profiles={demoProfiles}
          selectedId={selectedProfile.id}
          onSelect={handleSelectProfile}
        />

        <h1 id="safety-check-heading" className="heading">
          Payment Safety Check
        </h1>

        <p className="subtitle">{selectedProfile.intro}</p>

        <DemoProfile profile={selectedProfile} />

        {selectedProfile.hasCreditHistory && (
          <PaymentSimulator
            key={selectedProfile.id}
            profile={selectedProfile}
            initialPayment={hasSwitched ? 0 : RIYA_INITIAL_PAYMENT}
          />
        )}
      </section>
    </main>
  )
}

export default App
