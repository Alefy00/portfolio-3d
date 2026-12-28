import type { Quality } from './capability'
import { createSculpture, type Frame, type Pose, type Sculpture } from './sculpture'

export type ToWorker =
  | { type: 'start'; canvas: OffscreenCanvas; quality: Quality }
  | { type: 'draw'; pose: Pose; frame: Frame; size?: Parameters<Sculpture['resize']> }
  | { type: 'simplify' }

export type FromWorker = 'ready' | 'failed' | 'drawn' | 'lost'

let sculpture: Sculpture | undefined
const reply = (message: FromWorker) => postMessage(message)

/** Desenha fora da linha principal: compilar e renderizar não disputa com toque e rolagem. */
addEventListener('message', async ({ data }: MessageEvent<ToWorker>) => {
  if (data.type === 'start') {
    try {
      sculpture = await createSculpture(data.canvas, data.quality)
      data.canvas.addEventListener('webglcontextlost', () => reply('lost'))
      reply('ready')
    } catch {
      reply('failed')
    }
  } else if (data.type === 'simplify') sculpture?.simplify()
  else {
    // Redimensionar apaga a tela: acontece junto do desenho, para nunca aparecer vazia.
    if (data.size) sculpture?.resize(...data.size)
    sculpture?.render(data.pose, data.frame)
    requestAnimationFrame(() => reply('drawn'))
  }
})
