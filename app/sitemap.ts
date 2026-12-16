import type { MetadataRoute } from 'next';
import { GALLERY_PATH } from '@/lib/album';
import { RETURNS_PATH } from '@/lib/copy';
import { GIVEAWAY_PATH } from '@/lib/giveaway';
import { PUBLISHED_PRODUCTS, productPath } from '@/lib/products';
import { SITE_URL } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}${GALLERY_PATH}`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}${RETURNS_PATH}`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}${GIVEAWAY_PATH}`, changeFrequency: 'weekly', priority: 0.5 },
    ...PUBLISHED_PRODUCTS.filter((p) => p.inStock).map((product) => ({
      url: `${SITE_URL}${productPath(product)}`,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ];
}
