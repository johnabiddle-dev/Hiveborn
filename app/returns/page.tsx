import type { Metadata } from 'next';
import Link from 'next/link';
import { HolidayRule, SectionKicker } from '@/app/holiday-mark';
import { COPY, RETURNS_PATH } from '@/lib/copy';
import { withPickupCopyLinks } from '@/lib/pickup-maps-link';
import { ACTIVE_SEASON } from '@/lib/season';
import { SITE_URL } from '@/lib/site';

const title = 'Returns policy | Hiveborn';
const ogImage =
  ACTIVE_SEASON === 'christmas' ? '/images/season-christmas-hero-og.jpg' : '/images/season-evergreen-hero-og.jpg';

export const metadata: Metadata = {
  title: { absolute: title },
  description: COPY.returnsMetaDescription,
  alternates: { canonical: RETURNS_PATH },
  openGraph: {
    type: 'website',
    siteName: 'Hiveborn',
    url: RETURNS_PATH,
    title,
    description: COPY.returnsMetaDescription,
    images: [{ url: ogImage, width: 1200, height: 675, alt: 'Hiveborn beehives in the Shenandoah Valley' }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description: COPY.returnsMetaDescription,
    images: [ogImage],
  },
};

const returnPolicyJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'MerchantReturnPolicy',
  name: 'Hiveborn returns policy',
  url: `${SITE_URL}${RETURNS_PATH}`,
  merchantReturnLink: `${SITE_URL}${RETURNS_PATH}`,
  applicableCountry: 'US',
  returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
  inStoreReturnsOffered: false,
};

export default function ReturnsPage() {
  return (
    <main className="bg-[var(--hb-cream)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(returnPolicyJsonLd) }} />
      <article className="mx-auto max-w-3xl px-6 pb-16 pt-8 sm:pb-24 sm:pt-20">
        <SectionKicker>{COPY.returnsKicker}</SectionKicker>
        <h1 className="font-display mt-2 text-balance text-center text-4xl font-semibold tracking-tight text-[var(--hb-evergreen)] sm:text-5xl">
          {COPY.returnsHeading}
        </h1>
        <HolidayRule />
        <p className="mx-auto mt-4 max-w-xl text-center text-base leading-relaxed text-zinc-700 sm:mt-6 sm:text-lg">
          {COPY.returnsIntro}
        </p>
        <div className="mt-8 grid gap-4 sm:mt-10 sm:gap-5">
          <section className="rounded-[1.5rem] bg-white p-6 ring-1 ring-[var(--hb-gold)]/30 sm:p-8">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--hb-evergreen)] sm:text-3xl">
              {COPY.returnsNoReturnsHeading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-zinc-700 sm:text-lg">{COPY.returnsNoReturns}</p>
          </section>
          <section className="rounded-[1.5rem] bg-white p-6 ring-1 ring-[var(--hb-gold)]/30 sm:p-8">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[var(--hb-evergreen)] sm:text-3xl">
              {COPY.returnsDamagedHeading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-zinc-700 sm:text-lg">{COPY.returnsDamaged}</p>
            <p className="mt-3 text-base leading-relaxed text-zinc-700 sm:text-lg [&_a]:font-medium [&_a]:break-words [&_a]:text-[var(--hb-evergreen)] [&_a]:decoration-[var(--hb-gold)] [&_a]:decoration-2 [&_a]:underline-offset-4 [&_a[href^='tel:']]:whitespace-nowrap">
              {withPickupCopyLinks(COPY.returnsDamagedContact)}
            </p>
          </section>
        </div>
        <p className="mt-10 text-center text-sm text-zinc-700">
          <Link
            href="/#products"
            className="font-medium text-[var(--hb-evergreen)] underline decoration-[var(--hb-gold)] decoration-2 underline-offset-4 hover:text-[var(--hb-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--hb-gold)]"
          >
            Shop the honey
          </Link>
          <span aria-hidden="true"> · </span>
          <Link
            href="/#pickup-shipping"
            className="font-medium text-[var(--hb-evergreen)] underline decoration-[var(--hb-gold)] decoration-2 underline-offset-4 hover:text-[var(--hb-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--hb-gold)]"
          >
            Pickup & shipping
          </Link>
        </p>
      </article>
    </main>
  );
}
