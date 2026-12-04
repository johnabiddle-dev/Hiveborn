import type { MetadataRoute } from 'next';
import { PUBLISHED_PRODUCTS, productPath } from '@/lib/products';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: 'weekly', priority: 1 },
    ...PUBLISHED_PRODUCTS.filter((p) => p.inStock).map((product) => ({
      url: `${SITE_URL}${productPath(product)}`,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ];
}
