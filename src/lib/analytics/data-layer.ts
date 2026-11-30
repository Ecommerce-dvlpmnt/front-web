import type { Product } from "@/types/product"

export interface EcommerceItem {
  item_id: string
  item_name: string
  price: number
  quantity: number
  item_category?: string
  index?: number
  discount?: number
  product_id?: string
}

interface EcommercePayload {
  currency?: "UAH"
  value?: number
  transaction_id?: string
  order_number?: number
  item_list_name?: string
  shipping_tier?: string
  payment_type?: string
  items: EcommerceItem[]
}

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown> | unknown[]>
    gtag?: (...args: unknown[]) => void
    __jingleGa4Configured?: boolean
  }
}

const reportedPurchases = new Set<string>()
const gtmId = process.env.NEXT_PUBLIC_GTM_ID?.trim()
const ga4Id = process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID?.trim()
const analyticsMode = /^GTM-[A-Z0-9]+$/i.test(gtmId ?? "") ? "gtm" :
  /^G-[A-Z0-9]+$/i.test(ga4Id ?? "") ? "ga4" : null

export function pushAnalyticsEvent(event: string, params: Record<string, unknown>, ecommerce = false): boolean {
  if (typeof window === "undefined" || !analyticsMode) return false

  try {
    window.dataLayer = window.dataLayer ?? []
    if (analyticsMode === "gtm") {
      if (ecommerce) {
        window.dataLayer.push({ ecommerce: null })
        window.dataLayer.push({ event, ecommerce: params })
      } else {
        window.dataLayer.push({ event, ...params })
      }
    } else {
      window.gtag = window.gtag ?? function (...args: unknown[]) { window.dataLayer!.push(args) }
      window.gtag("event", event, params)
    }
    return true
  } catch {
    return false
  }
}

export function getEcommerceItem(
  product: Product,
  quantity = 1
): EcommerceItem {
  return {
    // Keep in sync with <g:id> in src/app/feed.xml/route.ts.
    item_id: product.sku?.trim() || product.id,
    product_id: product.id,
    item_name: product.name,
    price: product.price,
    quantity,
    item_category: product.categoryName ?? undefined,
  }
}

export function pushEcommerceEvent(
  event: string,
  ecommerce: EcommercePayload,
  eventParams: { order_number?: number } = {}
) {
  return pushAnalyticsEvent(event, { ...ecommerce, ...eventParams }, true)
}

export function pushAddToCart(product: Product, quantity: number) {
  pushEcommerceEvent("add_to_cart", {
    currency: "UAH",
    value: product.price * quantity,
    items: [getEcommerceItem(product, quantity)],
  })
}

export function pushRemoveFromCart(product: Product, quantity: number) {
  pushEcommerceEvent("remove_from_cart", {
    currency: "UAH",
    value: product.price * quantity,
    items: [getEcommerceItem(product, quantity)],
  })
}

export function pushViewCart(items: CartAnalyticsItem[], value: number) {
  pushEcommerceEvent("view_cart", {
    currency: "UAH",
    value,
    items: items.map(toEcommerceItem),
  })
}

export function pushViewItemList(products: Product[], itemListName: string) {
  pushEcommerceEvent("view_item_list", {
    item_list_name: itemListName,
    items: products.map((product, index) => ({
      ...getEcommerceItem(product),
      index: index + 1,
    })),
  })
}

export function pushViewItem(product: Product) {
  pushEcommerceEvent("view_item", {
    currency: "UAH",
    value: product.price,
    items: [getEcommerceItem(product)],
  })
}

export function pushBeginCheckout(items: CartAnalyticsItem[], value: number) {
  pushEcommerceEvent("begin_checkout", {
    currency: "UAH",
    value,
    items: items.map(toEcommerceItem),
  })
}

export function pushPurchase(
  transactionId: string,
  orderNumber: number,
  items: EcommerceItem[]
) {
  if (typeof window === "undefined" || !transactionId || items.length === 0 || reportedPurchases.has(transactionId)) return false

  const storageKey = `jingle-decor:purchase-reported:${transactionId}`
  try {
    if (window.localStorage.getItem(storageKey)) return false
  } catch {
    // Storage can be unavailable in private browsing; keep the in-memory guard.
  }

  const sent = pushEcommerceEvent("purchase", {
    transaction_id: transactionId,
    currency: "UAH",
    value: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    items,
  }, { order_number: orderNumber })

  if (sent) {
    reportedPurchases.add(transactionId)
    try {
      window.localStorage.setItem(storageKey, "1")
    } catch {
      // The in-memory guard still protects this page load.
    }
  }
  return sent
}

export function pushAddShippingInfo(items: CartAnalyticsItem[], value: number, shippingTier: string) {
  pushEcommerceEvent("add_shipping_info", {
    currency: "UAH",
    value,
    shipping_tier: shippingTier,
    items: items.map(toEcommerceItem),
  })
}

export function pushAddPaymentInfo(items: CartAnalyticsItem[], value: number, paymentType: string) {
  pushEcommerceEvent("add_payment_info", {
    currency: "UAH",
    value,
    payment_type: paymentType,
    items: items.map(toEcommerceItem),
  })
}

export interface CartAnalyticsItem {
  product: Product
  quantity: number
}

function toEcommerceItem(item: CartAnalyticsItem): EcommerceItem {
  return getEcommerceItem(item.product, item.quantity)
}

export {}
