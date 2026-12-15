import type { Metadata } from "next";
import Script from "next/script";
import { Cormorant_Garamond, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "./storefront.css";
import AdminOverlay from "@/components/AdminOverlay";
import { Providers } from "@/components/providers";
import StoreFooter from "@/components/StoreFooter";

const GTM_ID = "GTM-K6RQ2JWM";
const GOOGLE_ADS_ID = "AW-18632835915";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const displayFont = Cormorant_Garamond({
  variable: "--font-display",
  weight: ["500", "600"],
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.trendyjewellery.in"),
  title: "Trendy Jewellery | Fashion Jewellery Delivered Across India",
  description:
    "Shop hand-finished oxidised, kundan and stone fashion jewellery with secure payments and delivery across India.",
  applicationName: "Trendy Jewellery",
  openGraph: {
    type: "website",
    url: "https://www.trendyjewellery.in",
    siteName: "Trendy Jewellery",
    title: "Trendy Jewellery | Fashion Jewellery Delivered Across India",
    description: "Hand-finished oxidised, kundan and stone jewellery from Chas, Bokaro. Free delivery across India, 14-day returns.",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Trendy Jewellery",
    description: "Hand-finished oxidised, kundan and stone jewellery. Free delivery across India.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${displayFont.variable} h-full antialiased`}
    >
      <head>
        {/* Google Tag Manager (Google Ads conversion tracking) */}
        {/* Google Ads tag: remembers which ad a visitor came from so a later purchase can be credited to it */}
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`} strategy="afterInteractive" />
        <Script id="google-ads" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GOOGLE_ADS_ID}');`}</Script>
        <Script id="gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');`}
        </Script>
      </head>
      <body className="min-h-full flex flex-col">
        {/* Google Tag Manager (noscript) */}
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        <Providers>
          {children}
          <AdminOverlay />
          <StoreFooter />
        </Providers>
      </body>
    </html>
  );
}
