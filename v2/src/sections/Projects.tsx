import type { ReactNode } from 'react'
import { Button } from '../components/Button'
import { Container } from '../components/Container'
import { ProjectStage } from '../components/ProjectStage'
import { SectionHeading } from '../components/SectionHeading'
import { projects, type ProjectId } from '../data/projects'
import { useHref, useLanguage } from '../i18n/context'

function Title({ id }: { id: ProjectId }) {
  const { t } = useLanguage()
  return (
    <>
      <h3 id={`${id}-title`} className="text-heading font-semibold">
        {projects[id].name}
      </h3>
      <p className="mt-4 max-w-[22ch] text-title text-balance">{t.projects.items[id].tagline}</p>
    </>
  )
}

function Details({ id }: { id: ProjectId }) {
  const { t } = useLanguage()
  const href = useHref()
  const item = t.projects.items[id]
  return (
    <div className="max-w-text">
      <p className="text-lg text-secondary">{item.description}</p>
      <dl className="mt-6 grid gap-1 text-sm">
        <div>
          <dt className="sr-only">{t.caseStudy.status}</dt>
          <dd className="font-medium">{item.status}</dd>
        </div>
        <div>
          <dt className="sr-only">{t.projects.stack}</dt>
          <dd className="text-muted">{projects[id].stack.join(', ')}</dd>
        </div>
      </dl>
      {/* O link cobre a faixa inteira do projeto: a área de clique é a imagem também. */}
      <Button href={href.page({ page: 'project', id })} className="mt-7 after:absolute after:inset-0">
        {t.projects.caseStudy}
        <span className="sr-only">: {projects[id].name}</span>
      </Button>
    </div>
  )
}

function Band({ id, className = '', children }: { id: ProjectId; className?: string; children: ReactNode }) {
  return (
    <article
      data-surface={projects[id].surface}
      aria-labelledby={`${id}-title`}
      className="group/band relative overflow-clip"
    >
      <Container className={className}>{children}</Container>
    </article>
  )
}

/** Cada projeto ocupa uma faixa com a própria paleta e uma composição diferente. */
export function Projects() {
  const { t } = useLanguage()
  return (
    <section id="projects" data-nav="projects" data-surface="light" aria-labelledby="projects-title">
      <Container className="pt-section pb-12 lg:pb-16">
        <SectionHeading id="projects-title" title={t.projects.title} intro={t.projects.intro} />
      </Container>

      <Band id="cortes-studio" className="grid gap-11 py-band lg:grid-cols-12 lg:items-center lg:gap-10">
        <div className="lg:col-span-4">
          <Title id="cortes-studio" />
          <div className="mt-8">
            <Details id="cortes-studio" />
          </div>
        </div>
        <div className="stage lg:col-span-8 lg:bleed-r">
          <ProjectStage id="cortes-studio" />
        </div>
      </Band>

      <Band id="keenly" className="grid gap-11 py-band lg:grid-cols-12 lg:items-center lg:gap-10">
        <div className="lg:order-2 lg:col-span-4 lg:pl-4">
          <Title id="keenly" />
          <div className="mt-8">
            <Details id="keenly" />
          </div>
        </div>
        <div className="stage lg:order-1 lg:col-span-8">
          <ProjectStage id="keenly" />
        </div>
      </Band>

      {/* flow-root: sem ele a margem negativa passaria para a faixa seguinte. */}
      <Band id="seetable" className="flow-root pt-band">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <Title id="seetable" />
          </div>
          <div className="lg:col-span-5">
            <Details id="seetable" />
          </div>
        </div>
        {/* Os aparelhos sobem da base da faixa: o corte é intencional. */}
        <div className="stage mt-14 -mb-[22%] md:-mb-[14%] lg:mt-16">
          <ProjectStage id="seetable" />
        </div>
      </Band>

      <Band id="kaazy" className="grid gap-11 py-band lg:grid-cols-12 lg:items-center lg:gap-10">
        <div className="stage order-2 lg:order-1 lg:col-span-8 lg:bleed-l">
          <ProjectStage id="kaazy" />
        </div>
        <div className="order-1 lg:order-2 lg:col-span-4">
          <Title id="kaazy" />
          <div className="mt-8">
            <Details id="kaazy" />
          </div>
        </div>
      </Band>
    </section>
  )
}
