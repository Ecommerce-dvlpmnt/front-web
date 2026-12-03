"use client"

import { usePathname, useSearchParams } from "next/navigation"
import { useEffect } from "react"

import { captureFbclid, trackPageView } from "@/lib/analytics/meta-pixel"

export function MetaPageViewTracker() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const search = searchParams.toString()

  useEffect(() => {
    captureFbclid(searchParams.get("fbclid"))
    const url = window.location.href
    if (!window.__jingleMetaLastPageViewUrl || window.__jingleMetaLastPageViewUrl === url) return
    if (trackPageView()) window.__jingleMetaLastPageViewUrl = url
  }, [pathname, search, searchParams])

  return null
}
