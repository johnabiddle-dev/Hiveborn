import { COPY } from '@/lib/copy';

export type ProductKind = 'honey' | 'house' | 'accessory';
export type Fulfillment = 'pickup_or_va_ship' | 'pickup_or_us_ship' | 'dropship';

/** Multi-buy price. Each full set of `quantity` costs `price` cents; leftover jars stay at the unit price. */
export interface BundleDeal {
  quantity: number;
  price: number;
}

export interface ProductPhoto {
  src: string;
  alt: string;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  /** Short line under the name on the card and product page. */
  tagline?: string;
  /** Pill on the card and product page, such as "Limited, 21 jars". */
  badge?: string;
  price: number; // in cents for Stripe
  description: string;
  image: string; // URL or path — primary / web crop
  cardImage?: string; // optional square crop for shop cards and cart thumbs
  /** Extra views on the product page. `image` stays the main photo. */
  photos?: ProductPhoto[];
  /** Replaces the shared Hive Fresh dipper footnote on this product page. */
  footnote?: string;
  /** When set, sets of `bundle.quantity` are priced at `bundle.price` instead of unit × count. */
  bundle?: BundleDeal;
  inStock: boolean;
  /** When true (and inStock is false), the SKU shows "Sold out" instead of "Coming soon". */
  soldOut?: boolean;
  /**
   * Listed on the site, but not sold through the cart or Stripe checkout.
   * Price stays visible. The shop shows an in-store notice instead of Add to Cart.
   */
  inStoreOnly?: boolean;
  /** Store name for the in-store notice, such as "Battlefield Gelato". */
  inStoreLocation?: string;
  kind: ProductKind;
  fulfillment: Fulfillment;
  /** Optional Amazon reference ASIN for sourcing — not a buy link. */
  amazonAsin?: string;
  /** When false, the SKU is unpublished: no shop card, no product page, not checkoutable. */
  published?: boolean;
  /** Hidden from the shop and checkout, with the record kept so it can be restored. */
  archived?: boolean;
}

