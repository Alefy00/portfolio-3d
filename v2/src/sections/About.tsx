import { useEffect, useRef, type CSSProperties } from 'react'
import { Container } from '../components/Container'
import { Portrait } from '../components/Portrait'
import { useLanguage } from '../i18n/context'
import { KineticText } from '../components/KineticText'
import { keepTogether } from '../lib/keepTogether'
import { trackScroll } from '../motion/scroll'

/** O retrato desce do topo da seção e abre a coluna da direita, acima dos dados. */
export function About() {
  const { t } = useLanguage()
  const leadRef = useRef<HTMLHeadingElement>(null)
  // A frase ganha tinta palavra por palavra, no ritmo de quem rola.
  useEffect(() => {
    if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return
    const lead = leadRef.current!
    const stop = trackScroll(
      lead,
      ({ top, height, view }) => [top - view * 0.82, top + height - view * 0.5],
      (p) => lead.style.setProperty('--p', p.toFixed(3)),
    )
    return () => {
      stop()
      lead.style.removeProperty('--p')
    }
  }, [])
  const { course, school, period } = t.about.education
  return (
    <section id="about" data-nav="about" data-surface="light" aria-labelledby="about-title">
      <Container className="grid gap-x-10 gap-y-8 py-section sm:grid-cols-2 lg:grid-cols-12 lg:gap-y-10 lg:pt-0">
        <h2
          ref={leadRef}
          id="about-title"
          style={{ '--count': t.about.lead.split(' ').length } as CSSProperties}
          className="fill-words max-w-[18ch] text-hero font-semibold text-balance sm:col-span-2 lg:col-span-8 lg:pt-section"
        >
          <KineticText>{t.about.lead}</KineticText>
        </h2>
        <div className="grid max-w-[42rem] content-start gap-5 text-lg sm:col-span-2 lg:col-span-8 lg:row-start-2 lg:pt-4">
          {t.about.paragraphs.map((text) => (
            <p key={text}>{keepTogether(text)}</p>
          ))}
        </div>
        <div className="mt-6 lg:col-span-4 lg:mt-0">
          <Portrait alt={t.about.photoAlt} />
        </div>
        <dl className="mt-2 border-t-2 border-primary sm:mt-6 sm:self-end lg:col-span-4 lg:mt-0 lg:self-start">
          {[
            { term: t.about.focusTitle, lines: t.about.focus },
            { term: t.about.educationTitle, lines: [course, school, period] },
            { term: t.about.locationTitle, lines: [t.about.location] },
          ].map(({ term, lines }) => (
            <div key={term} data-reveal="rule" className="rule py-5 [--rule-at:auto_0_0]">
              <dt className="text-sm text-secondary">{term}</dt>
              {lines.map((line, i) => (
                <dd key={line} className={i ? 'text-secondary' : 'mt-1 font-medium'}>
                  {keepTogether(line)}
                </dd>
              ))}
            </div>
          ))}
        </dl>
      </Container>
    </section>
  )
}
