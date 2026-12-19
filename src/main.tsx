import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/base.css'
import './styles/sections.css'
import './styles/hero.css'
import './styles/loader.css'
import './styles/header.css'
import './styles/profile.css'
import { useUi } from './store/ui'
import App from './App.tsx'

// Tandai view sebelum render pertama supaya tidak berkedip.
document.documentElement.dataset.view = useUi.getState().view

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
