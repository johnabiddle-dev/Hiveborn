import { groundAdvantageCents, priorityMailCents } from '@/lib/shipping';

function shippingDollars(cents: number): string {
  const text = (cents / 100).toFixed(2);
  return `$${text.endsWith('.00') ? text.slice(0, -3) : text}`;
}

const GROUND_START = shippingDollars(groundAdvantageCents(1));
const PRIORITY_START = shippingDollars(priorityMailCents(1));
const GROUND_EIGHT = shippingDollars(groundAdvantageCents(8));
const PRIORITY_EIGHT = shippingDollars(priorityMailCents(8));

export const CONTACT_EMAIL = 'johnabiddle@gmail.com';
export const CONTACT_PHONE = '540-400-4586';
export const CONTACT_PHONE_TEL = '5404004586';
/**
 * Public pickup location. The street address is intentionally NOT published
 * anywhere on the site or in customer emails — John texts it after an order.
 */
export const PICKUP_LOCATION = 'New Market, VA';
export const PICKUP_TEXT_NOTE = "We'll text you the pickup address and time after you order.";
export const PICKUP_CONTACT = `text ${CONTACT_PHONE} or email ${CONTACT_EMAIL}`;
export const PICKUP_SCHEDULE_NOTE = `${PICKUP_TEXT_NOTE} Questions? ${PICKUP_CONTACT}.`;
/** Approved site line for the product / pickup / checkout area. */
export const PICKUP_OR_SHIP_TAGLINE =
  'Pick up at the farm and meet the bees, or have it shipped anywhere in Virginia. Shipping is calculated at checkout.';

/** IG/FB conversion line: text is equal to email. Shown below the products, not in the hero. */
export const CONVERSION_CTA = `Order at hiveborn.com → Pickup in ${PICKUP_LOCATION}. ${PICKUP_TEXT_NOTE} Questions? ${PICKUP_CONTACT}.`;
export const STICKY_MOBILE_CTA = `Order · Questions? Text ${CONTACT_PHONE}`;
/** Shown at the top only after a visitor clicks to order, and on checkout. */
export const ORDER_CONTACT_BANNER = `Questions while you order? ${PICKUP_CONTACT}.`;

