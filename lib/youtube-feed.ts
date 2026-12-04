import { SOCIAL_LINKS } from './social';

/**
 * Public YouTube data for the hive reel.
 *
 * Channel id was read from the canonical URL of the @hivebornhoney channel
 * already linked in lib/social.ts:
 * https://www.youtube.com/@hivebornhoney
 * → https://www.youtube.com/channel/UCn94xVz0G-gqNjh2hqH5T_A
 *
 * The live list comes from YouTube's public Atom feed. FALLBACK_SHORTS is a
 * snapshot of the eight newest Shorts in that feed on 4 Dec 2026, used only
 * when the feed cannot be fetched. Nothing here is a view count or a guess.
 */
export const HIVEBORN_YOUTUBE_CHANNEL_ID = 'UCn94xVz0G-gqNjh2hqH5T_A';

export const HIVE_SHORTS_FEED_URL =
  `https://www.youtube.com/feeds/videos.xml?channel_id=${HIVEBORN_YOUTUBE_CHANNEL_ID}`;

/** How many Shorts the reel shows. The feed lists the newest first. */
export const REEL_LIMIT = 8;

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const SHORTS_URL = /^https:\/\/www\.youtube\.com\/shorts\/[A-Za-z0-9_-]{11}$/;
const FEED_THUMBNAIL =
  /^https:\/\/i\d*\.ytimg\.com\/vi\/[A-Za-z0-9_-]{11}\/hqdefault\.jpg$/;

export type HiveShort = {
  id: string;
  title: string;
  /** ISO timestamp from the feed's <published> element. */
  published: string;
  /** The feed's alternate link, a /shorts/ URL. */
  watchUrl: string;
  /**
   * YouTube's original-aspect poster for this id (oar2.jpg). Confirmed
   * 1080×1920 for the fallback Shorts. Sharper in a 9:16 card than the
   * feed's 480×360 hqdefault.
   */
  thumbnailUrl: string;
  /** media:thumbnail URL exactly as the feed published it. */
  feedThumbnailUrl: string;
};

type FallbackSeed = {
  id: string;
  title: string;
  published: string;
  feedThumbnailUrl: string;
};

const FALLBACK_SEEDS: readonly FallbackSeed[] = [
  {
    id: '4-R2TKCDbz8',
    title: 'Hive Diaries, Pt 42: Golden Honey Uncapping | hiveborn.com',
    published: '2026-12-04T01:41:41+00:00',
    feedThumbnailUrl: 'https://i1.ytimg.com/vi/4-R2TKCDbz8/hqdefault.jpg',
  },
  {
    id: 'Nn53a30__jo',
    title: 'Hive Diaries, Pt 41: How Many Bees Are on This One Frame? | hiveborn.com',
    published: '2026-12-03T01:33:55+00:00',
    feedThumbnailUrl: 'https://i3.ytimg.com/vi/Nn53a30__jo/hqdefault.jpg',
  },
  {
    id: 'yakQXUqtse0',
    title: 'Hive Diaries, Pt 40: How Much Honey Is in This Frame? | hiveborn.com',
    published: '2026-12-02T00:09:44+00:00',
    feedThumbnailUrl: 'https://i2.ytimg.com/vi/yakQXUqtse0/hqdefault.jpg',
  },
  {
    id: '0_KbJ_-lOlg',
    title: 'Hive Diaries, Pt 39: The Last Honey of the Year | hiveborn.com',
    published: '2026-11-30T21:46:05+00:00',
    feedThumbnailUrl: 'https://i1.ytimg.com/vi/0_KbJ_-lOlg/hqdefault.jpg',
  },
  {
    id: 'xMfb24xk-yM',
    title: 'Hive Diaries, Pt 38: Why Are the Calm Bees So Angry? | hiveborn.com',
    published: '2026-11-29T22:35:53+00:00',
    feedThumbnailUrl: 'https://i1.ytimg.com/vi/xMfb24xk-yM/hqdefault.jpg',
  },
  {
    id: 's2SgPoT8uFc',
    title: 'Hive Diaries, Pt 37: Why We Left Honey Outside | hiveborn.com',
    published: '2026-11-28T22:33:58+00:00',
    feedThumbnailUrl: 'https://i4.ytimg.com/vi/s2SgPoT8uFc/hqdefault.jpg',
  },
  {
    id: 't7NhIKGZIoU',
    title: 'Hive Diaries, Pt 36: This Frame Is So Heavy With Honey | hiveborn.com',
    published: '2026-11-28T00:08:28+00:00',
    feedThumbnailUrl: 'https://i1.ytimg.com/vi/t7NhIKGZIoU/hqdefault.jpg',
  },
  {
    id: 'LGBmZCw3v58',
    title: 'Hive Diaries, Pt 35: I Saw a Stinger! | hiveborn.com',
    published: '2026-11-26T22:09:02+00:00',
    feedThumbnailUrl: 'https://i1.ytimg.com/vi/LGBmZCw3v58/hqdefault.jpg',
  },
];

