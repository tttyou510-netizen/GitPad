import React from 'react'
import ReactDOM from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3500,
        style: {
          background: '#161B22',
          color: '#E6EDF3',
          border: '1px solid #30363D',
          fontSize: '13px',
        },
        success: {
          iconTheme: {
            primary: '#2EA043',
            secondary: '#0D1117',
          },
        },
        error: {
          iconTheme: {
            primary: '#F85149',
            secondary: '#0D1117',
          },
        },
      }}
    />
  </React.StrictMode>,
)
