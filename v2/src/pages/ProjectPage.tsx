import { Architecture } from '../components/Architecture'
import { Button } from '../components/Button'
import { ChapterMedia } from '../components/ChapterMedia'
import { ChapterNav } from '../components/ChapterNav'
import { Comparison } from '../components/Comparison'
import { Container } from '../components/Container'
import { ProjectStage } from '../components/ProjectStage'
import { TextLink } from '../components/TextLink'
import type { LocalizedCaseStudy } from '../content/types'
import { nextProject, projectIds, projects, type ProjectId } from '../data/projects'
import { profile } from '../data/profile'
import { useHref, useLanguage } from '../i18n/context'
import type { RoleArea } from '../i18n/pt'
import { keepTogether } from '../lib/keepTogether'

const areas: readonly RoleArea[] = ['product', 'technical', 'development', 'validation']

// Folga para o título não parar embaixo do cabeçalho e do índice, que ficam fixos.
// Faixas com fundo próprio já têm espaço interno; os demais trechos precisam de mais respiro.
const bandAnchor = 'lg:scroll-mt-12'
const anchor = 'scroll-mt-8 lg:scroll-mt-24'

export function ProjectPage({ id, content }: { id: ProjectId; content: LocalizedCaseStudy }) {
  const { t, language } = useLanguage()
  const href = useHref()
  const study = content[language]
  const { name, surface, stack } = projects[id]
  const item = t.projects.items[id]
  const next = nextProject(id)

  return (
    <article>
      <header data-surface={surface} className="overflow-x-clip">
        <Container className="pt-6 pb-band">
          <TextLink href={href.section('projects')}>{t.caseStudy.back}</TextLink>
          <h1 className="mt-6 text-hero font-semibold lg:mt-10">{name}</h1>
          <div className="mt-6 grid gap-10 lg:grid-cols-12">
            <p className="max-w-[38rem] text-title text-balance lg:col-span-8">{study.lead}</p>
            <dl className="grid gap-5 lg:col-span-4">
              {[
                [t.caseStudy.status, item.status],
                [t.caseStudy.role, study.role],
                [t.caseStudy.stack, stack.join(', ')],
              ].map(([term, value]) => (
                <div key={term}>
                  <dt className="text-sm text-secondary">{term}</dt>
                  <dd className="mt-0.5 font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="mt-12 lg:mt-16">
            <ProjectStage id={id} eager />
          </div>
          <p className="mt-8 text-sm text-secondary">{t.caseStudy.captureNote}</p>
        </Container>
      </header>

      <ChapterNav />

      <div data-surface="light">
        <Container className="grid gap-section py-section">
          <section id="summary" data-chapter="summary" aria-labelledby="summary-title" className={anchor}>
            <h2 id="summary-title" className="text-heading font-semibold">
              {t.caseStudy.summary.title}
            </h2>
            <dl className="mt-8 grid gap-x-10 gap-y-7 md:grid-cols-3 lg:mt-10">
              {(['problem', 'solution', 'result'] as const).map((key) => (
                <div key={key} className="border-t-2 border-primary pt-4">
                  <dt className="text-secondary">{t.caseStudy.summary[key]}</dt>
                  <dd className="mt-2 text-lg font-medium">{keepTogether(study.summary[key])}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section data-chapter="summary" aria-labelledby="context" className="grid gap-6 lg:grid-cols-12 lg:gap-10">
            <h2 id="context" className="text-heading font-semibold text-balance lg:col-span-5">
              {study.context.title}
            </h2>
            <div className="grid max-w-[44rem] content-start gap-5 text-lg lg:col-span-7">
              {study.context.paragraphs.map((text) => (
                <p key={text}>{keepTogether(text)}</p>
              ))}
            </div>
          </section>
          <section
            id="role"
            data-chapter="role"
            aria-labelledby="role-title"
            className={`grid gap-8 lg:grid-cols-12 lg:gap-10 ${anchor}`}
          >
            <h2 id="role-title" className="text-heading font-semibold lg:col-span-5">
              {t.caseStudy.roleTitle}
            </h2>
            <dl className="lg:col-span-7">
              {areas.map((area) => (
                <div
                  key={area}
                  className="grid gap-x-8 gap-y-1 border-t border-border py-5 last:border-b sm:grid-cols-[11rem_minmax(0,1fr)]"
                >
                  <dt className="font-medium">{t.caseStudy.areas[area]}</dt>
                  <dd className="text-secondary">{keepTogether(study.contribution[area])}</dd>
                </div>
              ))}
            </dl>
          </section>
        </Container>
      </div>

      <div id="product" data-chapter="product" data-surface={surface} className={`overflow-x-clip ${bandAnchor}`}>
        <Container className="grid grid-cols-[minmax(0,1fr)] gap-section py-section">
          {study.chapters.map((chapter) => {
            const beside = chapter.frame === 'card' || chapter.frame === 'phone'
            return (
              <section key={chapter.title} className={beside ? 'items-center gap-10 lg:grid lg:grid-cols-2' : ''}>
                <div className={`grid gap-5 ${beside ? '' : 'lg:grid-cols-12 lg:gap-10'}`}>
                  <h2 className={`text-heading font-semibold text-balance ${beside ? '' : 'lg:col-span-6'}`}>
                    {chapter.title}
                  </h2>
                  <div
                    className={`grid max-w-text content-end gap-4 text-lg text-secondary ${beside ? '' : 'lg:col-span-5 lg:col-start-8'}`}
                  >
                    {chapter.paragraphs.map((text) => (
                      <p key={text}>{keepTogether(text)}</p>
                    ))}
                  </div>
                </div>
                <div className={beside ? 'mt-10 lg:mt-0' : 'mt-10 lg:mt-14'}>
                  <ChapterMedia chapter={chapter} />
                </div>
              </section>
            )
          })}
        </Container>
      </div>

      <section
        id="architecture"
        data-chapter="architecture"
        data-surface="dark"
        aria-labelledby="architecture-title"
        className={bandAnchor}
      >
        <Container className="py-section">
          <div className="grid gap-5 lg:grid-cols-12 lg:gap-10">
            <h2 id="architecture-title" className="text-heading font-semibold text-balance lg:col-span-6">
              {study.architecture.title}
            </h2>
            <p className="max-w-text self-end text-lg text-secondary lg:col-span-5 lg:col-start-8">
              {study.architecture.intro}
            </p>
          </div>
          <div className="mt-14 lg:mt-20">
            <Architecture stages={study.architecture.stages} notes={study.architecture.notes} />
          </div>
        </Container>
      </section>

      <div data-surface="light">
        <Container className="grid grid-cols-[minmax(0,1fr)] gap-section py-section">
          <section id="decisions" data-chapter="decisions" aria-labelledby="decisions-title" className={anchor}>
            <h2 id="decisions-title" className="text-heading font-semibold">
              {t.caseStudy.decisions}
            </h2>
            <ul className="mt-10 lg:mt-14">
              {study.decisions.map(({ challenge, decision }) => (
                <li
                  key={challenge}
                  className="grid gap-x-10 gap-y-3 border-t border-border py-7 lg:grid-cols-12 lg:py-9"
                >
                  <p className="text-lg text-secondary lg:col-span-5">
                    <span className="sr-only">{t.caseStudy.challenge}: </span>
                    {challenge}
                  </p>
                  <p className="text-lg font-medium lg:col-span-7">
                    <span className="sr-only">{t.caseStudy.decision}: </span>
                    {decision}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section
            id="evidence"
            data-chapter="evidence"
            aria-labelledby="evidence-title"
            className={`grid gap-10 lg:grid-cols-12 ${anchor}`}
          >
            <div className="lg:col-span-5">
              <h2 id="evidence-title" className="text-heading font-semibold text-balance">
                {study.evidence.title}
              </h2>
              <p className="mt-5 max-w-text text-lg text-secondary">{study.evidence.intro}</p>
              <p className="mt-5 max-w-text text-sm text-muted">{study.evidence.source}</p>
            </div>
            <div className="grid content-start gap-10 lg:col-span-6 lg:col-start-7">
              {study.evidence.comparisons && <Comparison items={study.evidence.comparisons} />}
              {study.evidence.facts && (
                <dl className="grid gap-x-8 gap-y-7 sm:grid-cols-[auto_1fr]">
                  {study.evidence.facts.map((fact) => (
                    <div
                      key={fact.label}
                      className="flex flex-col-reverse sm:col-span-2 sm:grid sm:grid-cols-subgrid sm:items-baseline"
                    >
                      <dt className="text-lg text-secondary sm:order-2">{fact.label}</dt>
                      <dd className="text-heading font-semibold tabular-nums sm:order-1">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </section>

          <section id="status" data-chapter="status" aria-labelledby="status-title" className={anchor}>
            <h2 id="status-title" className="text-heading font-semibold">
              {t.caseStudy.status}
            </h2>
            <p className="mt-2 text-lg text-secondary">{item.status}</p>
            <div className="mt-8 grid gap-10 md:grid-cols-2">
              {[
                { title: t.caseStudy.works, items: study.works },
                { title: t.caseStudy.pending, items: study.pending },
              ].map((group) => (
                <div key={group.title}>
                  <h3 className="border-t-2 border-primary pt-4 text-lg font-medium">{group.title}</h3>
                  <ul className="mt-3 grid max-w-text list-disc gap-2.5 pl-5 text-secondary marker:text-border-strong">
                    {group.items.map((text) => (
                      <li key={text}>{keepTogether(text)}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </Container>
      </div>

      <section data-surface="dark" aria-labelledby="talk-title">
        <Container className="grid gap-x-10 gap-y-6 py-band lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <h2 id="talk-title" className="text-heading font-semibold text-balance">
              {t.caseStudy.talk.title}
            </h2>
            <p className="mt-4 max-w-text text-lg text-secondary">{t.caseStudy.talk.text}</p>
          </div>
          <div className="flex flex-wrap gap-3 max-sm:*:grow lg:col-span-5 lg:justify-end">
            <Button href={href.section('contact')}>{t.caseStudy.talk.action}</Button>
            {profile.resume && (
              <Button href={profile.resume[language]} target="_blank" rel="noopener" variant="secondary">
                {t.hero.resume}
                <span className="sr-only"> ({t.nav.newTab})</span>
              </Button>
            )}
          </div>
        </Container>
      </section>

      <nav aria-label={t.caseStudy.projects}>
        <div data-surface={projects[next].surface} className="relative overflow-hidden">
          <Container className="grid items-center gap-10 py-14 md:grid-cols-12 md:py-0">
            <div className="md:col-span-5 md:py-24">
              <p className="text-secondary">{t.caseStudy.next}</p>
              <a
                href={href.page({ page: 'project', id: next })}
                className="mt-2 block text-heading font-semibold decoration-2 underline-offset-[0.2em] after:absolute after:inset-0 hover:underline"
              >
                {projects[next].name}
              </a>
              <p className="mt-3 max-w-text text-lg">{t.projects.items[next].tagline}</p>
            </div>
            <div aria-hidden="true" className="hidden md:col-span-7 md:block md:h-[24rem] md:pt-14 md:bleed-r">
              <ProjectStage id={next} />
            </div>
          </Container>
        </div>
        <Container className="py-8">
          <ul className="flex flex-wrap gap-x-8 gap-y-1">
            {projectIds
              .filter((other) => other !== id && other !== next)
              .map((other) => (
                <li key={other}>
                  <TextLink href={href.page({ page: 'project', id: other })}>{projects[other].name}</TextLink>
                </li>
              ))}
          </ul>
        </Container>
      </nav>
    </article>
  )
}
