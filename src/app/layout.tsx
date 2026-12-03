import type { Metadata } from "next";
import { Suspense } from "react";
import { Manrope, Onest } from "next/font/google";

import { Footer } from "@/components/layout/Footer";
import { FloatingContactWidget } from "@/components/layout/FloatingContactWidget";
import { Header } from "@/components/layout/Header";
import { FrostTexture } from "@/components/ambient/FrostTexture";
import { WinterSnow } from "@/components/ambient/WinterSnow";
import { SmoothScroll } from "@/components/ambient/SmoothScroll";
import { GoogleTag } from "@/components/analytics/GoogleTag";
import { MetaPixel } from "@/components/analytics/MetaPixel";
import { CartProvider } from "@/components/cart/CartContext";
import { ReferralCapture } from "@/components/referral/ReferralCapture";
import { buildCategoryTree, getCategories } from "@/lib/api/categories";
import { getSiteOrigin } from "@/lib/config/site";

import "./globals.css";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";

const fontSans = Manrope({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans-loaded",
  display: "swap",
});

const fontHeading = Onest({
  subsets: ["latin", "cyrillic", "cyrillic-ext"],
  weight: ["500", "600", "700"],
  variable: "--font-heading-loaded",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteOrigin()),
  openGraph: { siteName: "Jingle Decor", locale: "uk_UA", type: "website", images: [`${getSiteOrigin()}/og`] },
  twitter: { card: "summary_large_image", images: [`${getSiteOrigin()}/og`] },
  title: "Jingle Decor — литі ялинки та святковий декор",
  description: "Штучні литі ялинки, різдвяні вінки та хвойні гірлянди від українського бренду Jingle Decor.",
  verification: {
    google: "tPPCgIQXOn90KqtTyOWijD8BJbErg1Pj-kNWpFqty4",
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const categories = await getCategories({ onlyActive: true })
    .then(buildCategoryTree)
    .catch(() => [])

  return (
    <html
      lang="uk"
      className={`dark h-full antialiased ${fontSans.variable} ${fontHeading.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: 'try{document.documentElement.classList.toggle("dark",localStorage.getItem("theme")!=="light")}catch(e){}' }} />
      </head>
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        <GoogleTag gtmId={process.env.NEXT_PUBLIC_GTM_ID} ga4Id={process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID} />
        <MetaPixel pixelId={process.env.NEXT_PUBLIC_META_PIXEL_ID} />
        <Suspense fallback={null}>
          <ReferralCapture />
        </Suspense>
        <SmoothScroll />
        <FrostTexture />
        <WinterSnow />
        <CartProvider>
          <Header categories={categories} />
          <main className="flex-1">{children}</main>
          <Footer />
          <FloatingContactWidget />
        </CartProvider>
      </body>
    </html>
  );
}
