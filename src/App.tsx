import { DemoProfile } from './components/DemoProfile'
import { PaymentSimulator } from './components/PaymentSimulator'
import { riyaProfile } from './data/demoProfiles'
import './App.css'

function App() {
  return (
    <main className="page">
      <section className="card" aria-labelledby="safety-check-heading">
        <div className="top-row">
          <span className="app-name">Credit Saathi</span>
          <span className="demo-badge">Simulated demo</span>
        </div>

        <h1 id="safety-check-heading" className="heading">
          Payment Safety Check
        </h1>

        <p className="subtitle">
          If Riya pays her credit card today, will she still have enough for her
          next EMI?
        </p>

        <DemoProfile profile={riyaProfile} />
        <PaymentSimulator profile={riyaProfile} />
      </section>
    </main>
  )
}

export default App
