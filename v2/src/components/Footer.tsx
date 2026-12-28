import { profile } from '../data/profile'
import { useHref, useLanguage } from '../i18n/context'
import { home } from '../lib/routes'
import { BrandLogo, Monogram } from './BrandLogo'
import { Container } from './Container'

/** Ano da versão publicada: fixo no build para o HTML estático e a página serem iguais. */
const year = __BUILD_YEAR__

export function Footer() {
  const { t } = useLanguage()
  const href = useHref()
  return (
    <footer data-surface="dark" aria-label={t.footer.label} className="relative overflow-hidden border-t border-border">
      <Monogram className="pointer-events-none absolute -right-[4%] -bottom-[62%] h-[230%] w-auto text-surface [--accent:var(--surface-elevated)] max-md:hidden" />
      <Container className="relative flex flex-wrap items-center justify-between gap-x-10 gap-y-5 py-10 lg:py-14">
        <a href={href.page(home)} aria-label={t.nav.home} className="inline-flex min-h-11 items-center">
          <BrandLogo />
        </a>
        <p className="text-sm text-muted">
          © {year} {profile.name}. {t.footer.rights}
        </p>
        <a
          href="#top"
          className="inline-flex min-h-11 items-center text-secondary underline-offset-4 transition-colors hover:text-primary hover:underline"
        >
          {t.footer.top}
        </a>
      </Container>
    </footer>
  )
}
