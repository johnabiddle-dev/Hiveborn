import assert from 'node:assert/strict';
import { test } from 'node:test';
import { existsSync } from 'node:fs';
import { resolveCartItems, subtotalCents, toStripeLineItems } from './checkout';
import { planFulfillment } from './fulfillment';
import { buildStripeShippingOptions } from './shipping';
import {
  TWO_OZ_GIFT_JAR_ID,
  bundleCartNote,
  bundleOfferLabel,
  chargeParts,
  getProductById,
  itemTotalCents,
} from './products';

const FORBIDDEN = [/runaway/i, /run away/i, /93 run/i, /22844/, /saturday/i, /6\s*oz/i];

test('2 oz gift jar charges $7, or $18 for each set of 3, with leftovers at $7', () => {
  const product = getProductById(TWO_OZ_GIFT_JAR_ID);
  assert.ok(product);
  assert.equal(bundleOfferLabel(product), '3 for $18');
  assert.equal(product.price, 700);
  const expectTotals: Record<number, number> = {
    1: 700,
    2: 1400,
    3: 1800,
    4: 2500,
    5: 3200,
    6: 3600,
    7: 4300,
  };
  for (const [qty, cents] of Object.entries(expectTotals)) {
    const quantity = Number(qty);
    assert.equal(itemTotalCents({ id: TWO_OZ_GIFT_JAR_ID, price: 1, quantity }), cents, `qty ${qty}`);
  }
  assert.equal(bundleCartNote({ id: TWO_OZ_GIFT_JAR_ID, price: 700, quantity: 1 }), '3 for $18');
  assert.equal(bundleCartNote({ id: TWO_OZ_GIFT_JAR_ID, price: 700, quantity: 4 }), '3 for $18, plus 1 extra at $7.00');
  assert.equal(bundleCartNote({ id: TWO_OZ_GIFT_JAR_ID, price: 700, quantity: 6 }), '2 sets · 3 for $18');
});

test('stripe line items for 1, 3, and 4 two-oz jars match the bundle total', () => {
  for (const [quantity, cents] of [[1, 700], [3, 1800], [4, 2500]] as const) {
    const resolved = resolveCartItems([{ id: TWO_OZ_GIFT_JAR_ID, quantity, price: 1 }]);
    assert.equal(resolved.ok, true);
    if (!resolved.ok) continue;
    assert.equal(resolved.resolvedItems[0].price, 700);
    const lines = toStripeLineItems(resolved.resolvedItems);
    const charged = lines.reduce((sum, line) => sum + line.price_data.unit_amount * line.quantity, 0);
    assert.equal(charged, cents);
    assert.equal(subtotalCents(resolved.resolvedItems), cents);
    if (quantity === 1) {
      assert.equal(lines.length, 1);
      assert.equal(lines[0].price_data.unit_amount, 700);
      assert.equal(lines[0].quantity, 1);
      assert.equal(lines[0].price_data.product_data.name, '2 oz Honey Gift Jar');
    }
    if (quantity === 3) {
      assert.equal(lines.length, 1);
      assert.equal(lines[0].price_data.unit_amount, 1800);
      assert.equal(lines[0].quantity, 1);
      assert.equal(lines[0].price_data.product_data.name, '2 oz Honey Gift Jar (3 for $18)');
    }
    if (quantity === 4) {
      assert.equal(lines.length, 2);
      assert.equal(lines[0].price_data.unit_amount, 1800);
      assert.equal(lines[0].quantity, 1);
      assert.equal(lines[1].price_data.unit_amount, 700);
      assert.equal(lines[1].quantity, 1);
    }

    const pickup = resolved.plan(true);
    assert.equal(pickup.shippedJarCount, 0);
    const pickupShipping = buildStripeShippingOptions({
      pickup: true,
      jars: pickup.shippedJarCount,
    });
    assert.equal(pickupShipping.length, 1);
    assert.equal(pickupShipping[0].shipping_rate_data.fixed_amount.amount, 0);

    const shipped = planFulfillment([{ id: TWO_OZ_GIFT_JAR_ID, quantity }], false);
    assert.equal(shipped.shippedJarCount, quantity);
    const shipOptions = buildStripeShippingOptions({
      pickup: false,
      jars: shipped.shippedJarCount,
      items: [{ id: TWO_OZ_GIFT_JAR_ID, quantity }],
    });
    const ground = shipOptions[0].shipping_rate_data.fixed_amount.amount;
    const priority = shipOptions[1].shipping_rate_data.fixed_amount.amount;
    assert.ok(ground > 0);
    assert.ok(priority > ground);
    // 2 oz jars are about 0.5 lb packed, plus 1 lb of box. One jar bills as 2 lb; three or four bill as 3 lb.
    if (quantity === 1) assert.equal(ground, 1200);
    if (quantity === 3 || quantity === 4) assert.equal(ground, 1250);
  }
});

test('10 oz and 20 oz stay a flat unit price with no bundle split', () => {
  const resolved = resolveCartItems([
    { id: 2, quantity: 2, price: 1 },
    { id: 3, quantity: 1, price: 1 },
  ]);
  assert.equal(resolved.ok, true);
  if (!resolved.ok) return;
  const lines = toStripeLineItems(resolved.resolvedItems);
  assert.equal(lines.length, 2);
  assert.equal(lines[0].price_data.unit_amount, 1500);
  assert.equal(lines[0].quantity, 2);
  assert.equal(lines[1].price_data.unit_amount, 2500);
  assert.equal(subtotalCents(resolved.resolvedItems), 1500 * 2 + 2500);
  assert.equal(getProductById(2)?.bundle, undefined);
  assert.equal(getProductById(3)?.bundle, undefined);
  assert.equal(getProductById(4)?.inStock, false);
  assert.equal(getProductById(4)?.price, 1500);
});

test('2 oz copy does not promise a dipper, a 6 oz jar, Saturday pickup, or a street address', () => {
  const product = getProductById(TWO_OZ_GIFT_JAR_ID);
  assert.ok(product);
  const text = [
    product.name,
    product.description,
    product.footnote ?? '',
    ...(product.photos ?? []).map((photo) => photo.alt),
  ].join('\n');
  assert.match(text, /stocking stuffer/i);
  assert.match(text, /party favor/i);
  assert.match(text, /not included/i);
  assert.doesNotMatch(text, /with a wooden dipper/i);
  assert.doesNotMatch(text, /includes a (wooden )?dipper/i);
  assert.match(product.description, /A wooden dipper is not included/);
  assert.equal(product.footnote, 'The wooden dipper visible in the photos is not included.');
  for (const re of FORBIDDEN) {
    assert.doesNotMatch(text, re, `copy matched ${re}`);
  }
  assert.doesNotMatch(product.name, /6/);
  for (const photo of product.photos ?? []) {
    assert.equal(existsSync(new URL(`../public${photo.src}`, import.meta.url)), true, photo.src);
  }
  const parts = chargeParts({ id: product.id, price: product.price, quantity: 4 });
  assert.equal(parts.map((part) => part.unitCents * part.quantity).reduce((a, b) => a + b, 0), 2500);
});
