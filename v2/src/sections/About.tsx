import { Container } from '../components/Container'
import { profile } from '../data/profile'
import { useLanguage } from '../i18n/context'
import { keepTogether } from '../lib/keepTogether'

/** Com foto, ela abre a coluna da direita. Sem foto, a coluna começa pelos dados. */
export function About() {
  const { t } = useLanguage()
  const { photo } = profile
  const { course, school, period } = t.about.education
  return (
    <section id="about" data-nav="about" data-surface="light" aria-labelledby="about-title">
      <Container className="grid gap-x-10 gap-y-12 py-section lg:grid-cols-12">
        <div className="lg:col-span-8">
          <h2 id="about-title" className="max-w-[20ch] text-display font-semibold text-balance">
            {t.about.lead}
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
              <div key={term} className="border-b border-border py-5">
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
