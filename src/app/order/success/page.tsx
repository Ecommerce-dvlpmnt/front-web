import type { Metadata } from "next"
import { Suspense } from "react"

import { OrderSuccess } from "@/components/order/OrderSuccess"

export const metadata: Metadata = {
  title: "Замовлення прийнято — Jingle Decor",
  robots: { index: false, follow: false },
}

export default function OrderSuccessPage() {
  return (
    <div className="min-h-full bg-background">
      <Suspense fallback={<p role="status">Завантаження замовлення…</p>}><OrderSuccess /></Suspense>
    </div>
  )
}
