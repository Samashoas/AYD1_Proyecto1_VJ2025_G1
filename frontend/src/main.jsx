import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { AutenProvider } from './components/FuncSistemas/Auten'
import 'bootstrap/dist/css/bootstrap.min.css'

// Limpiar localStorage solo en desarrollo
if (import.meta.env.MODE === 'development') {
  localStorage.removeItem('user')
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AutenProvider>
        <App />
      </AutenProvider>
    </BrowserRouter>
  </React.StrictMode>
)
