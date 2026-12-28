import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { applyHead } from '../lib/head'
import { pathFor, type Route } from '../lib/routes'
import { LanguageContext, type Language } from './context'
import { dictionaries } from './dictionaries'

/** A mesma chave é lida pelo script do <head>, que leva quem escolheu EN de / para /en. */
const STORAGE_KEY = 'ax-language'

interface LanguageProviderProps {
  initialLanguage: Language
  route: Route
  children: ReactNode
}

export function LanguageProvider({ initialLanguage, route, children }: LanguageProviderProps) {
  const [language, setState] = useState<Language>(initialLanguage)
  const t = dictionaries[language]

  // Troca o idioma no lugar: a posição na página e o que foi digitado permanecem.
  const setLanguage = useCallback(
    (next: Language) => {
      setState(next)
      try {
        localStorage.setItem(STORAGE_KEY, next)
      } catch {
        // Armazenamento bloqueado: o idioma continua no endereço.
      }
      if (route.page !== 'not-found') history.replaceState(null, '', pathFor(next, route) + location.hash)
    },
    [route],
  )

  useEffect(() => applyHead(language, route), [language, route])

  const value = useMemo(() => ({ language, setLanguage, route, t }), [language, setLanguage, route, t])
  return <LanguageContext value={value}>{children}</LanguageContext>
}
