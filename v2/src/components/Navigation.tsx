import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { profile } from '../data/profile'
import { navSections, type SectionId } from '../data/sections'
import { useHref, useLanguage } from '../i18n/context'
import { home } from '../lib/routes'
import { useActiveSection } from '../lib/useActiveSection'
import { BrandLogo } from './BrandLogo'
import { Button } from './Button'
import { Container } from './Container'
import { IconButton } from './IconButton'
import { LanguageSwitcher } from './LanguageSwitcher'
import { SocialLink } from './SocialLink'

const MENU_ID = 'mobile-menu'

export function Navigation() {
  const { t, language, route } = useLanguage()
  const href = useHref()
  const isHome = route.page === 'home'
  const observed = useActiveSection('data-nav', isHome)
  // Um estudo de caso faz parte de Projetos: o menu mostra onde a pessoa está.
  const active = isHome ? (observed ?? 'home') : route.page === 'project' ? 'projects' : null
  const [open, setOpen] = useState(false)
  const toggleRef = useRef<HTMLButtonElement>(null)

  const target = (id: SectionId) => (id === 'home' ? (isHome ? '#top' : href.page(home)) : href.section(id))
  const resume = profile.resume?.[language]

  useEffect(() => {
    if (!open) return
    // O menu ocupa a tela: a página de trás não rola enquanto ele está aberto.
    const root = document.documentElement
    root.style.overflow = 'hidden'
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggleRef.current?.focus()
    }
    const desktop = window.matchMedia('(min-width: 64rem)')
    const onResize = () => setOpen(false)
    document.addEventListener('keydown', onKeyDown)
    desktop.addEventListener('change', onResize)
    return () => {
      root.style.overflow = ''
      document.removeEventListener('keydown', onKeyDown)
      desktop.removeEventListener('change', onResize)
    }
  }, [open])

  return (
    <header
      data-surface="dark"
      style={{ viewTransitionName: 'header' }}
      className="sticky top-0 z-10 border-b border-border"
      // Ao sair do header com Tab, o menu fecha em vez de cobrir a página.
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}
    >
      <div aria-hidden="true" className="scroll-line" />
      <Container className="flex h-header items-center justify-between gap-4">
        <a
          href={isHome ? '#top' : href.page(home)}
          aria-label={t.nav.home}
          className="inline-flex min-h-11 items-center"
        >
          <BrandLogo />
        </a>

        <nav aria-label={t.nav.label} className="ml-auto hidden lg:block">
          <ul className="flex items-center">
            {navSections.map((id) => (
              <li key={id}>
                <a
                  href={target(id)}
                  aria-current={active === id ? 'true' : undefined}
                  className="group inline-flex min-h-11 items-center px-3.5 text-secondary transition-colors hover:text-primary aria-[current]:text-primary"
                >
                  <span className="nav-mark py-1">{t.nav.sections[id]}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1 lg:gap-4">
          <LanguageSwitcher />
          {resume && (
            <a
              href={resume}
              target="_blank"
              rel="noopener"
              className="hidden min-h-11 items-center rounded-control border border-border-strong px-4 font-medium transition-colors hover:bg-hover lg:inline-flex"
            >
              {t.nav.resume}
              <span className="sr-only"> ({t.nav.newTab})</span>
            </a>
          )}
          <IconButton
            ref={toggleRef}
            label={open ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={open}
            aria-controls={MENU_ID}
            onClick={() => setOpen((value) => !value)}
            className="-mr-2.5 lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="size-6 stroke-current" strokeWidth="2" aria-hidden="true">
              <path d={open ? 'M6 6l12 12M18 6 6 18' : 'M4 8.5h16M4 15.5h16'} />
            </svg>
          </IconButton>
        </div>
      </Container>

      <div
        id={MENU_ID}
        hidden={!open}
        className="menu-in absolute inset-x-0 top-full h-[calc(100dvh-var(--spacing-header))] overflow-x-clip overflow-y-auto bg-background lg:hidden"
      >
        <Container className="relative flex min-h-full flex-col justify-between gap-8 pt-6 pb-8">
          <nav aria-label={t.nav.label}>
            <ul>
              {navSections.map((id, i) => (
                <li key={id} className="menu-item" style={{ '--i': i } as CSSProperties}>
                  <a
                    href={target(id)}
                    aria-current={active === id ? 'true' : undefined}
                    onClick={() => setOpen(false)}
                    className="flex min-h-15 items-center text-heading font-semibold aria-[current]:text-accent"
                  >
                    {t.nav.sections[id]}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-wrap gap-x-7 gap-y-2">
            {resume && (
              <Button href={resume} target="_blank" rel="noopener" className="mb-3 w-full">
                {t.hero.resume}
                <span className="sr-only"> ({t.nav.newTab})</span>
              </Button>
            )}
            <SocialLink network="linkedin" label="LinkedIn" href={profile.linkedin} />
            <SocialLink network="github" label="GitHub" href={profile.github} />
          </div>
        </Container>
      </div>
    </header>
  )
}
