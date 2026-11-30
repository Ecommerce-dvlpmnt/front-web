import Script from "next/script"
import { Suspense } from "react"

import { PageViewTracker } from "@/components/analytics/PageViewTracker"

export function GoogleTag({ gtmId, ga4Id }: { gtmId?: string; ga4Id?: string }) {
  const containerId = /^GTM-[A-Z0-9]+$/i.test(gtmId?.trim() ?? "") ? gtmId!.trim() : null
  const measurementId = /^G-[A-Z0-9]+$/i.test(ga4Id?.trim() ?? "") ? ga4Id!.trim() : null

  if (!containerId && !measurementId) return null

  return (
    <>
      <Script id="google-tag-init" strategy="afterInteractive">
        {containerId
          ? `window.dataLayer = window.dataLayer || [];
window.dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});
window.__jingleGa4Configured = true;
window.dispatchEvent(new Event('google-tag-ready'));`
          : `window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function(){window.dataLayer.push(arguments);};
window.gtag('js', new Date());
window.gtag('config', '${measurementId}', { send_page_view: false });
window.__jingleGa4Configured = true;
window.dispatchEvent(new Event('google-tag-ready'));`}
      </Script>
      <Script
        id="google-tag-script"
        src={containerId
          ? `https://www.googletagmanager.com/gtm.js?id=${containerId}`
          : `https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      {containerId && <noscript><iframe src={`https://www.googletagmanager.com/ns.html?id=${containerId}`} height="0" width="0" style={{ display: "none", visibility: "hidden" }} title="Google Tag Manager" /></noscript>}
      <Suspense fallback={null}><PageViewTracker /></Suspense>
    </>
  )
}
