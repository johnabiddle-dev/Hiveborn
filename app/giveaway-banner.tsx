import Link from 'next/link';
import { CommunityGivingNote } from '@/app/community-giving';
import { GIVEAWAY_BANNER_DETAIL, GIVEAWAY_BANNER_LINK, GIVEAWAY_PATH } from '@/lib/giveaway';

/** Homepage link to the Christmas giveaway, with the shared proceeds note. */
export function GiveawayBanner() {
  return (
    <aside aria-label="Christmas giveaway" className="border-b border-[var(--hb-gold)]/45 bg-[#f6edd4]">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-1 px-6 py-3.5 text-center sm:py-4">
        <p className="text-sm leading-relaxed text-[var(--hb-ink)] sm:text-base">
          <Link
            href={GIVEAWAY_PATH}
            className="font-semibold text-[var(--hb-evergreen)] underline decoration-[var(--hb-gold)] decoration-2 underline-offset-4 hover:text-[var(--hb-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--hb-gold)]"
          >
            {GIVEAWAY_BANNER_LINK}
          </Link>
          <span className="text-zinc-700"> {GIVEAWAY_BANNER_DETAIL}</span>
        </p>
        <CommunityGivingNote className="text-center" />
      </div>
    </aside>
  );
}
