import { useEffect, useRef, type ReactNode } from 'react'
import { Button } from '../components/Button'
import { Container } from '../components/Container'
import { KineticText } from '../components/KineticText'
import { ProjectStage } from '../components/ProjectStage'
import { projects, type ProjectId } from '../data/projects'
import { useHref, useLanguage } from '../i18n/context'
import type { CutId } from '../motion/cuts'
import { mountGallery } from '../motion/gallery'

function Title({ id }: { id: ProjectId }) {
  const { t } = useLanguage()
  return (
    <>
      <h3 id={`${id}-title`} data-reveal="words" className="text-room font-semibold text-balance">
        <KineticText>{projects[id].name}</KineticText>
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

interface RoomProps {
  id: ProjectId
  /** Traço do monograma que abre a sala */
  cut: CutId
  className?: string
  children: ReactNode
}

function Room({ id, cut, className = '', children }: RoomProps) {
  return (
    <div className="room" data-cut={cut}>
      <article
        data-surface={projects[id].surface}
        aria-labelledby={`${id}-title`}
        className="room-view group/band overflow-clip"
      >
        <Container className={`room-body ${className}`}>{children}</Container>
      </article>
    </div>
  )
}

/** As telas do produto. A moldura interna dá folga ao corte para não aparar sombras. */
function Stage({ id, className = '' }: { id: ProjectId; className?: string }) {
  return (
    <div className={`stage ${className}`}>
      <div className="-m-16 flex justify-center p-16 *:grow">
        <ProjectStage id={id} />
      </div>
    </div>
  )
}

function Opening() {
  const { t } = useLanguage()
  const [first, ...rest] = t.projects.title.split(' ')
  return (
    <div className="room" data-cut="arm">
      <div className="room-view overflow-clip" data-surface="indigo">
        <Container className="room-body flex flex-col justify-between gap-12 py-band lg:py-16">
          {/* As duas linhas correm em sentidos opostos com a rolagem. */}
          <h2 id="projects-title" className="text-opening font-semibold">
            <span className="slide block [--way:-1]">{first} </span>
            <span className="slide block lg:text-right">{rest.join(' ')}</span>
          </h2>
          <p className="max-w-text text-lg lg:text-title lg:max-w-[30em]">{t.projects.intro}</p>
        </Container>
      </div>
    </div>
  )
}

/** Uma exposição: cada projeto é uma sala com a própria paleta, composição e entrada. */
export function Projects() {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => mountGallery(ref.current!), [])
  return (
    <section ref={ref} id="projects" data-nav="projects" aria-labelledby="projects-title" className="rooms">
      <Opening />

      <Room
        id="cortes-studio"
        cut="arm"
        className="grid gap-11 py-band lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-8"
      >
        <div className="room-text lg:col-span-4">
          <Title id="cortes-studio" />
          <div className="mt-8">
            <Details id="cortes-studio" />
          </div>
        </div>
        <Stage id="cortes-studio" className="lg:col-span-8 lg:bleed-r" />
      </Room>

      <Room
        id="keenly"
        cut="diagonal"
        className="grid gap-11 py-band lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-8"
      >
        <div className="room-text lg:order-2 lg:col-span-4 lg:pl-4">
          <Title id="keenly" />
          <div className="mt-8">
            <Details id="keenly" />
          </div>
        </div>
        <Stage id="keenly" className="lg:order-1 lg:col-span-8" />
      </Room>

      {/* Os aparelhos sobem da base da sala: o corte é intencional. */}
      <Room id="seetable" cut="peak" className="flow-root pt-band lg:pt-12">
        <div className="room-text grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
          <div className="lg:col-span-7">
            <Title id="seetable" />
          </div>
          <div className="lg:col-span-5">
            <Details id="seetable" />
          </div>
        </div>
        <Stage id="seetable" className="mt-14 -mb-[22%] md:-mb-[14%] lg:mt-12" />
      </Room>

      <Room id="kaazy" cut="strokes" className="grid gap-11 py-band lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-8">
        <Stage id="kaazy" className="order-2 lg:order-1 lg:col-span-8 lg:bleed-l" />
        <div className="room-text order-1 lg:order-2 lg:col-span-4">
          <Title id="kaazy" />
          <div className="mt-8">
            <Details id="kaazy" />
          </div>
        </div>
      </Room>
    </section>
  )
}
