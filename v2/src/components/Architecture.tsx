import type { CSSProperties } from 'react'
import type { CaseStudy } from '../content/types'

/**
 * Diagrama em HTML: uma lista ordenada de etapas, legível sem ver as linhas.
 * O traço contínuo liga as etapas; a base reúne o que sustenta todas elas.
 */
export function Architecture({ stages, notes }: Pick<CaseStudy['architecture'], 'stages' | 'notes'>) {
  return (
    <div>
      <ol
        className="grid lg:grid-cols-[repeat(var(--stages),minmax(0,1fr))]"
        style={{ '--stages': stages.length } as CSSProperties}
      >
        {stages.map((stage, index) => {
          const last = index === stages.length - 1
          return (
            <li key={stage.title} className="relative pb-9 pl-8 last:pb-0 lg:pt-9 lg:pr-6 lg:pb-0 lg:pl-0 lg:last:pr-0">
              <span
                aria-hidden="true"
                className={`absolute top-1.5 left-0 size-3.5 rounded-full lg:top-0 ${index === 0 || last ? 'bg-accent' : 'border-2 border-accent bg-background'}`}
              />
              {!last && (
                <span
                  aria-hidden="true"
                  className="absolute top-6 bottom-0 left-1.5 w-0.5 bg-accent/50 lg:top-1.5 lg:right-1 lg:bottom-auto lg:left-5 lg:h-0.5 lg:w-auto"
                />
              )}
              <h3 className="text-title font-semibold">{stage.title}</h3>
              <ul className="mt-4 grid gap-4">
                {stage.nodes.map((node) => (
                  <li key={node.name}>
                    <span className="font-medium">{node.name}</span>
                    {node.note && <span className="block text-secondary">{node.note}</span>}
                  </li>
                ))}
              </ul>
            </li>
          )
        })}
      </ol>
      <ul className="mt-12 grid gap-px bg-border md:grid-cols-2 lg:mt-16">
        {notes.map((note) => (
          <li key={note} className="bg-surface px-6 py-5">
            {note}
          </li>
        ))}
      </ul>
    </div>
  )
}
