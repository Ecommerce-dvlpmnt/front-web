"use client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { shopConfig } from "@/lib/config/shop"
import { formatPrice } from "@/lib/formatters/price"

export function IbanPaymentDetails({ amount, orderNumber }: { amount: number; orderNumber?: string }) {
  const [copied, setCopied] = useState<string | null>(null)
  const [error, setError] = useState("")
  const { iban, ibanRecipient, ibanEdrpou } = shopConfig.payment
  const fields = [
    { label: "IBAN", value: /^UA\d{27}$/.test(iban) ? iban : "" },
    { label: "ЄДРПОУ", value: ibanEdrpou },
    { label: "Отримувач", value: ibanRecipient },
    { label: "Сума до сплати", value: amount.toFixed(2), display: formatPrice(amount) },
    { label: "Призначення платежу", value: orderNumber ? `Оплата за замовлення №${orderNumber}` : "" },
  ]
  async function copy(label: string, value: string) {
    try { await navigator.clipboard.writeText(value); setCopied(label); setError("") }
    catch { setError("Не вдалося скопіювати. Виділіть текст і скопіюйте вручну.") }
  }
  return <section className="mt-6 rounded-2xl border-2 border-primary bg-muted/35 p-5" aria-label="Реквізити для оплати">
    <h2 className="font-semibold">{orderNumber ? `Реквізити для оплати замовлення #${orderNumber}` : "Реквізити IBAN"}</h2>
    <dl className="mt-4 space-y-4">{fields.map(field => <div key={field.label}>
      <dt className="text-sm text-muted-foreground">{field.label}</dt>
      <dd className="flex flex-wrap items-center justify-between gap-2"><span className="break-all select-all">{field.display ?? (field.value || "Уточніть у менеджера")}</span>
        <Button type="button" variant="outline" size="sm" disabled={!field.value} aria-label={`Скопіювати: ${field.label}`} onClick={() => void copy(field.label, field.value)}>{copied === field.label ? "Скопійовано ✓" : "Скопіювати"}</Button>
      </dd></div>)}</dl>
    <p role="status" className="mt-3 text-sm">{error || (copied ? "Скопійовано ✓" : "")}</p>
    <p className="mt-3 text-sm text-muted-foreground">{orderNumber ? "Збережіть це посилання або зробіть скріншот — дані замовлення залишаться доступними" : "Сплачуйте після створення замовлення: остаточна сума та призначення платежу з’являться на сторінці підтвердження."}</p>
  </section>
}
