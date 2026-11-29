import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { OrderContactBanner, StickyMobilePickupBar } from "@/app/order-contact-banner";
import { PreferredSourceButton } from "@/app/preferred-source-button";
import { SocialLinks } from "@/app/social-links";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_TEL, COPY } from "@/lib/copy";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: COPY.metaTitle,
  description: COPY.metaDescription,
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#fbf6ee] text-[#1c1917] pb-12 md:pb-0">
        <nav className="border-b border-[#b0893e] bg-[#1c3a2e] text-[#fbf6ee]">
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 min-w-0">
              <img
                src="/images/logo.jpg"
                alt="Hiveborn"
                className="h-8 w-auto shrink-0"
              />
              <span className="font-semibold tracking-tighter text-2xl hidden sm:inline">Hiveborn</span>
            </Link>
            <div className="flex items-center gap-4 sm:gap-6 text-sm shrink-0">
              <Link href="/#products" className="hover:underline">Shop</Link>
              <Link href="/cart" className="hover:underline">Cart</Link>
              <span className="flex items-center gap-4 hidden sm:flex text-sm">
                <SocialLinks />
              </span>
            </div>
          </div>
        </nav>
        <OrderContactBanner />
        {children}
        <Analytics />
        <StickyMobilePickupBar />
        <footer className="border-t border-[#b0893e] mt-auto bg-[#1c3a2e] py-8 text-xs text-[#f4efe4]">
          <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              {COPY.footerPickup}{' '}
              <a href={`tel:${CONTACT_PHONE_TEL}`} className="hover:underline">{CONTACT_PHONE}</a>
              {' · '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="hover:underline">{CONTACT_EMAIL}</a>
              <div className="mt-1">{COPY.footerHoney}</div>
            </div>
            <div className="flex flex-col items-start sm:items-end gap-3">
              <div className="rounded-xl bg-white px-3 py-2 text-zinc-800">
                <PreferredSourceButton />
              </div>
              <span className="flex items-center gap-4">
                <SocialLinks />
              </span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
