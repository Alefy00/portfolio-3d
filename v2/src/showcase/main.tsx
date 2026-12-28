import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { LanguageProvider } from '../i18n/LanguageProvider'
import '../styles/index.css'
import { Showcase } from './Showcase'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider initialLanguage="pt" route={{ page: 'not-found' }}>
      <Showcase />
    </LanguageProvider>
  </StrictMode>,
)
