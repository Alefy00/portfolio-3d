import { useEffect, useRef, useState } from 'react'
import poster from '../assets/hero/monogram.webp'
import posterSmall from '../assets/hero/monogram-640.webp'
import { hasHeadroom, sceneQuery } from '../three/capability'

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

/**
 * Imagem estática sempre presente; a cena 3D a substitui quando o aparelho
 * comporta. Os dois têm o mesmo enquadramento, então a troca não move nada.
 */
export function HeroVisual() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // Começa sem a cena para o HTML estático e a primeira renderização serem iguais.
  const [allowed, setAllowed] = useState(false)
  const [live, setLive] = useState(false)

  useEffect(() => {
    const query = window.matchMedia(sceneQuery)
    const update = () => setAllowed(query.matches && hasHeadroom())
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!allowed) return
    let cancelled = false
    let unmount: (() => void) | undefined
    const cancelIdle = whenIdle(() => {
      import('../three/mountMonogram')
        .then(async ({ mountMonogram }) => {
          if (cancelled || !canvasRef.current) return
          const cleanUp = await mountMonogram(canvasRef.current, {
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
    return () => {
      cancelled = true
      cancelIdle()
      unmount?.()
      setLive(false)
    }
  }, [allowed])

  return (
    <div className="relative aspect-square w-full" aria-hidden="true" data-hero-visual={live ? 'scene' : 'poster'}>
      <img
        src={poster}
        srcSet={`${posterSmall} 640w, ${poster} 1280w`}
        sizes="(min-width: 64rem) min(56vw, 52rem), 13rem"
        width={1280}
        height={1280}
        alt=""
        fetchPriority="high"
        decoding="async"
        className={`absolute inset-0 size-full ${live ? 'invisible' : ''}`}
      />
      {allowed && <canvas ref={canvasRef} className={`absolute inset-0 size-full ${live ? '' : 'invisible'}`} />}
    </div>
  )
}
