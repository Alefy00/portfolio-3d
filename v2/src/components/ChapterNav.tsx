import type { ChapterId } from '../i18n/pt'
import { useLanguage } from '../i18n/context'
import { useActiveSection } from '../lib/useActiveSection'
import { Container } from './Container'

const chapters: readonly ChapterId[] = ['summary', 'role', 'product', 'architecture', 'decisions', 'evidence', 'status']

/** Índice do estudo. No computador ele acompanha a leitura; no celular fica no começo da página. */
export function ChapterNav() {
  const { t } = useLanguage()
  const active = useActiveSection('data-chapter') as ChapterId | null
  return (
    <nav
      aria-label={t.caseStudy.chapters.label}
      data-surface="light"
      className="border-b border-border lg:sticky lg:top-header lg:z-[5]"
    >
      <Container>
        <ul className="-mx-3 flex flex-wrap gap-x-1 py-2 lg:justify-between lg:py-0">
          {chapters.map((id) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={active === id ? 'true' : undefined}
                className="group inline-flex min-h-11 items-center px-3 text-secondary transition-colors hover:text-primary aria-[current]:text-primary lg:min-h-12"
              >
                <span className="border-b-2 border-transparent py-0.5 max-lg:border-border group-aria-[current]:lg:border-accent">
                  {t.caseStudy.chapters[id]}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Container>
    </nav>
  )
}
