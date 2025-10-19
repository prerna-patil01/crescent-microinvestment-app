import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

// One-time cleanup: remove investments data after feature removal
try {
  const FLAG = 'crescent.cleanup.investments.done'
  if (!localStorage.getItem(FLAG)) {
    localStorage.removeItem('crescent.mock.stocks')
    localStorage.removeItem('crescent.mock.watchlist')
    localStorage.setItem(FLAG, '1')
  }
} catch {}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
)
