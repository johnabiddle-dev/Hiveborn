import type { ReactNode } from 'react';
import { ACTIVE_SEASON } from '@/lib/season';

/** Small divider under section headings: holly for Christmas, a honeycomb cell otherwise. */
export function HolidayRule({ light = false }: { light?: boolean }) {
  const line = light ? 'bg-[var(--hb-gold-soft)]/60' : 'bg-[var(--hb-gold)]';
  return (
    <div className="mt-3 flex items-center justify-center gap-3" aria-hidden="true">
      <span className={`h-px w-10 sm:w-16 ${line}`} />
      {ACTIVE_SEASON === 'christmas' ? (
        <svg viewBox="0 0 32 32" className="h-5 w-5">
          <path fill="#2f6b4a" d="M15 17c-1-4-5-7-10-7 1 2 0 4-2 5 3 0 4 2 4 4 2-1 5-1 8-2z" />
          <path fill="#2f6b4a" d="M17 17c1-4 5-7 10-7-1 2 0 4 2 5-3 0-4 2-4 4-2-1-5-1-8-2z" />
          <circle cx="13.5" cy="19" r="2.4" fill="var(--hb-red)" />
          <circle cx="18.5" cy="19" r="2.4" fill="var(--hb-red)" />
          <circle cx="16" cy="15.5" r="2.4" fill="#a8232f" />
        </svg>
      ) : (
        <svg viewBox="0 0 32 32" className="h-5 w-5">
          <path d="M16 4l10 6v12l-10 6-10-6V10z" fill="none" stroke="var(--hb-gold)" strokeWidth="2.5" />
          <path d="M16 11l4.5 2.6v5.2L16 21.4l-4.5-2.6v-5.2z" fill="var(--hb-gold)" />
        </svg>
      )}
      <span className={`h-px w-10 sm:w-16 ${line}`} />
    </div>
  );
}

export function SectionKicker({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return (
    <p
      className={`text-center text-[11px] font-semibold uppercase tracking-[0.22em] ${
        light ? 'text-[var(--hb-gold-soft)]' : 'text-[var(--hb-accent)]'
      }`}
    >
      {children}
    </p>
  );
}

export function HolidayHeading({
  id,
  children,
  kicker,
  light = false,
  className = '',
}: {
  id?: string;
  children: ReactNode;
  kicker?: ReactNode;
  light?: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      {kicker && <SectionKicker light={light}>{kicker}</SectionKicker>}
      <h2
        id={id}
        className={`font-display mt-2 text-balance text-center text-3xl font-semibold tracking-tight sm:text-5xl ${
          light ? 'text-[var(--hb-cream)]' : 'text-[var(--hb-evergreen)]'
        }`}
      >
        {children}
      </h2>
      <HolidayRule light={light} />
    </div>
  );
}
