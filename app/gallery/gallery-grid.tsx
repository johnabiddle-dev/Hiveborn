'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent, TouchEvent as ReactTouchEvent } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ALBUM, type AlbumPhoto } from '@/lib/album';

const SWIPE_PX = 48;

function PhotoCard({
  photo,
  index,
  sizes,
  eager = false,
  featured = false,
  onOpen,
}: {
  photo: AlbumPhoto;
  index: number;
  sizes: string;
  eager?: boolean;
  featured?: boolean;
  onOpen: (index: number, opener: HTMLAnchorElement) => void;
}) {
  return (
    <figure
      className={`overflow-hidden bg-white shadow-[0_20px_40px_-28px_rgba(23,58,43,0.55)] ring-1 ring-[var(--hb-gold)]/30 ${
        featured ? 'rounded-[1.75rem]' : 'rounded-[1.35rem]'
      }`}
    >
      <a
        href={photo.src}
        className="group block cursor-zoom-in overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[var(--hb-gold)]"
        onClick={(event) => {
          event.preventDefault();
          onOpen(index, event.currentTarget);
        }}
      >
        <Image
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          sizes={sizes}
          loading={eager ? 'eager' : 'lazy'}
          className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:transform-none"
        />
        <span className="sr-only">View larger.</span>
      </a>
      <figcaption className="px-4 py-3 text-sm leading-snug text-zinc-700">{photo.caption}</figcaption>
    </figure>
  );
}

export function GalleryGrid() {
  const photos = ALBUM;
  const [active, setActive] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLAnchorElement | null>(null);
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  const swipedRef = useRef(false);
  const helpId = useId();
  const captionId = useId();
  const photo = active == null ? null : photos[active];
  const lead = photos[0];
  const rest = photos.slice(1);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (active == null) {
      if (dialog.open) dialog.close();
      return;
    }
    if (!dialog.open) {
      dialog.showModal();
      closeRef.current?.focus();
    }
  }, [active]);

  function open(index: number, opener: HTMLAnchorElement) {
    openerRef.current = opener;
    setActive(index);
  }

  function close() {
    setActive(null);
  }

  function step(delta: number) {
    setActive((current) => {
      if (current == null) return current;
      return (current + delta + photos.length) % photos.length;
    });
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDialogElement>) {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      step(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      step(-1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setActive(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      setActive(photos.length - 1);
    }
  }

  function onTouchStart(event: ReactTouchEvent) {
    if (event.touches.length !== 1) return;
    const touch = event.touches[0];
    touchRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function onTouchEnd(event: ReactTouchEvent) {
    const start = touchRef.current;
    touchRef.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < SWIPE_PX || Math.abs(dx) < Math.abs(dy)) return;
    swipedRef.current = true;
    step(dx < 0 ? 1 : -1);
  }

  function onBackdropClick(event: MouseEvent<HTMLElement>) {
    if (swipedRef.current) {
      swipedRef.current = false;
      return;
    }
    if (event.target === event.currentTarget) close();
  }

  const control =
    'h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--hb-cream)] text-[var(--hb-ink)] shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--hb-gold)]';

  return (
    <>
      <section aria-label="Hive photos" className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pb-24">
        <PhotoCard
          photo={lead}
          index={0}
          eager
          featured
          sizes="(min-width: 1152px) 1100px, 100vw"
          onOpen={open}
        />
        <div className="hb-album mt-4">
          {rest.map((item, index) => (
            <PhotoCard
              key={item.id}
              photo={item}
              index={index + 1}
              sizes="(min-width: 1024px) 360px, (min-width: 640px) 46vw, 100vw"
              onOpen={open}
            />
          ))}
        </div>
      </section>

      <dialog
        ref={dialogRef}
        className="hb-lightbox"
        aria-labelledby={photo ? captionId : undefined}
        aria-describedby={helpId}
        onClose={() => {
          setActive(null);
          openerRef.current?.focus();
        }}
        onKeyDown={onKeyDown}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onClick={onBackdropClick}
      >
        <p id={helpId} className="sr-only">
          Left and right arrow keys move between photos. Escape closes. On a touch screen, swipe sideways.
        </p>
        {photo != null && active != null && (
          <div className="relative flex h-full flex-col">
            <div className="flex justify-end px-3 pt-3">
              <button ref={closeRef} type="button" className={`${control} inline-flex`} aria-label="Close photo" onClick={close}>
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 sm:px-16" onClick={onBackdropClick}>
              <button
                type="button"
                className={`${control} absolute left-3 top-1/2 hidden -translate-y-1/2 sm:inline-flex`}
                aria-label="Previous photo"
                onClick={() => step(-1)}
              >
                <ChevronLeft size={22} aria-hidden="true" />
              </button>
              <figure className="m-0 flex items-center justify-center">
                <Image
                  key={photo.id}
                  src={photo.src}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  sizes="100vw"
                  quality={85}
                  loading="eager"
                  draggable={false}
                  className="h-auto w-auto max-h-[calc(100dvh-11rem)] max-w-[min(92vw,1100px)] rounded-xl object-contain"
                />
              </figure>
              <button
                type="button"
                className={`${control} absolute right-3 top-1/2 hidden -translate-y-1/2 sm:inline-flex`}
                aria-label="Next photo"
                onClick={() => step(1)}
              >
                <ChevronRight size={22} aria-hidden="true" />
              </button>
            </div>
            <div className="flex items-center gap-3 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3">
              <button type="button" className={`${control} inline-flex sm:hidden`} aria-label="Previous photo" onClick={() => step(-1)}>
                <ChevronLeft size={22} aria-hidden="true" />
              </button>
              <div className="min-w-0 flex-1 text-center">
                <p id={captionId} className="font-display text-lg font-semibold leading-tight text-[var(--hb-cream)] sm:text-2xl">
                  {photo.caption}
                </p>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--hb-gold-soft)]">
                  {active + 1} of {photos.length}
                </p>
              </div>
              <button type="button" className={`${control} inline-flex sm:hidden`} aria-label="Next photo" onClick={() => step(1)}>
                <ChevronRight size={22} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
