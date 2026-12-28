import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Chapter } from '../content/types'
import { Device } from './Device'
import { Enlarge } from './Enlarge'
import { Picture } from './Picture'

export function ChapterMedia({ chapter }: { chapter: Chapter }) {
  if (chapter.frame === 'window')
    return (
      <div className={chapter.shots.length > 1 ? 'grid gap-8 lg:grid-cols-2' : ''}>
        {chapter.shots.map((shot) => (
          <Enlarge key={shot.capture} shot={shot}>
            <Device kind="window">
              <Picture capture={shot.capture} alt={shot.alt} sizes="(min-width: 90rem) 82rem, 100vw" />
            </Device>
          </Enlarge>
        ))}
      </div>
    )
  if (chapter.frame === 'card' || chapter.frame === 'phone')
    return (
      <div className={`mx-auto ${chapter.frame === 'card' ? 'max-w-[36rem]' : 'max-w-[20rem]'}`}>
        <Enlarge shot={chapter.shots[0]}>
          <Device kind={chapter.frame === 'card' ? 'window' : 'phone'}>
            <Picture
              capture={chapter.shots[0].capture}
              alt={chapter.shots[0].alt}
              sizes="(min-width: 40rem) 36rem, 90vw"
            />
          </Device>
        </Enlarge>
      </div>
    )
  return (
    <Row label={chapter.title}>
      {chapter.shots.map((shot) => (
        <div key={shot.capture} className="w-[min(62vw,16rem)] shrink-0 snap-center sm:w-[min(28%,19rem)] sm:shrink">
          <Enlarge shot={shot}>
            <Device kind="phone">
              <Picture
                capture={shot.capture}
                alt={shot.alt}
                sizes="19rem"
                className={chapter.frame === 'shorts' ? '' : 'aspect-[600/1298] object-cover object-top'}
              />
            </Device>
          </Enlarge>
        </div>
      ))}
    </Row>
  )
}

/**
 * No celular a fileira rola na horizontal, com a próxima tela aparecendo na borda.
 * Ela só recebe foco quando há o que rolar, para funcionar também pelo teclado.
 */
function Row({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [scrolls, setScrolls] = useState(false)
  useEffect(() => {
    const row = ref.current!
    const observer = new ResizeObserver(() =>
      setScrolls(getComputedStyle(row).overflowX === 'auto' && row.scrollWidth > row.clientWidth),
    )
    observer.observe(row)
    return () => observer.disconnect()
  }, [])
  return (
    <div
      ref={ref}
      {...(scrolls && { tabIndex: 0, role: 'group', 'aria-label': label })}
      className="-mx-gutter flex snap-x snap-mandatory gap-5 overflow-x-auto px-gutter pb-6 sm:mx-0 sm:justify-center sm:gap-8 sm:overflow-visible sm:px-0 lg:gap-14"
    >
      {children}
    </div>
  )
}
