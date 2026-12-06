"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { shopConfig } from "@/lib/config/shop"

interface HeroBannerSlide {
  id: string
  /** Слайд рекламує ялинки — показуємо лише коли shopConfig.seasonal.showTrees увімкнено */
  trees?: boolean
  href: string
  linkLabel: string
  desktop: {
    src: string
    alt: string
  }
  mobile: {
    src: string
    alt: string
  }
}

const lightBannerSlides: readonly HeroBannerSlide[] = [
  {
    id: "light-wreaths",
    href: "/catalog/rizdvyani-vinky",
    linkLabel: "Різдвяні вінки, що створюють настрій — переглянути вінки",
    desktop: {
      src: "https://pub-430d07276bf946138889609f9e67054c.r2.dev/images/hero/H02-Rizdviani-vinky-Cream-1440x540.webp",
      alt: "Різдвяні вінки, що створюють настрій — пишна лита хвоя та оксамитовий декор",
    },
    mobile: {
      src: "https://pub-430d07276bf946138889609f9e67054c.r2.dev/images/hero/M01-Vinky-Cream-430x680.webp",
      alt: "Різдвяні вінки, що створюють настрій — лита хвоя й оксамитовий декор",
    },
  },
  {
    id: "light-holiday-greeting",
    href: "/#catalog",
    linkLabel: "З прийдешніми святами та теплим Новим роком — до святкової колекції",
    desktop: {
      src: "https://pub-430d07276bf946138889609f9e67054c.r2.dev/images/hero/H05-Sviata-2027-Cream-1440x540%20(2).webp",
      alt: "З прийдешніми святами та теплим Новим роком — святкова колекція Jingle Decor",
    },
    mobile: {
      src: "https://pub-430d07276bf946138889609f9e67054c.r2.dev/images/hero/M06-Sviata-2027-Cream-430x680.webp",
      alt: "З прийдешніми святами та теплим Новим роком — святкова колекція Jingle Decor",
    },
  },
  {
    id: "light-quality-decor",
    href: "/catalog/yalynkovi-ihrashky",
    linkLabel: "Святковий декор та набори оксамитових кульок — перейти до каталогу",
    desktop: {
      src: "https://pub-430d07276bf946138889609f9e67054c.r2.dev/images/hero/H07-Yakisnyi-dekor-Cream-1440x540.webp",
      alt: "Святковий декор, який тішить роками — 100% лита хвоя без запаху та обсипання",
    },
    mobile: {
      src: "https://pub-430d07276bf946138889609f9e67054c.r2.dev/images/hero/M02-Oksamytovi-kulky-Cream-430x680.webp",
      alt: "Набори оксамитових ялинкових кульок у подарунковій коробці",
    },
  },
  {
    id: "light-led-garlands",
    href: "/catalog/garlands",
    linkLabel: "Світлодіодні гірлянди для теплої атмосфери — обрати гірлянду",
    desktop: {
      src: "https://pub-430d07276bf946138889609f9e67054c.r2.dev/images/hero/H08-Hirliandy-Cream-1440x540%20(1).webp",
      alt: "Світлодіодні гірлянди для теплої атмосфери — роса, штори та вогники",
    },
    mobile: {
      src: "https://pub-430d07276bf946138889609f9e67054c.r2.dev/images/hero/M04-Hirliandy-Emerald-430x680.webp",
      alt: "Світлодіодні гірлянди для теплої атмосфери — роса, штори та вогники",
    },
  },
]

