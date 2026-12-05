import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONVERSION_CTA,
  COPY,
  PICKUP_OR_SHIP_TAGLINE,
  PICKUP_SCHEDULE_NOTE,
  PICKUP_TEXT_NOTE,
} from './copy';
import * as copyModule from './copy';
import {
  fulfillmentCustomerText,
  planFulfillment,
  successFulfillmentMessage,
} from './fulfillment';
import { existsSync } from 'node:fs';
import { resolveCartItems } from './checkout';
import {
  ACCESSORY_PRODUCTS,
  HONEY_PRODUCTS,
  KEEPERS_RESERVE_ID,
  PUBLISHED_PRODUCTS,
  getProductById,
  giftNotesForCart,
  inStoreOnlyLabel,
  inStoreOnlyNotice,
  isPurchasable,
} from './products';

test('conversion CTA puts text number beside email and says pickup in New Market', () => {
  assert.match(CONVERSION_CTA, new RegExp(CONTACT_PHONE));
  assert.match(CONVERSION_CTA, new RegExp(CONTACT_EMAIL));
  assert.match(CONVERSION_CTA, /Pickup in New Market, VA/);
  assert.ok(CONVERSION_CTA.includes(PICKUP_TEXT_NOTE));
  assert.match(CONVERSION_CTA, /hiveborn\.com/);
});

// The street address and driveway map pin must never be published (site or emails).
const FORBIDDEN = [/runaway/i, /run away/i, /93 run/i, /38\.644/, /78\.625/, /google\.com\/maps/i, /maps\.app\.goo\.gl/i, /goo\.gl/i, /22844/];

function allCopyStrings(): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  for (const [k, v] of Object.entries(copyModule)) {
    if (typeof v === 'string') out.push([k, v]);
  }
  for (const [k, v] of Object.entries(COPY)) {
    if (typeof v === 'string') out.push([`COPY.${k}`, v]);
  }
  return out;
}

test('no public copy contains the street address, ZIP, or a map pin', () => {
  for (const [name, value] of allCopyStrings()) {
    for (const re of FORBIDDEN) {
      assert.doesNotMatch(value, re, `${name} must not include ${re}`);
    }
  }
});

test('approved pickup / shipping tagline is used on product, cart, and checkout copy', () => {
  assert.equal(
    PICKUP_OR_SHIP_TAGLINE,
    'Pick up at the farm and meet the bees, or have it shipped anywhere in Virginia. Shipping is calculated at checkout.'
  );
  for (const value of [COPY.honeyShipNote, COPY.cartPageNote, COPY.cartDrawerNote, COPY.checkoutIntro, COPY.pickupShippingBlurb]) {
    assert.ok(value.includes(PICKUP_OR_SHIP_TAGLINE));
  }
});

test('no copy advertises Saturday-only pickup', () => {
  for (const [name, value] of allCopyStrings()) {
    assert.doesNotMatch(value, /saturday/i, `${name} must not mention Saturday`);
  }
});

test('homepage, product, footer, and cart pickup copy include the phone', () => {
  for (const [name, value] of Object.entries({
    heroPickup: COPY.heroPickup,
    honeyShipNote: COPY.honeyShipNote,
    otherShipNote: COPY.otherShipNote,
    conversionCta: COPY.conversionCta,
    orderContactBanner: COPY.orderContactBanner,
    stickyMobileCta: COPY.stickyMobileCta,
    pickupShippingBlurb: COPY.pickupShippingBlurb,
    cartPageNote: COPY.cartPageNote,
    cartDrawerNote: COPY.cartDrawerNote,
    checkoutIntro: COPY.checkoutIntro,
    checkoutPickupHint: COPY.checkoutPickupHint,
    checkoutPickupAfterPay: COPY.checkoutPickupAfterPay,
    metaDescription: COPY.metaDescription,
  })) {
    assert.match(value, new RegExp(CONTACT_PHONE), `${name} should include ${CONTACT_PHONE}`);
  }
});

test('confirmation surfaces include the phone and the we-will-text note', () => {
  assert.match(PICKUP_SCHEDULE_NOTE, new RegExp(CONTACT_PHONE));
  assert.match(COPY.successPickup, new RegExp(CONTACT_PHONE));
  assert.match(COPY.successSplit, new RegExp(CONTACT_PHONE));
  assert.match(COPY.webhookPickup, new RegExp(CONTACT_PHONE));
  assert.match(COPY.webhookSplitBanner, /text you the address/);
  assert.ok(COPY.successPickup.includes(PICKUP_TEXT_NOTE));
  assert.ok(COPY.webhookPickup.includes(PICKUP_TEXT_NOTE));
});

test('order success and confirmation email pickup text include the phone', () => {
  const pickupPlan = planFulfillment([{ id: 3 }], true);
  const success = successFulfillmentMessage(pickupPlan);
  const email = fulfillmentCustomerText(pickupPlan, 'Customer St\nRichmond VA 23220');
  assert.match(success, new RegExp(CONTACT_PHONE));
  assert.match(email, new RegExp(CONTACT_PHONE));
  assert.match(email, new RegExp(CONTACT_EMAIL));
  for (const re of FORBIDDEN) {
    assert.doesNotMatch(success, re);
    assert.doesNotMatch(email, re);
  }
});

test('footer copy tells people to text or email', () => {
  assert.match(COPY.footerPickup, /Text or email/i);
});

