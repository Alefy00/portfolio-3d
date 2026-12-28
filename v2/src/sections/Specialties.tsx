import { Fragment, type PointerEvent, type ReactNode } from 'react'
import { Container } from '../components/Container'
import { SectionHeading } from '../components/SectionHeading'
import { projects } from '../data/projects'
import { specialties, toolNamesEn, type Specialty } from '../data/specialties'
import { useHref, useLanguage } from '../i18n/context'
import type { SpecialtyId } from '../i18n/pt'

// Módulos encaixados sem espaço entre eles. O tamanho acompanha o peso de cada área.
const layout: Record<SpecialtyId, string> = {
  frontend: 'bg-surface-elevated md:col-span-2 lg:col-span-7 lg:row-span-2',
  backend: 'bg-surface lg:col-span-5',
  mobile: 'bg-graphite/60 lg:col-span-5',
  data: 'bg-surface lg:col-span-4',
  performance: 'bg-indigo lg:col-span-4',
  quality: 'bg-surface-elevated lg:col-span-4',
}

/** Em vez de notas ou barras, cada área mostra onde foi usada. */
function Applied({ companies, projects: ids }: Pick<Specialty, 'companies' | 'projects'>) {
  const { t } = useLanguage()
  const href = useHref()
  const items: { key: string; node: ReactNode }[] = [
    ...companies.map((name) => ({ key: name, node: name })),
    ...ids.map((id) => ({
      key: id,
      node: (
        <a
          href={href.page({ page: 'project', id })}
          className="inline-flex min-h-11 items-center text-primary underline decoration-1 underline-offset-[0.3em] hover:decoration-2"
        >
          {projects[id].name}
        </a>
      ),
    })),
  ]
  return (
    <p className="-mb-2.5 flex min-h-11 flex-wrap items-center gap-x-1.5 text-sm text-secondary">
      <span>{t.specialties.applied}</span>
      {items.map(({ key, node }, i) => (
        <Fragment key={key}>
          <span className="inline-flex items-center">
            {node}
            {i < items.length - 1 && ','}
          </span>
        </Fragment>
      ))}
    </p>
  )
}

/** Uma só luz passa por todos os módulos e acende a trama 2:1 perto do ponteiro. */
function followLight(event: PointerEvent<HTMLUListElement>) {
  const { style } = event.currentTarget
  const box = event.currentTarget.getBoundingClientRect()
  style.setProperty('--mx', `${Math.round(event.clientX - box.left)}px`)
  style.setProperty('--my', `${Math.round(event.clientY - box.top)}px`)
}

export function Specialties() {
  const { t, language } = useLanguage()
  return (
    <section data-nav="about" data-surface="dark" aria-labelledby="specialties-title">
      <Container className="py-section">
        <SectionHeading id="specialties-title" title={t.specialties.title} intro={t.specialties.intro} />
        <ul
          onPointerMove={followLight}
          className="light-grid relative isolate mt-12 grid md:grid-cols-2 lg:mt-16 lg:grid-cols-12"
        >
          {specialties.map(({ id, tools, companies, projects: ids }) => {
            const main = id === 'frontend'
            return (
              <li
                key={id}
                data-reveal="tile"
                data-surface={id === 'performance' ? 'indigo' : undefined}
                className={`*:relative *:z-10 flex flex-col gap-7 p-6 lg:p-9 ${layout[id]}`}
              >
                <div>
                  <h3 className="text-title font-semibold">{t.specialties.items[id].title}</h3>
                  <p className="mt-3 max-w-[40ch] text-secondary">{t.specialties.items[id].text}</p>
                </div>
                <ul
                  className={`mt-auto flex flex-wrap font-semibold tracking-[-0.025em] ${main ? 'gap-x-6 gap-y-1 text-title xl:text-heading' : 'gap-x-5 gap-y-1 text-lg'}`}
                >
                  {tools.map((name) => (
                    <li key={name}>{(language === 'en' && toolNamesEn[name]) || name}</li>
                  ))}
                </ul>
                <Applied companies={companies} projects={ids} />
              </li>
            )
          })}
        </ul>
      </Container>
    </section>
  )
}
