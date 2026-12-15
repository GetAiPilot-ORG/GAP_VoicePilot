import Script from "next/script";

const DEFAULT_GA_MEASUREMENT_ID = "G-3BH1PCW9CF";
const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;

export function resolveGaMeasurementId(): string | null {
  if (process.env.NODE_ENV !== "production") {
    return null;
  }

  const raw = (process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || DEFAULT_GA_MEASUREMENT_ID).trim();
  return GA_ID_PATTERN.test(raw) ? raw : null;
}

/**
 * Loads Google Analytics 4 (gtag.js) asynchronously after hydration so it never blocks
 * First Contentful Paint (FCP), Largest Contentful Paint (LCP), or causes layout shift (CLS).
 * Only activates in production builds so local development traffic never pollutes GA4 reports.
 */
export function GoogleAnalytics() {
  const measurementId = resolveGaMeasurementId();
  if (!measurementId) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${measurementId}', {
            anonymize_ip: true
          });
        `}
      </Script>
    </>
  );
}
