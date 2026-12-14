import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { planFulfillment } from './fulfillment';
import { getProductById } from './products';
import {
  buildStripeShippingOptions,
  groundAdvantageCents,
  priorityMailCents,
  shippingQuotes,
} from './shipping';

/** Zone 2 retail for n × 10 oz jars + 1 lb box. See the table in lib/shipping.ts. */
const GROUND_10OZ = [0, 1250, 1355, 1435, 1470, 1565, 1620, 1710, 1855];
const PRIORITY_10OZ = [0, 1380, 1485, 1575, 1615, 1730, 1795, 1905, 2055];

test('10 oz rates follow zone 2 retail and rise with every jar', () => {
  for (let jars = 1; jars <= 8; jars++) {
    assert.equal(groundAdvantageCents(jars), GROUND_10OZ[jars]);
    assert.equal(priorityMailCents(jars), PRIORITY_10OZ[jars]);
    assert.ok(priorityMailCents(jars) > groundAdvantageCents(jars));
    assert.ok(groundAdvantageCents(jars) > groundAdvantageCents(jars - 1));
    assert.ok(priorityMailCents(jars) > priorityMailCents(jars - 1));
  }
});

test('eight 10 oz jars match the New Market to Alexandria counter quote', () => {
  // 8 × 1.25 lb + 1 lb box = 11 lb. Counter: Ground Advantage $18.55, Priority $20.55.
  assert.equal(groundAdvantageCents(8), 1855);
  assert.equal(priorityMailCents(8), 2055);
});

test('20 oz jars are billed at 2 lb each, still at or above retail Priority', () => {
  const opts = buildStripeShippingOptions({
    pickup: false,
    jars: 8,
    items: [{ id: 3, quantity: 8 }],
  });
  assert.deepEqual(
    opts.map((opt) => opt.shipping_rate_data.fixed_amount.amount),
    [2265, 2530],
  );
  assert.ok(opts[1].shipping_rate_data.fixed_amount.amount >= 2530);
  assert.ok(opts[0].shipping_rate_data.fixed_amount.amount > groundAdvantageCents(8));
});

test('9+ jars keep climbing as another box instead of resetting', () => {
  assert.equal(groundAdvantageCents(9), 1855 + 1250);
  assert.equal(priorityMailCents(9), 2055 + 1380);
  assert.equal(groundAdvantageCents(16), 1855 * 2);
  assert.equal(priorityMailCents(16), 2055 * 2);
  let previousGround = 0;
  let previousPriority = 0;
  for (let jars = 1; jars <= 16; jars++) {
    const ground = groundAdvantageCents(jars);
    const priority = priorityMailCents(jars);
    assert.ok(ground > previousGround, `ground dropped at ${jars} jars`);
    assert.ok(priority > previousPriority, `priority dropped at ${jars} jars`);
    assert.ok(ground > 0);
    assert.ok(priority > ground);
    previousGround = ground;
    previousPriority = priority;
  }
});

test('six 10 oz jars still pay both methods', () => {
  const quotes = shippingQuotes(6);
  assert.equal(quotes[0].method, 'usps_ground_advantage');
  assert.equal(quotes[0].displayName, 'USPS Ground Advantage');
  assert.equal(quotes[0].amountCents, 1620);
  assert.equal(quotes[1].method, 'usps_priority_mail');
  assert.equal(quotes[1].displayName, 'USPS Priority Mail');
  assert.equal(quotes[1].amountCents, 1795);
});

test('an 8-jar shipped cart gets only paid shipping options', () => {
  // The order that previously checked out free: 8 × 10 oz gift sets at $15 = $120.
  const tenOz = getProductById(2);
  assert.equal(tenOz?.price, 1500);
  assert.equal(8 * (tenOz?.price ?? 0), 12000);

  const items = [{ id: 2, quantity: 8 }];
  const plan = planFulfillment(items, false);
  assert.equal(plan.honeyShips, true);
  assert.equal(plan.honeyHousePickup, false);
  assert.equal(plan.shippedJarCount, 8);

  const opts = buildStripeShippingOptions({
    pickup: plan.honeyHousePickup,
    jars: plan.shippedJarCount,
    items,
  });
  assert.equal(opts.length, 2);
  assert.deepEqual(
    opts.map((opt) => [
      opt.shipping_rate_data.display_name,
      opt.shipping_rate_data.fixed_amount.amount,
    ]),
    [
      ['USPS Ground Advantage', 1855],
      ['USPS Priority Mail', 2055],
    ],
  );
  for (const opt of opts) {
    assert.ok(opt.shipping_rate_data.fixed_amount.amount > 0);
    assert.equal(opt.shipping_rate_data.fixed_amount.currency, 'usd');
    assert.doesNotMatch(opt.shipping_rate_data.display_name, /free/i);
    assert.equal(opt.shipping_rate_data.metadata.jarCount, '8');
  }
});

test('Stripe shipping_options: pickup is a single free option', () => {
  const plan = planFulfillment([{ id: 2, quantity: 8 }], true);
  assert.equal(plan.shippedJarCount, 0);
  const opts = buildStripeShippingOptions({ pickup: true, jars: plan.shippedJarCount, items: [{ id: 2, quantity: 8 }] });
  assert.equal(opts.length, 1);
  assert.equal(opts[0].shipping_rate_data.fixed_amount.amount, 0);
  assert.match(opts[0].shipping_rate_data.display_name, /pickup in New Market, VA/i);
});

test('Stripe shipping_options: a 2-jar shipped order gets Ground then Priority, both paid', () => {
  const opts = buildStripeShippingOptions({ pickup: false, jars: 2 });
  assert.equal(opts.length, 2);
  assert.equal(opts[0].shipping_rate_data.display_name, 'USPS Ground Advantage');
  assert.equal(opts[0].shipping_rate_data.fixed_amount.amount, 1355);
  assert.equal(opts[1].shipping_rate_data.display_name, 'USPS Priority Mail');
  assert.equal(opts[1].shipping_rate_data.fixed_amount.amount, 1485);
  assert.ok(opts.every((opt) => opt.shipping_rate_data.fixed_amount.amount > 0));
});

test('customer-facing copy no longer offers free shipping over an order size', () => {
  const banned = /free on orders|free shipping|ships free|\$100\+|orders \$100|Ground Advantage — free|over \$100/i;
  const files = [
    new URL('./shipping.ts', import.meta.url),
    new URL('./copy.ts', import.meta.url),
    new URL('../app/home-shop.tsx', import.meta.url),
    new URL('../app/checkout/page.tsx', import.meta.url),
    new URL('../app/layout.tsx', import.meta.url),
    new URL('../app/product/[slug]/page.tsx', import.meta.url),
    new URL('../app/cart/page.tsx', import.meta.url),
  ];
  for (const file of files) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), banned, file.pathname);
  }
});
