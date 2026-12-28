import { useSyncExternalStore } from 'react'

const query = '(prefers-reduced-motion: no-preference)'

/** Verdadeiro quando a pessoa aceita movimento. No HTML estático é sempre falso. */
export function useMotion(): boolean {
  return useMedia(query)
}

export function useMedia(media: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(media)
      list.addEventListener('change', notify)
      return () => list.removeEventListener('change', notify)
    },
    () => window.matchMedia(media).matches,
    () => false,
  )
}
