export const ADMIN_PRODUCT_SORTS = ["date_desc", "price_asc", "price_desc"] as const
export type AdminProductSort = (typeof ADMIN_PRODUCT_SORTS)[number]

export function isAdminProductSort(value: unknown): value is AdminProductSort {
  return typeof value === "string" && (ADMIN_PRODUCT_SORTS as readonly string[]).includes(value)
}
