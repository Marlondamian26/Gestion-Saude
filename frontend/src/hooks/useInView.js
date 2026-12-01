import { useState, useCallback } from 'react'

/**
 * useInView — detecta cuando un elemento entra en el viewport usando
 * IntersectionObserver. Local del frontend (no importar de promo-frontend).
 *
 * Respeta prefers-reduced-motion: cuando el usuario solicita movimiento
 * reducido, el elemento se considera visible de inmediato (sin animación).
 *
 * @param {Object} options - Opciones de IntersectionObserver
 * @returns {[boolean, React.RefObject]} [isInView, ref]
 */
export function useInView({ threshold = 0.1, rootMargin = '0px 0px -10% 0px', once = true } = {}) {
  const [isInView, setIsInView] = useState(false)
  const [hasBeenInView, setHasBeenInView] = useState(false)
  const ref = useCallback((node) => {
    if (!node) return
    if (hasBeenInView && once) return

    // jsdom y entornos sin IntersectionObserver: el elemento se considera visible
    if (typeof IntersectionObserver === 'undefined') {
      setIsInView(true)
      setHasBeenInView(true)
      return
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true)
            setHasBeenInView(true)
            if (once) observer.disconnect()
          } else if (!once) {
            setIsInView(false)
          }
        })
      },
      { threshold, rootMargin }
    )

    observer.observe(node)

    // Sin movimiento reducido: visible de entrada para evitar contenido oculto
    if (prefersReducedMotion) {
      setIsInView(true)
      setHasBeenInView(true)
      if (once) observer.disconnect()
    }

    return () => observer.disconnect()
  }, [threshold, rootMargin, once, hasBeenInView])

  return [isInView || (hasBeenInView && once), ref]
}

export default useInView
