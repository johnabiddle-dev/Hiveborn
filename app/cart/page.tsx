'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { COPY } from '@/lib/copy';
import { lineFulfillmentLabel, planFulfillment } from '@/lib/fulfillment';
import { withPickupCopyLinks } from '@/lib/pickup-maps-link';
import { bundleCartNote, formatPriceCents, giftNotesForCart, isPurchasable, itemTotalCents, withCatalogFields } from '@/lib/products';

interface CartItem {
  id: number;
  name: string;
  price: number;
  description: string;
  quantity: number;
  image: string;
  cardImage?: string;
}

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('hiveborn-cart');
    if (saved) {
      const parsed = (JSON.parse(saved) as CartItem[])
        .filter((item) => isPurchasable(item.id))
        .map(withCatalogFields);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCart(parsed);
      localStorage.setItem('hiveborn-cart', JSON.stringify(parsed));
    }
  }, []);

  const updateQuantity = (id: number, qty: number) => {
    if (qty < 1) return;
    const updated = cart.map(item =>
      item.id === id ? { ...item, quantity: qty } : item
    );
    setCart(updated);
    localStorage.setItem('hiveborn-cart', JSON.stringify(updated));
  };

  const remove = (id: number) => {
    const updated = cart.filter(item => item.id !== id);
    setCart(updated);
    localStorage.setItem('hiveborn-cart', JSON.stringify(updated));
  };

  const totalCents = cart.reduce((sum, item) => sum + itemTotalCents(item), 0);
  const plan = planFulfillment(cart, true);

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto px-6 py-20 text-center">
        <h1 className="text-3xl font-semibold mb-4">Your Cart is Empty</h1>
        <Link href="/" className="text-blue-600 underline">Continue Shopping</Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-12">
      <h1 className="text-4xl font-semibold tracking-tighter mb-8">Your Cart</h1>

      {plan.isSplitFulfillment && (
        <p className="text-sm text-amber-900 bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-8">
          {COPY.cartSplitNote}
        </p>
      )}
      {plan.hasAccessoryItems && !plan.pickupEligible && (
        <p className="text-sm text-zinc-700 bg-zinc-50 border rounded-2xl p-4 mb-8">
          {COPY.checkoutAccessoryOnlyNote}
        </p>
      )}

      <div className="space-y-6 mb-10">
        {cart.map(item => (
          <div key={item.id} className="flex gap-6 border-b pb-6">
            <img src={item.cardImage ?? item.image} alt="" className="w-24 h-24 object-cover rounded-2xl" />
            <div className="flex-1">
              <div className="font-semibold">{item.name}</div>
              <div className="text-xs text-zinc-500 mt-1">{item.description}</div>
              <div className="text-xs text-amber-800 mt-1">{lineFulfillmentLabel(item.id, plan)}</div>
              <div className="text-sm text-zinc-600 mt-1">{formatPriceCents(item.price)} each</div>
              {bundleCartNote(item) && (
                <div className="text-xs text-amber-800 mt-1">{bundleCartNote(item)}</div>
              )}
              <div className="flex items-center gap-4 mt-3 text-sm">
                <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="px-2 border rounded">-</button>
                <span>{item.quantity}</span>
                <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="px-2 border rounded">+</button>
                <button onClick={() => remove(item.id)} className="ml-auto text-red-600 text-xs">Remove</button>
              </div>
            </div>
            <div className="font-medium text-right">
              {formatPriceCents(itemTotalCents(item))}
            </div>
          </div>
        ))}
      </div>

      {plan.hasHoneyItems && (
        <p className="text-sm text-red-900 leading-relaxed mb-6">
          {COPY.christmasBanner} {COPY.christmasBannerDetail}
        </p>
      )}

      <div className="flex justify-between text-2xl font-semibold mb-8">
        <div>Total</div>
        <div>{formatPriceCents(totalCents)}</div>
      </div>

      <Link
        href="/checkout"
        className="hb-btn block text-center py-4 rounded-2xl font-semibold text-lg"
      >
        Continue to Checkout
      </Link>

      {giftNotesForCart(cart.map((item) => item.id)).map((note) => (
        <p key={note} className="text-center text-xs text-zinc-500 mt-4">{note}</p>
      ))}
      <p className="text-center text-xs text-zinc-500 mt-2">{withPickupCopyLinks(COPY.cartPageNote)}</p>
    </div>
  );
}
