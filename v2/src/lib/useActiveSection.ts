import { useEffect, useState } from 'react'

/**
 * Valor do trecho que cruza a linha a 40% da altura da janela. Vários trechos
 * podem ter o mesmo valor: o menu fica no mesmo item enquanto a pessoa passa por eles.
 */
export function useActiveSection(attribute: 'data-nav' | 'data-chapter', enabled = true): string | null {
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    if (!enabled) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) if (isIntersecting) setActive(target.getAttribute(attribute))
      },
      { rootMargin: '-40% 0px -60% 0px' },
    )
    for (const element of document.querySelectorAll(`[${attribute}]`)) observer.observe(element)
    return () => observer.disconnect()
  }, [attribute, enabled])

  return active
}
