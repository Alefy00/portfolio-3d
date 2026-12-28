import { clamp, inOut, mix, smooth, span } from '../motion/easing'
import { trackPointer } from '../motion/pointer'
import { motionState } from '../motion/state'
import type { Quality } from './capability'
import type { Frame, Pose } from './sculpture'
import { createStageCanvas } from './stageCanvas'

const BUILD_SECONDS = 2.6
/** Sem interação por este tempo, o movimento ambiente cai para 30 quadros por segundo. */
const CALM_MS = 4000
const MIN_DENSITY = 0.75

interface Stage {
  /** Área que a tela preenche */
  readonly stage: HTMLElement
  /** Quadrado em que o monograma é enquadrado */
  readonly box: HTMLElement
}

interface Options {
  quality: Quality
  /** Palcos da página: a mesma tela muda de lugar, sem criar outro contexto gráfico. */
  hero: Stage
  closing: Stage | null
  /** A imagem estática já está à vista: começa pronto, sem a construção */
  built: boolean
  onReady: () => void
  onLost: () => void
}

/** Monta a cena, desenha só o palco visível e devolve a função de limpeza. */
export async function mountSignature({ quality, hero, closing, built, onReady, onLost }: Options) {
  let firstDrawn = () => {}
  const shown = new Promise<void>((resolve) => (firstDrawn = resolve))
  const sculpture = await createStageCanvas(quality, { onDrawn: () => drawn(), onLost: () => giveUp() })
  const { canvas } = sculpture

  const pointer = { x: 0, y: 0 }
  const drag = { x: 0, velocity: 0, active: false, last: 0, id: -1 }
  const visible = new Set<Element>()
  let host = hero
  let size = { width: 0, height: 0 }
  let rest: Frame = { x: 0, y: 0, size: 1 }
  let restCut = 0
  let stageIsPinned = true
  let density = Math.min(devicePixelRatio, quality.density)
  let frame = 0
  let last = 0
  let lastDrawn = 0
  let calm = false
  let time = 0
  let intro = built || motionState.hero > 0.04 ? 1 : 0
  let lastInput = performance.now()
  let paces: number[] = []
  let destroyed = false

  const measure = () => {
    const area = host.stage.getBoundingClientRect()
    if (!area.width || !area.height) return
    const box = host.box.getBoundingClientRect()
    size = { width: area.width, height: area.height }
    rest = { x: box.left - area.left, y: box.top - area.top, size: box.width }
    restCut = Number(getComputedStyle(host.stage).getPropertyValue('--cut-x')) * size.width
    stageIsPinned = size.height > innerHeight * 0.6
    sculpture.resize(size.width, size.height, density)
  }

  const attach = (next: Stage) => {
    host = next
    host.stage.prepend(canvas)
    measure()
  }

  const pose = (): [Pose, Frame] => {
    const { width, height } = size
    const light = { lightX: pointer.x, lightY: pointer.y }
    if (host === hero) {
      // No celular o palco sai da tela rolando: a travessia termina no meio do caminho.
      const p = motionState.hero * (stageIsPinned ? 1 : 0.78)
      const travel = inOut(span(p, 0.12, 0.98))
      const move = smooth(span(p, 0.05, 0.55))
      const big = Math.max(width, height)
      const center: Frame = { x: (width - big) / 2, y: (height - big) / 2, size: big }
      return [
        {
          time,
          built: smooth(clamp(intro)),
          open: smooth(span(p, 0.08, 0.6)),
          travel,
          tiltX: pointer.y * 0.2,
          tiltY: pointer.x * 0.42 + drag.x,
          cut: mix(restCut, -8, inOut(span(p, 0.42, 0.94))),
          ...light,
        },
        { x: mix(rest.x, center.x, move), y: mix(rest.y, center.y, move), size: mix(rest.size, center.size, move) },
      ]
    }
    const p = motionState.closing
    return [
      {
        time,
        built: smooth(span(p, 0.1, 0.95)),
        open: 0,
        travel: 0,
        tiltX: pointer.y * 0.24 - 0.1,
        tiltY: pointer.x * 0.5 + drag.x + mix(-0.9, 0.42, smooth(p)),
        cut: mix(width + height * 0.5, restCut, smooth(span(p, 0.2, 0.95))),
        ...light,
      },
      rest,
    ]
  }

  const draw = () => sculpture.render(...pose())

  /**
   * Mede o ritmo em janelas curtas, pela mediana: um engasgo isolado não conta. Se falta fôlego, cai a densidade e por último o vidro.
   * Se mesmo assim os quadros se arrastam, a cena desiste e a imagem estática assume.
   */
  const adapt = (delta: number) => {
    paces.push(delta)
    const elapsed = paces.reduce((sum, pace) => sum + pace, 0)
    if (paces.length < 4 || (elapsed < 900 && paces.length < 45)) return
    const usual = paces.sort((a, b) => a - b)[paces.length >> 1]
    paces = []
    if (usual < 24) return
    const crawling = usual > 70
    if (crawling && density === MIN_DENSITY) return giveUp()
    if (crawling || density <= 1) sculpture.simplify()
    const next = crawling ? MIN_DENSITY : Math.max(MIN_DENSITY, density - 0.25)
    if (next === density) return
    density = next
    sculpture.resize(size.width, size.height, density)
  }

  const drawn = () => {
    const now = performance.now()
    firstDrawn()
    if (lastDrawn && frame && !calm) adapt(now - lastDrawn)
    lastDrawn = now
  }

  const giveUp = () => {
    destroy()
    onLost()
  }

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick)
    const delta = now - last
    calm = now - lastInput > CALM_MS && intro >= 1
    if (calm && delta < 30) return
    last = now
    const step = Math.min(Math.max(delta, 0), 50) / 1000
    time += step
    intro = Math.min(1, intro + step / BUILD_SECONDS)
    if (motionState.hero > 0.12) intro = 1
    if (!drag.active) {
      drag.velocity *= Math.exp(-step * 2.2)
      drag.x = (drag.x + drag.velocity * step) * Math.exp(-step * 0.55)
    }
    draw()
  }
  const update = () => {
    const next = visible.has(hero.stage) ? hero : closing && visible.has(closing.stage) ? closing : null
    if (next && next !== host) attach(next)
    const run = next !== null && !document.hidden
    if (run && !frame) {
      last = performance.now()
      lastDrawn = 0
      frame = requestAnimationFrame(tick)
    } else if (!run && frame) {
      cancelAnimationFrame(frame)
      frame = 0
    }
    canvas.dataset.running = String(run)
  }

  const noteInput = () => (lastInput = performance.now())
  // Toque: arrastar para o lado gira a escultura; para cima e para baixo, a página rola.
  const onDown = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') return
    Object.assign(drag, { active: true, last: event.clientX, id: event.pointerId, velocity: 0 })
  }
  const onDrag = (event: PointerEvent) => {
    if (!drag.active || event.pointerId !== drag.id) return
    const moved = (event.clientX - drag.last) / 150
    drag.last = event.clientX
    drag.x = clamp(drag.x + moved, -2.4, 2.4)
    drag.velocity = moved * 40
    noteInput()
  }
  const onUp = () => (drag.active = false)

  attach(hero)
  draw()
  const resizeObserver = new ResizeObserver(() => {
    measure()
    if (frame) draw()
  })
  const intersection = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) visible.add(target)
      else visible.delete(target)
    }
    update()
  })
  for (const element of [hero, closing]) {
    if (!element) continue
    resizeObserver.observe(element.stage)
    intersection.observe(element.stage)
    element.stage.addEventListener('pointerdown', onDown)
  }
  const stopPointer = trackPointer((x, y) => {
    pointer.x = x
    pointer.y = y
    noteInput()
  })
  addEventListener('scroll', noteInput, { passive: true })
  addEventListener('pointermove', onDrag, { passive: true })
  addEventListener('pointerup', onUp)
  addEventListener('pointercancel', onUp)
  document.addEventListener('visibilitychange', update)
  const destroy = () => {
    if (destroyed) return
    destroyed = true
    cancelAnimationFrame(frame)
    resizeObserver.disconnect()
    intersection.disconnect()
    stopPointer()
    for (const element of [hero, closing]) element?.stage.removeEventListener('pointerdown', onDown)
    removeEventListener('scroll', noteInput)
    removeEventListener('pointermove', onDrag)
    removeEventListener('pointerup', onUp)
    removeEventListener('pointercancel', onUp)
    document.removeEventListener('visibilitychange', update)
    canvas.remove()
    sculpture.dispose()
  }

  // A imagem só sai quando há um quadro pronto para ficar no lugar.
  await shown
  onReady()

  return destroy
}
