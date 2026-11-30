"use client"

import { useEffect } from "react"

export function SmoothScroll() {
  useEffect(() => {
    // Враховуємо системні налаштування доступності
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    if (prefersReducedMotion) return

    let isDestroyed = false
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let lenisInstance: any = null
    let rafId: number | null = null

    // Динамічний імпорт Lenis суто на клієнті для виключення з SSR Turbopack
    import("lenis").then((mod) => {
      if (isDestroyed) return
      const Lenis = mod.default || mod

      const lenis = new Lenis({
        duration: 1.2,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        anchors: true,
        wheelMultiplier: 0.9,
        touchMultiplier: 1.0,
        autoResize: true,
        prevent: (node) => {
          return (
            node.hasAttribute("data-lenis-prevent") ||
            Boolean(node.closest?.("[data-lenis-prevent]")) ||
            Boolean(node.closest?.("[role='listbox']")) ||
            Boolean(node.closest?.("[role='dialog']"))
          )
        },
      })

      // @ts-expect-error глобальний доступ для програмного скролу
      window.__lenis = lenis
      lenisInstance = lenis

      function raf(time: number) {
        if (lenisInstance) {
          lenisInstance.raf(time)
        }
        rafId = requestAnimationFrame(raf)
      }

      rafId = requestAnimationFrame(raf)
    })

    return () => {
      isDestroyed = true
      if (rafId) cancelAnimationFrame(rafId)
      if (lenisInstance) {
        lenisInstance.destroy()
      }
      // @ts-expect-error очищення
      delete window.__lenis
    }
  }, [])

  return null
}
