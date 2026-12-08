const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Liga a revelação ao rolar. Só esconde as seções se o navegador suporta IntersectionObserver. */
export function enableRevealSupport() {
  if (typeof window === 'undefined' || !('IntersectionObserver' in window) || prefersReducedMotion()) return
  document.documentElement.classList.add('reveal-ready')
}

/** Observa os elementos .reveal ainda não revelados. Retorna a função de limpeza. */
export function observeReveals(root: ParentNode = document) {
  const pending = Array.from(root.querySelectorAll<HTMLElement>('.reveal:not(.is-visible)'))
  if (!pending.length) return () => {}

  if (!('IntersectionObserver' in window)) {
    pending.forEach((element) => element.classList.add('is-visible'))
    return () => {}
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      })
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
  )

  pending.forEach((element) => observer.observe(element))
  return () => observer.disconnect()
}

/** Spotlight radial que segue o cursor nos elementos .spotlight (um listener só). */
export function enableSpotlight() {
  if (typeof window === 'undefined' || prefersReducedMotion()) return () => {}

  function handlePointerMove(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return
    const target = (event.target as Element | null)?.closest<HTMLElement>('.spotlight')
    if (!target) return
    const rect = target.getBoundingClientRect()
    target.style.setProperty('--mx', `${event.clientX - rect.left}px`)
    target.style.setProperty('--my', `${event.clientY - rect.top}px`)
  }

  document.addEventListener('pointermove', handlePointerMove, { passive: true })
  return () => document.removeEventListener('pointermove', handlePointerMove)
}
