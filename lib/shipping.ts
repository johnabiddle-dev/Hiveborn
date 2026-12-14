/**
 * Hiveborn shipping rates for jars that ship.
 *
 * Packed weight (owner's scale, Dec 14 2026):
 *   10 oz gift set — 1.25 lb
 *   20 oz gift set — 2 lb
 *   plus 1 lb of box and padding per box of up to 8 jars
 *
 * Eight 10 oz jars are 8 × 1.25 + 1 = 11 lb, the box quoted from New Market, VA
 * to Alexandria, VA. That lane is USPS zone 2. The customer pays the Post
 * Office retail price for the billable weight (USPS rounds up to the next
 * pound). Notice 123, effective October 4, 2026:
 *   11 lb zone 2 — Ground Advantage $18.55, Priority Mail $20.55
 * Retail is about double the Pirate Ship label the owner actually buys, so
 * the difference covers the box. Priority is never below that retail price.
 *
 * There is no free-shipping threshold. Pickup in New Market stays free.
 * Honey still ships to Virginia only (gated in lib/fulfillment.ts).
 *
 * Prices are sent to Stripe Checkout as inline `shipping_rate_data`.
 *
 * Standard table, all 10 oz jars (the $120 / 8-jar order):
 *
 *   jars   packed    Ground Advantage   Priority Mail
 *   1      3 lb      $12.50             $13.80
 *   2      4 lb      $13.55             $14.85
 *   3      5 lb      $14.35             $15.75
 *   4      6 lb      $14.70             $16.15
 *   5      8 lb      $15.65             $17.30
 *   6      9 lb      $16.20             $17.95
 *   7      10 lb     $17.10             $19.05
 *   8      11 lb     $18.55             $20.55
 *
 * Same counts of 20 oz jars (2 lb each + 1 lb box):
 *
 *   jars   packed    Ground Advantage   Priority Mail
 *   1      3 lb      $12.50             $13.80
 *   2      5 lb      $14.35             $15.75
 *   3      7 lb      $15.20             $16.85
 *   4      9 lb      $16.20             $17.95
 *   5      11 lb     $18.55             $20.55
 *   6      13 lb     $19.75             $22.00
 *   7      15 lb     $21.00             $23.45
 *   8      17 lb     $22.65             $25.30
 */

/** Largest jar count in one box. A larger order is priced as another box. */
export const JARS_PER_BOX = 8;

/** 1 lb of box and padding on every box. */
const BOX_TARE_OUNCES = 16;

/**
 * Packed ounces per jar, before the shared box.
 * 10 oz gift set = 1.25 lb. 20 oz gift set = 2 lb.
 * The 2 oz jar, lotion, and dipper are lighter estimates so they are not
 * billed as a half-pint of glass. Kitchen add-ons are 0 (supplier dropship).
 */
const PACKED_OUNCES_BY_ID: Record<number, number> = {
  2: 20,
  3: 32,
  9: 8,
  5: 8,
  1: 4,
  6: 0,
  7: 0,
};

/** Unknown Hiveborn jars use the 10 oz gift-set weight. */
const DEFAULT_PACKED_OUNCES = 20;

/**
 * USPS zone 2 retail cents by billable pounds (index 0 unused).
 * Ground Advantage, then Priority Mail. Notice 123, October 4, 2026.
 * 11 lb is the New Market → Alexandria counter quote: $18.55 and $20.55.
 */
const GROUND_ZONE2_CENTS = [
  0,
  1045, 1200, 1250, 1355, 1435, 1470, 1520, 1565, 1620, 1710,
  1855, 1910, 1975, 2030, 2100, 2180, 2265, 2335, 2380, 2420,
];
const PRIORITY_ZONE2_CENTS = [
  0,
  1200, 1315, 1380, 1485, 1575, 1615, 1685, 1730, 1795, 1905,
  2055, 2125, 2200, 2265, 2345, 2435, 2530, 2610, 2665, 2705,
];

export type ShippingMethod = 'pickup' | 'usps_ground_advantage' | 'usps_priority_mail';

export interface ShippingQuote {
  method: ShippingMethod;
  /** Shown to the customer in Stripe Checkout and the confirmation email. */
  displayName: string;
  amountCents: number;
  /** Business days. */
  deliveryEstimate?: { min: number; max: number };
}

export interface ShippableLine {
  id: number;
  quantity?: number;
}

function billablePounds(packedOunces: number): number {
  return Math.max(1, Math.ceil((packedOunces + BOX_TARE_OUNCES) / 16));
}

function zone2Cents(table: readonly number[], pounds: number): number {
  const capped = Math.min(Math.max(pounds, 1), table.length - 1);
  return table[capped];
}