export const HONEY_PRODUCT_IDS = [2, 3, 9, 10]; // 10 oz, 20 oz, 2 oz, Keeper's Reserve. Id 4 is archived hot honey.
/** 2 oz gift jar. Id 8 stays unused — it was the retired 6 oz hex set. */
export const TWO_OZ_GIFT_JAR_ID = 9;
/** Keeper's Reserve latch-jar batch. Not the retired 6 oz set (id 8). */
export const KEEPERS_RESERVE_ID = 10;
export const ACCESSORY_PRODUCT_IDS = [6, 7];
// Products from https://www.hiveborn.com
// Images now served locally from /public/images/ (copied from ~/Desktop/Hiveborn Images/)
export const PRODUCTS: Product[] = [
  {
    id: 4,
    slug: 'reaper-infused-hot-honey-half-pint',
    name: 'Reaper Infused Hot Honey 1/2 pint',
    price: 1500,
    description: '1/2 pint of spicy reaper-infused hot honey for a sweet kick.',
    image: '/images/hot-honey.png',
    inStock: false,
    archived: true,
    kind: 'honey',
    fulfillment: 'pickup_or_va_ship',
    // Archived: hot honey cannot legally be sold. Hidden from the shop, product page, and checkout. Restore by clearing archived.
  },
  {
    id: 2,
    slug: 'hive-fresh-honey-gift-set-half-pint',
    name: 'Hive Fresh Honey 10 oz Gift Set — half-pint mason jar',
    price: 1500,
    description:
      'Gift set: an 8 oz mason jar filled with 10 oz of honey by weight, packed in a gift bag with a wooden dipper. A ready office or hostess gift. Fresh, hand-harvested from the hive.',
    image: '/images/hero-8oz-web.jpg',
    cardImage: '/images/hero-8oz-square.jpg',
    inStock: true,
    kind: 'honey',
    fulfillment: 'pickup_or_va_ship',
  },
  {
    id: 3,
    slug: 'hive-fresh-honey-gift-set-pint',
    name: 'Hive Fresh Honey 20 oz Gift Set — pint mason jar',
    price: 2500,
    description:
      'Gift set: a 16 oz mason jar filled with 20 oz of honey by weight, packed in a gift bag with a wooden dipper. The generous jar when the gift should be the big one. Fresh, hand-harvested from the hive.',
    image: '/images/hero-pint-web.jpg',
    cardImage: '/images/hero-pint-square.jpg',
    inStock: true,
    kind: 'honey',
    fulfillment: 'pickup_or_va_ship',
  },
  {
    id: TWO_OZ_GIFT_JAR_ID,
    slug: 'two-oz-honey-gift-jar',
    name: '2 oz Honey Gift Jar',
    price: 700,
    bundle: { quantity: 3, price: 1800 },
    description:
      'Taste-size raw, unfiltered honey for a stocking stuffer, party favor, office gift, or small thank-you. A 1.5 oz hexagon jar filled with 2 oz of honey by weight, gold lid, black oval Unfiltered Honey label, packed in a gold organza drawstring bag. $7 each, or three for $18. A wooden dipper is not included.',
    image: '/images/two-oz-gift-main.jpg',
    cardImage: '/images/two-oz-gift-main.jpg',
    photos: [
      {
        src: '/images/two-oz-gift-main.jpg',
        alt: 'Three 2 oz hexagon jars of unfiltered honey with gold lids in gold organza bags on a porch rail, mountain view behind them. A wooden dipper is visible in the left bag in this photo and is not included.',
      },
      {
        src: '/images/two-oz-gift-view-2.jpg',
        alt: 'Three 2 oz honey gift jars in gold organza bags lined up on a white porch rail overlooking hills. A wooden dipper is visible in the left bag in this photo and is not included.',
      },
      {
        src: '/images/two-oz-gift-view-3.jpg',
        alt: 'Three small hexagon jars of unfiltered honey in gold organza bags on a porch rail with a wide mountain view. A wooden dipper is visible in the left bag in this photo and is not included.',
      },
    ],
    footnote: 'The wooden dipper visible in the photos is not included.',
    inStock: true,
    kind: 'honey',
    fulfillment: 'pickup_or_va_ship',
  },
  {
    id: KEEPERS_RESERVE_ID,
    slug: 'keepers-reserve',
    name: "Keeper's Reserve",
    tagline: 'Limited batch, 21 jars',
    badge: 'Limited, 21 jars',
    price: 1200,
    description:
      "Keeper's Reserve is our late season honey pull. A small batch of raw, unfiltered honey in a 5.6 oz glass jar with a wire latch and rubber gasket. Gift-wrapped in a red organza bag with a wooden honey dipper. Fresh, hand-harvested from the hive.",
    image: '/images/keepers-reserve-web.jpg',
    cardImage: '/images/keepers-reserve-web.jpg',
    photos: [
      {
        src: '/images/keepers-reserve-web.jpg',
        alt: "Three latch-top jars of Keeper's Reserve honey, two wrapped in red organza bags with wooden dippers, in front of Christmas gnomes and a ceramic tree. The front jar is labeled 5.6 oz.",
      },
      {
        src: '/images/keepers-reserve-trio.jpg',
        alt: "Three latch-top glass jars of Keeper's Reserve honey on a marble counter, wire latches and rubber gaskets closed.",
      },
    ],
    footnote:
      "Keeper's Reserve is a gift set: a latch-top glass jar of honey, a red organza bag, and a wooden dipper.",
    inStock: true,
    inStoreOnly: true,
    inStoreLocation: 'Battlefield Gelato',
    kind: 'honey',
    fulfillment: 'pickup_or_va_ship',
    // Listed at $12 and not marked sold out. Checkout is closed: in store only at Battlefield Gelato.
    // Batch of 21. There is no remaining-count in this catalog: inStock is the sold-out switch.
    // When the batch is gone, set inStock: false and soldOut: true. Leave the 21-jar badge as the batch line.
  },
  {
    id: 6,
    slug: 'wide-mouth-mason-jar-pump-lids-2-pack',
    name: 'Wide-Mouth Mason Jar Pump Lids (2-Pack) — Kitchen Add-On',
    price: 1499,
    description:
      'Kitchen add-on, not Hiveborn honey. A 2-pack of pump lids for standard wide-mouth mason jars (about 86 mm). Use on jars you already own, or as an add-on if your Hiveborn gift jar is wide-mouth. Confirm mouth size before ordering — these do not fit regular-mouth jars.',
    image: '/images/wide-mouth-pump-lids.svg',
    cardImage: '/images/wide-mouth-pump-lids.svg',
    inStock: true,
    kind: 'accessory',
    fulfillment: 'dropship',
    amazonAsin: 'B0GKZSTKNM',
    published: false,
    // Unpublished until sources are secured. Keep record for a later relaunch.
    // Sourcing (ops, not shown): AliExpress MOQ1 https://www.aliexpress.com/item/3256809437441136.html
    // Alibaba Wuhan QH / FriendBottles mason-jar pump. No Doba/CJ US stock found.
    // Prefer CJ warehouse intake + auto-fulfill, or AliExpress+DSers, once John can log in.
  },
  {
    id: 7,
    slug: 'regular-mouth-stainless-mason-lid-honey-dipper',
    name: 'Regular-Mouth Stainless Mason Lid with Built-In Honey Dipper — Kitchen Add-On',
    price: 1299,
    description:
      'Kitchen add-on, not Hiveborn honey. A stainless lid with a built-in dipper for standard regular-mouth mason jars (about 70 mm). Use on jars you already own, or as an add-on if your Hiveborn gift jar is regular-mouth. Confirm mouth size before ordering — this does not fit wide-mouth jars.',
    image: '/images/regular-mouth-dipper-lid.svg',
    cardImage: '/images/regular-mouth-dipper-lid.svg',
    inStock: true,
    kind: 'accessory',
    fulfillment: 'dropship',
    amazonAsin: 'B0C49HMP73',
    published: false,
    // Unpublished until sources are secured. Keep record for a later relaunch.
    // Sourcing (ops, not shown): AliExpress "honey dipper mason jar lid" (confirm regular/70mm)
    // or CJ Product Sourcing ticket with ASIN photos. Jarware retail ref only.
    // No Doba/CJ catalog stock. Wire CJ/AliExpress when John can log in.
  },
  {
    id: 5,
    slug: 'summer-lotion',
    name: 'Summer Lotion',
    price: 1400,
    description: '4 fl oz. Packaged in glass resealable jar. Ingredients: Organic jojoba oil, organic unrefined coconut oil, Wagyu beef tallow, organic and non-nano & uncoated zinc oxide, and Hiveborn beeswax.',
    image: '/images/summer-lotion.png',
    inStock: true,
    kind: 'house',
    fulfillment: 'pickup_or_us_ship',
  },
  {
    id: 1,
    slug: 'honey-dipper',
    name: 'Honey Dipper',
    price: 300,
    description: 'Classic wooden honey dipper for drizzling.',
    image: '/images/honey-dipper.jpeg',
    inStock: true,
    kind: 'house',
    fulfillment: 'pickup_or_us_ship',
  },
];

