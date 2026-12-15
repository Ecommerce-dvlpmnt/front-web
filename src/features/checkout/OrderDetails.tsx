import type { BackendOrder } from "@/lib/api/orders"
import { formatPrice } from "@/lib/formatters/price"
import { paymentMethodLabel, paymentStatusLabel } from "@/types/payment"
export function OrderDetails({ order }: { order: BackendOrder }) {
  return <section className="space-y-5 rounded-2xl border border-border bg-card p-5 text-foreground">
    <h2 className="text-xl font-semibold">Замовлення #{order.orderNumber}</h2>
    <p>{new Date(order.createdAt).toLocaleString("uk-UA")} · {paymentMethodLabel(order.paymentMethod)} · {paymentStatusLabel(order.paymentStatus)}</p>
    <ul className="divide-y divide-border">{order.items.map((item, index) => <li key={`${item.productId}-${index}`} className="py-3"><p className="font-medium">{item.productName}</p><p>{item.quantity} × {formatPrice(item.unitPrice)} = {formatPrice(item.lineTotal)}</p></li>)}</ul>
    {(order.discountAmount ?? 0) > 0 && <p>Знижка за промокодом: −{formatPrice(order.discountAmount!)}</p>}
    <p className="text-lg font-semibold">Разом: {formatPrice(order.totalPrice)}</p>
    <dl className="space-y-2"><div><dt className="text-muted-foreground">Отримувач</dt><dd>{order.customerFullName || `${order.customerFirstName} ${order.customerLastName}`} · {order.customerPhone}</dd></div>
      <div><dt className="text-muted-foreground">Нова Пошта</dt><dd>{order.deliveryCityName} · {order.deliveryWarehouseName}</dd></div>
      {order.customerComment && <div><dt className="text-muted-foreground">Коментар</dt><dd className="whitespace-pre-wrap">{order.customerComment}</dd></div>}</dl>
  </section>
}
