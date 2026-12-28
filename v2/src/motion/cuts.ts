import { inOut, out, span } from './easing'

/**
 * A gramática do movimento: todo recorte é um traço do monograma, na inclinação 2:1.
 * Cada função devolve um clip-path que vai de nada (0) à área inteira (1).
 */
export type CutId = 'arm' | 'peak' | 'diagonal' | 'strokes'

const f = (value: number) => value.toFixed(1)

const cuts: Record<CutId, (p: number, w: number, h: number) => string> = {
  /** Braço do X: a borda / entra pela direita. */
  arm(p, w, h) {
    const x = w + h / 2 - inOut(p) * (w + h / 2)
    return `M${f(x)} 0H${f(w + h)}V${f(h)}H${f(x - h / 2)}Z`
  },
  /** O vértice do A sobe do rodapé e abre a cena para os lados. */
  peak(p, w, h) {
    const y = h - inOut(p) * (h + w)
    const half = (h - y) / 2
    return `M${f(w / 2)} ${f(y)}L${f(w / 2 + half)} ${f(h)}H${f(w / 2 - half)}Z`
  },
  /** A diagonal comum: a borda \ entra pela esquerda. */
  diagonal(p, w, h) {
    const x = inOut(p) * (w + h / 2) - h / 2
    return `M0 0H${f(x)}L${f(x + h / 2)} ${f(h)}H0Z`
  },
  /** Os três traços: barras que se alargam, uma depois da outra. */
  strokes(p, w, h) {
    const count = 3
    const width = (w + h / 2) / count
    return Array.from({ length: count }, (_, i) => {
      const grow = out(span(p, i * 0.16, i * 0.16 + 0.68)) * (width + 1)
      const x = i * width + h / 2
      return `M${f(x)} 0H${f(x + grow)}L${f(x + grow - h / 2)} ${f(h)}H${f(x - h / 2)}Z`
    }).join('')
  },
}

export const cutPath = (id: CutId, progress: number, width: number, height: number) =>
  progress >= 1 ? 'none' : `path("${cuts[id](progress, width, height)}")`
