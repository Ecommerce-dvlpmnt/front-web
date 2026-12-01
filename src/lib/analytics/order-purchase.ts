import type { BackendOrder, LocalOrder } from "@/lib/api/orders"
import type { EcommerceItem } from "@/lib/analytics/data-layer"

export function isEligibleOrder(order: BackendOrder): boolean {
  return !["Cancelled", "Refused", "Returned"].includes(order.orderStatus) &&
    !["Failed", "Refunded"].includes(order.paymentStatus) &&
    Boolean(order.publicId && order.items.length)
}

export async function getPurchaseItems(order: BackendOrder, localOrder: LocalOrder | null): Promise<EcommerceItem[]> {
  const savedItems = new Map(localOrder?.analyticsItems.map(item => [item.product_id, item]) ?? [])
  const items = await Promise.all(order.items.map(async item => {
    const saved = savedItems.get(item.productId)
    let sku = saved?.item_id
    if (!sku) {
      try {
        const response = await fetch(`/api/products/${encodeURIComponent(item.productId)}`, { cache: "no-store" })
        if (response.ok) {
          const product: { sku?: string | null } = await response.json()
          sku = product.sku?.trim() || undefined
        }
      } catch { /* Historical products may no longer be available. */ }
    }
    return {
      item_id: sku || item.productId,
      item_name: item.productName,
      product_id: item.productId,
      price: item.unitPrice,
      quantity: item.quantity,
    }
  }))

  // The API returns the final order total after a promo code (discountAmount), but original
  // line prices. Allocate the order-level discount over the lines so GA4 value equals the item sum.
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  if (subtotal > 0 && order.totalPrice < subtotal) {
    const ratio = order.totalPrice / subtotal
    return items.map(item => ({
      ...item,
      discount: item.price * (1 - ratio),
      price: item.price * ratio,
    }))
  }
  return items
}
