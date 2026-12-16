import {
  BlobPreconditionFailedError,
  get,
  put,
} from '@vercel/blob';
import { parseGiveawayEntries, type GiveawayEntry, type GiveawayStore } from '@/lib/giveaway';

/** One JSON list. Download this file to draw a winner. */
export const GIVEAWAY_ENTRIES_PATH = 'giveaway/2026-christmas/entries.json';

const ACCESS = 'private' as const;

export function giveawayStoreConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

async function readBlob(): Promise<{ entries: GiveawayEntry[]; etag?: string }> {
  const result = await get(GIVEAWAY_ENTRIES_PATH, { access: ACCESS, useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) return { entries: [] };
  const text = await new Response(result.stream).text();
  return { entries: parseGiveawayEntries(JSON.parse(text) as unknown), etag: result.blob.etag };
}

/**
 * Private Blob manifest for Christmas 2026 giveaway entries.
 * Writes use an ETag so two sign-ups at once cannot drop a row.
 */
export function vercelGiveawayStore(): GiveawayStore {
  return {
    readManifest: readBlob,
    async writeManifest(entries, etag) {
      try {
        await put(GIVEAWAY_ENTRIES_PATH, JSON.stringify(entries, null, 2), {
          access: ACCESS,
          addRandomSuffix: false,
          allowOverwrite: Boolean(etag),
          contentType: 'application/json',
          cacheControlMaxAge: 60,
          ...(etag ? { ifMatch: etag } : {}),
        });
        return 'ok';
      } catch (error) {
        if (error instanceof BlobPreconditionFailedError) return 'conflict';
        if (!etag) {
          const again = await get(GIVEAWAY_ENTRIES_PATH, { access: ACCESS, useCache: false });
          if (again?.statusCode === 200) return 'conflict';
        }
        throw error;
      }
    },
  };
}
