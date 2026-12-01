"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"

import type { Product } from "@/types/product"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useCart } from "@/components/cart/CartContext"
import { Skeleton } from "@/components/ui/skeleton"
import { formatPrice } from "@/lib/formatters/price"
import { getTreeHeightModel, selectHeightVariants, type ProductHeightVariant } from "@/features/product/height-variants"
import { ProductOptionControls } from "@/features/product/ProductOptionControls"

interface ProductCardProps {
  product: Product
  heightVariants?: ProductHeightVariant[]
  productOptions?: Product[]
  priority?: boolean
  prominent?: boolean
}

const badgeLabels = {
  sale: "Знижка",
  hit: "Хіт",
  new: "Новинка",
}

const badgeVariants: Record<keyof typeof badgeLabels, string> = {
  sale: "bg-[#8B2228] text-white border-0 shadow-xs text-[9px] sm:text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5",
  hit: "bg-[#181512] text-[#FAF8F5] dark:bg-[#D4AF37] dark:text-[#0B0F0E] border-0 shadow-xs text-[9px] sm:text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5",
  new: "bg-[#1B3527] text-white border-0 shadow-xs text-[9px] sm:text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5",
}

export function ProductCard({
  product: initialProduct,
  heightVariants = [],
  productOptions = [],
  priority = false,
  prominent = false,
}: ProductCardProps) {
  const { addItem, items } = useCart()
  const router = useRouter()
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null)
  const heightOptions = productOptions.length > 1 && getTreeHeightModel(initialProduct.name)
    ? [] : heightVariants.length > 0 ? heightVariants : selectHeightVariants(initialProduct, [])
  const product = (selectedVariantId ? [...heightOptions, ...productOptions].find((variant) => variant.id === selectedVariantId) : null) ?? initialProduct
  const [isAdded, setIsAdded] = useState(false)
  const [loadedImageUrl, setLoadedImageUrl] = useState("")
  const [failedImageUrl, setFailedImageUrl] = useState("")
  const isImageLoaded = loadedImageUrl === product.mainImageUrl

  const cartItem = items.find(
    (item) => item.product.id === product.id
  )

  const isHit = product.showOnHomepage === true || product.isFeatured === true
  const isOutOfStock = product.stock <= 0

  const isMaxQuantityReached =
    cartItem !== undefined &&
    cartItem.quantity >= product.stock

  const formattedPrice = formatPrice(product.price)

  const formattedOldPrice =
    product.oldPrice != null && product.oldPrice > product.price
      ? formatPrice(product.oldPrice)
      : null
  const discountPercent = formattedOldPrice && product.oldPrice
    ? Math.round((1 - product.price / product.oldPrice) * 100)
    : 0

  useEffect(() => {
    if (!isAdded) return

    const timeout = window.setTimeout(() => {
      setIsAdded(false)
    }, 900)

    return () => window.clearTimeout(timeout)
  }, [isAdded])

  function handleAddToCart() {
    if (isOutOfStock || isMaxQuantityReached) return

    addItem(product)
    setIsAdded(true)
  }

  function handleBuyNow() {
    if (isOutOfStock || isMaxQuantityReached) return
    addItem(product)
    router.push("/checkout")
  }

  return (
    <article
      className={`group/card relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-luxury transition-all duration-300 hover:-translate-y-1 hover:shadow-luxury-hover ${prominent && (isHit || formattedOldPrice) ? "border-[#D4AF37]/60 ring-1 ring-[#D4AF37]/20 hover:border-[#D4AF37]" : "border-border/80 hover:border-foreground/25 dark:hover:border-[#d4af37]/50"}`}
    >
      <Link
        href={`/product/${encodeURIComponent(product.slug)}`}
        className="group relative aspect-[3/4] sm:aspect-[2/3] overflow-hidden bg-muted/40"
        aria-label={`Переглянути товар: ${product.name}`}
      >
        {!isImageLoaded && (
          <div className="absolute inset-0 skeleton-shimmer z-0" aria-hidden="true" />
        )}

        <Image
          key={product.mainImageUrl}
          src={failedImageUrl === product.mainImageUrl ? "/product-placeholder.svg" : product.mainImageUrl}
          alt={product.name}
          fill
          loading={priority ? "eager" : "lazy"}
          sizes="(min-width: 1280px) 286px, (min-width: 1024px) calc((100vw - 136px) / 4), (min-width: 768px) calc((100vw - 80px) / 3), (min-width: 640px) calc((100vw - 60px) / 2), calc((100vw - 44px) / 2)"
          onLoad={() => setLoadedImageUrl(product.mainImageUrl)}
          onError={() => {
            setFailedImageUrl(product.mainImageUrl)
            setLoadedImageUrl(product.mainImageUrl)
          }}
          className={`object-cover transition-all duration-700 ease-out group-hover:scale-105 ${
            isImageLoaded ? "opacity-100 scale-100 blur-0" : "opacity-0 scale-98 blur-[2px]"
          }`}
        />

        {/* Мягкая виньетка при наведении */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          aria-hidden="true"
        />

        <div className="absolute left-2.5 top-2.5 sm:left-3 sm:top-3 flex flex-col items-start gap-1">
          {isHit && <Badge className={badgeVariants.hit}>Хіт</Badge>}
          {formattedOldPrice && <Badge className={badgeVariants.sale}>{discountPercent > 0 ? `−${discountPercent}%` : "Знижка"}</Badge>}
          {product.badge && product.badge !== "sale" && !(isHit && product.badge === "hit") && (
            <Badge className={badgeVariants[product.badge]}>{badgeLabels[product.badge]}</Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-2.5 sm:p-4 lg:p-5">
        <h3 className="min-h-[2.6em] line-clamp-2 break-words font-medium text-[13px] sm:text-[14.5px] leading-snug text-foreground transition-colors group-hover/card:text-[#8C5E14] dark:group-hover/card:text-[#F3D078]">
          <Link
            href={`/product/${encodeURIComponent(product.slug)}`}
            className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            {product.name}
          </Link>
        </h3>

                {/* Выбор высоты: все варианты видны, переносятся на новую строку */}
        {heightOptions.length > 1 && (
          <div className="mt-1.5 sm:mt-2">
            <div className="flex flex-wrap items-center gap-1 py-0.5" role="group" aria-label="Вибір висоти">
              {heightOptions.map((variant) => (
                <button
                  key={variant.id}
                  type="button"
                  aria-pressed={variant.id === product.id}
                  aria-label={`Висота ${variant.height}${variant.stock <= 0 ? ", немає в наявності" : ""}`}
                  onClick={() => { setSelectedVariantId(variant.id); setIsAdded(false) }}
                  className={`min-h-6 shrink-0 whitespace-nowrap rounded-md sm:rounded-lg border px-1.5 sm:px-2 py-0.5 text-[10.5px] sm:text-[11.5px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    variant.id === product.id
                      ? "border-gold bg-gold/15 font-semibold text-foreground"
                      : "border-border bg-muted/40 text-muted-foreground hover:border-gold/50 hover:text-foreground"
                  }`}
                >
                  {variant.height}{variant.stock <= 0 && <span className="sr-only"> — немає в наявності</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Выбор цвета и опций: компактно под высотой */}
        {productOptions.length > 0 && (
          <div className="mt-1 sm:mt-1.5">
            <ProductOptionControls compact product={product} options={productOptions}
              onSelect={(option) => { setSelectedVariantId(option.id); setIsAdded(false) }} />
          </div>
        )}

        <div className="mt-auto flex flex-col pt-2 sm:pt-2.5">
          {/* Цена + Индикатор наличия в одной строке */}
          <div className="flex items-center justify-between gap-1">
            <div className="flex items-baseline gap-1.5 overflow-hidden">
              <p className="whitespace-nowrap text-[14px] sm:text-base font-bold sm:font-semibold tracking-tight text-foreground">
                {formattedPrice}
              </p>
              {formattedOldPrice && (
                <p className="whitespace-nowrap text-[10.5px] sm:text-xs text-muted-foreground line-through">
                  {formattedOldPrice}
                </p>
              )}
            </div>

            <div className="flex items-center gap-1 text-[10.5px] sm:text-[11px] text-muted-foreground shrink-0">
              <span
                className={`size-1.5 shrink-0 rounded-full ${
                  isOutOfStock
                    ? "bg-red-400"
                    : product.stock <= 5
                      ? "bg-amber-500"
                      : "bg-emerald-500/90"
                }`}
                aria-hidden="true"
              />
              <span className="hidden xs:inline sm:inline">
                {isOutOfStock ? "Немає" : "В наявності"}
              </span>
            </div>
          </div>

          {/* Основная кнопка добавления в корзину */}
          <Button
            className={`mt-2 sm:mt-2.5 h-auto min-h-7.5 sm:min-h-8.5 w-full whitespace-normal rounded-full border-0 px-2.5 py-1 text-center text-[10.5px] sm:text-xs font-semibold leading-tight tracking-wide uppercase transition-all duration-200 ${
              isAdded
                ? "bg-[#1B3527] text-white scale-[1.01]"
                : cartItem && !isOutOfStock
                  ? "bg-[#173628] text-[#FAF8F5] hover:bg-[#1F4735] ring-1 ring-[#D4AF37]/55 dark:bg-[#173326] dark:text-[#F3D078] dark:hover:bg-[#1F4533] active:scale-[0.98] shadow-xs"
                  : "bg-foreground text-background hover:bg-foreground/90 dark:bg-gradient-to-r dark:from-[#E5C158] dark:via-[#F3D078] dark:to-[#D4AF37] dark:text-[#14110C] dark:hover:brightness-105 active:scale-[0.98] shadow-xs"
            }`}
            disabled={isOutOfStock || isMaxQuantityReached}
            onClick={handleAddToCart}
          >
            {isOutOfStock
              ? "Немає в наявності"
              : isMaxQuantityReached
                ? "Максимум у кошику"
                : isAdded
                  ? "Додано ✓"
                  : cartItem
                    ? `У кошику (${cartItem.quantity}) · +1`
                    : "До кошика"}
          </Button>

          {/* Кнопка "Купити зараз" возвращена для ПК и планшетов (скрыта на мобильных) */}
          <Button
            type="button"
            variant="outline"
            className="mt-1.5 hidden sm:inline-flex h-auto min-h-8.5 w-full whitespace-normal rounded-full border-border/90 hover:border-[#D4AF37]/55 px-2.5 py-1 text-center text-xs font-semibold leading-tight uppercase tracking-wide"
            disabled={isOutOfStock || isMaxQuantityReached}
            onClick={handleBuyNow}
          >
            Купити зараз
          </Button>
        </div>
      </div>
    </article>
  )
}

export function ProductCardSkeleton() {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card/90 shadow-luxury">
      <Skeleton className="aspect-[3/4] sm:aspect-[2/3] w-full rounded-none" />

      <div className="flex flex-1 flex-col p-2.5 sm:p-4 lg:p-5">
        <div className="space-y-1.5">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>

        <div className="mt-auto flex flex-col pt-2.5">
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-3 w-12" />
          </div>
          <Skeleton className="mt-2 h-7.5 sm:h-8.5 w-full rounded-full" />
          <Skeleton className="mt-1.5 hidden sm:block h-8.5 w-full rounded-full" />
        </div>
      </div>
    </article>
  )
}