export function shortPosterUrl(id: string): string {
  return `https://i.ytimg.com/vi/${id}/oar2.jpg`;
}

function toShort(seed: FallbackSeed): HiveShort {
  return {
    id: seed.id,
    title: seed.title,
    published: seed.published,
    watchUrl: `https://www.youtube.com/shorts/${seed.id}`,
    thumbnailUrl: shortPosterUrl(seed.id),
    feedThumbnailUrl: seed.feedThumbnailUrl,
  };
}

export const FALLBACK_SHORTS: readonly HiveShort[] = FALLBACK_SEEDS.map(toShort);

export function youtubeChannelHref(): string {
  const link = SOCIAL_LINKS.find((item) => item.label === 'YouTube');
  if (!link) {
    throw new Error('Missing YouTube social link');
  }
  return link.href;
}

/** Subscribe link for the channel already stored in lib/social.ts. */
export function youtubeSubscribeHref(channelHref = youtubeChannelHref()): string {
  const [base, query = ''] = channelHref.split('#')[0].split('?');
  const params = new URLSearchParams(query);
  params.set('sub_confirmation', '1');
  return `${base}?${params.toString()}`;
}

/** Visible card title. The feed appends " | hiveborn.com" to every Short. */
export function displayShortTitle(title: string): string {
  return title.replace(/\s+\|\s+hiveborn\.com\s*$/i, '');
}

export function formatShortDate(iso: string): string | null {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

function decodeXml(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'");
}

function entryField(entry: string, tag: string): string | null {
  const match = entry.match(new RegExp(`<${tag}>([^<]*)</${tag}>`));
  return match ? decodeXml(match[1].trim()) : null;
}

/**
 * Pull Shorts out of a YouTube Atom feed. Long-form /watch links are dropped
 * so the 9:16 reel only shows videos the feed itself calls Shorts.
 */
export function parseYouTubeFeed(xml: string): HiveShort[] {
  const entries = xml.match(/<entry\b[^>]*>[\s\S]*?<\/entry>/g) ?? [];
  const shorts: HiveShort[] = [];

  for (const entry of entries) {
    const id = entryField(entry, 'yt:videoId');
    const title = entryField(entry, 'title');
    const published = entryField(entry, 'published') ?? '';
    const watchUrl = entry.match(/<link\b[^>]*rel="alternate"[^>]*href="([^"]+)"/)?.[1];
    const feedThumbnailUrl = entry.match(/<media:thumbnail\b[^>]*url="([^"]+)"/)?.[1];

    if (!id || !VIDEO_ID.test(id) || !title) continue;
    if (!watchUrl || !SHORTS_URL.test(watchUrl)) continue;
    if (watchUrl !== `https://www.youtube.com/shorts/${id}`) continue;
    if (!feedThumbnailUrl || !FEED_THUMBNAIL.test(decodeXml(feedThumbnailUrl))) continue;
    if (!feedThumbnailUrl.includes(`/vi/${id}/`)) continue;

    shorts.push({
      id,
      title,
      published,
      watchUrl,
      thumbnailUrl: shortPosterUrl(id),
      feedThumbnailUrl: decodeXml(feedThumbnailUrl),
    });
  }

  return shorts;
}

/** Newest Shorts from a parsed feed, or the snapshot when the feed has none. */
export function chooseShorts(
  parsed: readonly HiveShort[],
  fallback: readonly HiveShort[] = FALLBACK_SHORTS,
): readonly HiveShort[] {
  if (parsed.length === 0) return fallback;
  return parsed.slice(0, REEL_LIMIT);
}

export async function loadHiveShorts(
  fetcher: (url: string) => Promise<Response>,
): Promise<readonly HiveShort[]> {
  try {
    const response = await fetcher(HIVE_SHORTS_FEED_URL);
    if (!response.ok) return FALLBACK_SHORTS;
    const xml = await response.text();
    return chooseShorts(parseYouTubeFeed(xml));
  } catch {
    return FALLBACK_SHORTS;
  }
}
