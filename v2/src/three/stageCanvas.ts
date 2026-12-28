import type { Quality } from './capability'
import type { Sculpture } from './sculpture'
import type { FromWorker, ToWorker } from './worker'

interface Events {
  /** Um quadro ficou pronto: é o que marca o ritmo real da cena */
  onDrawn: () => void
  onLost: () => void
}

export interface StageCanvas extends Sculpture {
  readonly canvas: HTMLCanvasElement
}

function createCanvas() {
  const canvas = document.createElement('canvas')
  canvas.className = 'signature-canvas'
  canvas.setAttribute('aria-hidden', 'true')
  return canvas
}

/** A escultura em um worker, com a mesma interface de quem desenha na página. */
async function createRemote(quality: Quality, { onDrawn, onLost }: Events): Promise<StageCanvas> {
  const canvas = createCanvas()
  const offscreen = canvas.transferControlToOffscreen()
  const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
  const send = (message: ToWorker, transfer: Transferable[] = []) => worker.postMessage(message, transfer)
  let busy = false
  let waiting: Extract<ToWorker, { type: 'draw' }> | undefined
  let size: Parameters<Sculpture['resize']> | undefined

  const flush = () => {
    if (busy || !waiting) return
    busy = true
    send(size ? { ...waiting, size } : waiting)
    waiting = size = undefined
  }

  try {
    await new Promise<void>((resolve, reject) => {
      worker.onerror = reject
      worker.onmessage = ({ data }: MessageEvent<FromWorker>) => (data === 'ready' ? resolve() : reject())
      send({ type: 'start', canvas: offscreen, quality }, [offscreen])
    })
  } catch (error) {
    worker.terminate()
    throw error
  }
  worker.onerror = onLost
  worker.onmessage = ({ data }: MessageEvent<FromWorker>) => {
    if (data === 'lost') return onLost()
    busy = false
    flush()
    onDrawn()
  }

  return {
    canvas,
    // Um quadro por vez: se o worker atrasa, só a pose mais recente espera.
    render(pose, frame) {
      waiting = { type: 'draw', pose, frame }
      flush()
    },
    resize: (...next) => (size = next),
    simplify: () => send({ type: 'simplify' }),
    dispose: () => worker.terminate(),
  }
}

/** Mesma cena na linha principal, para navegadores sem OffscreenCanvas com WebGL. */
async function createLocal(quality: Quality, { onDrawn, onLost }: Events): Promise<StageCanvas> {
  const { createSculpture } = await import('./sculpture')
  const canvas = createCanvas()
  const sculpture = await createSculpture(canvas, quality)
  const lost = (event: Event) => {
    event.preventDefault()
    onLost()
  }
  canvas.addEventListener('webglcontextlost', lost)
  return {
    ...sculpture,
    canvas,
    render(pose, frame) {
      sculpture.render(pose, frame)
      onDrawn()
    },
    dispose() {
      canvas.removeEventListener('webglcontextlost', lost)
      sculpture.dispose()
    },
  }
}

export async function createStageCanvas(quality: Quality, events: Events): Promise<StageCanvas> {
  if ('transferControlToOffscreen' in HTMLCanvasElement.prototype && 'Worker' in window) {
    try {
      return await createRemote(quality, events)
    } catch {
      // Navegador com OffscreenCanvas, mas sem WebGL nele.
    }
  }
  return createLocal(quality, events)
}
