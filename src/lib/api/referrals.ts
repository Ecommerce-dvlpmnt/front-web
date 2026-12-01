import { normalizeReferralCode } from "@/lib/referral/storage"

/** GET /api/referrals/validate/{code} — один endpoint для промокодів і партнерських кодів. */
export interface ReferralCodeValidation {
  isValid: boolean
  referralCode: string | null
  partnerName: string | null
  discountPercent: number
  isPromoCode: boolean
}

export interface AppliedPromoCode {
  code: string
  discountPercent: number
  isPromoCode: boolean
}

export async function validatePromoCode(value: string, signal?: AbortSignal): Promise<AppliedPromoCode | null> {
  const code = normalizeReferralCode(value)
  if (!code) return null

  const response = await fetch(`/api/referrals/validate/${encodeURIComponent(code)}`, { cache: "no-store", signal })
  if (!response.ok) throw new Error("Не вдалося перевірити промокод. Спробуйте ще раз.")

  const result = await response.json() as ReferralCodeValidation
  if (!result.isValid) return null
  const discountPercent = Number.isFinite(result.discountPercent)
    ? Math.min(Math.max(result.discountPercent, 0), 100)
    : 0
  return { code: result.referralCode || code, discountPercent, isPromoCode: result.isPromoCode }
}

/** Орієнтовна сума зі знижкою; остаточну суму рахує backend під час створення замовлення. */
export function applyPromoDiscount(total: number, promo: AppliedPromoCode | null): number {
  if (!promo || promo.discountPercent <= 0) return total
  return Math.round(total * (100 - promo.discountPercent)) / 100
}
