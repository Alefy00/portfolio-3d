import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import type { Shot } from '../content/types'
import { getCapture } from '../data/captures'
import { useLanguage } from '../i18n/context'
import { IconButton } from './IconButton'

/**
 * Abre a captura em tamanho grande. É um link para o arquivo, então também
 * funciona sem JavaScript; com ele, a imagem abre em um diálogo nativo.
 */
export function Enlarge({ shot, children }: { shot: Shot; children: ReactNode }) {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  const image = getCapture(shot.capture)

  function show(event: MouseEvent) {
    // Nova aba e janela continuam funcionando com as teclas de sempre.
    if (event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    setOpen(true)
  }

  return (
    <>
      <a href={image.src} onClick={show} className="group/zoom relative block cursor-zoom-in rounded-panel">
        <span className="sr-only">{t.caseStudy.enlarge}: </span>
        {children}
        <span
          aria-hidden="true"
          className="absolute right-3 bottom-3 grid size-9 place-items-center rounded-control bg-obsidian/85 text-ice transition-colors group-hover/zoom:bg-obsidian"
        >
          <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2">
            <path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />
          </svg>
        </span>
      </a>
      {open && <Viewer shot={shot} onClose={() => setOpen(false)} />}
    </>
  )
}

function Viewer({ shot, onClose }: { shot: Shot; onClose: () => void }) {
  const { t } = useLanguage()
  const ref = useRef<HTMLDialogElement>(null)
  const image = getCapture(shot.capture)
  const portrait = image.height > image.width

  useEffect(() => {
    const dialog = ref.current!
    const root = document.documentElement
    dialog.showModal()
    root.style.overflow = 'hidden'
    return () => {
      root.style.overflow = ''
    }
  }, [])

  return (
    <dialog
      ref={ref}
      data-surface="dark"
      aria-label={shot.alt}
      onClose={onClose}
      onClick={(event) => event.target === event.currentTarget && ref.current?.close()}
      className="m-0 h-dvh max-h-none w-screen max-w-none backdrop:bg-obsidian"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-4 py-2 pr-2 pl-5">
          <p className="line-clamp-2 text-sm text-secondary">{shot.alt}</p>
          <IconButton label={t.caseStudy.close} autoFocus onClick={() => ref.current?.close()} className="shrink-0">
            <svg viewBox="0 0 24 24" className="size-6 stroke-current" strokeWidth="2" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </IconButton>
        </div>
        {/* No celular a tela larga mantém um tamanho legível e pode ser arrastada para os lados. */}
        <div
          tabIndex={0}
          role="group"
          aria-label={shot.alt}
          className="grid min-h-0 grow overflow-auto overscroll-contain px-5 pb-5 -outline-offset-4"
        >
          <img
            src={image.src}
            width={image.width}
            height={image.height}
            alt=""
            className={`m-auto ${portrait ? 'h-auto w-auto max-md:w-full md:max-h-[calc(100dvh-6rem)]' : 'h-auto w-full max-w-[100rem] max-md:w-[60rem] max-md:max-w-none'}`}
          />
        </div>
      </div>
    </dialog>
  )
}
