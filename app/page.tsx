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
  getProductById,
  productPath,
  productShipNote,
  TWO_OZ_GIFT_JAR_ID,
  withCatalogFields,
} from '@/lib/products';
import { OrderContactStrip, PickupConversionCta } from '@/app/pickup-conversion-cta';
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_TEL, COPY, PICKUP_LOCATION, PICKUP_OR_SHIP_TAGLINE, PICKUP_TEXT_NOTE } from '@/lib/copy';
import { markOrderIntent } from '@/lib/order-intent';
import { lineFulfillmentLabel, planFulfillment } from '@/lib/fulfillment';
import { HiveActionSection } from '@/app/hive-action';
import { HolidayHeading, HolidayRule } from '@/app/holiday-mark';
import { CHRISTMAS_CHARM_PHOTOS } from '@/lib/christmas';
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
      className={`group rounded-3xl overflow-hidden bg-white flex flex-col ${featured ? 'border-2 border-[#b0893e] md:col-span-2 lg:col-span-1' : 'border border-[#1c3a2e]/15'}`}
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
        {product.kind === 'honey' && product.inStock && (
          <span className="absolute bottom-3 left-3 z-10 bg-red-900 text-amber-50 text-[11px] font-semibold px-2.5 py-1 rounded-full">
            {COPY.christmasBadge}
          </span>
        )}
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
            className="hb-btn mt-auto mt-6 w-full py-3 rounded-2xl font-medium flex items-center justify-center gap-2 active:scale-[0.985] transition-all"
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

