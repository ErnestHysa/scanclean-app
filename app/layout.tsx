import type { Metadata, Viewport } from "next"
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google"
import "./globals.css"

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  display: "swap",
})

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
})

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
}

export const metadata: Metadata = {
  title: "ScanClean - Healthy Grocery Scanner",
  description:
    "Instantly identify additives, hidden sugars, and ultra-processed ingredients in your groceries. Make healthier choices in seconds.",
  keywords: [
    "grocery scanner",
    "food scanner",
    "healthy eating",
    "additive detector",
    "barcode scanner",
    "food ingredients",
    "clean eating",
    "healthy groceries",
  ],
  authors: [{ name: "ScanClean" }],
  creator: "ScanClean",
  publisher: "ScanClean",
  applicationName: "ScanClean",
  generator: "Next.js",
  referrer: "origin-when-cross-origin",
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || "https://scanclean.app"),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    title: "ScanClean - Healthy Grocery Scanner",
    description:
      "Instantly identify additives, hidden sugars, and ultra-processed ingredients in your groceries.",
    siteName: "ScanClean",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "ScanClean - Healthy Grocery Scanner",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ScanClean - Healthy Grocery Scanner",
    description:
      "Instantly identify additives, hidden sugars, and ultra-processed ingredients in your groceries.",
    images: ["/og-image.png"],
    creator: "@scanclean",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "ScanClean",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} font-sans`}
      >
        {children}
      </body>
    </html>
  )
}
