"use client"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { getOrderByPublicId, getLastOrder, type BackendOrder } from "@/lib/api/orders"
import { getPurchaseItems, isEligibleOrder } from "@/lib/analytics/order-purchase"
import { pushPurchase } from "@/lib/analytics/data-layer"
import { OrderDetails } from "@/features/checkout/OrderDetails"
import { IbanPaymentDetails } from "@/features/checkout/IbanPaymentDetails"

export function OrderSuccess() {
  const publicId = useSearchParams().get("publicId")
  const [result, setResult] = useState<{ id: string | null; order?: BackendOrder; error?: string } | null>(null)
  const [reload, setReload] = useState(0)
  useEffect(() => {
    let active = true
    let id = publicId
    try { id ||= sessionStorage.getItem("last_order_public_id"); if (id) sessionStorage.setItem("last_order_public_id", id) } catch { /* URL is sufficient. */ }
    if (!id) { Promise.resolve().then(() => { if (active) setResult({ id, error: "Дані замовлення не знайдені. Відкрийте збережене посилання." }) }); return () => { active = false } }
    getOrderByPublicId(id).then(async order => {
      if (!active) return
      setResult({ id, order })
      if (order.paymentMethod !== "Online" && isEligibleOrder(order)) {
        const items = await getPurchaseItems(order, getLastOrder(order.publicId))
        if (active) pushPurchase(order.publicId, order.orderNumber, items)
      }
    }).catch(() => { if (active) setResult({ id, error: "Не вдалося завантажити замовлення. Спробуйте ще раз." }) })
    return () => { active = false }
  }, [publicId, reload])
  const visibleResult = result && (!publicId || result.id === publicId) ? result : null
  const order = visibleResult?.order
  return <div className="mx-auto max-w-3xl space-y-6 px-4 py-12">
    <h1 className="text-3xl font-semibold">Замовлення прийнято</h1>
    {!visibleResult && <p role="status">Завантаження даних замовлення…</p>}
    {visibleResult?.error && <div role="alert"><p>{visibleResult.error}</p><Button variant="outline" onClick={() => setReload(value => value + 1)}>Спробувати ще раз</Button></div>}
    {order && <><OrderDetails order={order} />{order.paymentMethod === "Iban" && <IbanPaymentDetails amount={order.totalPrice} orderNumber={String(order.orderNumber)} />}
      {order.paymentMethod === "Online" && <Button asChild><Link href={`/payment-result?publicId=${encodeURIComponent(order.publicId)}`}>Переглянути оплату</Link></Button>}</>}
    <Button asChild variant="outline"><Link href="/#catalog">До каталогу</Link></Button>
  </div>
}
