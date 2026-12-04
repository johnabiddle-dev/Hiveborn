'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { HolidayHeading } from '@/app/holiday-mark';
import {
  HIVE_ACTION_HEADING,
  HIVE_ACTION_KICKER,
  HIVE_ACTION_LINKS,
  HIVE_ACTION_PREFERRED_SOURCE,
  HIVE_ACTION_SUBLINE,
} from '@/lib/hive-action';
import { ACTIVE_SEASON } from '@/lib/season';
import {
  FALLBACK_SHORTS,
  REEL_LIMIT,
  displayShortTitle,
  formatShortDate,
  type HiveShort,
} from '@/lib/youtube-feed';

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function SocialGlyph({ id }: { id: (typeof HIVE_ACTION_LINKS)[number]['id'] }) {
  const common = {
    viewBox: '0 0 24 24',
    'aria-hidden': true as const,
    className: 'h-5 w-5',
    fill: 'currentColor',
  };

  if (id === 'youtube') {
    return (
      <svg {...common} className="h-6 w-6">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    );
  }

  if (id === 'instagram') {
    return (
      <svg {...common}>
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function PlayGlyph() {
  return (
    <span className="hb-play" aria-hidden="true">
      <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor">
        <path d="M8 5.14v13.72a1 1 0 0 0 1.54.84l10.14-6.86a1 1 0 0 0 0-1.68L9.54 4.3A1 1 0 0 0 8 5.14z" />
      </svg>
    </span>
  );
}

function Chevron({ direction }: { direction: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2">
      {direction === 'left' ? <path d="M14.5 5.5 8 12l6.5 6.5" /> : <path d="M9.5 5.5 16 12l-6.5 6.5" />}
    </svg>
  );
}

function ReelCard({
  video,
  active,
  onPlay,
  onClose,
  onArrow,
}: {
  video: HiveShort;
  active: boolean;
  onPlay: () => void;
  onClose: () => void;
  onArrow: (direction: -1 | 1) => void;
}) {
  const playRef = useRef<HTMLAnchorElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const wasActive = useRef(false);
  const [poster, setPoster] = useState(video.thumbnailUrl);
  const posted = formatShortDate(video.published);

  useEffect(() => {
    if (active) {
      closeRef.current?.focus();
      wasActive.current = true;
      return;
    }
    if (wasActive.current) {
      playRef.current?.focus();
      wasActive.current = false;
    }
  }, [active]);

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      onArrow(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      onArrow(-1);
    }
  }

  return (
    <li className="hb-reel-card" data-reel-card>
      {active ? (
        <div className="absolute inset-0">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0&playsinline=1`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
          <button
            type="button"
            ref={closeRef}
            onClick={onClose}
            onKeyDown={onKeyDown}
            className="absolute right-3 top-3 z-10 rounded-full bg-[var(--hb-cream)] px-3 py-1.5 text-xs font-semibold text-[var(--hb-ink)] shadow focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hb-gold)]"
          >
            Close<span className="sr-only"> {video.title}</span>
          </button>
        </div>
      ) : (
        <a
          ref={playRef}
          href={video.watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-reel-control
          aria-label={`Play ${video.title}`}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
            event.preventDefault();
            onPlay();
          }}
          onKeyDown={onKeyDown}
          className="absolute inset-0 block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-[var(--hb-gold-soft)]"
        >
          <Image
            src={poster}
            alt=""
            fill
            sizes="(max-width: 767px) 78vw, 248px"
            className="object-cover"
            onError={() => {
              if (poster !== video.feedThumbnailUrl) setPoster(video.feedThumbnailUrl);
            }}
          />
          <PlayGlyph />
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent px-3 pb-3 pt-16 text-left">
            {posted && (
              <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--hb-gold-soft)]">
                {posted}
              </span>
            )}
            <span className="mt-1 line-clamp-3 block font-display text-sm font-semibold leading-snug text-[var(--hb-cream)]">
              {displayShortTitle(video.title)}
            </span>
          </span>
        </a>
      )}
    </li>
  );
}

export function HiveActionSection({ videos }: { videos?: readonly HiveShort[] }) {
  const reel = (videos && videos.length > 0 ? videos : FALLBACK_SHORTS).slice(0, REEL_LIMIT);
  const reelKey = reel.map((video) => video.id).join('|');
  const scrollerRef = useRef<HTMLUListElement>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [edges, setEdges] = useState({ prev: true, next: false });

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const update = () => {
      const max = el.scrollWidth - el.clientWidth;
      const prev = el.scrollLeft <= 2;
      const next = max <= 2 || el.scrollLeft >= max - 2;
      setEdges((current) => (current.prev === prev && current.next === next ? current : { prev, next }));
    };

    update();
    el.addEventListener('scroll', update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      observer.disconnect();
    };
  }, [reelKey]);

  function scrollByCard(direction: -1 | 1) {
    const el = scrollerRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-reel-card]');
    const gap = Number.parseFloat(getComputedStyle(el).columnGap || '16') || 16;
    const delta = (card?.offsetWidth ?? 248) + gap;
    el.scrollBy({
      left: direction * delta,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }

  function focusCard(index: number) {
    const el = scrollerRef.current;
    if (!el) return;
    const controls = el.querySelectorAll<HTMLElement>('[data-reel-control], [data-reel-card] button');
    const target = controls[index];
    if (!target) return;
    target.focus({ preventScroll: true });
    const card = target.closest<HTMLElement>('[data-reel-card]');
    if (!card) return;
    const delta = card.getBoundingClientRect().left - el.getBoundingClientRect().left;
    el.scrollBy({
      left: delta,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }

  return (
    <section
      id="hive-action"
      aria-labelledby="hive-action-heading"
      className="hb-band relative scroll-mt-20 overflow-hidden"
    >
      {ACTIVE_SEASON === 'christmas' && <div className="hb-snow" aria-hidden="true" />}
      <div className="relative mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <HolidayHeading id="hive-action-heading" kicker={HIVE_ACTION_KICKER} light>
          {HIVE_ACTION_HEADING}
        </HolidayHeading>
        <p className="mx-auto mt-5 max-w-xl text-center text-base leading-relaxed text-[#e4dccb] sm:text-lg">
          {HIVE_ACTION_SUBLINE}
        </p>
        <p className="sr-only">
          A sideways reel of short videos. On a small screen, swipe to see more. Arrow keys move between clips. Activating a clip plays it here.
        </p>

        <div className="mt-10 flex items-center gap-3 md:gap-4">
          <button
            type="button"
            className="hb-reel-arrow hidden md:inline-flex"
            aria-label="Previous clips"
            disabled={edges.prev}
            onClick={() => scrollByCard(-1)}
          >
            <Chevron direction="left" />
          </button>

          <div
            className="min-w-0 flex-1"
            role="region"
            aria-roledescription="carousel"
            aria-label="Hiveborn YouTube Shorts"
          >
            <ul ref={scrollerRef} className="hb-reel">
              {reel.map((video, index) => (
                <ReelCard
                  key={video.id}
                  video={video}
                  active={activeId === video.id}
                  onPlay={() => setActiveId(video.id)}
                  onClose={() => setActiveId(null)}
                  onArrow={(direction) => focusCard(index + direction)}
                />
              ))}
            </ul>
          </div>

          <button
            type="button"
            className="hb-reel-arrow hidden md:inline-flex"
            aria-label="Next clips"
            disabled={edges.next}
            onClick={() => scrollByCard(1)}
          >
            <Chevron direction="right" />
          </button>
        </div>

        <div className="mx-auto mt-10 flex max-w-3xl flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap">
          {HIVE_ACTION_LINKS.map((link) => (
            <a
              key={link.id}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className={
                link.id === 'youtube'
                  ? 'hb-btn-gold inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-full px-8 py-3.5 text-lg font-semibold shadow-lg shadow-black/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hb-gold-soft)] sm:w-auto'
                  : 'inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-full border border-[var(--hb-gold-soft)]/70 px-6 py-3 font-semibold text-[var(--hb-cream)] hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hb-gold-soft)] sm:w-auto'
              }
            >
              <SocialGlyph id={link.id} />
              {link.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ))}
        </div>

        <p className="mt-5 text-center">
          <a
            href={HIVE_ACTION_PREFERRED_SOURCE.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center px-1 text-sm font-medium text-[var(--hb-gold-soft)] underline decoration-[var(--hb-gold)] underline-offset-4 hover:decoration-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hb-gold-soft)]"
          >
            {HIVE_ACTION_PREFERRED_SOURCE.label}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </div>
    </section>
  );
}
