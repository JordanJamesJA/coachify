import { useLayoutEffect, useRef } from 'react'

export function usePageMotion<T extends HTMLElement>() {
  const scope = useRef<T>(null)

  useLayoutEffect(() => {
    const container = scope.current
    if (!container || !window.matchMedia) return

    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (preference.matches) return

    const entrance = [...container.querySelectorAll<HTMLElement>('[data-motion-entrance]')]
    const sections = [...container.querySelectorAll<HTMLElement>('[data-motion-reveal]')]
    let observer: IntersectionObserver | undefined
    let frame = 0
    let fallback = 0

    function revealEntrance() {
      window.cancelAnimationFrame(frame)
      window.clearTimeout(fallback)
      for (const element of entrance) element.dataset.motionState = 'revealed'
    }

    function showFocusedSection(event: FocusEvent) {
      if (!(event.target instanceof HTMLElement)) return
      const section = event.target.closest<HTMLElement>('[data-motion-reveal]')
      if (!section || !container?.contains(section)) return

      section.dataset.motionState = 'instant'
      observer?.unobserve(section)
    }

    function stop() {
      observer?.disconnect()
      window.cancelAnimationFrame(frame)
      window.clearTimeout(fallback)
      preference.removeEventListener('change', onPreferenceChange)
      container?.removeEventListener('focusin', showFocusedSection)
      for (const element of [...entrance, ...sections]) delete element.dataset.motionState
    }

    function onPreferenceChange(event: MediaQueryListEvent) {
      if (event.matches) stop()
    }

    try {
      if (typeof IntersectionObserver === 'function') {
        observer = new IntersectionObserver((entries) => {
          for (const { target, isIntersecting, boundingClientRect } of entries) {
            if (!(target instanceof HTMLElement)) continue

            if (isIntersecting || boundingClientRect.bottom <= 0) {
              if (target.dataset.motionState === 'pending') target.dataset.motionState = 'revealed'
              observer?.unobserve(target)
            } else if (!target.dataset.motionState && boundingClientRect.top >= window.innerHeight) {
              target.dataset.motionState = 'pending'
            }
          }
        })
        for (const section of sections) observer.observe(section)
        container.addEventListener('focusin', showFocusedSection)
      }

      preference.addEventListener('change', onPreferenceChange)
      for (const element of entrance) element.dataset.motionState = 'pending'
      frame = window.requestAnimationFrame(() => {
        frame = window.requestAnimationFrame(revealEntrance)
      })
      fallback = window.setTimeout(revealEntrance, 250)
    } catch {
      stop()
    }

    return stop
  }, [])

  return scope
}
