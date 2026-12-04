import { loadHiveShorts, type HiveShort } from './youtube-feed';

/**
 * Newest Hiveborn Shorts, refreshed hourly. A failed or empty feed returns
 * the snapshot in FALLBACK_SHORTS so the reel still renders.
 */
export function getHiveShorts(): Promise<readonly HiveShort[]> {
  return loadHiveShorts((url) =>
    fetch(url, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    }),
  );
}
