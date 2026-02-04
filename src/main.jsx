import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'

console.log("%c🚀 Interview Simulator is ready!", "color: #10b981; font-size: 14px; font-weight: bold; background: #ecfdf5; padding: 4px 8px; border-radius: 4px; border: 1px solid #d1fae5;");
console.log("If the app is not loading, check the terminal for the correct Localhost URL.");

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)
