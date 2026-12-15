"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { Phone, PhoneCall, X } from "lucide-react"

import { shopConfig } from "@/lib/config/shop"
import { pushAnalyticsEvent } from "@/lib/analytics/data-layer"
import { cn } from "@/lib/utils"

function TelegramPaperPlaneIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .37z" />
    </svg>
  )
}

export function FloatingContactWidget() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const phone = shopConfig.contact.phone || "+380965844009"
  const cleanTelHref = `tel:${phone.replace(/[^+\d]/g, "")}`
  const telegramHref = shopConfig.contact.telegram || "https://t.me/trygdf"

  useEffect(() => {
    if (!isOpen) return

    closeButtonRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false)
        triggerRef.current?.focus()
      }
    }

    function handlePointerDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    document.addEventListener("mousedown", handlePointerDown)
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
      document.removeEventListener("mousedown", handlePointerDown)
    }
  }, [isOpen])

  if (pathname?.startsWith("/admin")) {
    return null
  }

  return (
       <div
      ref={containerRef}
      className="pointer-events-none fixed right-4 bottom-5 z-40 flex flex-col items-end sm:right-6 sm:bottom-6 md:max-[1025px]:right-2 md:max-[1025px]:bottom-2"
    >
      {/* Меню швидкого зв'язку в 1 тап (без форм і полів вводу) */}
      <div
        id="floating-contact-popover"
        role="dialog"
        aria-label="Швидкий зв'язок з магазином"
        inert={!isOpen}
        className={cn(
          "mb-3.5 w-72 origin-bottom-right rounded-3xl border border-[#D4AF37]/50 bg-card/98 p-4 text-card-foreground shadow-2xl backdrop-blur-md transition-all duration-200 ease-out dark:bg-[#0F1B15]/98",
          isOpen
            ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
            : "pointer-events-none translate-y-2 scale-95 opacity-0"
        )}
      >
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-border/70">
          <div>
            <p className="text-[10px] font-bold tracking-[0.16em] text-[#8C5E14] dark:text-[#F3D078] uppercase">
              Швидкий зв&apos;язок
            </p>
            <p className="text-sm font-semibold text-foreground">
              Потрібна консультація?
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={() => {
              setIsOpen(false)
              triggerRef.current?.focus()
            }}
            aria-label="Закрити меню"
            className="flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-3 flex flex-col gap-2.5">
          {/* Прямий дзвінок в 1 клік */}
          <a
            href={cleanTelHref}
            onClick={() => pushAnalyticsEvent("generate_lead", { contact_method: "phone", contact_location: "floating_widget" })}
            className="group/btn flex items-center gap-3 rounded-2xl border border-[#D4AF37]/50 bg-gradient-to-r from-[#D4AF37]/15 to-[#F3D078]/10 p-3 text-left transition-all duration-200 hover:border-[#D4AF37] hover:bg-[#D4AF37]/25 active:scale-[0.98] dark:from-[#D4AF37]/25 dark:to-[#F3D078]/15"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#D4AF37] via-[#F3D078] to-[#C99B2C] text-[#14110C] shadow-md transition-transform duration-200 group-hover/btn:scale-105">
              <PhoneCall className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <span className="block text-[11px] font-medium text-muted-foreground">
                Зателефонувати нам
              </span>
              <span className="block truncate text-[13px] font-bold tracking-tight text-foreground group-hover/btn:text-[#8C5E14] dark:group-hover/btn:text-[#F3D078]">
                {phone}
              </span>
            </div>
          </a>

          {/* Написати в Telegram з точною іконкою літачка */}
          {telegramHref && (
            <a
              href={telegramHref}
              onClick={() => pushAnalyticsEvent("generate_lead", { contact_method: "telegram", contact_location: "floating_widget" })}
              target="_blank"
              rel="noopener noreferrer"
              className="group/tg flex items-center gap-3 rounded-2xl border border-[#229ED9]/40 bg-[#229ED9]/10 p-3 text-left transition-all duration-200 hover:border-[#229ED9] hover:bg-[#229ED9]/20 active:scale-[0.98]"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#229ED9] text-white shadow-md transition-transform duration-200 group-hover/tg:scale-105">
                <TelegramPaperPlaneIcon className="size-6 text-white" />
              </span>
              <div className="min-w-0 flex-1">
                <span className="block text-[11px] font-medium text-muted-foreground">
                  Написати в Telegram
                </span>
                <span className="block truncate text-[13px] font-semibold text-foreground group-hover/tg:text-[#229ED9]">
                  @trygdf
                </span>
              </div>
            </a>
          )}
        </div>

        <p className="mt-3 text-center text-[10.5px] text-muted-foreground">
          {shopConfig.contact.hours}
        </p>
      </div>

      {/* Обертка плавающей кнопки с живой пульсацией */}
            <div className="pointer-events-auto relative flex items-center justify-center">
        {/* Мощные расходящиеся золотые волны (видны четко в светлой и темной теме) */}
        {!isOpen && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute size-14 md:max-[1025px]:hidden rounded-full bg-[#D4AF37]/50 animate-contact-wave-1 ring-2 ring-[#D4AF37]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute size-14 md:max-[1025px]:hidden rounded-full bg-[#F3D078]/40 animate-contact-wave-2 ring-1 ring-[#F3D078]"
            />
          </>
        )}

        {/* Сама кнопка вызова */}
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-controls="floating-contact-popover"
          aria-label={isOpen ? "Закрити вікно зв'язку" : "Зателефонувати або написати менеджеру"}
          className={cn(
            "relative z-10 flex size-14 md:max-[1025px]:size-11 items-center justify-center rounded-full bg-gradient-to-br from-[#E5C158] via-[#F3D078] to-[#C99B2C] text-[#14110C] shadow-[0_8px_25px_-2px_rgba(212,175,55,0.7)] outline-none transition-transform duration-200 hover:scale-110 active:scale-95 focus-visible:ring-2 focus-visible:ring-[#D4AF37]",
            !isOpen && "animate-contact-heartbeat md:max-[1025px]:animate-none"
          )}
        >
          {isOpen ? (
            <X className="size-6 transition-transform duration-200" aria-hidden="true" />
          ) : (
            <Phone className="size-6 transition-transform duration-200 group-hover:-rotate-12" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  )
}