/** Retail Ground Advantage and Priority for one list of per-jar packed ounces. */
export function quotesForPackedOunces(ouncesEach: number[]): { ground: number; priority: number } {
  if (ouncesEach.length === 0) return { ground: 0, priority: 0 };
  let ground = 0;
  let priority = 0;
  for (let start = 0; start < ouncesEach.length; start += JARS_PER_BOX) {
    const box = ouncesEach.slice(start, start + JARS_PER_BOX);
    const pounds = billablePounds(box.reduce((sum, ounces) => sum + ounces, 0));
    const groundCents = zone2Cents(GROUND_ZONE2_CENTS, pounds);
    const priorityCents = zone2Cents(PRIORITY_ZONE2_CENTS, pounds);
    ground += groundCents;
    // Priority stays at or above the counter rate, and above Ground Advantage.
    priority += Math.max(priorityCents, groundCents + 1);
  }
  return { ground, priority };
}

/** Packed ounces of each Hiveborn jar on these lines. Dropship add-ons contribute nothing. */
export function packedOuncesForLines(items: ShippableLine[]): number[] {
  const ounces: number[] = [];
  for (const item of items) {
    const quantity = Math.floor(Number(item.quantity ?? 1));
    if (!Number.isFinite(quantity) || quantity <= 0) continue;
    const each = PACKED_OUNCES_BY_ID[item.id] ?? DEFAULT_PACKED_OUNCES;
    if (each <= 0) continue;
    for (let i = 0; i < quantity; i++) ounces.push(each);
  }
  return ounces;
}

/** Ground Advantage for this many 10 oz gift sets. Always charged when jars ship. */
export function groundAdvantageCents(jars: number): number {
  if (jars <= 0) return 0;
  return quotesForPackedOunces(Array.from({ length: jars }, () => DEFAULT_PACKED_OUNCES)).ground;
}

/** Priority Mail for this many 10 oz gift sets. At or above zone 2 retail, always above Ground. */
export function priorityMailCents(jars: number): number {
  if (jars <= 0) return 0;
  return quotesForPackedOunces(Array.from({ length: jars }, () => DEFAULT_PACKED_OUNCES)).priority;
}

export const PICKUP_QUOTE: ShippingQuote = {
  method: 'pickup',
  displayName: 'Free pickup in New Market, VA',
  amountCents: 0,
};

function quotesFromOunces(ouncesEach: number[]): ShippingQuote[] {
  if (ouncesEach.length === 0) return [];
  const prices = quotesForPackedOunces(ouncesEach);
  return [
    {
      method: 'usps_ground_advantage',
      displayName: 'USPS Ground Advantage',
      amountCents: prices.ground,
      deliveryEstimate: { min: 2, max: 5 },
    },
    {
      method: 'usps_priority_mail',
      displayName: 'USPS Priority Mail',
      amountCents: prices.priority,
      deliveryEstimate: { min: 1, max: 3 },
    },
  ];
}

/** Shipping choices for a count of 10 oz gift sets. Cheapest (Ground Advantage) first. */
export function shippingQuotes(jars: number): ShippingQuote[] {
  if (jars <= 0) return [];
  return quotesFromOunces(Array.from({ length: jars }, () => DEFAULT_PACKED_OUNCES));
}

/** Shipping choices for the jars actually in the cart (10 oz and 20 oz weigh differently). */
export function shippingQuotesForLines(items: ShippableLine[]): ShippingQuote[] {
  return quotesFromOunces(packedOuncesForLines(items));
}

export interface StripeShippingOption {
  shipping_rate_data: {
    type: 'fixed_amount';
    fixed_amount: { amount: number; currency: 'usd' };
    display_name: string;
    delivery_estimate?: {
      minimum: { unit: 'business_day'; value: number };
      maximum: { unit: 'business_day'; value: number };
    };
    metadata: Record<string, string>;
  };
}

export function toStripeShippingOption(quote: ShippingQuote, jars: number): StripeShippingOption {
  return {
    shipping_rate_data: {
      type: 'fixed_amount',
      fixed_amount: { amount: quote.amountCents, currency: 'usd' },
      display_name: quote.displayName,
      ...(quote.deliveryEstimate
        ? {
            delivery_estimate: {
              minimum: { unit: 'business_day' as const, value: quote.deliveryEstimate.min },
              maximum: { unit: 'business_day' as const, value: quote.deliveryEstimate.max },
            },
          }
        : {}),
      metadata: { method: quote.method, jarCount: String(jars) },
    },
  };
}

/**
 * Stripe Checkout `shipping_options`. Pickup is one free option. Shipped orders
 * get paid Ground Advantage (default) and Priority Mail. Order size never
 * waives either rate. Pass `items` so 20 oz jars are billed heavier than 10 oz.
 */
export function buildStripeShippingOptions(args: {
  pickup: boolean;
  jars: number;
  items?: ShippableLine[];
}): StripeShippingOption[] {
  if (args.pickup || args.jars <= 0) {
    return [toStripeShippingOption(PICKUP_QUOTE, 0)];
  }
  const ounces = args.items ? packedOuncesForLines(args.items) : Array.from({ length: args.jars }, () => DEFAULT_PACKED_OUNCES);
  const priced = ounces.length > 0 ? ounces : Array.from({ length: args.jars }, () => DEFAULT_PACKED_OUNCES);
  return quotesFromOunces(priced).map((quote) => toStripeShippingOption(quote, priced.length));
}

export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
