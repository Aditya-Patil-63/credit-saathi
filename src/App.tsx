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
          A simple tool to help you review payment safety before you proceed.
        </p>
      </section>
    </main>
  )
}

export default App
