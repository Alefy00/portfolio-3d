import { inOut, mix, span } from './easing'
import { trackScroll } from './scroll'
import { motionState } from './state'

/** Travessia do hero: publica o progresso para a cena e move o que é HTML. */
export function mountHeroScroll(track: HTMLElement, content: HTMLElement): () => void {
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return () => {}
  const wide = matchMedia('(min-width: 64rem)')
  const stage = track.querySelector<HTMLElement>('.signature-stage')!
  const header = track.getBoundingClientRect().top + scrollY

  const stop = trackScroll(
    track,
    ({ top, height, view }) => {
      const pinned = height - (view - header)
      if (wide.matches) return pinned > view * 0.5 ? [top - header, top - header + pinned] : [height * 0.25, height]
      return [0, stage.offsetHeight]
    },
    (p) => {
      motionState.hero = p
      const { offsetWidth: w, offsetHeight: h } = content
      // O texto é cortado antes de a escultura chegar ao centro. No celular ele rola com a página.
      const exit = wide.matches ? inOut(span(p, 0.02, 0.36)) : 0
      const edge = mix(w + h / 2, -2, exit)
      content.style.clipPath = exit ? `polygon(0 0, ${edge}px 0, ${edge - h / 2}px 100%, 0 100%)` : ''
      content.style.visibility = exit === 1 ? 'hidden' : ''
      content.style.setProperty('--exit', String(exit))
      stage.style.setProperty('--sweep', String(inOut(span(p, 0.42, 0.94))))
      stage.style.setProperty('--rise', String(inOut(span(p, 0.08, 0.8))))
    },
    { lag: 70 },
  )
  return () => {
    stop()
    motionState.hero = 0
    content.removeAttribute('style')
    stage.removeAttribute('style')
  }
}
