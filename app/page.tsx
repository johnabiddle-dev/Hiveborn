'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { track } from '@vercel/analytics';
import { ShoppingCart, Plus, X } from 'lucide-react';
import {
  ACCESSORY_PRODUCTS,
  FEATURED_PRODUCT_ID,
  HONEY_PRODUCTS,
  HOUSE_PRODUCTS,
  Product,
  isPurchasable,
  unavailableLabel,
  bundleCartNote,
  bundleOfferLabel,
  formatPriceCents,
  itemTotalCents,
  productPath,
  productShipNote,
  withCatalogFields,
} from '@/lib/products';
import { OrderContactStrip, PickupConversionCta } from '@/app/pickup-conversion-cta';
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_TEL, COPY, PICKUP_LOCATION, PICKUP_OR_SHIP_TAGLINE, PICKUP_TEXT_NOTE } from '@/lib/copy';
import { markOrderIntent } from '@/lib/order-intent';
import { lineFulfillmentLabel, planFulfillment } from '@/lib/fulfillment';
import { HiveActionSection } from '@/app/hive-action';
import { withPickupCopyLinks } from '@/lib/pickup-maps-link';

interface CartItem extends Product {
  quantity: number;
}

function ProductCard({
  product,
  featured,
  onAdd,
}: {
  product: Product;
  featured?: boolean;
  onAdd: (product: Product) => void;
}) {
  const accessory = product.kind === 'accessory';
  return (
    <div
      className={`group rounded-3xl overflow-hidden bg-white flex flex-col ${featured ? 'border-2 border-amber-500 md:col-span-2 lg:col-span-1' : 'border'}`}
    >
      <Link href={productPath(product)} className="aspect-[4/3] bg-zinc-100 overflow-hidden relative block">
        {featured && (
          <span className="absolute top-3 left-3 z-10 bg-amber-500 text-black text-[11px] font-semibold px-2.5 py-1 rounded-full">
            Our spicy jar
          </span>
        )}
        {accessory && (
          <span className="absolute top-3 left-3 z-10 bg-zinc-800 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full">
            {COPY.kitchenBadge}
          </span>
        )}
        {!product.inStock && (
          <span className={`absolute top-3 z-10 bg-zinc-800 text-white text-[11px] font-semibold px-2.5 py-1 rounded-full ${featured || accessory ? 'right-3' : 'left-3'}`}>
            {unavailableLabel(product)}
          </span>
        )}
        <img
          src={product.cardImage ?? product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </Link>
      <div className="p-6 flex-1 flex flex-col">
        <div>
          <h3 className="font-semibold text-xl tracking-tight">
            <Link href={productPath(product)} className="hover:underline">
              {product.name}
            </Link>
          </h3>
          <p className="text-2xl font-medium mt-1 tracking-tighter">
            {formatPriceCents(product.price)}
          </p>
          {bundleOfferLabel(product) && (
            <p className="text-sm font-medium text-amber-800 mt-1">{bundleOfferLabel(product)}</p>
          )}
          <p className="text-sm text-zinc-600 mt-3 leading-relaxed">{product.description}</p>
          <p className="text-xs text-zinc-500 mt-3">{withPickupCopyLinks(productShipNote(product.id))}</p>
        </div>
        {product.inStock ? (
          <button
            onClick={() => onAdd(product)}
            className="mt-auto w-full bg-black text-white py-3 rounded-2xl font-medium flex items-center justify-center gap-2 hover:bg-zinc-800 active:scale-[0.985] transition-all mt-6"
          >
            <Plus size={16} /> Add to Cart
          </button>
        ) : (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="mt-auto w-full bg-zinc-200 text-zinc-600 py-3 rounded-2xl font-medium mt-6 cursor-not-allowed"
          >
            {unavailableLabel(product)}
          </button>
        )}
      </div>
    </div>
  );
}

export default function HivebornShop() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Load cart from localStorage (drop unavailable SKUs so they cannot be checked out)
  useEffect(() => {
    const savedCart = localStorage.getItem('hiveborn-cart');
    if (savedCart) {
      const parsed = JSON.parse(savedCart) as CartItem[];
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCart(parsed.filter((item) => isPurchasable(item.id)).map(withCatalogFields));
    }
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    localStorage.setItem('hiveborn-cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product: Product) => {
    if (!product.inStock) return;
    markOrderIntent();
    track('add_to_cart', {
      productName: product.name,
      price: product.price / 100,
      productId: product.id,
    });
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      } else {
        return [...current, { ...product, quantity: 1 }];
      }
    });
    setIsCartOpen(true);
  };

  const updateQuantity = (id: number, newQuantity: number) => {
    if (newQuantity < 1) return;
    setCart((current) =>
      current.map((item) =>
        item.id === id ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const removeFromCart = (id: number) => {
    setCart((current) => current.filter((item) => item.id !== id));
  };

  const cartTotalCents = cart.reduce((sum, item) => sum + itemTotalCents(item), 0);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartPlan = planFulfillment(cart, true);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <div className="border-b bg-amber-50">
        <div className="max-w-6xl mx-auto px-6 py-8 sm:py-16 text-center">
          <img
            src="/images/logo.jpg"
            alt="Hiveborn"
            className="h-16 sm:h-28 w-auto mx-auto mb-4 sm:mb-8"
          />
          <p className="text-xl sm:text-2xl font-medium text-zinc-700 max-w-md mx-auto tracking-tight">
            Give the gift of summer this winter.
          </p>
          <p className="text-sm sm:text-base text-zinc-600 mt-2 mb-5 sm:mb-8">
            {COPY.heroSub}
          </p>
          <a
            href="#products"
            className="inline-block bg-black text-white px-8 py-3 rounded-2xl font-medium hover:bg-zinc-800 transition-colors"
          >
            Shop Now
          </a>
        </div>
      </div>

      <HiveActionSection />

      {/* About */}
      <div className="max-w-2xl mx-auto px-6 py-10 sm:py-12 text-sm sm:text-base text-zinc-700 leading-relaxed">
        <h2 className="text-xl font-semibold tracking-tight text-black mb-3">About the farm</h2>
        <p>
          We keep bees in New Market, Virginia, and harvest by hand. The honey is raw and unfiltered. Hive Fresh honey is sold as a gift set: mason jar of honey, gift bag, and wooden dipper. Reaper Infused Hot Honey is our spicy jar. {PICKUP_OR_SHIP_TAGLINE} Pickup in {PICKUP_LOCATION} is free. {PICKUP_TEXT_NOTE} Honey orders ship inside Virginia only. Summer Lotion and Honey Dippers ship continental US.
        </p>
      </div>

      {/* Products */}
      <div id="products" className="max-w-6xl mx-auto px-6 pb-16">
        <h2 className="text-4xl font-semibold tracking-tighter mb-2 text-center">Our Products</h2>
        <p className="text-center text-zinc-600 mb-10 max-w-md mx-auto">
          Carefully crafted from the hive. {COPY.giftSetNote}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {HONEY_PRODUCTS.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              featured={product.id === FEATURED_PRODUCT_ID}
              onAdd={addToCart}
            />
          ))}
        </div>

        {ACCESSORY_PRODUCTS.length > 0 && (
          <div id="kitchen-add-ons" className="mt-16 pt-4">
            <h3 className="text-3xl font-semibold tracking-tighter mb-2 text-center">{COPY.kitchenAddOnsHeading}</h3>
            <p className="text-center text-zinc-600 mb-10 max-w-xl mx-auto">
              {COPY.kitchenAddOnsIntro}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {ACCESSORY_PRODUCTS.map((product) => (
                <ProductCard key={product.id} product={product} onAdd={addToCart} />
              ))}
            </div>
          </div>
        )}

        <div className="mt-16">
          <h3 className="text-3xl font-semibold tracking-tighter mb-8 text-center">From the hive</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {HOUSE_PRODUCTS.map((product) => (
              <ProductCard key={product.id} product={product} onAdd={addToCart} />
            ))}
          </div>
        </div>

        <div className="mt-16 max-w-lg mx-auto">
          <PickupConversionCta />
        </div>
      </div>

      {/* Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/40" onClick={() => setIsCartOpen(false)} />
          <div className="relative w-full max-w-md bg-white h-full shadow-xl flex flex-col">
            <div className="p-6 border-b flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShoppingCart />
                <div>
                  <div className="font-semibold">Your Cart</div>
                  <div className="text-xs text-zinc-500">{cartCount} items</div>
                </div>
              </div>
              <button onClick={() => setIsCartOpen(false)}><X /></button>
            </div>

            {cart.length > 0 && (
              <div className="px-6 pt-4">
                <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3">
                  <OrderContactStrip stacked />
                </div>
              </div>
            )}

            {cart.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-zinc-500">
                Your cart is empty.
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-auto p-6 space-y-6">
                  {cartPlan.isSplitFulfillment && (
                    <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-2xl p-3">
                      {COPY.cartSplitNote}
                    </p>
                  )}
                  {cart.map((item) => (
                    <div key={item.id} className="flex gap-4">
                      <img src={item.cardImage ?? item.image} alt="" className="w-20 h-20 object-cover rounded-xl" />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium">{item.name}</div>
                        <div className="text-xs text-zinc-500 mt-0.5">{item.description}</div>
                        <div className="text-xs text-amber-800 mt-0.5">{lineFulfillmentLabel(item.id, cartPlan)}</div>
                        <div className="text-sm text-zinc-600">{formatPriceCents(item.price)} each</div>
                        {bundleCartNote(item) && (
                          <div className="text-xs text-amber-800 mt-0.5">{bundleCartNote(item)}</div>
                        )}

                        <div className="flex items-center gap-3 mt-2">
                          <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="border w-8 h-8 flex items-center justify-center rounded active:bg-zinc-100">-</button>
                          <span>{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="border w-8 h-8 flex items-center justify-center rounded active:bg-zinc-100">+</button>
                          <button onClick={() => removeFromCart(item.id)} className="ml-auto text-xs text-red-600">Remove</button>
                        </div>
                      </div>
                      <div className="font-medium text-right">
                        {formatPriceCents(itemTotalCents(item))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-6 border-t">
                  <div className="flex justify-between text-lg font-semibold mb-6">
                    <div>Total</div>
                    <div>{formatPriceCents(cartTotalCents)}</div>
                  </div>
                  <Link
                    href="/checkout"
                    onClick={() => setIsCartOpen(false)}
                    className="block w-full bg-black text-white text-center py-3.5 rounded-2xl font-medium active:bg-zinc-800"
                  >
                    Proceed to Checkout
                  </Link>
                  <p className="text-[10px] text-center text-zinc-500 mt-3">{withPickupCopyLinks(COPY.cartDrawerNote)}</p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Simple info */}
      <div className="max-w-6xl mx-auto px-6 py-12 border-t text-sm text-zinc-600">
        <div className="grid md:grid-cols-3 gap-8">
          <div>
            <div className="font-medium text-black mb-1">Pickup & shipping</div>
            <p>{withPickupCopyLinks(COPY.pickupShippingBlurb)}</p>
          </div>
          <div>
            <div className="font-medium text-black mb-1">Satisfaction guaranteed</div>
            <p>Not happy with your order? Contact us within 30 days.</p>
          </div>
          <div>
            <div className="font-medium text-black mb-1">Questions?</div>
            <p>
              Text <a href={`tel:${CONTACT_PHONE_TEL}`} className="underline">{CONTACT_PHONE}</a>
              {' or email '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="underline">{CONTACT_EMAIL}</a>
              {' — we reply fast.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
