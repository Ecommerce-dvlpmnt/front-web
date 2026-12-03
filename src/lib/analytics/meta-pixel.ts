import type { CartItem } from "@/components/cart/CartContext"
import type { Product } from "@/types/product"

type MetaItem = { id: string; quantity: number; item_price: number }
type PurchaseEvent = { eventId: string; orderId: string; value: number; items: MetaItem[] }
type PendingPurchase = {
  metaEventId: string
  orderId: string
  publicId: string
  value: number
  items: MetaItem[]
}

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void
    __jingleMetaLastPageViewUrl?: string
  }
}

const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim()
const fbclidKey = "jingle-decor:fbclid"
const pendingPurchaseKey = "jingle-decor:meta-pending-purchase"
const reportedPurchases = new Set<string>()

function send(...args: unknown[]): boolean {
  if (!pixelId || typeof window === "undefined" || typeof window.fbq !== "function") return false
  try {
    window.fbq(...args)
    return true
  } catch {
    return false
  }
}

export function captureFbclid(value: string | null): void {
  if (typeof window === "undefined" || !value?.trim()) return
  try {
    window.sessionStorage.setItem(fbclidKey, value.trim())
  } catch { /* Attribution is optional when storage is unavailable. */ }
}

function readCookie(name: string): string | undefined {
  const prefix = `${name}=`
  const entry = document.cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith(prefix))
  return entry?.slice(prefix.length) || undefined
}

export function getMetaAttribution(): { fbp?: string; fbc?: string; eventSourceUrl?: string } {
  if (typeof window === "undefined") return {}
  try {
    const fbp = readCookie("_fbp")
    let fbc = readCookie("_fbc")
    if (!fbc) {
      const fbclid = window.sessionStorage.getItem(fbclidKey)
      if (fbclid) fbc = `fb.1.${Date.now()}.${fbclid}`
    }
    return { fbp, fbc, eventSourceUrl: window.location.href }
  } catch {
    return { eventSourceUrl: window.location.href }
  }
}

export function trackPageView(): boolean {
  return send("track", "PageView")
}

export function toMetaItems(items: Pick<CartItem, "product" | "quantity">[]): MetaItem[] {
  return items.map(({ product, quantity }) => ({ id: String(product.id), quantity, item_price: product.price }))
}

export function trackViewContent(product: Product): boolean {
  return send("track", "ViewContent", {
    content_ids: [String(product.id)],
    content_name: product.name,
    content_type: "product",
    value: product.price,
    currency: "UAH",
  })
}

export function trackAddToCart(product: Product, quantity: number): boolean {
  return send("track", "AddToCart", {
    content_ids: [String(product.id)],
    contents: [{ id: String(product.id), quantity, item_price: product.price }],
    content_type: "product",
    value: product.price * quantity,
    currency: "UAH",
  })
}

export function trackInitiateCheckout(items: Pick<CartItem, "product" | "quantity">[], totalValue: number): boolean {
  if (items.length === 0) return false
  const contents = toMetaItems(items)
  return send("track", "InitiateCheckout", {
    content_ids: contents.map((item) => item.id),
    contents,
    content_type: "product",
    num_items: contents.reduce((sum, item) => sum + item.quantity, 0),
    value: totalValue,
    currency: "UAH",
  })
}

export function trackPurchase({ eventId, orderId, value, items }: PurchaseEvent): boolean {
  if (!pixelId || typeof window === "undefined" || !eventId || !orderId || items.length === 0 || reportedPurchases.has(orderId)) return false
  const reportedKey = `jingle-decor:meta-purchase-reported:${orderId}`
  try {
    if (window.localStorage.getItem(reportedKey)) return false
  } catch { /* The in-memory guard still works when storage is blocked. */ }

  const sent = send("track", "Purchase", {
    content_ids: items.map((item) => item.id),
    contents: items,
    content_type: "product",
    value,
    currency: "UAH",
  }, { eventID: eventId })
  if (sent) {
    reportedPurchases.add(orderId)
    try {
      window.localStorage.setItem(reportedKey, "1")
    } catch { /* The in-memory guard still works for this page load. */ }
  }
  return sent
}

export function savePendingMetaPurchase(purchase: PendingPurchase): void {
  if (!pixelId || typeof window === "undefined") return
  try {
    window.sessionStorage.setItem(pendingPurchaseKey, JSON.stringify(purchase))
  } catch { /* Payment must continue if storage is unavailable. */ }
}

export function trackPendingMetaPurchase(publicId: string): boolean {
  if (!pixelId || typeof window === "undefined") return false
  try {
    const raw = window.sessionStorage.getItem(pendingPurchaseKey)
    if (!raw) return false
    const pending: PendingPurchase = JSON.parse(raw)
    if (pending.publicId !== publicId || !Array.isArray(pending.items)) return false
    const sent = trackPurchase({
      eventId: pending.metaEventId,
      orderId: pending.orderId,
      value: pending.value,
      items: pending.items,
    })
    if (sent || reportedPurchases.has(pending.orderId) || window.localStorage.getItem(`jingle-decor:meta-purchase-reported:${pending.orderId}`)) {
      window.sessionStorage.removeItem(pendingPurchaseKey)
    }
    return sent
  } catch {
    return false
  }
}
