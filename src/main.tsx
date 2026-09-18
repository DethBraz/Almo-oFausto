import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { PortaSenha } from './components/PortaSenha'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <PortaSenha>
      <App />
    </PortaSenha>
  </StrictMode>,
)
