/**
 * Entradas de seção. O conteúdo só é escondido aqui, por script e abaixo da janela:
 * sem JavaScript, ou se ele falhar, a página inteira aparece.
 * O tipo do corte fica em data-reveal; a aparência de cada um, no CSS.
 */
export function startReveals(root: ParentNode = document): () => void {
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return () => {}
  const show = (element: Element) => {
    element.setAttribute('data-state', 'shown')
    observer.unobserve(element)
  }
  const observer = new IntersectionObserver(
    (entries) => {
      // Quem já ficou para trás, por âncora ou rolagem rápida, também aparece.
      for (const entry of entries) if (entry.isIntersecting || entry.boundingClientRect.top < 0) show(entry.target)
    },
    { rootMargin: '0px 0px -14% 0px' },
  )
  const elements = [...root.querySelectorAll('[data-reveal]')]
  for (const element of elements) {
    if (element.getBoundingClientRect().top < innerHeight * 0.92) continue
    element.setAttribute('data-state', 'hidden')
    observer.observe(element)
  }
  const onFocus = (event: Event) => {
    const hidden = (event.target as Element).closest('[data-state="hidden"]')
    if (!hidden) return
    // Quem chega pelo teclado não espera a animação para ver onde está.
    observer.unobserve(hidden)
    hidden.removeAttribute('data-state')
  }
  document.addEventListener('focusin', onFocus)
  return () => {
    observer.disconnect()
    document.removeEventListener('focusin', onFocus)
    for (const element of elements) element.removeAttribute('data-state')
  }
}
