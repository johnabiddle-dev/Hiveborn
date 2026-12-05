import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateDropshipCents, resolveCartItems } from './checkout';
import { KEEPERS_RESERVE_ID } from './products';
import {
  planFulfillment,
  serializeFulfillmentMetadata,
  planFromMetadata,
  validateShipDestination,
} from './fulfillment';

test('honey-only pickup has no shipping', () => {
  const plan = planFulfillment([{ id: 2 }, { id: 3 }], true);
  assert.equal(plan.honeyHousePickup, true);
  assert.equal(plan.accessoriesShip, false);
  assert.equal(plan.isSplitFulfillment, false);
  assert.equal(plan.shippingLineCount, 0);
  assert.equal(plan.shippedJarCount, 0);
  assert.equal(calculateDropshipCents(plan.accessoryLineCount), 0);
});

test('accessory-only cart cannot pickup and always ships', () => {
  const plan = planFulfillment([{ id: 6 }], true);
  assert.equal(plan.pickupEligible, false);
  assert.equal(plan.honeyHousePickup, false);
  assert.equal(plan.accessoriesShip, true);
  assert.equal(plan.shippingLineCount, 1);
  assert.equal(calculateDropshipCents(plan.accessoryLineCount), 1100);
});

test('mixed cart splits honey pickup and accessory dropship', () => {
  const plan = planFulfillment([{ id: 2 }, { id: 6 }], true);
  assert.equal(plan.isSplitFulfillment, true);
  assert.equal(plan.honeyHousePickup, true);
  assert.equal(plan.honeyShips, false);
  assert.equal(plan.accessoriesShip, true);
  assert.equal(plan.shippingLineCount, 1);
  assert.equal(calculateDropshipCents(plan.accessoryLineCount), 1100);
  assert.equal(validateShipDestination(plan, 'CA').ok, true);
});

test('mixed cart keeps honey pickup-only even if shipping requested', () => {
  const plan = planFulfillment([{ id: 2 }, { id: 6 }], false);
  assert.equal(plan.honeyForcedPickup, true);
  assert.equal(plan.isSplitFulfillment, true);
  assert.equal(plan.honeyShips, false);
  assert.equal(plan.shippingLineCount, 1);
  assert.equal(validateShipDestination(plan, 'CA').ok, true);
});

test("Keeper's Reserve ships like the other honey gift sets", () => {
  const shipped = planFulfillment([{ id: KEEPERS_RESERVE_ID, quantity: 2 }], false);
  assert.equal(shipped.hasHoneyItems, true);
  assert.equal(shipped.honeyShips, true);
  assert.equal(shipped.shippedJarCount, 2);
  assert.equal(validateShipDestination(shipped, 'CA').ok, false);
  assert.equal(validateShipDestination(shipped, 'VA').ok, true);
  const pickup = planFulfillment([{ id: KEEPERS_RESERVE_ID, quantity: 2 }], true);
  assert.equal(pickup.honeyHousePickup, true);
  assert.equal(pickup.shippedJarCount, 0);
  assert.equal(validateShipDestination(pickup, 'CA').ok, true);
});

test('honey-only shipping still requires Virginia', () => {
  const plan = planFulfillment([{ id: 2 }], false);
  assert.equal(plan.honeyShips, true);
  assert.equal(validateShipDestination(plan, 'CA').ok, false);
  assert.equal(validateShipDestination(plan, 'VA').ok, true);
});

test('2 oz gift jars are honey and still ship inside Virginia only', () => {
  const plan = planFulfillment([{ id: 9, quantity: 4 }], false);
  assert.equal(plan.hasHoneyItems, true);
  assert.equal(plan.honeyShips, true);
  assert.equal(plan.shippedJarCount, 4);
  assert.equal(validateShipDestination(plan, 'CA').ok, false);
  assert.equal(validateShipDestination(plan, 'VA').ok, true);
  const pickup = planFulfillment([{ id: 9, quantity: 4 }], true);
  assert.equal(pickup.honeyHousePickup, true);
  assert.equal(pickup.shippedJarCount, 0);
});

test('accessories cannot ship to Alaska', () => {
  const plan = planFulfillment([{ id: 7 }], false);
  const check = validateShipDestination(plan, 'AK');
  assert.equal(check.ok, false);
});

test('archived hot honey cannot resolve', () => {
  const resolved = resolveCartItems([{ id: 4, quantity: 1 }]);
  assert.equal(resolved.ok, false);
});

test("Keeper's Reserve is rejected at checkout", () => {
  const alone = resolveCartItems([{ id: KEEPERS_RESERVE_ID, quantity: 1, price: 1200 }]);
  assert.equal(alone.ok, false);
  if (!alone.ok) assert.match(alone.error, /Battlefield Gelato/);
  const mixed = resolveCartItems([
    { id: 3, quantity: 1 },
    { id: KEEPERS_RESERVE_ID, quantity: 1 },
  ]);
  assert.equal(mixed.ok, false);
});

test('retired 6 oz gift set is rejected at checkout', () => {
  const resolved = resolveCartItems([{ id: 8, quantity: 1, price: 1200 }]);
  assert.equal(resolved.ok, false);
});

test('unpublished kitchen add-ons cannot resolve for checkout', () => {
  const pumpLids = resolveCartItems([{ id: 6, quantity: 1, price: 1 }]);
  assert.equal(pumpLids.ok, false);
  const dipperLid = resolveCartItems([{ id: 7, quantity: 1 }]);
  assert.equal(dipperLid.ok, false);
});

test('honey gift sets still resolve at catalog prices', () => {
  const resolved = resolveCartItems([{ id: 2, quantity: 1, price: 1 }, { id: 3, quantity: 1 }]);
  assert.equal(resolved.ok, true);
  if (resolved.ok) {
    assert.equal(resolved.resolvedItems[0].price, 1500);
    assert.equal(resolved.resolvedItems[1].price, 2500);
    assert.equal(resolved.hasHoneyItems, true);
    assert.equal(resolved.hasAccessoryItems, false);
  }
});

test('metadata round-trips split fulfillment', () => {
  const plan = planFulfillment([{ id: 3 }, { id: 7 }], true);
  const restored = planFromMetadata(serializeFulfillmentMetadata(plan));
  assert.equal(restored.isSplitFulfillment, true);
  assert.equal(restored.hasAccessoryItems, true);
  assert.equal(restored.honeyHousePickup, true);
});

test('jar count is the sum of quantities, not distinct products', () => {
  const plan = planFulfillment([{ id: 3, quantity: 6 }], false);
  assert.equal(plan.shippingLineCount, 1);
  assert.equal(plan.shippedJarCount, 6);
  const mixed = planFulfillment([{ id: 3, quantity: 2 }, { id: 2, quantity: 1 }, { id: 1, quantity: 1 }], false);
  assert.equal(mixed.shippedJarCount, 4);
});

test('pickup ships zero jars', () => {
  const plan = planFulfillment([{ id: 3, quantity: 6 }], true);
  assert.equal(plan.shippedJarCount, 0);
});

test('metadata round-trips jar count', () => {
  const plan = planFulfillment([{ id: 3, quantity: 3 }], false);
  assert.equal(planFromMetadata(serializeFulfillmentMetadata(plan)).shippedJarCount, 3);
});
