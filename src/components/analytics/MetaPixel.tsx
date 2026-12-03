import Script from "next/script"
import { Suspense } from "react"

import { MetaPageViewTracker } from "./MetaPageViewTracker"

export function MetaPixel({ pixelId }: { pixelId?: string }) {
  const id = pixelId?.trim()
  if (!id) return null

  return (
    <>
      <Script id="meta-pixel-init" strategy="afterInteractive">
        {`try {
  if (!window.fbq) {
    var fbq = function() { fbq.callMethod ? fbq.callMethod.apply(fbq, arguments) : fbq.queue.push(arguments); };
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = '2.0';
    window.fbq = fbq;
    window._fbq = fbq;
  }
  window.fbq('init', ${JSON.stringify(id)});
  window.fbq('track', 'PageView');
  window.__jingleMetaLastPageViewUrl = window.location.href;
} catch (e) {}`}
      </Script>
      <Script src="https://connect.facebook.net/en_US/fbevents.js" strategy="afterInteractive" />
      <Suspense fallback={null}><MetaPageViewTracker /></Suspense>
    </>
  )
}
