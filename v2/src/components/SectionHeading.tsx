import type { ReactNode } from 'react'
import { KineticText } from './KineticText'

interface SectionHeadingProps {
  id: string
  title: string
  intro?: ReactNode
}

/** Título à esquerda, contexto alinhado à base na coluna da direita. */
export function SectionHeading({ id, title, intro }: SectionHeadingProps) {
  return (
    <div className="grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-8">
      <h2 id={id} data-reveal="words" className="text-display font-semibold text-balance lg:col-span-7">
        <KineticText>{title}</KineticText>
      </h2>
      {intro && <p className="max-w-text text-lg text-secondary lg:col-span-5">{intro}</p>}
    </div>
  )
}
