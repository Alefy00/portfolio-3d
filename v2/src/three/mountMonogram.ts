import { createMonogramScene } from './monogramScene'

const INTRO_MS = 2200

/** Abre as lâminas e volta a fechá-las: 0 → 1 → 0, com chegada lenta. */
function introSpread(progress: number): number {
  if (progress >= 1) return 0
  const eased = 1 - (1 - progress) ** 2.4
  return Math.sin(eased * Math.PI)
}

interface Callbacks {
  onReady: () => void
  onLost: () => void
}

/**
 * Monta a cena no canvas e devolve a função de limpeza. Só desenha quando algo
 * muda (abertura ou ponteiro): parado, o custo de CPU e GPU é zero.
 */
export async function mountMonogram(
  canvas: HTMLCanvasElement,
  { onReady, onLost }: Callbacks,
): Promise<() => void> {
  const scene = await createMonogramScene(canvas)
  const target = { x: 0, y: 0 }
  const current = { x: 0, y: 0 }
  let frame = 0
  let last = 0
  let elapsed = 0
  let visible = true

  const tick = (now: number) => {
    // Limita o passo para a animação não saltar ao voltar de outra aba.
    const delta = Math.min(now - last, 50)
    last = now
    elapsed += delta
    const follow = 1 - Math.exp(-delta / 140)
    current.x += (target.x - current.x) * follow
    current.y += (target.y - current.y) * follow
    scene.render(introSpread(elapsed / INTRO_MS), current.x, current.y)

    const moving = Math.abs(target.x - current.x) + Math.abs(target.y - current.y) > 0.0005
    frame = visible && (moving || elapsed < INTRO_MS) ? requestAnimationFrame(tick) : 0
  }
  const wake = () => {
    if (frame || !visible) return
    last = performance.now()
    frame = requestAnimationFrame(tick)
  }

  const onPointerMove = (event: PointerEvent) => {
    target.y = (event.clientX / window.innerWidth - 0.5) * 0.36
    target.x = (event.clientY / window.innerHeight - 0.5) * 0.18
    wake()
  }
  const onContextLost = (event: Event) => {
    event.preventDefault()
    onLost()
  }

  const resizeObserver = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = canvas
    if (!clientWidth || !clientHeight) return
    scene.resize(clientWidth, clientHeight)
    scene.render(introSpread(elapsed / INTRO_MS), current.x, current.y)
  })
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    if (visible) wake()
  })

  scene.resize(canvas.clientWidth, canvas.clientHeight)
  scene.render(0, 0, 0)
  resizeObserver.observe(canvas)
  intersectionObserver.observe(canvas)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  canvas.addEventListener('webglcontextlost', onContextLost)
  onReady()
  wake()

  return () => {
    cancelAnimationFrame(frame)
    resizeObserver.disconnect()
    intersectionObserver.disconnect()
    window.removeEventListener('pointermove', onPointerMove)
    canvas.removeEventListener('webglcontextlost', onContextLost)
    scene.dispose()
  }
}
