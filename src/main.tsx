import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles/index.css'

const analyticsEndpoint = import.meta.env.VITE_ANALYTICS_ENDPOINT
if (analyticsEndpoint && !document.querySelector('[data-vicson-tracker]')) {
  const tracker = document.createElement('script')
  tracker.src = `${new URL(analyticsEndpoint).origin}/vicson-tracker.js`
  tracker.dataset.endpoint = analyticsEndpoint
  tracker.dataset.vicsonTracker = 'true'
  tracker.async = true
  document.head.appendChild(tracker)
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>,
)
