import { useEffect, type ReactNode } from 'react'
import { Footer } from './components/Footer'
import { Navigation } from './components/Navigation'
import { useLanguage } from './i18n/context'
import { LanguageProvider } from './i18n/LanguageProvider'
import type { Language, Route } from './lib/routes'
import { startMagnetic } from './motion/magnetic'
import { startReveals } from './motion/reveal'

function Layout({ children }: { children: ReactNode }) {
  const { t } = useLanguage()
  useEffect(() => {
    const stops = [startReveals(), startMagnetic()]
    return () => stops.forEach((stop) => stop())
  }, [])
  return (
    <div id="top">
      <a
        href="#main"
        className="fixed top-2 left-2 z-20 -translate-y-24 rounded-control bg-accent px-4 py-3 font-medium text-on-accent focus:translate-y-0"
      >
        {t.nav.skip}
      </a>
      <Navigation />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <Footer />
    </div>
  )
}

export function App({ language, route, page }: { language: Language; route: Route; page: ReactNode }) {
  return (
    <LanguageProvider initialLanguage={language} route={route}>
      <Layout>{page}</Layout>
    </LanguageProvider>
  )
}
