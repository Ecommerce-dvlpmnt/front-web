export const paymentMethods = ["CashOnDelivery", "Online", "Iban"] as const
export type PaymentMethod = (typeof paymentMethods)[number]
export function paymentMethodLabel(value: string): string {
  return ({ CashOnDelivery: "Накладений платіж", Online: "Monobank", Iban: "IBAN (ФОП)" } as Record<string, string>)[value] ?? value
}
export function paymentStatusLabel(value: string): string {
  return ({ Pending: "Очікує оплати", Paid: "Сплачено", Failed: "Оплату не завершено", Refunded: "Кошти повернено" } as Record<string, string>)[value] ?? value
}
