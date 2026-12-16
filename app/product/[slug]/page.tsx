import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CommunityGivingNote } from '@/app/community-giving';
import { PickupConversionCta } from '@/app/pickup-conversion-cta';
import { COPY } from '@/lib/copy';
import { withPickupCopyLinks } from '@/lib/pickup-maps-link';
import { InStoreOnlyNotice } from '@/app/in-store-notice';
import { bundleOfferLabel, formatPriceCents, getPublishedProductBySlug, isInStoreOnly, PUBLISHED_PRODUCTS, unavailableLabel } from '@/lib/products';
import AddToCartButton from './add-to-cart-button';
import { THEME } from '@/lib/season';
import { SITE_URL } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return PUBLISHED_PRODUCTS.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = getPublishedProductBySlug(slug);
  if (!product) {
    return { title: 'Product — Hiveborn' };
  }
  return {
    title: `${product.name} — Hiveborn`,
    description: product.description,
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = getPublishedProductBySlug(slug);
  if (!product) {
    notFound();
  }

  const accessory = product.kind === 'accessory';
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: `${SITE_URL}${product.image}`,
    brand: { '@type': 'Brand', name: 'Hiveborn' },
    offers: {
      '@type': 'Offer',
      url: `${SITE_URL}/product/${product.slug}`,
      priceCurrency: 'USD',
      price: (product.price / 100).toFixed(2),
      availability: isInStoreOnly(product)
        ? 'https://schema.org/InStoreOnly'
        : product.inStock
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }} />
      <p className="text-sm text-zinc-500 mb-6">
        <Link href="/#products" className="underline">Shop</Link>
        {accessory && (
          <>
            {' · '}
            <Link href="/#kitchen-add-ons" className="underline">Kitchen add-ons</Link>
          </>
        )}
      </p>

      <div className="grid md:grid-cols-2 gap-10 items-start">
        <div>
          <div className={`${product.kind === 'honey' ? 'aspect-[4/5]' : 'aspect-[4/3]'} bg-[var(--hb-paper)] rounded-[1.75rem] overflow-hidden ring-1 ring-[var(--hb-gold)]/30 shadow-[0_20px_40px_-28px_rgba(23,58,43,0.55)]`}>
            <img
              src={product.image}
              alt={product.photos?.[0]?.alt ?? product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.photos && product.photos.length > 1 && (
            <div className="grid grid-cols-3 gap-2 mt-3">
              {product.photos.map((photo) => (
                <img
                  key={photo.src}
                  src={photo.src}
                  alt={photo.alt}
                  className="aspect-[4/3] w-full object-cover rounded-2xl border"
                />
              ))}
            </div>
          )}
        </div>
        <div>
          {accessory && (
            <span className="inline-block text-[11px] font-semibold uppercase tracking-wide bg-zinc-800 text-white px-2.5 py-1 rounded-full mb-3">
              {COPY.kitchenBadge}
            </span>
          )}
          {product.badge && (
            <span className="hb-tag relative inline-block text-xs font-semibold mb-3">{product.badge}</span>
          )}
          {!product.inStock && (
            <span className="inline-block text-[11px] font-semibold bg-zinc-800 text-white px-2.5 py-1 rounded-full mb-3 ml-2">
              {unavailableLabel(product)}
            </span>
          )}
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--hb-ink)]">{product.name}</h1>
          <p className="font-display text-3xl font-semibold mt-2 text-[var(--hb-accent)]">
            {formatPriceCents(product.price)}
          </p>
          {product.tagline && (
            <p className="text-sm font-medium text-zinc-600 mt-1">{product.tagline}</p>
          )}
          {product.bundle && bundleOfferLabel(product) && (
            <p className="text-sm font-medium text-amber-800 mt-1">
              {bundleOfferLabel(product)}. Each set of {product.bundle.quantity} in your cart is {formatPriceCents(product.bundle.price)}; any jars beyond a full set stay {formatPriceCents(product.price)} each.
            </p>
          )}
          {THEME.showCharmSurprise && product.kind === 'honey' && product.inStock && !isInStoreOnly(product) && (
            <div className="mt-4 rounded-2xl border border-red-900/15 bg-[#fbf6ee] px-4 py-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-red-900">{COPY.christmasBadge}</p>
              <p className="text-sm text-zinc-700 mt-1 leading-relaxed">{COPY.christmasBanner} {COPY.christmasBannerDetail}</p>
            </div>
          )}
          <p className="text-zinc-700 mt-5 leading-relaxed">{product.description}</p>
          {isInStoreOnly(product) ? (
            <InStoreOnlyNotice product={product} className="mt-5" />
          ) : (
            <>
              {accessory ? (
                <p className="text-sm text-zinc-600 mt-5 leading-relaxed bg-amber-50 border border-amber-200 rounded-2xl p-4">
                  {COPY.accessoryPageShipNote}
                </p>
              ) : (
                <p className="text-sm text-zinc-600 mt-5 leading-relaxed">
                  {withPickupCopyLinks(product.kind === 'honey' ? COPY.honeyShipNote : COPY.otherShipNote)}
                </p>
              )}
              <div className="mt-8">
                {product.kind === 'honey' && <CommunityGivingNote className="mb-3" />}
                <AddToCartButton product={product} />
              </div>
            </>
          )}
          <p className="text-xs text-zinc-500 mt-4">
            {accessory
              ? withPickupCopyLinks('Questions about honey pickup still go to johnabiddle@gmail.com / 540-400-4586. This lid ships from a supplier, not from the house.')
              : (product.footnote ?? COPY.giftSetNote)}
          </p>
          {!accessory && !isInStoreOnly(product) && <PickupConversionCta compact className="mt-4" />}
        </div>
      </div>
    </div>
  );
}
