/** Posição do ponteiro em relação ao centro da janela, de -0.5 a 0.5, com amortecimento. */
type Listener = (x: number, y: number) => void

const listeners = new Set<Listener>()
const target = { x: 0, y: 0 }
const current = { x: 0, y: 0 }
let frame = 0
let last = 0

function tick(now: number) {
  const follow = 1 - Math.exp(-Math.min(Math.max(now - last, 0), 50) / 130)
  last = now
  current.x += (target.x - current.x) * follow
  current.y += (target.y - current.y) * follow
  for (const listener of listeners) listener(current.x, current.y)
  const moving = Math.abs(target.x - current.x) + Math.abs(target.y - current.y) > 0.0008
  frame = moving ? requestAnimationFrame(tick) : 0
}

function onMove(event: PointerEvent) {
  if (event.pointerType === 'touch') return
  target.x = event.clientX / innerWidth - 0.5
  target.y = event.clientY / innerHeight - 0.5
  if (frame) return
  last = performance.now()
  frame = requestAnimationFrame(tick)
}

export function trackPointer(listener: Listener): () => void {
  if (!listeners.size) addEventListener('pointermove', onMove, { passive: true })
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (listeners.size) return
    removeEventListener('pointermove', onMove)
    cancelAnimationFrame(frame)
    frame = 0
  }
}
