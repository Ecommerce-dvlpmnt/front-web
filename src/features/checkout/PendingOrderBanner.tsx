"use client"
import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { readPendingOrder, clearPendingOrder, type PendingOnlineOrder } from "@/lib/checkout/pending-order"
import { getMonobankOrderStatus } from "@/lib/api/monobank"
import { formatPrice } from "@/lib/formatters/price"
export function PendingOrderBanner() {
  const [order, setOrder] = useState<PendingOnlineOrder | null>(null)
  useEffect(() => {
    let active = true
    const controller = new AbortController()
    async function check() {
      const pending = readPendingOrder()
      if (!pending) { if (active) setOrder(null); return }
      try {
        const status = await getMonobankOrderStatus(pending.publicId, controller.signal)
        if (!active) return
        if (status.isPaid || status.paymentStatus === "Paid" || status.orderStatus === "Cancelled") clearPendingOrder(pending.publicId)
        setOrder(!status.isPaid && ["Pending", "Failed"].includes(status.paymentStatus) && status.orderStatus !== "Cancelled" ? { ...pending, totalPrice: status.totalPrice, orderNumber: status.orderNumber } : null)
      } catch { /* Never infer payment state from a network error. */ }
    }
    void check()
    const refresh = () => { void check() }
    window.addEventListener("pageshow", refresh)
    window.addEventListener("focus", refresh)
    window.addEventListener("storage", refresh)
    return () => { active = false; controller.abort(); window.removeEventListener("pageshow", refresh); window.removeEventListener("focus", refresh); window.removeEventListener("storage", refresh) }
  }, [])
  return order && <aside role="status" className="mx-auto my-4 max-w-7xl space-y-3 rounded-xl border-2 border-primary bg-muted p-5">
    <p>У вас є неоплачене замовлення #{order.orderNumber} на суму {formatPrice(order.totalPrice)}</p>
    <Button asChild><Link href={`/payment-result?publicId=${encodeURIComponent(order.publicId)}`}>Повернутися до оплати</Link></Button>
  </aside>
}
