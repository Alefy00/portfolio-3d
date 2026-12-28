import type { ReactNode } from 'react'

/** Impede a quebra de linha no hífen. A Geist não tem o hífen inseparável (U+2011). */
export function keepTogether(text: string): ReactNode[] {
  return text.split(/(\S+-\S+)/).map((part, i) =>
    i % 2 ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  )
}