export function isPublished(product: Product | undefined): product is Product {
  return product != null && product.published !== false && product.archived !== true;
}

export function getProductById(id: number): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

/** Public shop / product-page lookup. Unpublished SKUs 404. */
export function getPublishedProductBySlug(slug: string): Product | undefined {
  const product = getProductBySlug(slug);
  return isPublished(product) ? product : undefined;
}

export function productPath(product: Pick<Product, 'slug'>): string {
  return `/product/${product.slug}`;
}

export function isHoneyProduct(id: number): boolean {
  return getProductById(id)?.kind === 'honey';
}

export function isAccessoryProduct(id: number): boolean {
  return getProductById(id)?.kind === 'accessory';
}

export function isHouseProduct(id: number): boolean {
  return getProductById(id)?.kind === 'house';
}

/** Badge / disabled-button label for a SKU that cannot be bought right now. */
export function unavailableLabel(product: Pick<Product, 'soldOut'>): string {
  return product.soldOut ? COPY.soldOut : COPY.comingSoon;
}

export function isInStoreOnly(product: Pick<Product, 'inStoreOnly'> | undefined): boolean {
  return product?.inStoreOnly === true;
}

/** Short card label, e.g. "In store only at Battlefield Gelato". */
export function inStoreOnlyLabel(product: Pick<Product, 'inStoreOnly' | 'inStoreLocation'>): string | null {
  if (!isInStoreOnly(product)) return null;
  const place = product.inStoreLocation?.trim();
  return place ? `In store only at ${place}` : 'In store only';
}

/** Product-page notice. Not a control. */
export function inStoreOnlyNotice(
  product: Pick<Product, 'name' | 'inStoreOnly' | 'inStoreLocation'>,
): string | null {
  if (!isInStoreOnly(product)) return null;
  const place = product.inStoreLocation?.trim() || 'the store';
  return `Available in store only at ${place}. ${product.name} can't be purchased through our website checkout.`;
}

export function isPurchasable(id: number): boolean {
  const product = getProductById(id);
  return isPublished(product) && product.inStock === true && !isInStoreOnly(product);
}

/** Overlay catalog name/price/description so cart copy cannot stay stale in localStorage. */
export function withCatalogFields<T extends { id: number }>(item: T): T {
  const product = getProductById(item.id);
  if (!product) return item;
  return {
    ...item,
    name: product.name,
    price: product.price,
    description: product.description,
    image: product.image,
    cardImage: product.cardImage,
    slug: product.slug,
    kind: product.kind,
    fulfillment: product.fulfillment,
  };
}

