import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { LessonProvider } from './contexts/LessonContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LessonProvider>
      <App />
    </LessonProvider>
  </StrictMode>,
)