const darkBannerSlides: readonly HeroBannerSlide[] = [
  {
    id: "dark-molded-trees",
    trees: true,
    href: "/catalog/lyti-yalynky",
    linkLabel: "Литі ялинки для казкового затишку — обрати ялинку",
    desktop: {
      src: "https://pub-430d07276bf946138889609f9e67054c.r2.dev/images/hero/h01_lyti_yalynky_emerald_1440x540_2x.webp",
      alt: "Литі ялинки для казкового затишку — 100% лита хвоя від українського виробника",
    },
    mobile: {
      src: "https://pub-430d07276bf946138889609f9e67054c.r2.dev/images/hero/M03-Lyti-yalynky-Emerald-430x680.webp",
      alt: "Литі ялинки для казкового затишку — 100% лита хвоя від виробника",
    },
  },
  {
    id: "dark-led-garlands",
    href: "/catalog/garlands",
    linkLabel: "Світлодіодні гірлянди для теплої атмосфери — обрати гірлянду",
    desktop: {
      src: "https://pub-430d07276bf946138889609f9e67054c.r2.dev/images/hero/H03-Hirliandy-Emerald-1440x540.webp",
      alt: "Світлодіодні гірлянди для теплої атмосфери — роса, штори та вогники",
    },
    mobile: {
      src: "https://pub-430d07276bf946138889609f9e67054c.r2.dev/images/hero/M04-Hirliandy-Emerald-430x680.webp",
      alt: "Світлодіодні гірлянди для теплої атмосфери — роса, штори та вогники",
    },
  },
  {
    id: "dark-holiday-greeting",
    href: "/#catalog",
    linkLabel: "З прийдешніми святами та теплим Новим роком — до святкової колекції",
    desktop: {
      src: "https://pub-430d07276bf946138889609f9e67054c.r2.dev/images/hero/H04-Sviata-2027-Emerald-1440x540%20(1).webp",
      alt: "З прийдешніми святами та теплим Новим роком — святкова колекція Jingle Decor",
    },
    mobile: {
      src: "https://pub-430d07276bf946138889609f9e67054c.r2.dev/images/hero/M05-Sviata-2027-Emerald-430x680.webp",
      alt: "З прийдешніми святами та теплим Новим роком — святкова колекція Jingle Decor",
    },
  },
  {
    id: "dark-complete-set",
    href: "/#catalog",
    linkLabel: "Святковий комплект та оксамитові кульки — зібрати комплект",
    desktop: {
      src: "https://pub-430d07276bf946138889609f9e67054c.r2.dev/images/hero/H06-Sviatkovyi-komplekt-Emerald-1440x540%20(1)-%D0%BF%D1%80%D0%B5%D0%BE%D0%B1%D1%80%D0%B0%D0%B7%D0%BE%D0%B2%D0%B0%D0%BD%D0%BE-%D0%B8%D0%B7-svg.webp",
      alt: "Зберіть ідеальну ялинку під ключ — лита ялинка, гірлянда-роса та оксамитові кульки",
    },
    mobile: {
      src: "https://pub-430d07276bf946138889609f9e67054c.r2.dev/images/hero/M03-Lyti-yalynky-Emerald-430x680.webp",
      alt: "Лита ялинка для святкового комплекту",
    },
  },
]

interface ThemeBannerCarouselProps {
  slides: readonly HeroBannerSlide[]
  variant: "light" | "dark"
}

