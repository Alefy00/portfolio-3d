import { useEffect, useRef, type CSSProperties } from 'react'
import { Container } from '../components/Container'
import { profile } from '../data/profile'
import { useLanguage } from '../i18n/context'
import { KineticText } from '../components/KineticText'
import { keepTogether } from '../lib/keepTogether'
import { trackScroll } from '../motion/scroll'

/** Com foto, ela abre a coluna da direita. Sem foto, a coluna começa pelos dados. */
export function About() {
  const { t } = useLanguage()
  const { photo } = profile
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
      <Container className="grid gap-x-10 gap-y-12 py-section lg:grid-cols-12">
        <div className="lg:col-span-8">
          <h2
            ref={leadRef}
            id="about-title"
            style={{ '--count': t.about.lead.split(' ').length } as CSSProperties}
            className="fill-words max-w-[18ch] text-hero font-semibold text-balance"
          >
            <KineticText>{t.about.lead}</KineticText>
          </h2>
          <div className="mt-8 grid max-w-[42rem] gap-5 text-lg lg:mt-12">
            {t.about.paragraphs.map((text) => (
              <p key={text}>{keepTogether(text)}</p>
            ))}
          </div>
        </div>
        <div className="lg:col-span-4 lg:self-end">
          {photo && (
            <img
              src={photo.src}
              width={photo.width}
              height={photo.height}
              alt={t.about.photoAlt}
              loading="lazy"
              className="mb-10 w-full"
            />
          )}
          <dl className="border-t-2 border-primary">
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
        </div>
      </Container>
    </section>
  )
}
