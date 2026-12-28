import { createContext, useContext } from 'react'
import { pathFor, type Language, type Route } from '../lib/routes'
import type { Dictionary } from './pt'

export type { Language }

export interface LanguageContextValue {
  language: Language
  setLanguage: (language: Language) => void
  route: Route
  t: Dictionary
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)

export function useLanguage(): LanguageContextValue {
  const value = useContext(LanguageContext)
  if (!value) throw new Error('useLanguage precisa estar dentro de LanguageProvider')
  return value
}

/** Endereços no idioma atual. Âncoras da própria página ficam só com o hash. */
export function useHref() {
  const { language, route } = useLanguage()
  return {
    page: (target: Route) => pathFor(language, target),
    section: (id: string) => (route.page === 'home' ? `#${id}` : `${pathFor(language, { page: 'home' })}#${id}`),
  }
}
