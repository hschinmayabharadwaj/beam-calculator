import { useState } from 'react'
import BeamCalculator from './components/BeamCalculator'
import 'bootstrap/dist/css/bootstrap.min.css'
import './App.css'

function App() {
  return (
    <div className="App">
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
        <div className="container">
          <span className="navbar-brand">
            <i className="fas fa-calculator me-2"></i>
            Beam Bending Calculator
          </span>
        </div>
      </nav>
      
      <main className="container my-4">
        <BeamCalculator />
      </main>
      
      <footer className="bg-light text-center py-3 mt-5">
        <div className="container">
          <p className="mb-0">© 2025 Beam Bending Calculator - Engineering Tool</p>
        </div>
      </footer>
    </div>
  )
}

export default App
