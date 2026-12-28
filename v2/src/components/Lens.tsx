import { useEffect, useRef, type ReactNode } from 'react'
import { trackScroll } from '../motion/scroll'

/**
 * Lente com o corte do monograma: três lâminas de vidro que ampliam a imagem em
 * graus diferentes, como a escultura do hero. Segue o ponteiro; no toque, atravessa
 * a imagem com a rolagem. `art` é a mesma imagem, sem texto alternativo.
 */
export function Lens({ art, children }: { art: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const frame = ref.current!
    if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return
    const place = (x: number, y: number) => {
      frame.style.setProperty('--lx', `${(x * 100).toFixed(2)}%`)
      frame.style.setProperty('--ly', `${(y * 100).toFixed(2)}%`)
      frame.dataset.lens = 'on'
    }
    if (matchMedia('(hover: hover)').matches) {
      const onMove = (event: PointerEvent) => {
        const box = frame.getBoundingClientRect()
        place((event.clientX - box.left) / box.width, (event.clientY - box.top) / box.height)
      }
      const onLeave = () => delete frame.dataset.lens
      frame.addEventListener('pointermove', onMove)
      frame.addEventListener('pointerleave', onLeave)
      return () => {
        frame.removeEventListener('pointermove', onMove)
        frame.removeEventListener('pointerleave', onLeave)
      }
    }
    return trackScroll(
      frame,
      ({ top, height, view }) => [top - view * 0.8, top + height - view * 0.25],
      (p) => place(-0.35 + p * 1.7, 0.5),
    )
  }, [])

  return (
    <div ref={ref} className="lens relative aspect-[4/3] overflow-hidden">
      {children}
      {[0, 1, 2].map((i) => (
        <div key={i} aria-hidden="true" className="lens-blade" data-blade={i}>
          {art}
        </div>
      ))}
    </div>
  )
}