test('catalog guards stay in place', () => {
  assert.equal(getProductById(3)?.price, 2500);
  assert.equal(getProductById(2)?.price, 1500);
  assert.equal(getProductById(2)?.inStock, true);
  assert.equal(getProductById(3)?.inStock, true);
  assert.equal(isPurchasable(2), true);
  assert.equal(isPurchasable(3), true);
  assert.equal(getProductById(4)?.archived, true);
  assert.equal(getProductById(4)?.inStock, false);
  assert.equal(isPurchasable(4), false);
  assert.equal(HONEY_PRODUCTS.some((product) => product.id === 4), false);
  assert.equal(PUBLISHED_PRODUCTS.some((product) => /reaper|hot honey/i.test(product.name)), false);
  // Retired 6 oz hex gift set (former id 8) is gone. Keeper's Reserve is a separate $12 latch jar.
  assert.equal(getProductById(8), undefined);
  assert.equal(isPurchasable(8), false);
  assert.equal(HONEY_PRODUCTS.some((product) => product.id === 8 || /6\s*oz/i.test(product.name)), false);
  assert.equal(PUBLISHED_PRODUCTS.some((product) => /6\s*oz/i.test(product.name)), false);
  assert.equal(PUBLISHED_PRODUCTS.filter((product) => product.price === 1200).map((product) => product.id).join(','), String(KEEPERS_RESERVE_ID));
  const twoOz = getProductById(9);
  assert.equal(twoOz?.name, '2 oz Honey Gift Jar');
  assert.equal(twoOz?.price, 700);
  assert.equal(twoOz?.inStock, true);
  assert.equal(isPurchasable(9), true);
  assert.equal(twoOz?.kind, 'honey');
  assert.equal(twoOz?.fulfillment, 'pickup_or_va_ship');
  assert.equal(twoOz?.bundle?.quantity, 3);
  assert.equal(twoOz?.bundle?.price, 1800);
  assert.equal(HONEY_PRODUCTS.some((product) => product.id === 9), true);
  const reserve = getProductById(KEEPERS_RESERVE_ID);
  assert.ok(reserve);
  assert.equal(reserve.name, "Keeper's Reserve");
  assert.equal(reserve.tagline, 'Limited batch, 21 jars');
  assert.equal(reserve.badge, 'Limited, 21 jars');
  assert.equal(reserve.price, 1200);
  assert.equal(reserve.inStock, true);
  assert.equal(reserve.soldOut, undefined);
  assert.equal(reserve.inStoreOnly, true);
  assert.equal(reserve.inStoreLocation, 'Battlefield Gelato');
  assert.equal(isPurchasable(KEEPERS_RESERVE_ID), false);
  assert.equal(inStoreOnlyLabel(reserve), 'In store only at Battlefield Gelato');
  assert.equal(
    inStoreOnlyNotice(reserve),
    "Available in store only at Battlefield Gelato. Keeper's Reserve can't be purchased through our website checkout.",
  );
  assert.match(reserve.description, /Keeper's Reserve is our late season honey pull\./);
  assert.equal(reserve.kind, 'honey');
  assert.equal(reserve.fulfillment, 'pickup_or_va_ship');
  assert.equal(reserve.bundle, undefined);
  assert.equal(HONEY_PRODUCTS.some((product) => product.id === KEEPERS_RESERVE_ID), true);
  const reserveText = [
    reserve.name,
    reserve.tagline ?? '',
    reserve.badge ?? '',
    reserve.description,
    reserve.footnote ?? '',
    ...(reserve.photos ?? []).map((photo) => photo.alt),
  ].join('\n');
  assert.match(reserveText, /5\.6 oz/);
  assert.match(reserveText, /wire latch/i);
  assert.match(reserveText, /rubber gasket/i);
  assert.match(reserveText, /red organza/i);
  assert.match(reserveText, /wooden honey dipper|wooden dipper/i);
  assert.match(reserveText, /Limited batch, 21 jars/);
  assert.match(reserveText, /Limited, 21 jars/);
  assert.match(reserveText, /late season honey pull/);
  // 5.6 oz is this jar. A bare "6 oz" product is still forbidden.
  assert.doesNotMatch(reserveText, /(?<![\d.])6\s*oz/i);
  assert.doesNotMatch(reserveText, /\$14|18 jars|local shop|saturday|reaper|hot honey|runaway|22844/i);
  for (const photo of reserve.photos ?? []) {
    assert.equal(existsSync(new URL(`../public${photo.src}`, import.meta.url)), true, photo.src);
  }
  const resolved = resolveCartItems([{ id: KEEPERS_RESERVE_ID, quantity: 1, price: 1 }]);
  assert.equal(resolved.ok, false);
  if (!resolved.ok) {
    assert.match(resolved.error, /Available in store only at Battlefield Gelato/);
    assert.match(resolved.error, /can't be purchased through our website checkout/);
  }
  const mixed = resolveCartItems([
    { id: 2, quantity: 1, price: 1 },
    { id: KEEPERS_RESERVE_ID, quantity: 1, price: 1 },
  ]);
  assert.equal(mixed.ok, false);
  assert.deepEqual(giftNotesForCart([KEEPERS_RESERVE_ID]), [reserve.footnote]);
  assert.deepEqual(giftNotesForCart([3]), [COPY.giftSetNote]);
  assert.deepEqual(giftNotesForCart([3, KEEPERS_RESERVE_ID]), [COPY.giftSetNote, reserve.footnote]);
  assert.deepEqual(giftNotesForCart([9]), [COPY.giftSetNote]);
  assert.deepEqual(giftNotesForCart([1]), [COPY.giftSetNote]);
  assert.equal(getProductById(6)?.published, false);
  assert.equal(getProductById(7)?.published, false);
  assert.equal(ACCESSORY_PRODUCTS.length, 0);
});
