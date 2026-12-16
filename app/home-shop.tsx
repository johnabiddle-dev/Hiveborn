'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { track } from '@vercel/analytics';
import { ShoppingCart, Plus, X, Gift, MapPin, Truck, Hand, Droplet, Snowflake, MessageCircle, ShieldCheck } from 'lucide-react';
import {
  ACCESSORY_PRODUCTS,
  HONEY_PRODUCTS,
  HOUSE_PRODUCTS,
  Product,
  isInStoreOnly,
  isPurchasable,
  unavailableLabel,
  bundleCartNote,
  bundleOfferLabel,
  formatPriceCents,
  itemTotalCents,
  getProductById,
  productPath,
  TWO_OZ_GIFT_JAR_ID,
  KEEPERS_RESERVE_ID,
  withCatalogFields,
} from '@/lib/products';
import { CommunityGivingNote } from '@/app/community-giving';
import { GiveawayBanner } from '@/app/giveaway-banner';
import { InStoreOnlyNotice } from '@/app/in-store-notice';
import { OrderContactStrip, PickupConversionCta } from '@/app/pickup-conversion-cta';
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_TEL, COPY, PICKUP_LOCATION, PICKUP_TEXT_NOTE, RETURNS_PATH } from '@/lib/copy';
import { markOrderIntent } from '@/lib/order-intent';
import { lineFulfillmentLabel, planFulfillment } from '@/lib/fulfillment';
import { HiveActionSection } from '@/app/hive-action';
import { HolidayHeading } from '@/app/holiday-mark';
import { CHRISTMAS_CHARM_PHOTOS } from '@/lib/christmas';
import { withPickupCopyLinks } from '@/lib/pickup-maps-link';
import { ACTIVE_SEASON, HOLIDAY_ORDER_BY, THEME } from '@/lib/season';
import { formatCents, groundAdvantageCents, priorityMailCents } from '@/lib/shipping';
import { FALLBACK_SHORTS, type HiveShort } from '@/lib/youtube-feed';

interface CartItem extends Product {
  quantity: number;
}

const IS_CHRISTMAS = ACTIVE_SEASON === 'christmas';

/** Display-only titles for the homepage cards. Product names, prices, and checkout are unchanged. */
const CARD_DISPLAY: Record<number, { title: string; detail: string }> = {
  3: { title: '20 oz Gift Set', detail: 'Pint mason jar · wooden dipper · gift bag' },
  2: { title: '10 oz Gift Set', detail: 'Half-pint mason jar · wooden dipper · gift bag' },
  [TWO_OZ_GIFT_JAR_ID]: { title: '2 oz Honey Gift Jar', detail: 'Hexagon jar · gold gift bag' },
  [KEEPERS_RESERVE_ID]: { title: "Keeper's Reserve", detail: 'Limited batch, 21 jars' },
};

/** Limited batch first, then the biggest jar down to the smallest. */
const SHOWCASE_ORDER = [KEEPERS_RESERVE_ID, 3, 2, TWO_OZ_GIFT_JAR_ID];

function shortShipLine(product: Product): string {
  if (product.fulfillment === 'pickup_or_va_ship') return `Free pickup in ${PICKUP_LOCATION} · Ships in Virginia`;
  if (product.fulfillment === 'pickup_or_us_ship') return `Free pickup in ${PICKUP_LOCATION} · Ships continental US`;
  return COPY.accessoryShipNote;
}

