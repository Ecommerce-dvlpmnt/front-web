import type { ProductImage } from "@/types/product"

// An omitted or malformed gallery must not become an intentional empty gallery.
export function isCompleteProductGallery(value: unknown): value is ProductImage[] {
  return Array.isArray(value) && value.every((image: unknown) => {
    if (!image || typeof image !== "object") return false
    const item = image as Record<string, unknown>
    if (typeof item.id !== "string" || !item.id.trim() ||
        typeof item.url !== "string" || !item.url.trim() ||
        !(item.alt === null || typeof item.alt === "string") ||
        typeof item.sortOrder !== "number" || !Number.isInteger(item.sortOrder) || item.sortOrder < 0) return false
    try { return ["http:", "https:"].includes(new URL(item.url).protocol) }
    catch { return false }
  })
}
