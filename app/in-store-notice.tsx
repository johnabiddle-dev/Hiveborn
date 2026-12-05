import { inStoreOnlyLabel, inStoreOnlyNotice, type Product } from '@/lib/products';

type NoticeProduct = Pick<Product, 'name' | 'inStoreOnly' | 'inStoreLocation'>;

/** Non-clickable in-store notice. `compact` is the short label used on shop cards. */
export function InStoreOnlyNotice({
  product,
  compact = false,
  className = '',
}: {
  product: NoticeProduct;
  compact?: boolean;
  className?: string;
}) {
  const text = compact ? inStoreOnlyLabel(product) : inStoreOnlyNotice(product);
  if (!text) return null;
  return (
    <p
      role="note"
      className={`rounded-2xl border border-[var(--hb-gold)]/50 bg-[var(--hb-paper)] font-medium text-[var(--hb-ink)] ${
        compact ? 'px-4 py-3 text-center text-sm leading-snug' : 'px-4 py-4 text-sm leading-relaxed'
      } ${className}`}
    >
      {text}
    </p>
  );
}
