export interface PendingOnlineOrder { publicId: string; orderNumber: number; totalPrice: number; createdAt: string }
export const PENDING_ONLINE_ORDER_KEY = "pending_online_order"
export function readPendingOrder(): PendingOnlineOrder | null {
  try {
    const value = JSON.parse(localStorage.getItem(PENDING_ONLINE_ORDER_KEY) ?? "null")
    if (!value || typeof value.publicId !== "string" || !value.publicId || typeof value.orderNumber !== "number" || typeof value.totalPrice !== "number" || typeof value.createdAt !== "string") return null
    const age = Date.now() - Date.parse(value.createdAt)
    if (!Number.isFinite(age) || age < 0 || age >= 86400000) { localStorage.removeItem(PENDING_ONLINE_ORDER_KEY); return null }
    return value
  } catch { return null }
}
export function savePendingOrder(order: PendingOnlineOrder) {
  try { localStorage.setItem(PENDING_ONLINE_ORDER_KEY, JSON.stringify(order)) } catch { /* Public URL remains usable. */ }
}
export function clearPendingOrder(publicId: string) {
  try {
    const value = JSON.parse(localStorage.getItem(PENDING_ONLINE_ORDER_KEY) ?? "null")
    if (value?.publicId === publicId) localStorage.removeItem(PENDING_ONLINE_ORDER_KEY)
  } catch { /* Storage unavailable. */ }
}
export function redirectToInvoice(publicId: string, pageUrl: string) {
  window.history.replaceState(window.history.state, "", `/payment-result?publicId=${encodeURIComponent(publicId)}`)
  window.location.assign(pageUrl)
}