export function formatPriceCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

/** Shop label such as "3 for $18". Whole-dollar deals omit the cents. */
export function bundleOfferLabel(product: Pick<Product, 'bundle'> | undefined): string | null {
  const bundle = product?.bundle;
  if (!bundle || bundle.quantity < 2) return null;
  const dollars = bundle.price / 100;
  const shown = Number.isInteger(dollars) ? `$${dollars.toFixed(0)}` : formatPriceCents(bundle.price);
  return `${bundle.quantity} for ${shown}`;
}

export interface PricedQuantity {
  id: number;
  price: number;
  quantity: number;
}

export interface ChargePart {
  /** Appended to the product name on a Stripe line, e.g. " (3 for $18)". */
  nameSuffix: string;
  unitCents: number;
  quantity: number;
}

/**
 * Split a cart line into the amounts Stripe should charge.
 * Unit price always comes from the catalog when the id is known.
 * A bundle deal bills full sets at the set price and leftover jars at the unit price.
 */
export function chargeParts(item: PricedQuantity): ChargePart[] {
  const product = getProductById(item.id);
  const unit = product?.price ?? item.price;
  const bundle = product?.bundle;
  if (!bundle || bundle.quantity < 2 || item.quantity < bundle.quantity) {
    return [{ nameSuffix: '', unitCents: unit, quantity: item.quantity }];
  }
  const sets = Math.floor(item.quantity / bundle.quantity);
  const remainder = item.quantity % bundle.quantity;
  const offer = bundleOfferLabel(product);
  const parts: ChargePart[] = [
    {
      nameSuffix: offer ? ` (${offer})` : '',
      unitCents: bundle.price,
      quantity: sets,
    },
  ];
  if (remainder > 0) {
    parts.push({ nameSuffix: '', unitCents: unit, quantity: remainder });
  }
  return parts;
}

export function itemTotalCents(item: PricedQuantity): number {
  return chargeParts(item).reduce((sum, part) => sum + part.unitCents * part.quantity, 0);
}

export function cartSubtotalCents(items: PricedQuantity[]): number {
  return items.reduce((sum, item) => sum + itemTotalCents(item), 0);
}

/** Short cart/checkout note so a 3-for-$18 line is obvious next to the total. */
export function bundleCartNote(item: PricedQuantity): string | null {
  const product = getProductById(item.id);
  const offer = bundleOfferLabel(product);
  if (!product?.bundle || !offer) return null;
  const sets = Math.floor(item.quantity / product.bundle.quantity);
  const remainder = item.quantity % product.bundle.quantity;
  if (sets <= 0) return offer;
  const setLabel = sets === 1 ? offer : `${sets} sets · ${offer}`;
  if (remainder === 0) return setLabel;
  const extras = remainder === 1 ? '1 extra' : `${remainder} extras`;
  return `${setLabel}, plus ${extras} at ${formatPriceCents(product.price)}`;
}

export function productShipNote(id: number): string {
  const product = getProductById(id);
  if (product?.kind === 'accessory') return COPY.accessoryShipNote;
  return product?.kind === 'honey' ? COPY.honeyShipNote : COPY.otherShipNote;
}

/**
 * Cart and checkout gift-set line. The shared note describes the mason-jar sets.
 * A Keeper's Reserve-only cart uses that jar's own footnote instead, so it is not called a mason jar.
 * A mixed cart keeps the shared note and adds the latch-jar footnote.
 */
export function giftNotesForCart(ids: number[]): string[] {
  const honey = ids
    .map((id) => getProductById(id))
    .filter((product): product is Product => product?.kind === 'honey');
  const reserve = honey.find((product) => product.id === KEEPERS_RESERVE_ID);
  const otherHoney = honey.some((product) => product.id !== KEEPERS_RESERVE_ID);
  if (reserve?.footnote && !otherHoney) return [reserve.footnote];
  const notes = [COPY.giftSetNote];
  if (reserve?.footnote && otherHoney) notes.push(reserve.footnote);
  return notes;
}

export const PUBLISHED_PRODUCTS = PRODUCTS.filter((p) => isPublished(p));
export const HONEY_PRODUCTS = PUBLISHED_PRODUCTS.filter((p) => p.kind === 'honey');
export const ACCESSORY_PRODUCTS = PUBLISHED_PRODUCTS.filter((p) => p.kind === 'accessory');
export const HOUSE_PRODUCTS = PUBLISHED_PRODUCTS.filter((p) => p.kind === 'house');
