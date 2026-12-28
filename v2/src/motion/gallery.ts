import { cutPath, type CutId } from './cuts'
import { out, smooth, span } from './easing'
import { trackPointer } from './pointer'
import { trackScroll } from './scroll'

/** Mesma condição do CSS de .room: salas presas só onde há espaço para elas. */
export const roomsQuery = '(min-width: 64rem) and (min-height: 38.5rem) and (prefers-reduced-motion: no-preference)'

/** Trechos de rolagem de cada sala, em alturas da janela útil. Iguais aos do CSS. */
const OPENING = 0.3
const ENTER = 0.85
const HOLD = 0.55

/**
 * Galeria. Em telas grandes cada projeto é uma sala presa à janela, aberta por
 * um corte diferente do monograma enquanto a anterior recua. Nas demais, a página
 * rola normalmente e o corte abre só as telas do produto.
 */
export function mountGallery(section: HTMLElement): () => void {
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return () => {}
  const wide = matchMedia(roomsQuery)
  let clean = wide.matches ? rooms(section) : bands(section)
  const onChange = () => {
    clean()
    clean = wide.matches ? rooms(section) : bands(section)
  }
  wide.addEventListener('change', onChange)
  return () => {
    wide.removeEventListener('change', onChange)
    clean()
  }
}

function rooms(section: HTMLElement): () => void {
  const tracks = [...section.querySelectorAll<HTMLElement>('.room')]
  const views = tracks.map((room) => room.querySelector<HTMLElement>('.room-view')!)
  const header = parseFloat(getComputedStyle(views[0]).top)
  let current = 0

  // As telas da próxima sala são decodificadas enquanto a atual ainda está aberta.
  let prepared = 0
  const prepare = (index: number) => {
    if (index <= prepared || index >= tracks.length) return
    prepared = index
    for (const image of tracks[index].querySelectorAll('img')) {
      image.loading = 'eager'
      image.decode().catch(() => {})
    }
  }

  const stops = tracks.map((room, i) => {
    const view = views[i]
    const cut = room.dataset.cut as CutId
    const entry = i ? ENTER : OPENING
    const before = views[i - 1] as HTMLElement | undefined
    return trackScroll(
      room,
      ({ top, view: height }) => [top - header, top - header + (height - header) * (entry + HOLD)],
      (p, box) => {
        const height = box.view - header
        const travelled = p * (entry + HOLD)
        const enter = span(travelled, 0, entry)
        view.style.clipPath = cutPath(cut, enter, box.width, height)
        if (enter) prepare(i + 1)
        if (enter > 0.5) current = i
        else if (current === i) current = Math.max(0, i - 1)
        // Só a sala aberta participa da transição de página. As outras continuam no
        // teclado e nos leitores de tela: por isso o corte vazio, e nunca visibility.
        view.toggleAttribute('data-away', enter < 0.5)
        // A sala de trás recua e escurece enquanto o corte passa.
        before?.style.setProperty('--leave', smooth(enter).toFixed(4))
        if (enter > 0) before?.toggleAttribute('data-away', enter >= 0.5)
        if (enter > 0.42) view.setAttribute('data-state', 'shown')
        const arrive = i ? span(travelled, entry * 0.3, entry + HOLD * 0.35) : span(travelled, 0, 0.4)
        view.style.setProperty('--in', out(arrive).toFixed(4))
        view.style.setProperty('--stay', p.toFixed(4))
      },
    )
  })
  for (const view of views) if (!view.dataset.state) view.setAttribute('data-state', 'hidden')

  const stopPointer = trackPointer((x, y) => {
    views[current].style.setProperty('--px', x.toFixed(4))
    views[current].style.setProperty('--py', y.toFixed(4))
  })
  // Com o teclado, a sala do link em foco é levada para o ponto em que está aberta.
  const onFocus = (event: FocusEvent) => {
    const index = tracks.findIndex((room) => room.contains(event.target as Node))
    if (index < 0) return
    const start = tracks[index].getBoundingClientRect().top + scrollY - header
    const height = innerHeight - header
    const open = start + (index ? ENTER : OPENING) * height
    if (scrollY < open || scrollY > open + HOLD * height + 1)
      scrollTo({ top: open + HOLD * height * 0.6, behavior: 'instant' })
  }
  section.addEventListener('focusin', onFocus)
  return () => {
    stops.forEach((stop) => stop())
    stopPointer()
    section.removeEventListener('focusin', onFocus)
    for (const view of views) {
      view.removeAttribute('style')
      view.removeAttribute('data-state')
      view.removeAttribute('data-away')
    }
  }
}

/** Folga em volta das telas para o corte não aparar as sombras. */
const BLEED = 64

function bands(section: HTMLElement): () => void {
  const stages = [...section.querySelectorAll<HTMLElement>('.stage')]
  const stops = stages.map((stage) => {
    const cut = stage.closest<HTMLElement>('.room')!.dataset.cut as CutId
    const window = stage.firstElementChild as HTMLElement
    return trackScroll(
      stage,
      ({ top, view }) => [top - view * 0.96, top - view * 0.3],
      (p, box) => {
        stage.style.setProperty('--in', out(p).toFixed(4))
        const [w, h] = [box.width + BLEED * 2, box.height + BLEED * 2]
        window.style.clipPath = cutPath(cut, span(p, 0, 0.8), w, h)
      },
      { lag: 60 },
    )
  })
  return () => {
    stops.forEach((stop) => stop())
    for (const stage of stages) {
      stage.removeAttribute('style')
      ;(stage.firstElementChild as HTMLElement).removeAttribute('style')
    }
  }
}
