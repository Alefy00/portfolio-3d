/**
 * Motor de rolagem. A página rola de forma nativa: aqui a posição só é lida,
 * amortecida e entregue a quem desenha. O laço para sozinho quando tudo chega ao lugar.
 */
export interface Box {
  /** Distância do topo do documento */
  readonly top: number
  readonly height: number
  readonly width: number
  /** Altura da janela */
  readonly view: number
}

interface Track {
  readonly element: HTMLElement
  /** Posições de rolagem em que o progresso vale 0 e 1 */
  readonly range: (box: Box) => readonly [start: number, end: number]
  readonly apply: (progress: number, box: Box) => void
  /** Tempo, em ms, para percorrer cerca de 63% do caminho. Zero segue a rolagem sem atraso. */
  readonly lag: number
  box: Box
  start: number
  end: number
  value: number
}

const tracks = new Set<Track>()
let frame = 0
let last = 0
let observer: ResizeObserver | undefined

const clamp = (value: number) => Math.min(1, Math.max(0, value))

function measure(track: Track) {
  const rect = track.element.getBoundingClientRect()
  track.box = { top: rect.top + scrollY, height: rect.height, width: rect.width, view: innerHeight }
  ;[track.start, track.end] = track.range(track.box)
}

const targetOf = (track: Track) => clamp((scrollY - track.start) / Math.max(1, track.end - track.start))

function tick(now: number) {
  // O quadro pode ter começado antes de o laço acordar: o tempo nunca anda para trás.
  const delta = Math.min(Math.max(now - last, 0), 50)
  last = now
  let moving = false
  for (const track of tracks) {
    const target = targetOf(track)
    const distance = target - track.value
    if (!distance) continue
    const settled = Math.abs(distance) < 0.0004 || !track.lag
    track.value = settled ? target : track.value + distance * (1 - Math.exp(-delta / track.lag))
    track.apply(track.value, track.box)
    moving ||= !settled
  }
  frame = moving ? requestAnimationFrame(tick) : 0
}

function wake() {
  if (frame) return
  last = performance.now()
  frame = requestAnimationFrame(tick)
}

function remeasure() {
  for (const track of tracks) {
    measure(track)
    track.value = targetOf(track)
    track.apply(track.value, track.box)
  }
}

/** Entrega o progresso de 0 a 1 enquanto a página rola pelo trecho. Devolve a limpeza. */
export function trackScroll(
  element: HTMLElement,
  range: Track['range'],
  apply: Track['apply'],
  { lag = 90 }: { lag?: number } = {},
): () => void {
  const track: Track = {
    element,
    range,
    apply,
    lag,
    box: { top: 0, height: 0, width: 0, view: 0 },
    start: 0,
    end: 1,
    value: 0,
  }
  measure(track)
  track.value = targetOf(track)
  apply(track.value, track.box)
  tracks.add(track)
  if (tracks.size === 1) {
    addEventListener('scroll', wake, { passive: true })
    addEventListener('resize', remeasure)
    observer = new ResizeObserver(remeasure)
    observer.observe(document.body)
  }
  return () => {
    tracks.delete(track)
    if (tracks.size) return
    removeEventListener('scroll', wake)
    removeEventListener('resize', remeasure)
    observer?.disconnect()
    cancelAnimationFrame(frame)
    frame = 0
  }
}
