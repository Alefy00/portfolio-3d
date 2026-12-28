import { clamp } from './easing'

/** Quanto o botão cede ao ponteiro, em pixels. */
const PULL = 7

/** Elementos com data-magnetic se inclinam na direção do ponteiro e voltam sozinhos. */
export function startMagnetic(): () => void {
  if (!matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return () => {}
  let held: HTMLElement | null = null
  const release = () => {
    held?.style.removeProperty('translate')
    held = null
  }
  const onMove = (event: PointerEvent) => {
    const next = (event.target as Element).closest?.<HTMLElement>('[data-magnetic]') ?? null
    if (next !== held) release()
    if (!next) return
    held = next
    const box = next.getBoundingClientRect()
    const x = clamp((event.clientX - box.left) / box.width - 0.5, -0.5, 0.5)
    const y = clamp((event.clientY - box.top) / box.height - 0.5, -0.5, 0.5)
    next.style.translate = `${(x * 2 * PULL).toFixed(1)}px ${(y * PULL).toFixed(1)}px`
  }
  document.addEventListener('pointermove', onMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', release)
  return () => {
    release()
    document.removeEventListener('pointermove', onMove)
    document.documentElement.removeEventListener('pointerleave', release)
  }
}
