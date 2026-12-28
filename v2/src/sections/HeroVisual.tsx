import { useEffect, useRef, useState } from 'react'
import poster from '../assets/hero/monogram.webp'
import posterSmall from '../assets/hero/monogram-640.webp'
import { chooseQuality } from '../three/capability'

/** Espera a página carregar e o navegador ficar ocioso. */
function whenIdle(callback: () => void): () => void {
  let idle = 0
  let timer = 0
  const schedule = () => {
    if ('requestIdleCallback' in window) idle = window.requestIdleCallback(callback, { timeout: 2000 })
    else timer = globalThis.setTimeout(callback, 300)
  }
  if (document.readyState === 'complete') schedule()
  else window.addEventListener('load', schedule, { once: true })
  return () => {
    window.removeEventListener('load', schedule)
    if (idle) window.cancelIdleCallback(idle)
    clearTimeout(timer)
  }
}

export function Poster({ eager = false, className = '' }: { eager?: boolean; className?: string }) {
  return (
    <img
      src={poster}
      srcSet={`${posterSmall} 640w, ${poster} 1280w`}
      sizes="(min-width: 64rem) min(56vw, 52rem), 20rem"
      width={1280}
      height={1280}
      alt=""
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
      className={`absolute inset-0 size-full ${className}`}
    />
  )
}

/**
 * Palco da escultura. A imagem estática é a base; a cena 3D assume quando o
 * aparelho comporta e desenha o palco inteiro: luz, plano índigo e monograma.
 * A mesma tela reaparece no encerramento, sem abrir outro contexto gráfico.
 */
export function HeroVisual() {
  const stageRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const stage = stageRef.current
    const box = boxRef.current
    if (!stage || !box) return
    let cancelled = false
    let unmount: (() => void) | undefined
    let cancelIdle = () => {}
    const stop = () => {
      cancelled = true
      cancelIdle()
      unmount?.()
      unmount = undefined
      setLive(false)
    }
    const start = () => {
      const quality = chooseQuality()
      if (!quality) return
      cancelled = false
      cancelIdle = whenIdle(() => {
        import('../three/mountSignature')
          .then(async ({ mountSignature }) => {
            if (cancelled) return
            const cleanUp = await mountSignature({
              quality,
              hero: { stage, box },
              closing: closingStage(),
              // A imagem já apareceu: a cena assume pronta, em vez de remontar o símbolo.
              built: getComputedStyle(box.querySelector('img')!).opacity !== '0',
              onReady: () => !cancelled && setLive(true),
              onLost: () => setLive(false),
            })
            // O componente pode ter saído da tela durante a montagem.
            if (cancelled) cleanUp()
            else unmount = cleanUp
          })
          // Sem WebGL ou sem rede para o chunk: a imagem continua no lugar.
          .catch(() => setLive(false))
      })
    }
    const motion = matchMedia('(prefers-reduced-motion: no-preference)')
    const onChange = () => {
      stop()
      start()
    }
    start()
    motion.addEventListener('change', onChange)
    return () => {
      motion.removeEventListener('change', onChange)
      stop()
    }
  }, [])

  return (
    <div
      ref={stageRef}
      aria-hidden="true"
      data-hero-visual={live ? 'scene' : 'poster'}
      className="signature-stage absolute inset-x-0 top-0 h-(--stage) touch-pan-y [--cut-x:0.8] min-[23rem]:[--cut-x:0.78] lg:h-full lg:[--cut-x:0.79] xl:[--cut-x:0.75] 2xl:[--cut-x:0.72]"
    >
      <div data-plane className="plane slope" />
      <div className="mx-auto h-full max-w-page">
        <div className="relative h-full lg:mx-gutter">
          <div
            ref={boxRef}
            data-hero-art
            className="absolute right-[-17%] bottom-[-9%] aspect-square h-[94%] min-[25rem]:right-[-11%] min-[25rem]:h-[100%] sm:right-[3%] lg:top-1/2 lg:-right-[max(0px,(100vw-var(--container-page))/3)] lg:bottom-auto lg:h-auto lg:w-[min(54%,52rem)] lg:translate-x-[10%] lg:-translate-y-1/2 xl:w-[min(57%,52rem)] xl:translate-x-[7%]"
          >
            <Poster eager className="hero-poster" />
          </div>
        </div>
      </div>
    </div>
  )
}

function closingStage() {
  const stage = document.querySelector<HTMLElement>('[data-closing-stage]')
  const box = stage?.querySelector<HTMLElement>('[data-closing-art]')
  return stage && box ? { stage, box } : null
}
