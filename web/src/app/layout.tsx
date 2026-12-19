import { PostHogProvider } from "@/components/providers/posthog-provider"
import { ScrollReveal } from "@/components/site/scroll-reveal"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteHeader } from "@/components/site/site-header"
import { CartProvider } from "@/lib/cart-context"
import type { Metadata } from "next"
import { Geist_Mono, Hanken_Grotesk, Newsreader, Pinyon_Script } from "next/font/google"
import { type ReactNode, Suspense } from "react"
import "./globals.css"
import "./gallery-commerce.css"
import "./motion.css"

// the faces follow pear.no's (Flecha, GT Standard, GT Standard Mono), with free stand-ins that carry
// Vietnamese: a sharp, high-contrast serif for titles, a grotesk for text, a mono for labels and buttons
const display = Newsreader({
  variable: "--font-display",
  subsets: ["latin", "vietnamese"],
  axes: ["opsz"],
  style: ["normal", "italic"],
})
const body = Hanken_Grotesk({ variable: "--font-body", subsets: ["latin", "vietnamese"] })
const mono = Geist_Mono({ variable: "--font-label", subsets: ["latin", "vietnamese"] })
// and a copperplate script for the odd word set by hand, like pear.no's "signing"
const script = Pinyon_Script({
  variable: "--font-script",
  subsets: ["latin", "vietnamese"],
  weight: "400",
})

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sota-museum.vercel.app"

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Sota · Space of the Art", template: "%s · Sota" },
  description:
    "Một lối vào chung cho cụm bảo tàng Smithsonian: hiện vật, triển lãm, đặt vé, phòng trưng bày 3D và quà lưu niệm.",
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "Sota · Space of the Art",
    title: "Sota · Space of the Art",
    description:
      "Khám phá sáu bảo tàng Smithsonian: hiện vật 3D, lịch tham quan, đặt vé điện tử và cửa hàng lưu niệm chính thức.",
    images: [
      {
        url: "/fossil-hall.webp",
        width: 800,
        height: 530,
        alt: "Phòng trưng bày hóa thạch tại Smithsonian · Sota",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sota · Space of the Art",
    description: "Nền tảng khám phá sáu bảo tàng Smithsonian: hiện vật 3D, đặt vé và quà lưu niệm.",
    images: ["/fossil-hall.webp"],
  },
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="vi"
      className={`${display.variable} ${body.variable} ${mono.variable} ${script.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col relative selection:bg-foreground selection:text-background">
        <PostHogProvider>
          <CartProvider>
            <a href="#main-content" className="sota-skip sr-only focus:not-sr-only focus:fixed">
              Đến nội dung chính
            </a>
            <Suspense>
              <SiteHeader />
            </Suspense>
            <main id="main-content" tabIndex={-1} className="flex-1 bg-white">
              {children}
            </main>
            <Suspense>
              <SiteFooter />
            </Suspense>
            <ScrollReveal />
          </CartProvider>
        </PostHogProvider>
      </body>
    </html>
  )
}
