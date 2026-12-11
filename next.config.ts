import type { NextConfig } from "next";

/** Old Wix paths. Specific sources come before wildcards so they are not swallowed. */
function permanent(source: string, destination: string) {
  return { source, destination, permanent: true as const };
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
        pathname: '/vi/**',
      },
      {
        protocol: 'https',
        hostname: '*.ytimg.com',
        pathname: '/vi/**',
      },
    ],
  },
  async redirects() {
    return [
      permanent('/product-page/hiveborn-gift-set', '/#products'),
      permanent('/product-page/honey-dipper', '/product/honey-dipper'),
      permanent('/product-page/monthly-bee-box', '/#products'),
      permanent('/product-page', '/#products'),
      permanent('/product-page/:path*', '/#products'),

      permanent('/product/hive-fresh-honey-6oz-hex-gift-set', '/#products'),
      permanent('/product/hive-fresh-honey-10oz-gift-set-half-pint', '/product/hive-fresh-honey-gift-set-half-pint'),
      permanent('/product/hive-fresh-honey-10oz-half-pint-gift-set', '/product/hive-fresh-honey-gift-set-half-pint'),
      permanent('/product/hive-fresh-honey-20oz-gift-set-pint', '/product/hive-fresh-honey-gift-set-pint'),
      permanent('/product/hive-fresh-honey-lid-only-10oz', '/#products'),
      permanent('/product/hive-fresh-honey-lid-only-20oz', '/#products'),
      permanent('/product/gift-set', '/#products'),
      permanent('/product/wide-mouth-mason-jar-pump-lids-2-pack', '/#products'),
      permanent('/product/regular-mouth-stainless-mason-lid-honey-dipper', '/#products'),
      permanent('/product/reaper-infused-hot-honey-half-pint', '/#products'),
      permanent('/product/reaper-infused-hot-honey', '/#products'),

      permanent('/shop', '/#products'),
      permanent('/shop-1', '/#products'),
      permanent('/store', '/#products'),
      permanent('/products', '/#products'),
      permanent('/category', '/#products'),
      permanent('/category/:path*', '/#products'),

      permanent('/cart-page', '/cart'),

      permanent('/about', '/#story'),
      permanent('/about-1', '/#story'),

      permanent('/contact', '/'),
      permanent('/contact-1', '/'),
      permanent('/blank', '/'),
      permanent('/book-online', '/'),
      permanent('/accessibility-statement', '/'),
      permanent('/terms-conditions', '/'),
      permanent('/privacy-policy', '/'),
      permanent('/refund-policy', '/returns'),
      permanent('/return-policy', '/returns'),
    ];
  },
};

export default nextConfig;
