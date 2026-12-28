import type { CSSProperties } from 'react'

/**
 * Título que entra palavra por palavra, cada uma aberta por um corte 2:1.
 * Só para títulos: as palavras continuam no HTML, na ordem, e legíveis sem script.
 */
export function KineticText({ children }: { children: string }) {
  return children.split(' ').map((word, i, all) => (
    <span key={i}>
      <span className="word" style={{ '--i': i } as CSSProperties}>
        {word}
      </span>
      {i < all.length - 1 && ' '}
    </span>
  ))
}