function ProductCard({
  product,
  onAdd,
  featured = false,
}: {
  product: Product;
  onAdd: (product: Product) => void;
  featured?: boolean;
}) {
  const accessory = product.kind === 'accessory';
  const display = CARD_DISPLAY[product.id];
  const detail = product.tagline ?? display?.detail;
  const tag = THEME.giftTags[product.id];
  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-[0_20px_40px_-28px_rgba(23,58,43,0.55)] ring-1 ring-[var(--hb-gold)]/25 transition-shadow hover:shadow-[0_28px_50px_-26px_rgba(23,58,43,0.65)] ${
        featured ? 'md:-translate-y-3' : ''
      }`}
    >
      <Link
        href={productPath(product)}
        className={`relative block overflow-hidden bg-[var(--hb-paper)] ${product.kind === 'honey' ? 'aspect-[4/5]' : 'aspect-[4/3]'}`}
      >
        <Image
          src={product.cardImage ?? product.image}
          alt={product.name}
          fill
          sizes="(min-width: 640px) 540px, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {product.badge && product.inStock && (
          <span className="hb-tag absolute left-4 top-4 z-10 text-xs font-semibold">{product.badge}</span>
        )}
        {tag && product.inStock && !product.badge && (
          <span className="hb-tag absolute left-4 top-4 z-10 text-xs font-semibold">{tag}</span>
        )}
        {accessory && (
          <span className="absolute top-3 left-3 z-10 bg-zinc-800 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full">
            {COPY.kitchenBadge}
          </span>
        )}
        {!product.inStock && (
          <span className={`absolute top-3 z-10 bg-zinc-800 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full ${accessory ? 'right-3' : 'left-3'}`}>
            {unavailableLabel(product)}
          </span>
        )}
        {IS_CHRISTMAS && product.kind === 'honey' && product.inStock && (
          <span className="absolute bottom-4 left-4 z-10 inline-flex items-center gap-1.5 rounded-full bg-[var(--hb-red)] px-3 py-1 text-[11px] font-semibold text-amber-50 shadow">
            <Gift size={12} aria-hidden="true" />
            {COPY.christmasBadge}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-2xl font-semibold leading-tight tracking-tight text-[var(--hb-ink)]">
            <Link href={productPath(product)} className="hover:underline decoration-[var(--hb-gold)] underline-offset-4">
              {display?.title ?? product.name}
            </Link>
          </h3>
          <p className="font-display shrink-0 text-2xl font-semibold text-[var(--hb-accent)]">
            {formatPriceCents(product.price)}
          </p>
        </div>
        {detail && <p className="mt-1 text-sm font-medium text-zinc-500">{detail}</p>}
        {bundleOfferLabel(product) && (
          <p className="mt-2 inline-flex w-fit rounded-full bg-[var(--hb-gold-soft)]/50 px-3 py-0.5 text-sm font-semibold text-[#6b4a0c]">
            {bundleOfferLabel(product)}
          </p>
        )}
        <p className="mt-3 text-sm leading-relaxed text-zinc-600 line-clamp-4">{product.description}</p>
        {!isInStoreOnly(product) && (
          <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-[var(--hb-evergreen)]">
            <MapPin size={13} aria-hidden="true" /> {shortShipLine(product)}
          </p>
        )}
        {isInStoreOnly(product) ? (
          <InStoreOnlyNotice product={product} compact className="mt-auto mt-6 w-full" />
        ) : product.inStock ? (
          <button
            onClick={() => onAdd(product)}
            className="hb-btn mt-auto mt-6 w-full py-3 rounded-2xl font-medium flex items-center justify-center gap-2 active:scale-[0.985] transition-all"
          >
            <Plus size={16} /> Add to Cart
          </button>
        ) : (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="mt-auto w-full bg-zinc-200 text-zinc-600 py-3 rounded-2xl font-medium mt-6 cursor-not-allowed"
          >
            {unavailableLabel(product)}
          </button>
        )}
      </div>
    </article>
  );
}

function GiftGuide({ onAdd }: { onAdd: (product: Product, quantity?: number) => void }) {
  const twoOz = getProductById(TWO_OZ_GIFT_JAR_ID);
  const tenOz = getProductById(2);
  const twentyOz = getProductById(3);
  if (!twoOz || !tenOz || !twentyOz) return null;

  const ladder = [
    { product: twoOz, quantity: 1, price: '$7', label: '2 oz jar' },
    { product: twoOz, quantity: 3, price: '$18', label: 'Three 2 oz jars' },
    { product: tenOz, quantity: 1, price: '$15', label: '10 oz gift set' },
    { product: twentyOz, quantity: 1, price: '$25', label: '20 oz gift set' },
  ];

  const card = 'relative rounded-[1.5rem] bg-white p-6 ring-1 ring-[var(--hb-gold)]/30 shadow-[0_18px_36px_-28px_rgba(23,58,43,0.6)]';
  const ghostBtn =
    'rounded-2xl border border-[var(--hb-evergreen)]/30 py-2.5 text-sm font-medium text-[var(--hb-evergreen)] hover:bg-[var(--hb-paper)]';

  return (
    <section id="gift-guide" aria-labelledby="gift-guide-heading" className="hb-comb scroll-mt-20 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-6">
        <HolidayHeading id="gift-guide-heading" kicker="Who’s on your list?">
          {COPY.giftGuideHeading}
        </HolidayHeading>
        <div className="mx-auto mb-10 mt-4 max-w-xl text-center">
          <p className="leading-relaxed text-zinc-700">{COPY.giftGuideIntro}</p>
          <CommunityGivingNote className="mt-3" />
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          <div className={card}>
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--hb-evergreen)] text-[var(--hb-gold-soft)]">
              <Gift size={20} aria-hidden="true" />
            </span>
            <h3 className="font-display mt-4 text-2xl font-semibold text-[var(--hb-evergreen)]">{COPY.officeGiftsTitle}</h3>
            <p className="text-sm text-zinc-600 mt-2 leading-relaxed">{COPY.officeGiftsBody}</p>
            <div className="mt-5 flex flex-col gap-2">
              <button type="button" onClick={() => onAdd(twoOz, 1)} className="hb-btn rounded-2xl py-2.5 text-sm font-medium">
                Add a 2 oz jar — $7
              </button>
              <button type="button" onClick={() => onAdd(tenOz, 1)} className={ghostBtn}>
                Add a 10 oz gift set — $15
              </button>
            </div>
          </div>
          <div className={card}>
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--hb-red)] text-amber-50">
              <Snowflake size={20} aria-hidden="true" />
            </span>
            <h3 className="font-display mt-4 text-2xl font-semibold text-[var(--hb-evergreen)]">{COPY.stockingTitle}</h3>
            <p className="text-sm text-zinc-600 mt-2 leading-relaxed">{COPY.stockingBody}</p>
            <div className="mt-5 flex flex-col gap-2">
              <button type="button" onClick={() => onAdd(twoOz, 1)} className="hb-btn rounded-2xl py-2.5 text-sm font-medium">
                Add one — $7
              </button>
              <button type="button" onClick={() => onAdd(twoOz, 3)} className={ghostBtn}>
                Add three — $18
              </button>
            </div>
          </div>
          <div className={`${card} ring-2 ring-[var(--hb-gold)]`}>
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--hb-gold)] text-[var(--hb-ink)]">
              <Droplet size={20} aria-hidden="true" />
            </span>
            <h3 className="font-display mt-4 text-2xl font-semibold text-[var(--hb-evergreen)]">{COPY.anySizeTitle}</h3>
            <p className="text-sm text-zinc-600 mt-2 leading-relaxed">{COPY.anySizeBody}</p>
            <ul className="mt-4 divide-y divide-[var(--hb-gold)]/20">
              {ladder.map((step) => (
                <li key={`${step.product.id}-${step.quantity}`} className="flex items-center gap-2 py-2">
                  <Link href={productPath(step.product)} className="min-w-0 flex-1 text-sm hover:underline">
                    <span className="font-display text-base font-semibold text-[var(--hb-accent)]">{step.price}</span>
                    <span className="text-zinc-700"> {step.label}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => onAdd(step.product, step.quantity)}
                    className="hb-btn shrink-0 rounded-xl px-3 py-2 text-xs font-medium"
                  >
                    Add
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Hero() {
  return (
    <header className="hb-hero overflow-hidden">
      <div className="absolute inset-x-0 top-0 -z-20 h-[24rem] md:inset-0 md:h-auto">
        <Image
          src={THEME.heroArt}
          alt={THEME.heroArtAlt}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[72%_center] md:object-[70%_center]"
        />
      </div>
      {IS_CHRISTMAS && <div className="hb-snow -z-[5]" aria-hidden="true" />}
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-6 pt-[18.5rem] pb-12 sm:pt-[19rem] md:grid-cols-[1.15fr_0.85fr] md:py-28 lg:py-32">
        <div className="max-w-xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--hb-gold-soft)]">{THEME.heroKicker}</p>
          <h1 className="font-display mt-4 text-balance text-[2.6rem] font-semibold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            {THEME.heroHeadline}
          </h1>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-[#f1ebdd] sm:text-lg">{THEME.heroSub}</p>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#e4dccb] sm:text-base">{THEME.heroGiftLine}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              href="#products"
              className="hb-btn-gold inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 font-semibold shadow-lg shadow-black/20 active:scale-[0.985]"
            >
              <Gift size={18} aria-hidden="true" /> {THEME.primaryCta}
            </a>
            <a
              href={THEME.secondaryCta.href}
              className="inline-flex items-center justify-center rounded-full border border-[var(--hb-gold-soft)]/70 px-8 py-3.5 font-medium text-[var(--hb-cream)] backdrop-blur-sm hover:bg-white/10"
            >
              {THEME.secondaryCta.label}
            </a>
          </div>
        </div>

        <div className="relative mx-auto hidden w-full max-w-sm md:block" aria-hidden="true">
          <div className="relative aspect-[3/4] rotate-[2.5deg] overflow-hidden rounded-[1.75rem] border-[6px] border-[var(--hb-cream)] shadow-2xl shadow-black/50">
            <Image src="/images/hero-pint-web.jpg" alt="" fill sizes="384px" className="object-cover" priority />
          </div>
          {IS_CHRISTMAS ? (
            <div className="absolute -bottom-8 -left-10 w-40 -rotate-[6deg] overflow-hidden rounded-2xl border-[5px] border-[var(--hb-cream)] shadow-xl shadow-black/50">
              <div className="relative aspect-[3/4]">
                <Image src="/images/holiday-charm-santa.jpg" alt="" fill sizes="160px" className="object-cover" />
              </div>
            </div>
          ) : (
            <div className="absolute -bottom-8 -left-10 w-40 -rotate-[6deg] overflow-hidden rounded-2xl border-[5px] border-[var(--hb-cream)] shadow-xl shadow-black/50">
              <div className="relative aspect-[3/4]">
                <Image src="/images/hero-8oz-web.jpg" alt="" fill sizes="160px" className="object-cover" />
              </div>
            </div>
          )}
          <div className="hb-tag absolute -right-4 top-8 rotate-[8deg] text-sm font-semibold">Gift sets from $7</div>
        </div>
      </div>
    </header>
  );
}

const TRUST_POINTS = [
  { icon: Droplet, title: 'Raw & unfiltered', body: 'Straight from the hive, never filtered' },
  { icon: Hand, title: 'Hand-harvested', body: 'From our hives in New Market, VA' },
  { icon: MapPin, title: 'Free local pickup', body: 'Order online, we text the details' },
  { icon: Truck, title: 'Ships in Virginia', body: 'USPS, calculated at checkout' },
];

function TrustStrip() {
  return (
    <section aria-label="Why Hiveborn" className="border-b border-[var(--hb-gold)]/30 bg-[var(--hb-paper)]">
      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-4 gap-y-5 px-6 py-6 md:grid-cols-4">
        {TRUST_POINTS.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--hb-evergreen)] text-[var(--hb-gold-soft)]">
              <Icon size={17} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-[var(--hb-ink)]">{title}</span>
              <span className="block text-xs leading-snug text-zinc-600">{body}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function CharmSurprise() {
  return (
    <section aria-labelledby="christmas-charms" className="hb-band relative overflow-hidden py-16 sm:py-20">
      <div className="hb-snow opacity-40" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl px-6">
        <HolidayHeading id="christmas-charms" kicker={COPY.christmasKicker} light>
          {COPY.christmasStripHeading}
        </HolidayHeading>
        <p className="mx-auto mt-5 max-w-2xl text-center text-lg font-medium leading-relaxed text-[var(--hb-cream)]">
          {COPY.christmasBanner}
        </p>
        <p className="mx-auto mt-2 max-w-2xl text-center text-sm leading-relaxed text-[#d9d2c2]">
          {COPY.christmasBannerDetail}
        </p>
        <div className="hb-scroll -mx-6 mt-10 flex gap-4 overflow-x-auto px-6 pb-2 lg:mx-0 lg:grid lg:grid-cols-6 lg:overflow-visible lg:px-0">
          {CHRISTMAS_CHARM_PHOTOS.map((photo, i) => (
            <div
              key={photo.src}
              className={`relative aspect-[3/4] w-40 shrink-0 overflow-hidden rounded-2xl border-4 border-[var(--hb-cream)] shadow-xl shadow-black/40 lg:w-auto ${
                i % 2 ? 'lg:translate-y-4 lg:rotate-[2deg]' : 'lg:-rotate-[2deg]'
              }`}
            >
              <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 180px, 160px" className="object-cover" />
            </div>
          ))}
        </div>
        <p className="mt-8 text-center text-xs text-[#cfc6b4]">{COPY.christmasStripCaption}</p>
      </div>
    </section>
  );
}

const STORY_STEPS = [
  {
    title: 'The hives',
    body: 'Our bees forage the hills and hollows around New Market, in the heart of Virginia’s Shenandoah Valley.',
  },
  {
    title: 'The harvest',
    body: 'We harvest by hand, right here at home, and jar it ourselves.',
  },
  {
    title: 'The jar',
    body: 'Raw and unfiltered, poured into mason jars and wrapped in a gift bag with a wooden dipper, ready to give.',
  },
];

function Story() {
  return (
    <section id="story" aria-labelledby="story-heading" className="scroll-mt-20 bg-[var(--hb-cream)] py-16 sm:py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-2">
        <div className="relative mx-auto w-full max-w-md">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] shadow-2xl shadow-[rgba(23,58,43,0.35)]">
            <Image
              src="/images/two-oz-gift-view-3.jpg"
              alt="Small hexagon jars of Hiveborn unfiltered honey in gold gift bags on a porch rail, with a wide view of the mountains around New Market."
              fill
              sizes="(min-width: 768px) 448px, 100vw"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-6 -right-2 rounded-2xl bg-[var(--hb-evergreen)] px-5 py-4 text-[var(--hb-cream)] shadow-xl sm:-right-6">
            <p className="font-display text-3xl font-semibold leading-none">New Market</p>
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[var(--hb-gold-soft)]">Shenandoah Valley, VA</p>
          </div>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--hb-accent)]">Our story</p>
          <h2 id="story-heading" className="font-display mt-2 text-balance text-4xl font-semibold leading-tight tracking-tight text-[var(--hb-evergreen)] sm:text-5xl">
            From our hives to your table
          </h2>
          <p className="mt-4 leading-relaxed text-zinc-700">
            Hiveborn is a small family apiary. We keep bees in New Market, Virginia, and harvest by hand. The honey is raw and unfiltered, so every jar tastes like the season it came from.
          </p>
          <ol className="mt-8 space-y-6">
            {STORY_STEPS.map((step, i) => (
              <li key={step.title} className="flex gap-4">
                <span className="font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[var(--hb-gold)] text-lg font-semibold text-[var(--hb-evergreen)]">
                  {i + 1}
                </span>
                <span>
                  <span className="font-display block text-xl font-semibold text-[var(--hb-ink)]">{step.title}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-zinc-600">{step.body}</span>
                </span>
              </li>
            ))}
          </ol>
          <p className="mt-8">
            <Link
              href="/gallery"
              className="inline-flex items-center gap-2 text-base font-medium text-[var(--hb-evergreen)] underline decoration-[var(--hb-gold)] decoration-2 underline-offset-4 hover:text-[var(--hb-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--hb-gold)]"
            >
              See more from the hives
            </Link>
          </p>
          <p className="mt-4 text-sm font-medium text-[var(--hb-evergreen)]">
            Pick up your order in {PICKUP_LOCATION} and meet the bees that made it.
          </p>
        </div>
      </div>
    </section>
  );
}

function PickupShipping() {
  return (
    <section id="pickup-shipping" aria-labelledby="pickup-shipping-heading" className="hb-comb scroll-mt-20 py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-6">
        <HolidayHeading id="pickup-shipping-heading" kicker="Pickup &amp; shipping">
          {THEME.shippingHeading}
        </HolidayHeading>
        {HOLIDAY_ORDER_BY && (
          <p className="mx-auto mt-6 w-fit rounded-full bg-[var(--hb-red)] px-5 py-2 text-center text-sm font-semibold text-amber-50">
            {HOLIDAY_ORDER_BY}
          </p>
        )}
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <div className="rounded-[1.5rem] bg-white p-6 ring-1 ring-[var(--hb-gold)]/30">
            <MapPin className="text-[var(--hb-accent)]" aria-hidden="true" />
            <h3 className="font-display mt-3 text-xl font-semibold text-[var(--hb-evergreen)]">Free pickup in {PICKUP_LOCATION}</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              Order here and choose pickup at checkout. {PICKUP_TEXT_NOTE} Come meet the bees.
            </p>
          </div>
          <div className="rounded-[1.5rem] bg-white p-6 ring-1 ring-[var(--hb-gold)]/30">
            <Truck className="text-[var(--hb-accent)]" aria-hidden="true" />
            <h3 className="font-display mt-3 text-xl font-semibold text-[var(--hb-evergreen)]">Shipped anywhere in Virginia</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              USPS Ground Advantage starts at {formatCents(groundAdvantageCents(1))} and USPS Priority Mail starts at {formatCents(priorityMailCents(1))}. Both go up with the number and size of jars, and shipped orders always pay shipping. Honey ships in Virginia only; Summer Lotion and Dippers ship continental US.
            </p>
          </div>
          <div className="rounded-[1.5rem] bg-white p-6 ring-1 ring-[var(--hb-gold)]/30">
            <MessageCircle className="text-[var(--hb-accent)]" aria-hidden="true" />
            <h3 className="font-display mt-3 text-xl font-semibold text-[var(--hb-evergreen)]">
              {IS_CHRISTMAS ? 'Need it by Christmas?' : 'Questions?'}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              Text <a href={`tel:${CONTACT_PHONE_TEL}`} className="font-medium underline">{CONTACT_PHONE}</a> or email{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium underline break-all">{CONTACT_EMAIL}</a>
              {IS_CHRISTMAS ? ' and we’ll tell you the fastest way to get your gifts.' : ' — we reply fast.'}
            </p>
          </div>
        </div>
        <div className="mt-8 flex flex-col items-center justify-center gap-2 text-center text-sm text-zinc-700 sm:flex-row sm:gap-6">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck size={16} className="shrink-0 text-[var(--hb-evergreen)]" aria-hidden="true" />
            <span>
              {COPY.returnsHomeLine}{' '}
              <Link
                href={RETURNS_PATH}
                className="font-medium text-[var(--hb-evergreen)] underline decoration-[var(--hb-gold)] decoration-2 underline-offset-4 hover:text-[var(--hb-accent)]"
              >
                Returns policy
              </Link>
            </span>
          </span>
          <span className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-[var(--hb-evergreen)]" aria-hidden="true" /> Secure checkout with Stripe</span>
        </div>
      </div>
    </section>
  );
}

export default function HivebornShop({ videos = FALLBACK_SHORTS }: { videos?: readonly HiveShort[] }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Load cart from localStorage (drop unavailable SKUs so they cannot be checked out)
  useEffect(() => {
    const savedCart = localStorage.getItem('hiveborn-cart');
    if (savedCart) {
      const parsed = JSON.parse(savedCart) as CartItem[];
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCart(parsed.filter((item) => isPurchasable(item.id)).map(withCatalogFields));
    }
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    localStorage.setItem('hiveborn-cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: Product, quantity = 1) => {
    if (!isPurchasable(product.id)) return;
    const add = Number.isInteger(quantity) && quantity > 0 ? quantity : 1;
    markOrderIntent();
    track('add_to_cart', {
      productName: product.name,
      price: product.price / 100,
      productId: product.id,
      quantity: add,
    });
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + add } : item
        );
      } else {
        return [...current, { ...product, quantity: add }];
      }
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (id: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    setCart((current) =>
      current.map((item) =>
        item.id === id ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const removeFromCart = (id: number) => {
    setCart((current) => current.filter((item) => item.id !== id));
  };

  const cartTotalCents = cart.reduce((sum, item) => sum + itemTotalCents(item), 0);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartPlan = planFulfillment(cart, true);

  const showcase = SHOWCASE_ORDER.map((id) => HONEY_PRODUCTS.find((p) => p.id === id)).filter(
    (p): p is Product => Boolean(p),
  );
  const otherHoney = HONEY_PRODUCTS.filter((p) => !SHOWCASE_ORDER.includes(p.id));

  return (
    <div className="min-h-screen bg-[var(--hb-cream)]">
      <Hero />
      <GiveawayBanner />
      <TrustStrip />

      {/* Products */}
      <section id="products" aria-labelledby="products-heading" className="scroll-mt-20 mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <HolidayHeading id="products-heading" kicker={THEME.productsKicker}>
          {THEME.productsHeading}
        </HolidayHeading>
        <div className="mx-auto mb-12 mt-4 max-w-xl text-center">
          <p className="leading-relaxed text-zinc-600">{THEME.productsIntro}</p>
          <CommunityGivingNote className="mt-4" />
        </div>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
          {[...showcase, ...otherHoney].map((product, i, all) => (
            <ProductCard
              key={product.id}
              product={product}
              onAdd={addToCart}
              featured={all.length === 3 && i === 1}
            />
          ))}
        </div>
      </section>

      {THEME.showCharmSurprise && <CharmSurprise />}
      {THEME.showGiftGuide && <GiftGuide onAdd={addToCart} />}

      <Story />

      <HiveActionSection videos={videos} />

      {ACCESSORY_PRODUCTS.length > 0 && (
        <div id="kitchen-add-ons" className="mx-auto max-w-6xl px-6 pt-16">
          <h3 className="font-display text-3xl font-semibold tracking-tight mb-2 text-center">{COPY.kitchenAddOnsHeading}</h3>
          <p className="text-center text-zinc-600 mb-10 max-w-xl mx-auto">{COPY.kitchenAddOnsIntro}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {ACCESSORY_PRODUCTS.map((product) => (
              <ProductCard key={product.id} product={product} onAdd={addToCart} />
            ))}
          </div>
        </div>
      )}

      {HOUSE_PRODUCTS.length > 0 && (
        <section aria-labelledby="house-heading" className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
          <HolidayHeading id="house-heading" kicker="Little extras">From the hive</HolidayHeading>
          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-8 sm:grid-cols-2">
            {HOUSE_PRODUCTS.map((product) => (
              <ProductCard key={product.id} product={product} onAdd={addToCart} />
            ))}
          </div>
        </section>
      )}

      <PickupShipping />

      <div className="mx-auto max-w-lg px-6 py-14">
        <PickupConversionCta />
      </div>

      {/* Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/40" onClick={() => setIsCartOpen(false)} />
          <div className="relative w-full max-w-md bg-white h-full shadow-xl flex flex-col">
            <div className="p-6 border-b flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShoppingCart />
                <div>
                  <div className="font-semibold">Your Cart</div>
                  <div className="text-xs text-zinc-500">{cartCount} items</div>
                </div>
              </div>
              <button onClick={() => setIsCartOpen(false)}><X /></button>
            </div>

            {cart.length > 0 && (
              <div className="px-6 pt-4">
                <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3">
                  <OrderContactStrip stacked />
                </div>
              </div>
            )}

            {cart.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-zinc-500">
                Your cart is empty.
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-auto p-6 space-y-6">
                  {cartPlan.isSplitFulfillment && (
                    <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-2xl p-3">
                      {COPY.cartSplitNote}
                    </p>
                  )}
                  {cart.map((item) => (
                    <div key={item.id} className="flex gap-4">
                      <img src={item.cardImage ?? item.image} alt="" className="w-20 h-20 object-cover rounded-xl" />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium">{item.name}</div>
                        <div className="text-xs text-zinc-500 mt-0.5">{item.description}</div>
                        <div className="text-xs text-amber-800 mt-0.5">{lineFulfillmentLabel(item.id, cartPlan)}</div>
                        <div className="text-sm text-zinc-600">{formatPriceCents(item.price)} each</div>
                        {bundleCartNote(item) && (
                          <div className="text-xs text-amber-800 mt-0.5">{bundleCartNote(item)}</div>
                        )}

                        <div className="flex items-center gap-3 mt-2">
                          <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="border w-8 h-8 flex items-center justify-center rounded active:bg-zinc-100">-</button>
                          <span>{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="border w-8 h-8 flex items-center justify-center rounded active:bg-zinc-100">+</button>
                          <button onClick={() => removeFromCart(item.id)} className="ml-auto text-xs text-red-600">Remove</button>
                        </div>
                      </div>
                      <div className="font-medium text-right">
                        {formatPriceCents(itemTotalCents(item))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-6 border-t">
                  {cartPlan.hasHoneyItems && (
                    <p className="text-xs text-red-900 leading-relaxed mb-4">
                      {COPY.christmasBanner} {COPY.christmasBannerDetail}
                    </p>
                  )}
                  <div className="flex justify-between text-lg font-semibold mb-6">
                    <div>Total</div>
                    <div>{formatPriceCents(cartTotalCents)}</div>
                  </div>
                  <Link
                    href="/checkout"
                    onClick={() => setIsCartOpen(false)}
                    className="hb-btn block w-full text-center py-3.5 rounded-2xl font-medium"
                  >
                    Proceed to Checkout
                  </Link>
                  <p className="text-[10px] text-center text-zinc-500 mt-3">{withPickupCopyLinks(COPY.cartDrawerNote)}</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