function ThemeBannerCarousel({ slides, variant }: ThemeBannerCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const isLight = variant === "light"

  useEffect(() => {
    if (isPaused) return

    const timer = setInterval(() => {
      setCurrentSlide((previous) => (previous + 1) % slides.length)
    }, 6000)

    return () => clearInterval(timer)
  }, [isPaused, slides.length])

  const handlePrev = () => {
    setCurrentSlide((previous) =>
      previous === 0 ? slides.length - 1 : previous - 1
    )
  }

  const handleNext = () => {
    setCurrentSlide((previous) => (previous + 1) % slides.length)
  }

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className={
        isLight
          ? "relative w-full overflow-hidden bg-[#F6F1E7] aspect-[430/680] sm:aspect-[1440/540] dark:hidden"
          : "relative hidden w-full overflow-hidden bg-[#0B1511] aspect-[430/680] sm:aspect-[1440/540] dark:block"
      }
    >
      {slides.map((slide, index) => {
        const isActive = index === currentSlide

        return (
          <div
            key={slide.id}
            inert={!isActive}
            aria-hidden={!isActive}
            className={`absolute inset-0 transition-opacity duration-500 ease-out ${
              isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
            }`}
          >
            {/* Мобільна версія */}
            <Image
              src={slide.mobile.src}
              alt={slide.mobile.alt}
              fill
              loading={isActive ? "eager" : "lazy"}
              fetchPriority={isActive && index === 0 ? "high" : "auto"}
              sizes="(max-width: 639px) 100vw, 1px"
              className="object-fill sm:hidden"
            />
            {/* Десктопна версія */}
            <Image
              src={slide.desktop.src}
              alt={slide.desktop.alt}
              fill
              loading={isActive ? "eager" : "lazy"}
              fetchPriority={isActive && index === 0 ? "high" : "auto"}
              sizes="(min-width: 80rem) 80rem, (min-width: 640px) 100vw, 1px"
              className="hidden object-fill sm:block"
            />
            <Link
              href={slide.href}
              aria-label={slide.linkLabel}
              className={`absolute inset-0 z-10 cursor-pointer focus-visible:ring-2 focus-visible:ring-inset ${
                isLight
                  ? "focus-visible:ring-[#8C5E14]"
                  : "focus-visible:ring-[#F3D078]"
              }`}
            />
          </div>
        )
      })}

      {/* Кнопки керування та індикатори слайдів */}
      <div className="pointer-events-none absolute inset-0 z-20">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Попередній слайд"
          className={`pointer-events-auto absolute left-1.5 top-1/2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border shadow-md backdrop-blur-sm transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 sm:left-2.5 sm:size-9 ${
            isLight
              ? "border-[#181512]/15 bg-white/75 text-[#181512] hover:bg-white focus-visible:outline-[#181512]"
              : "border-white/20 bg-[#091511]/65 text-white hover:bg-[#091511]/90 focus-visible:outline-white"
          }`}
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleNext}
          aria-label="Наступний слайд"
          className={`pointer-events-auto absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border shadow-md backdrop-blur-sm transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 sm:right-2.5 sm:size-9 ${
            isLight
              ? "border-[#181512]/15 bg-white/75 text-[#181512] hover:bg-white focus-visible:outline-[#181512]"
              : "border-white/20 bg-[#091511]/65 text-white hover:bg-[#091511]/90 focus-visible:outline-white"
          }`}
        >
          <ChevronRight className="size-4" aria-hidden="true" />
        </button>

        <div
          className={`pointer-events-auto absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border px-2.5 py-1.5 shadow-md backdrop-blur-sm ${
            isLight
              ? "border-[#181512]/12 bg-white/80"
              : "border-white/15 bg-[#091511]/65"
          }`}
          role="tablist"
          aria-label="Слайди банера"
        >
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={index === currentSlide}
              aria-label={`Перейти до слайду ${index + 1}`}
              onClick={() => setCurrentSlide(index)}
              className={`relative h-1.5 rounded-full transition-all duration-300 cursor-pointer after:absolute after:-inset-2 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-4 sm:h-2 ${
                isLight
                  ? "focus-visible:outline-[#181512]"
                  : "focus-visible:outline-white"
              } ${
                index === currentSlide
                  ? isLight
                    ? "w-5 bg-[#8C5E14] sm:w-6"
                    : "w-5 bg-[#F3D078] sm:w-6"
                  : isLight
                    ? "w-1.5 bg-[#181512]/35 hover:bg-[#181512]/70 sm:w-2"
                    : "w-1.5 bg-white/55 hover:bg-white sm:w-2"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function visibleSlides(slides: readonly HeroBannerSlide[]) {
  return shopConfig.seasonal.showTrees ? slides : slides.filter((slide) => !slide.trees)
}

export function HeroBanner() {
  return (
    <section
      className="group/slider relative z-40 isolate mx-auto max-w-md overflow-hidden rounded-3xl border border-[#D4AF37]/30 bg-[#F6F1E7] shadow-luxury transition-colors duration-300 sm:max-w-none dark:border-[#D4AF37]/25 dark:bg-[#0B1511]"
      aria-label="Головний банер"
    >
      <ThemeBannerCarousel slides={visibleSlides(lightBannerSlides)} variant="light" />
      <ThemeBannerCarousel slides={visibleSlides(darkBannerSlides)} variant="dark" />
    </section>
  )
}
