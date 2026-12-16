import type { Metadata } from 'next';
import Image from 'next/image';
import { CommunityGivingNote } from '@/app/community-giving';
import { HolidayRule, SectionKicker } from '@/app/holiday-mark';
import { GiveawayForm } from '@/app/giveaway/giveaway-form';
import {
  GIVEAWAY_CLOSED_MESSAGE,
  GIVEAWAY_HEADING,
  GIVEAWAY_INTRO,
  GIVEAWAY_PATH,
  GIVEAWAY_RULES,
  giveawayEntriesOpen,
} from '@/lib/giveaway';

const title = 'Win a 10 oz honey gift set | Hiveborn';
const description =
  'Enter to win one 10 oz Hiveborn raw honey gift set. No purchase necessary. Open to Virginia residents 18 and older. Form entries stay open through December 31, 2026 at 11:59 PM ET. One winner drawn Thursday, December 31, 2026 at 8 PM ET.';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: GIVEAWAY_PATH },
  openGraph: {
    type: 'website',
    siteName: 'Hiveborn',
    url: GIVEAWAY_PATH,
    title,
    description,
    images: [
      {
        url: '/images/hero-8oz-square.jpg',
        alt: 'Hiveborn 10 oz honey gift set in a gift bag with a wooden dipper',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/images/hero-8oz-square.jpg'],
  },
};

export default function GiveawayPage() {
  const open = giveawayEntriesOpen();

  return (
    <main className="bg-[var(--hb-cream)]">
      <div className="mx-auto grid max-w-5xl items-start gap-10 px-6 py-12 md:grid-cols-2 sm:py-16">
        <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-[1.75rem] bg-[var(--hb-paper)] shadow-[0_20px_40px_-28px_rgba(23,58,43,0.55)] ring-1 ring-[var(--hb-gold)]/30">
          <Image
            src="/images/hero-8oz-square.jpg"
            alt="Hiveborn 10 oz honey gift set: a mason jar of raw honey in a gold gift bag with a wooden dipper"
            fill
            priority
            sizes="(min-width: 768px) 448px, 100vw"
            className="object-cover"
          />
        </div>
        <div>
          <SectionKicker>Christmas giveaway</SectionKicker>
          <h1 className="font-display mt-2 text-balance text-center text-4xl font-semibold tracking-tight text-[var(--hb-evergreen)] sm:text-5xl">
            {GIVEAWAY_HEADING}
          </h1>
          <HolidayRule />
          <p className="mx-auto mt-4 max-w-xl text-center text-base leading-relaxed text-zinc-700 sm:text-lg">
            {GIVEAWAY_INTRO}
          </p>
          <CommunityGivingNote className="mx-auto mt-4 max-w-xl text-center" />
          {open ? (
            <GiveawayForm />
          ) : (
            <p className="mt-8 rounded-[1.5rem] bg-white p-6 text-center leading-relaxed text-zinc-700 ring-1 ring-[var(--hb-gold)]/30" role="status">
              {GIVEAWAY_CLOSED_MESSAGE}
            </p>
          )}
        </div>
      </div>

      <section aria-labelledby="giveaway-rules" className="mx-auto max-w-3xl px-6 pb-16 sm:pb-24">
        <h2 id="giveaway-rules" className="font-display text-center text-3xl font-semibold tracking-tight text-[var(--hb-evergreen)]">
          Rules
        </h2>
        <ul className="mt-6 space-y-3 rounded-[1.5rem] bg-white p-6 ring-1 ring-[var(--hb-gold)]/30 sm:p-8">
          {GIVEAWAY_RULES.map((rule) => (
            <li key={rule} className="leading-relaxed text-zinc-700">
              {rule}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
