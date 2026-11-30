"use client"

import { useEffect } from "react"

export function CatalogAnchorScroll() {
  useEffect(() => {
    if (window.location.hash !== "#catalog") return
    const frame = window.requestAnimationFrame(() => {
      const catalog = document.getElementById("catalog")
      if (!catalog) return
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      const lenis = (window as Window & { __lenis?: { scrollTo: (target: Element, options?: { offset?: number }) => void } }).__lenis
      if (lenis && !reducedMotion) {
        lenis.scrollTo(catalog, { offset: -88 })
      } else {
        catalog.scrollIntoView({ behavior: reducedMotion ? "instant" : "smooth" })
      }
    })
    return () => window.cancelAnimationFrame(frame)
  }, [])

  return null
}
