import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { calculateDropshipCents, resolveCartItems, subtotalCents, toStripeLineItems } from '@/lib/checkout';
import {
  formatAddress,
  serializeFulfillmentMetadata,
  shippingLineDescription,
  validateShipDestination,
} from '@/lib/fulfillment';
import { buildStripeShippingOptions } from '@/lib/shipping';

export async function POST(request: NextRequest) {
  try {
    if (!process.env.STRIPE_SECRET_KEY) {
      return NextResponse.json({ error: 'Stripe secret key is not configured.' }, { status: 500 });
    }
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
    const { items, shippingAddress, isPickup = false } = await request.json();

    // Resolve every cart line against the server catalog (prices/names come from
    // PRODUCTS, never from the client) so prices cannot be tampered with.
    const resolved = resolveCartItems(items);
    if (!resolved.ok) {
      return NextResponse.json({ error: resolved.error }, { status: 400 });
    }
    const { resolvedItems } = resolved;
    const plan = resolved.plan(Boolean(isPickup));

    const state = (shippingAddress?.state || '').toUpperCase().trim();
    const destination = validateShipDestination(plan, state);
    if (!destination.ok) {
      return NextResponse.json({ error: destination.error }, { status: 400 });
    }

    // Shipping is server authoritative. The client-provided shipping cost is
    // intentionally ignored so it cannot be reduced to zero via tampering.
    //
    // Hiveborn items (honey + house) are priced from packed jar weight via
    // Stripe Checkout shipping_options: free pickup in New Market, or paid
    // USPS Ground Advantage / USPS Priority Mail at every cart size. A 20 oz
    // jar weighs more than a 10 oz jar. Order subtotal does not waive shipping.
    // Honey still ships to Virginia only (validated above).
    const productSubtotalCents = subtotalCents(resolvedItems);
    // Accessory-only carts (no Hiveborn items) get no shipping_options; their
    // dropship charge is the separate line item below.
    const shippingOptions =
      plan.pickupEligible
        ? buildStripeShippingOptions({
            pickup: plan.honeyHousePickup,
            jars: plan.shippedJarCount,
            items: resolvedItems,
          })
        : [];

    // Convert resolved (server-priced) cart items to Stripe line items
    const lineItems = toStripeLineItems(resolvedItems);

    // Kitchen add-ons (unpublished) are supplier-dropshipped and keep a separate line item.
    const dropshipCost = calculateDropshipCents(plan.accessoryLineCount);
    if (dropshipCost > 0) {
      lineItems.push({
        price_data: {
          currency: 'usd',
          product_data: {
            name: 'Kitchen add-on shipping (supplier dropship)',
            description: shippingLineDescription(plan),
          },
          unit_amount: dropshipCost,
        },
        quantity: 1,
      });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      // NEXT_PUBLIC_APP_URL should be https://www.hiveborn.com (to match the live domain
      // and the webhook destination registered in Stripe at https://www.hiveborn.com/api/webhook).
      success_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/cart`,
      // We collect address on our form; still allow Stripe to confirm
      shipping_address_collection: {
        allowed_countries: ['US', 'CA'],
      },
      // First option is the default: free pickup for pickup orders, USPS Ground
      // Advantage for shipped orders (Priority Mail offered as the second choice).
      ...(shippingOptions.length > 0 ? { shipping_options: shippingOptions } : {}),
      metadata: {
        shippingName: shippingAddress?.name || '',
        shippingAddress: JSON.stringify(shippingAddress || {}),
        shipTo: formatAddress(shippingAddress),
        productSubtotalCents: String(productSubtotalCents),
        ...serializeFulfillmentMetadata(plan),
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error: unknown) {
    console.error('Stripe Checkout Error:', error);
    const message = error instanceof Error ? error.message : 'Failed to create checkout session';
    return NextResponse.json(
      { error: message },
      { status: 500 }
    );
  }
}