/** Customer-facing pickup + shipping copy. Pickup is order-online; John texts the address and time after the order — not walk-in. */
export const COPY = {
  metaTitle: 'Christmas at Hiveborn',
  metaDescription: `Christmas at Hiveborn. Raw, unfiltered honey from New Market, Virginia. ${PICKUP_OR_SHIP_TAGLINE} Questions? ${PICKUP_CONTACT}.`,
  heroSub: 'Local, raw, unfiltered honey from New Market, Virginia.',
  heroPickup: CONVERSION_CTA,
  conversionCta: CONVERSION_CTA,
  orderContactBanner: ORDER_CONTACT_BANNER,
  stickyMobileCta: STICKY_MOBILE_CTA,
  honeyShipNote: `${PICKUP_OR_SHIP_TAGLINE} Pickup in ${PICKUP_LOCATION} is free. ${PICKUP_TEXT_NOTE} Questions? ${PICKUP_CONTACT}.`,
  otherShipNote: `Ships continental US (shipping calculated at checkout), or free pickup in ${PICKUP_LOCATION}. ${PICKUP_TEXT_NOTE} Questions? ${PICKUP_CONTACT}.`,
  accessoryShipNote:
    'Kitchen add-on — not Hiveborn honey. Supplier dropships from overseas (often China). Typical delivery 2–4 weeks. Hiveborn does not inventory or ship this.',
  accessoryPageShipNote:
    'This is a kitchen add-on for mason jars you already own (or for a Hiveborn gift jar if the mouth size matches). It is not cottage-food honey and is not sold as Hiveborn honey. Hiveborn does not inventory or ship this item — a supplier dropships it to the address you give at checkout. These lids typically ship from China or another international warehouse. Plan on about 2–4 weeks. Exact CJ / AliExpress listing URLs will be wired when John can log into those accounts. Continental US only.',
  kitchenAddOnsHeading: 'Kitchen add-ons',
  kitchenAddOnsIntro:
    'Mason-jar lids and pumps for jars you already own, or as an add-on for our gift jars if the mouth size matches. These are not Hiveborn honey. A supplier dropships them from overseas (often China; typically 2–4 weeks).',
  cartDrawerNote: `${PICKUP_OR_SHIP_TAGLINE} Pickup in ${PICKUP_LOCATION} is free. Questions? ${PICKUP_CONTACT}.`,
  pickupScheduleNote: PICKUP_SCHEDULE_NOTE,
  pickupShippingBlurb: `${PICKUP_OR_SHIP_TAGLINE} Pickup in ${PICKUP_LOCATION} is free. ${PICKUP_TEXT_NOTE} Questions? ${PICKUP_CONTACT}. USPS Ground Advantage starts at ${GROUND_START} and USPS Priority Mail starts at ${PRIORITY_START}. Both increase with the number and size of jars, and shipped orders always pay shipping. Eight 10 oz jars is ${GROUND_EIGHT} Ground Advantage or ${PRIORITY_EIGHT} Priority Mail. Honey ships in Virginia only. Summer Lotion and Dipper ship continental US.`,
  footerPickup: 'Pickup in New Market, VA · Ships anywhere in Virginia · Text or email:',
  footerHoney: 'Honey ships in Virginia only.',
  cartPageNote: `${PICKUP_OR_SHIP_TAGLINE} Pickup in ${PICKUP_LOCATION} is free. ${PICKUP_TEXT_NOTE} Questions? ${PICKUP_CONTACT}. Honey ships in Virginia only.`,
  cartSplitNote:
    'Mixed cart: honey gift sets stay pickup in New Market, VA (we’ll text you the address and time). Kitchen add-ons always ship to your address via supplier dropship.',
  checkoutIntro: `${PICKUP_OR_SHIP_TAGLINE} Questions? ${PICKUP_CONTACT}. Honey ships in Virginia; lotion and dippers ship continental US.`,
  checkoutPickupLabel: `Free pickup in ${PICKUP_LOCATION} — come meet the bees.`,
  checkoutPickupHint: `${PICKUP_TEXT_NOTE} Questions? ${PICKUP_CONTACT}.`,
  checkoutUncheck: 'Uncheck to have it shipped. You’ll choose USPS Ground Advantage or Priority Mail on the secure Stripe page.',
  checkoutPickupWithAccessories:
    'Honey gift sets in a mixed cart stay pickup-only. Kitchen add-ons still ship to the address below via supplier dropship.',
  checkoutPickupLine: `Pickup in ${PICKUP_LOCATION} (free)`,
  checkoutShippingHoney: 'Virginia shipping (calculated at checkout)',
  checkoutShippingOther: 'Shipping (calculated at checkout)',
  checkoutShippingAccessory: 'Kitchen add-on shipping (supplier dropship)',
  checkoutShippingSplit: 'Kitchen add-on shipping (honey is pickup)',
  checkoutPickupTotal: 'Pickup total',
  checkoutShippingNote: `Shipping is calculated at checkout from the packed weight of the jars. Shipped orders always pay shipping. USPS Ground Advantage starts at ${GROUND_START} and USPS Priority Mail starts at ${PRIORITY_START}. Eight 10 oz jars is ${GROUND_EIGHT} Ground Advantage or ${PRIORITY_EIGHT} Priority Mail; heavier jars cost more. Honey ships in Virginia only. Summer Lotion and Dipper ship continental US.`,
  checkoutSplitBanner:
    'Split fulfillment: honey gift sets stay pickup in New Market, VA (we’ll text you the address and time). Kitchen add-ons ship separately to the address below — a supplier dropships them from overseas (often China; typically 2–4 weeks). Hiveborn does not inventory or ship the lids.',
  checkoutAccessoryOnlyNote:
    'Kitchen add-ons cannot be picked up. Enter the ship-to address — the supplier dropships from overseas (often China). Typical delivery 2–4 weeks.',
  checkoutAddressHoney: 'Contact information (we’ll text you pickup details)',
  checkoutAddressShip: 'Shipping Address',
  checkoutAddressSplit: 'Ship-to address for kitchen add-ons (also used as pickup contact)',
  honeyOutsideVa: `Honey cannot ship outside Virginia. Choose free pickup in ${PICKUP_LOCATION} or a VA address.`,
  honeyOutsideVaAlert: `Honey can only be shipped to Virginia. Choose free pickup in ${PICKUP_LOCATION} or a VA address.`,
  continentalOnly: 'We only ship lotion and dippers in the continental US.',
  checkoutPickupFooter: `Pickup in ${PICKUP_LOCATION} is free — no shipping charged. You’ll pay on Stripe first. ${PICKUP_TEXT_NOTE}`,
  checkoutPickupAfterPay: `After you pay, we'll text you the pickup address and time. You can also ${PICKUP_CONTACT}.`,
  checkoutShipFooter: 'Choose USPS Ground Advantage or Priority Mail on the secure Stripe page. Honey ships to Virginia only.',
  checkoutSplitFooter:
    'You will pay once. Honey / house items are marked for pickup in New Market, VA (we’ll text you the address and time). Kitchen add-ons ship separately to your address via supplier dropship.',
  successPickup: `Your order is marked for pickup in ${PICKUP_LOCATION}. ${PICKUP_SCHEDULE_NOTE} When you pick up you can see the bees that made it.`,
  successShip: 'Hiveborn items will be shipped to the address you provided.',
  successDropship:
    'Kitchen add-ons will be supplier-dropshipped to the address you provided, typically from China or another international warehouse (about 2–4 weeks). Hiveborn does not inventory or ship these items.',
  successSplit: `Split fulfillment: honey gift sets are pickup in ${PICKUP_LOCATION}. ${PICKUP_SCHEDULE_NOTE} Kitchen add-ons ship separately to your address via supplier dropship (often China; typically 2–4 weeks).`,
  successPickupBadge: `✓ Pickup in ${PICKUP_LOCATION} (we’ll text you the address and time)`,
  successShipBadge: '✓ Hiveborn shipping',
  successDropshipBadge: '✓ Kitchen add-ons: supplier dropship',
  successSplitBadge: '✓ Split fulfillment — honey pickup + lids ship',
  webhookPickup: `Pickup in ${PICKUP_LOCATION}. ${PICKUP_SCHEDULE_NOTE} When you pick up you can see the bees that made it.`,
  webhookDropship:
    'Kitchen add-ons (not Hiveborn honey) are supplier-dropshipped separately to this address. Packages typically ship from China or another international warehouse (about 2–4 weeks). Hiveborn does not inventory or ship these items.',
  webhookSplitBanner:
    'Split fulfillment: honey / house items are pickup in New Market, VA (we’ll text you the address and time). Kitchen add-ons ship separately via supplier dropship.',
  splitFulfillmentHeadline:
    'This order has split fulfillment: honey / house items are pickup in New Market, VA; kitchen add-ons ship separately via supplier dropship.',
  lineAccessoryFulfillment: 'Ships separately — supplier dropship',
  linePickupFulfillment: `Pickup in ${PICKUP_LOCATION}`,
  lineHoneyShipFulfillment: 'Hiveborn ships (Virginia only)',
  lineHouseShipFulfillment: 'Hiveborn ships (continental US)',
  comingSoon: 'Coming soon',
  soldOut: 'Sold out',
  giftSetNote:
    'Hive Fresh honey is sold as a gift set: mason jar of honey, gift bag, and wooden dipper.',
  kitchenBadge: 'Kitchen add-on',
  christmasKicker: 'Christmas at Hiveborn',
  christmasBanner:
    'Every order is a surprise: some jars come with a special Christmas charm and a red holiday gift bag.',
  christmasBannerDetail:
    'Any honey jar can be a lucky one — 20 oz, 10 oz, or 2 oz. No extra cost, and you can’t choose the charm. Order to find out what you get.',
  christmasBadge: 'Christmas charm surprise',
  christmasStripHeading: 'Charms you might find',
  christmasStripCaption:
    'Lucky jars get a special Christmas charm and a red holiday gift bag. Not every jar has one, and the design is a surprise.',
  christmasGiftLine: 'Stocking stuffers from $7, office gifts by the handful, and a sweet treat for everyone on your list.',
  giftGuideHeading: 'Gift Guide',
  giftGuideIntro: 'Office gifts, stocking stuffers, and a sweet treat for anyone.',
  officeGiftsTitle: 'Office gifts',
  officeGiftsBody:
    'Treat coworkers, teams, and clients: a stack of 2 oz jars ($7, or 3 for $18) or 10 oz gift sets ($15).',
  stockingTitle: 'Stocking stuffers',
  stockingBody: 'The 2 oz honey gift jar is $7, or three for $18.',
  anySizeTitle: 'A gift of any size for anyone',
  anySizeBody:
    'Everybody loves local honey: $7 2 oz jar, $18 three-pack, $15 10 oz, $25 20 oz. Every order could be a lucky one with a Christmas charm and red gift bag.',
  returnsKicker: 'New Market, Virginia',
  returnsHeading: 'Returns policy',
  returnsIntro:
    'Hiveborn is a small family apiary in New Market, Virginia. We keep the bees, harvest the honey by hand, and jar it ourselves. This covers orders placed on hiveborn.com.',
  returnsNoReturnsHeading: 'No returns and no exchanges',
  returnsNoReturns:
    'Because raw honey is a food product, all sales are final. Hiveborn does not accept returns or exchanges.',
  returnsDamagedHeading: 'Damaged product or a broken jar',
  returnsDamaged: 'If a jar arrives broken or damaged, we handle it case by case.',
  returnsDamagedContact: `Email ${CONTACT_EMAIL} or text ${CONTACT_PHONE} and tell us what arrived.`,
  returnsMetaDescription:
    'Hiveborn does not accept returns or exchanges. Because raw honey is a food product, all sales are final. If a jar arrives broken or damaged, we handle it case by case.',
  returnsHomeLine: 'All sales are final.',
};

/** Public path for the returns policy. Linked from the footer and pickup section. */
export const RETURNS_PATH = '/returns';
