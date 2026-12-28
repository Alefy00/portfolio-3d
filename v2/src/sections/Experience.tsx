import type { CSSProperties } from 'react'
import { Container } from '../components/Container'
import { KineticText } from '../components/KineticText'
import { SectionHeading } from '../components/SectionHeading'
import { jobs, scaleMax, type Metric } from '../data/experience'
import { useLanguage } from '../i18n/context'
import { keepTogether } from '../lib/keepTogether'

/** Compara o antes (100%) com o depois. A barra é um apoio: o texto diz tudo. */
function MetricBar({ metric }: { metric: Metric }) {
  const { t } = useLanguage()
  const { change, id } = metric
  const style = {
    '--before': `${(100 / scaleMax) * 100}%`,
    '--after': `${((100 + change) / scaleMax) * 100}%`,
  } as CSSProperties
  return (
    <li style={style}>
      <p className="text-heading font-semibold tabular-nums">
        {change > 0 ? '+' : '−'}
        {Math.abs(change)}%
      </p>
      <div className="mt-2.5 grid gap-1" aria-hidden="true">
        <div className="h-1.5 w-(--before) bg-border-strong/60" />
        <div className="grow-x h-1.5 w-(--after) bg-accent" />
      </div>
      <p className="mt-2.5">{t.experience.metrics[id]}</p>
    </li>
  )
}

/** Cada empresa reúne cargo, contribuições, tecnologias e os resultados daquele trabalho. */
export function Experience() {
  const { t } = useLanguage()
  return (
    <section id="experience" data-nav="experience" data-surface="dark" aria-labelledby="experience-title">
      <Container className="py-section">
        <SectionHeading id="experience-title" title={t.experience.title} intro={t.experience.intro} />
        <ol className="mt-12 lg:mt-16">
          {jobs.map(({ id, tools, metrics }) => {
            const job = t.experience.items[id]
            return (
              <li
                key={id}
                data-reveal="rule"
                className="rule grid gap-x-10 gap-y-6 py-9 [--rule-at:0_0_auto] lg:grid-cols-12 lg:py-12"
              >
                <div className="lg:col-span-3">
                  <h3 className="text-heading font-semibold">
                    <KineticText>{job.company}</KineticText>
                  </h3>
                  <p className="mt-2 font-medium">{keepTogether(job.role)}</p>
                  <p className={id === 'freelance' ? 'text-accent' : 'text-secondary'}>{job.period}</p>
                </div>
                <div className="lg:col-span-5">
                  <ul className="grid max-w-text gap-3 text-secondary">
                    {job.points.map((point) => (
                      <li key={point}>{keepTogether(point)}</li>
                    ))}
                  </ul>
                  {tools && (
                    <p className="mt-5 font-medium">
                      <span className="sr-only">{t.projects.stack}: </span>
                      {tools.join(', ')}
                    </p>
                  )}
                </div>
                {metrics && (
                  <ul className="mt-3 grid grid-cols-2 content-start gap-x-6 lg:col-span-4 lg:mt-0 lg:gap-x-10">
                    {metrics.map((metric) => (
                      <MetricBar key={metric.id} metric={metric} />
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
        </ol>
        <p className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-6 text-sm text-secondary">
          <span aria-hidden="true" className="inline-flex items-center gap-2">
            <span className="h-1.5 w-5 bg-border-strong/60" />
            {t.experience.before}
          </span>
          <span aria-hidden="true" className="inline-flex items-center gap-2">
            <span className="h-1.5 w-5 bg-accent" />
            {t.experience.after}
          </span>
          <span>{t.experience.note}</span>
        </p>
      </Container>
    </section>
  )
}
