import type { Metadata } from 'next';
import Link from 'next/link';
import { Gift } from 'lucide-react';
import { GalleryGrid } from '@/app/gallery/gallery-grid';
import { HolidayRule, SectionKicker } from '@/app/holiday-mark';
import { SocialLinks } from '@/app/social-links';
import { ALBUM, GALLERY_COPY, GALLERY_OG, GALLERY_SHOP_HREF, GALLERY_SHOP_LABEL } from '@/lib/album';
import { ACTIVE_SEASON } from '@/lib/season';
import { SITE_URL } from '@/lib/site';

const copy = GALLERY_COPY[ACTIVE_SEASON];
const title = 'From the hives | Hiveborn';

export const metadata: Metadata = {
  title: { absolute: title },
  description: copy.description,
  alternates: { canonical: '/gallery' },
  openGraph: {
    type: 'website',
    siteName: 'Hiveborn',
    url: '/gallery',
    title,
    description: copy.description,
    images: [{ url: GALLERY_OG.src, width: GALLERY_OG.width, height: GALLERY_OG.height, alt: GALLERY_OG.alt }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description: copy.description,
    images: [GALLERY_OG.src],
  },
};

export default function GalleryPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ImageGallery',
    name: copy.heading,
    description: copy.description,
    url: `${SITE_URL}/gallery`,
    image: ALBUM.map((photo) => `${SITE_URL}${photo.src}`),
  };

  return (
    <main className="bg-[var(--hb-cream)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="mx-auto max-w-6xl px-6 pb-4 pt-14 sm:pt-20">
        <div>
          <SectionKicker>{copy.kicker}</SectionKicker>
          <h1 className="font-display mt-2 text-balance text-center text-4xl font-semibold tracking-tight text-[var(--hb-evergreen)] sm:text-6xl">
            {copy.heading}
          </h1>
          <HolidayRule />
        </div>
        <p className="mx-auto mt-6 max-w-xl text-center text-base leading-relaxed text-zinc-700 sm:text-lg">
          {copy.intro}
        </p>
        <div className="mt-8 flex flex-col items-center gap-5">
          <Link
            href={GALLERY_SHOP_HREF}
            className="hb-btn-gold inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-8 py-3.5 font-semibold shadow-lg shadow-[rgba(23,58,43,0.15)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hb-evergreen)]"
          >
            <Gift size={18} aria-hidden="true" />
            {GALLERY_SHOP_LABEL}
          </Link>
          <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-sm">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--hb-accent)]">
              Follow the hives
            </span>
            <span className="inline-flex flex-wrap justify-center gap-x-4 font-medium text-[var(--hb-evergreen)]">
              <SocialLinks />
            </span>
          </p>
        </div>
      </section>
      <GalleryGrid />
    </main>
  );
}
