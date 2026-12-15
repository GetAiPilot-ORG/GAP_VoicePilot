import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Geist, Instrument_Serif } from "next/font/google";
import { cn } from "@/lib/utils";
import { DemoModalProvider } from "@/components/demo/GetDemoContext";
import MaintenanceGuard from "@/components/MaintenanceGuard";
import { GoogleAnalytics } from "@/components/seo/GoogleAnalytics";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  buildOrganizationSchema,
  buildSoftwareApplicationSchema,
  getCanonicalSiteUrl,
  SITE_NAME,
} from "@/lib/seo";
import { fetchPublishedPlansForSeo } from "@/lib/seoPlans";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-display",
  weight: "400",
  display: "swap",
});

const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
});

const arrayFont = localFont({
  src: "./fonts/Array-Regular.otf",
  variable: "--font-array",
  display: "swap",
});

const siteUrl = getCanonicalSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "GAP VoicePilot — AI Phone Agents for Hindi, English & Hinglish Calls",
    template: "%s | GAP VoicePilot",
  },
  description:
    "Launch realtime AI phone agents for sales qualification, appointment booking, customer support, and automated outbound campaigns in natural Hindi, English, and Hinglish.",
  applicationName: SITE_NAME,
  keywords: [
    "AI voice agents India",
    "AI calling agent",
    "Hinglish AI phone agent",
    "Hindi AI voice bot",
    "automated sales calling AI",
    "GAP VoicePilot",
    "AI telephony platform",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/",
    siteName: SITE_NAME,
    title: "GAP VoicePilot — AI Phone Agents for Hindi, English & Hinglish Calls",
    description:
      "Build and deploy realtime AI phone agents for sales calls, support follow-ups, and automated campaigns in Hindi, English, and Hinglish.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "GAP VoicePilot — AI Phone Agents for Hindi, English & Hinglish Calls",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "GAP VoicePilot — AI Phone Agents for Hindi, English & Hinglish Calls",
    description:
      "Build and deploy realtime AI phone agents for sales calls, support follow-ups, and automated campaigns in Hindi, English, and Hinglish.",
    images: ["/opengraph-image"],
  },
  verification: {
    google: "CYgJs_5hd_s30Tytwu5gl_qKfXHENkclgWMSNF8KVSw",
  },
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png" },
      { url: "/favicon.png", type: "image/png" },
    ],
    apple: "/apple-icon.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const publishedPlans = await fetchPublishedPlansForSeo();
  const globalSchemas = [
    buildOrganizationSchema(siteUrl),
    buildSoftwareApplicationSchema(siteUrl, publishedPlans),
  ];

  return (
    <html
      lang="en"
      className={cn("font-sans", geist.variable, instrumentSerif.variable, arrayFont.variable)}
      suppressHydrationWarning
    >
      <head>
        <JsonLd data={globalSchemas} />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
                navigator.serviceWorker.getRegistrations().then(function(registrations) {
                  for (let registration of registrations) {
                    registration.unregister();
                  }
                });
              }
            `,
          }}
        />
      </head>
      <body
        className={`${geist.className} ${geistMono.variable} ${arrayFont.variable} font-sans font-normal bg-white text-black min-h-screen antialiased`}
        suppressHydrationWarning
      >
        <DemoModalProvider>
          <MaintenanceGuard productKey="voice_pilot">
            {children}
          </MaintenanceGuard>
        </DemoModalProvider>
        <GoogleAnalytics />
      </body>
    </html>
  );
}