function GiftGuide({ onAdd }: { onAdd: (product: Product, quantity?: number) => void }) {
  const twoOz = getProductById(TWO_OZ_GIFT_JAR_ID);
  const tenOz = getProductById(2);
  const twentyOz = getProductById(3);
  if (!twoOz || !tenOz || !twentyOz) return null;

  const ladder = [
    { product: twoOz, quantity: 1, price: '$7', label: '2 oz jar' },
    { product: twoOz, quantity: 3, price: '$18', label: 'Three 2 oz jars' },
    { product: tenOz, quantity: 1, price: '$15', label: '10 oz gift set' },
    { product: twentyOz, quantity: 1, price: '$25', label: '20 oz gift set' },
  ];

  return (
    <section id="gift-guide" aria-labelledby="gift-guide-heading" className="mt-14">
      <HolidayHeading id="gift-guide-heading">{COPY.giftGuideHeading}</HolidayHeading>
      <p className="text-center text-zinc-600 mt-4 mb-8 max-w-xl mx-auto text-sm leading-relaxed">
        {COPY.giftGuideIntro}
      </p>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl border border-[#1c3a2e]/15 bg-white p-5">
          <h3 className="font-semibold text-lg text-[#1c3a2e]">{COPY.officeGiftsTitle}</h3>
          <p className="text-sm text-zinc-600 mt-2 leading-relaxed">{COPY.officeGiftsBody}</p>
          <div className="mt-4 flex flex-col gap-2">
            <button type="button" onClick={() => onAdd(twoOz, 1)} className="hb-btn rounded-2xl py-2.5 text-sm font-medium">
              Add a 2 oz jar — $7
            </button>
            <button type="button" onClick={() => onAdd(tenOz, 1)} className="hb-btn rounded-2xl py-2.5 text-sm font-medium">
              Add a 10 oz gift set — $15
            </button>
          </div>
        </div>
        <div className="rounded-3xl border border-[#1c3a2e]/15 bg-white p-5">
          <h3 className="font-semibold text-lg text-[#1c3a2e]">{COPY.stockingTitle}</h3>
          <p className="text-sm text-zinc-600 mt-2 leading-relaxed">{COPY.stockingBody}</p>
          <div className="mt-4 flex flex-col gap-2">
            <button type="button" onClick={() => onAdd(twoOz, 1)} className="hb-btn rounded-2xl py-2.5 text-sm font-medium">
              Add one — $7
            </button>
            <button type="button" onClick={() => onAdd(twoOz, 3)} className="hb-btn rounded-2xl py-2.5 text-sm font-medium">
              Add three — $18
            </button>
          </div>
        </div>
        <div className="rounded-3xl border border-[#b0893e] bg-white p-5">
          <h3 className="font-semibold text-lg text-[#1c3a2e]">{COPY.budgetTitle}</h3>
          <p className="text-sm text-zinc-600 mt-2 leading-relaxed">{COPY.budgetBody}</p>
          <ul className="mt-4 space-y-2">
            {ladder.map((step) => (
              <li key={`${step.product.id}-${step.quantity}`} className="flex items-center gap-2">
                <Link href={productPath(step.product)} className="min-w-0 flex-1 text-sm hover:underline">
                  <span className="font-semibold text-[#7a1f2b]">{step.price}</span>
                  <span className="text-zinc-700"> {step.label}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => onAdd(step.product, step.quantity)}
                  className="hb-btn shrink-0 rounded-xl px-3 py-2 text-xs font-medium"
                >
                  Add
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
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

  const addToCart = (product: Product, quantity = 1) => {
    if (!product.inStock) return;
    const add = Number.isInteger(quantity) && quantity > 0 ? quantity : 1;
    markOrderIntent();
    track('add_to_cart', {
      productName: product.name,
      price: product.price / 100,
      productId: product.id,
      quantity: add,
    });
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id);
      if (existing) {
        return current.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + add } : item
        );
      } else {
        return [...current, { ...product, quantity: add }];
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
    <div className="min-h-screen bg-[#fbf6ee]">
      {/* Hero */}
      <div className="holiday-hero border-b border-[#b0893e]">
        <div className="max-w-6xl mx-auto px-6 py-8 sm:py-16 text-center">
          <img
            src="/images/logo.jpg"
            alt="Hiveborn"
            className="h-16 sm:h-28 w-auto mx-auto mb-4 sm:mb-8 rounded-2xl"
          />
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#f0d78c]">{COPY.christmasKicker}</p>
          <p className="text-xl sm:text-2xl font-medium text-[#fbf6ee] max-w-md mx-auto tracking-tight mt-3">
            Give the gift of summer this winter.
          </p>
          <p className="text-sm sm:text-base text-[#f4efe4] mt-2">
            {COPY.heroSub}
          </p>
          <p className="text-sm sm:text-base text-[#f4efe4] mt-2 max-w-lg mx-auto">
            {COPY.christmasGiftLine}
          </p>
          <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href="#products"
              className="hb-btn inline-block px-8 py-3 rounded-2xl font-medium transition-colors"
            >
              Shop Now
            </a>
            <a
              href="#gift-guide"
              className="inline-block rounded-2xl border border-[#f0d78c] px-8 py-3 font-medium text-[#fbf6ee] hover:bg-white/10"
            >
              {COPY.giftGuideHeading}
            </a>
          </div>
          <div className="mt-8 mx-auto max-w-xl rounded-3xl border border-[#b0893e] bg-[#fbf6ee] px-5 py-4 text-center text-[#1c1917]">
            <p className="text-base sm:text-lg font-medium tracking-tight">{COPY.christmasBanner}</p>
            <p className="mt-2 text-sm text-[#44403c]">{COPY.christmasBannerDetail}</p>
          </div>
        </div>
      </div>

      <HiveActionSection />

      {/* About */}
      <div className="max-w-2xl mx-auto px-6 py-10 sm:py-12 text-sm sm:text-base text-zinc-700 leading-relaxed">
        <h2 className="text-xl font-semibold tracking-tight text-[#1c3a2e] text-center">About the farm</h2>
        <HolidayRule />
        <p>
          We keep bees in New Market, Virginia, and harvest by hand. The honey is raw and unfiltered. Hive Fresh honey is sold as a gift set: mason jar of honey, gift bag, and wooden dipper. Reaper Infused Hot Honey is our spicy jar. {PICKUP_OR_SHIP_TAGLINE} Pickup in {PICKUP_LOCATION} is free. {PICKUP_TEXT_NOTE} Honey orders ship inside Virginia only. Summer Lotion and Honey Dippers ship continental US.
        </p>
      </div>

      {/* Products */}
      <div id="products" className="max-w-6xl mx-auto px-6 pb-16">
        <HolidayHeading>Our Products</HolidayHeading>
        <p className="text-center text-zinc-600 mt-4 mb-10 max-w-md mx-auto">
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

        <GiftGuide onAdd={addToCart} />

        <section className="mt-14" aria-labelledby="christmas-charms">
          <HolidayHeading id="christmas-charms">{COPY.christmasStripHeading}</HolidayHeading>
          <p className="text-center text-zinc-600 mt-4 mb-6 max-w-xl mx-auto text-sm leading-relaxed">
            {COPY.christmasStripCaption}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {CHRISTMAS_CHARM_PHOTOS.map((photo) => (
              <img
                key={photo.src}
                src={photo.src}
                alt={photo.alt}
                width={800}
                height={600}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] w-full object-cover rounded-2xl border border-red-900/10"
              />
            ))}
          </div>
        </section>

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
          <HolidayHeading className="mb-8">From the hive</HolidayHeading>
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
                  {cartPlan.hasHoneyItems && (
                    <p className="text-xs text-red-900 leading-relaxed mb-4">
                      {COPY.christmasBanner} {COPY.christmasBannerDetail}
                    </p>
                  )}
                  <div className="flex justify-between text-lg font-semibold mb-6">
                    <div>Total</div>
                    <div>{formatPriceCents(cartTotalCents)}</div>
                  </div>
                  <Link
                    href="/checkout"
                    onClick={() => setIsCartOpen(false)}
                    className="hb-btn block w-full text-center py-3.5 rounded-2xl font-medium"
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
      <div className="max-w-6xl mx-auto px-6 py-12 border-t border-[#b0893e]/40 text-sm text-zinc-700">
        <div className="grid md:grid-cols-3 gap-8">
          <div>
            <div className="font-medium text-[#1c3a2e] mb-1">Pickup & shipping</div>
            <p>{withPickupCopyLinks(COPY.pickupShippingBlurb)}</p>
          </div>
          <div>
            <div className="font-medium text-[#1c3a2e] mb-1">Satisfaction guaranteed</div>
            <p>Not happy with your order? Contact us within 30 days.</p>
          </div>
          <div>
            <div className="font-medium text-[#1c3a2e] mb-1">Questions?</div>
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
