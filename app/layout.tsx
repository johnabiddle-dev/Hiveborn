import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { OrderContactBanner, StickyMobilePickupBar } from "@/app/order-contact-banner";
import { PreferredSourceButton } from "@/app/preferred-source-button";
import { SocialLinks } from "@/app/social-links";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_TEL, COPY, RETURNS_PATH } from "@/lib/copy";
import { GIVEAWAY_PATH } from "@/lib/giveaway";
import { SOCIAL_LINKS } from "@/lib/social";
import { ACTIVE_SEASON, THEME } from "@/lib/season";
import { SITE_URL } from "@/lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "opsz"],
});

const ogImage = ACTIVE_SEASON === "christmas" ? "/images/season-christmas-hero-og.jpg" : "/images/season-evergreen-hero-og.jpg";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${COPY.metaTitle} | ${THEME.seoTitle}`,
  description: COPY.metaDescription,
  alternates: { canonical: "/" },
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    type: "website",
    siteName: "Hiveborn",
    url: "/",
    title: `${COPY.metaTitle} | ${THEME.seoTitle}`,
    description: `${THEME.heroSub} ${THEME.heroGiftLine}`,
    images: [{ url: ogImage, width: 1200, height: 675, alt: "Hiveborn beehives in the Shenandoah Valley" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${COPY.metaTitle} | ${THEME.seoTitle}`,
    description: `${THEME.heroSub} ${THEME.heroGiftLine}`,
    images: [ogImage],
  },
};

export const viewport: Viewport = {
  themeColor: ACTIVE_SEASON === "christmas" ? "#173a2b" : "#1f241c",
};

const businessJsonLd = {
  "@context": "https://schema.org",
  "@type": "Store",
  name: "Hiveborn",
  url: SITE_URL,
  logo: `${SITE_URL}/images/logo.jpg`,
  image: `${SITE_URL}${ogImage}`,
  description: "Raw, unfiltered honey hand-harvested from our hives in New Market, Virginia.",
  telephone: `+1-${CONTACT_PHONE}`,
  email: CONTACT_EMAIL,
  address: {
    "@type": "PostalAddress",
    addressLocality: "New Market",
    addressRegion: "VA",
    addressCountry: "US",
  },
  areaServed: { "@type": "State", name: "Virginia" },
  sameAs: SOCIAL_LINKS.map((link) => link.href),
  hasMerchantReturnPolicy: {
    "@type": "MerchantReturnPolicy",
    name: "Hiveborn returns policy",
    url: `${SITE_URL}${RETURNS_PATH}`,
    merchantReturnLink: `${SITE_URL}${RETURNS_PATH}`,
    applicableCountry: "US",
    returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
  },
};

const NAV_LINKS = [
  { href: "/#products", label: "Shop" },
  ...(THEME.showGiftGuide ? [{ href: "/#gift-guide", label: "Gift Guide" }] : []),
  { href: "/gallery", label: "Gallery" },
  { href: GIVEAWAY_PATH, label: "Giveaway" },
  { href: "/#story", label: "Our Story" },
  { href: "/#pickup-shipping", label: "Pickup & Shipping" },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-season={ACTIVE_SEASON}
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-[var(--hb-cream)] text-[#1c1917] pb-12 md:pb-0">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd) }}
        />
        {ACTIVE_SEASON === "christmas" && (
          <div className="hb-ribbon" aria-hidden="true" />
        )}
        <nav className="hb-band border-b border-[var(--hb-gold)]/60">
          <div className="max-w-6xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-4">
            <Link href="/" className="flex items-center gap-2.5 min-w-0">
              <img
                src="/images/logo.jpg"
                alt="Hiveborn"
                width={662}
                height={760}
                className="h-9 w-auto shrink-0 rounded-md"
              />
              <span className="font-display font-semibold tracking-tight text-xl sm:text-2xl max-[380px]:hidden">Hiveborn</span>
            </Link>
            <div className="flex items-center gap-3 text-sm shrink-0 sm:gap-5">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`whitespace-nowrap hover:text-[var(--hb-gold-soft)] ${
                    link.label === "Shop" || link.label === "Gallery"
                      ? ""
                      : link.label === "Giveaway"
                        ? "hidden sm:inline"
                        : "hidden lg:inline"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/cart"
                className="rounded-full border border-[var(--hb-gold)]/70 px-4 py-1.5 font-medium hover:bg-white/10"
              >
                Cart
              </Link>
            </div>
          </div>
        </nav>
        <OrderContactBanner />
        {children}
        <Analytics />
        <StickyMobilePickupBar />
        <footer className="hb-band mt-auto border-t border-[var(--hb-gold)]/60">
          <div className="max-w-6xl mx-auto px-6 py-12 grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-3">
                <img src="/images/logo.jpg" alt="" width={662} height={760} className="h-12 w-auto rounded-lg" />
                <span className="font-display text-3xl font-semibold tracking-tight">Hiveborn</span>
              </div>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#e9e2d3]">
                Raw, unfiltered honey from our family’s hives in New Market, Virginia. Hand-harvested and jarred for gifting.
              </p>
              <p className="mt-4 flex gap-4">
                <Link href="/gallery" className="text-sm underline underline-offset-4 hover:text-white">
                  Gallery
                </Link>
                <Link href={GIVEAWAY_PATH} className="text-sm underline underline-offset-4 hover:text-white">
                  Giveaway
                </Link>
              </p>
            </div>
            <div className="text-sm text-[#e9e2d3]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--hb-gold-soft)]">Order & questions</p>
              <p className="mt-3 leading-relaxed">{COPY.footerPickup}</p>
              <p className="mt-2">
                <a href={`tel:${CONTACT_PHONE_TEL}`} className="underline underline-offset-4 hover:text-white">{CONTACT_PHONE}</a>
              </p>
              <p className="mt-1 break-all">
                <a href={`mailto:${CONTACT_EMAIL}`} className="underline underline-offset-4 hover:text-white">{CONTACT_EMAIL}</a>
              </p>
              <p className="mt-2 text-xs text-[#cfc6b4]">{COPY.footerHoney}</p>
              <p className="mt-3">
                <Link href={RETURNS_PATH} className="underline underline-offset-4 hover:text-white">
                  Returns policy
                </Link>
              </p>
            </div>
            <div className="text-sm text-[#e9e2d3]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--hb-gold-soft)]">Follow the hives</p>
              <span className="mt-3 flex flex-col gap-2">
                <SocialLinks />
              </span>
              <div className="mt-5 inline-block rounded-xl bg-white px-3 py-2 text-zinc-800">
                <PreferredSourceButton />
              </div>
            </div>
          </div>
          <div className="border-t border-white/10">
            <div className="max-w-6xl mx-auto flex flex-wrap items-center gap-x-3 gap-y-2 px-6 py-4 text-xs text-[#cfc6b4]">
              <span>© {new Date().getFullYear()} Hiveborn LLC · New Market, Virginia</span>
              <Link href={RETURNS_PATH} className="underline underline-offset-4 hover:text-white">
                Returns policy
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
