import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SOCIAL_LINKS } from './social';
import {
  FALLBACK_SHORTS,
  HIVE_SHORTS_FEED_URL,
  HIVEBORN_YOUTUBE_CHANNEL_ID,
  REEL_LIMIT,
  chooseShorts,
  loadHiveShorts,
  displayShortTitle,
  parseYouTubeFeed,
  shortPosterUrl,
  youtubeSubscribeHref,
  type HiveShort,
} from './youtube-feed';

const UNCAPPING = 'Hive Diaries, Pt 42: Golden Honey Uncapping | hiveborn.com';

function entry(parts: {
  id: string;
  title: string;
  href: string;
  published: string;
  thumb: string;
}): string {
  return `<entry>
    <yt:videoId>${parts.id}</yt:videoId>
    <title>${parts.title}</title>
    <link rel="alternate" href="${parts.href}"/>
    <published>${parts.published}</published>
    <media:group>
      <media:thumbnail url="${parts.thumb}" width="480" height="360"/>
    </media:group>
  </entry>`;
}

const FEED = `<?xml version="1.0" encoding="UTF-8"?>
<feed>
  <title>Hiveborn</title>
  ${entry({
    id: '4-R2TKCDbz8',
    title: UNCAPPING,
    href: 'https://www.youtube.com/shorts/4-R2TKCDbz8',
    published: '2026-12-04T01:41:41+00:00',
    thumb: 'https://i1.ytimg.com/vi/4-R2TKCDbz8/hqdefault.jpg',
  })}
  ${entry({
    id: 'Nn53a30__jo',
    title: 'Not a short in this fixture',
    href: 'https://www.youtube.com/watch?v=Nn53a30__jo',
    published: '2026-12-03T01:33:55+00:00',
    thumb: 'https://i3.ytimg.com/vi/Nn53a30__jo/hqdefault.jpg',
  })}
  ${entry({
    id: 'yakQXUqtse0',
    title: 'Bees &amp; honey',
    href: 'https://www.youtube.com/shorts/yakQXUqtse0',
    published: '2026-12-02T00:09:44+00:00',
    thumb: 'https://i2.ytimg.com/vi/yakQXUqtse0/hqdefault.jpg',
  })}
  <entry>
    <yt:videoId>not valid</yt:videoId>
    <title>Broken id</title>
    <link rel="alternate" href="https://www.youtube.com/shorts/notvalid000"/>
  </entry>
</feed>`;

test('feed URL is the public channel feed for the linked YouTube handle', () => {
  const youtube = SOCIAL_LINKS.find((link) => link.label === 'YouTube');
  assert.equal(youtube?.href, 'https://www.youtube.com/@hivebornhoney');
  assert.equal(HIVEBORN_YOUTUBE_CHANNEL_ID, 'UCn94xVz0G-gqNjh2hqH5T_A');
  assert.equal(
    HIVE_SHORTS_FEED_URL,
    'https://www.youtube.com/feeds/videos.xml?channel_id=UCn94xVz0G-gqNjh2hqH5T_A',
  );
  assert.equal(
    youtubeSubscribeHref(),
    'https://www.youtube.com/@hivebornhoney?sub_confirmation=1',
  );
});

test('parser keeps Shorts in feed order and drops everything else', () => {
  const shorts = parseYouTubeFeed(FEED);
  assert.deepEqual(
    shorts.map((video) => video.id),
    ['4-R2TKCDbz8', 'yakQXUqtse0'],
  );
  assert.equal(shorts[0]?.title, UNCAPPING);
  assert.equal(shorts[0]?.published, '2026-12-04T01:41:41+00:00');
  assert.equal(shorts[0]?.watchUrl, 'https://www.youtube.com/shorts/4-R2TKCDbz8');
  assert.equal(shorts[0]?.thumbnailUrl, shortPosterUrl('4-R2TKCDbz8'));
  assert.equal(
    shorts[0]?.feedThumbnailUrl,
    'https://i1.ytimg.com/vi/4-R2TKCDbz8/hqdefault.jpg',
  );
  assert.equal(shorts[1]?.title, 'Bees & honey');
  assert.equal(displayShortTitle(UNCAPPING), 'Hive Diaries, Pt 42: Golden Honey Uncapping');
  assert.equal(displayShortTitle('A title with no suffix'), 'A title with no suffix');
  assert.deepEqual(parseYouTubeFeed(''), []);
  assert.deepEqual(parseYouTubeFeed('<feed></feed>'), []);
  assert.deepEqual(parseYouTubeFeed('not xml'), []);
});

test('fallback is the eight newest Shorts from the 4 Dec 2026 feed snapshot', () => {
  assert.equal(FALLBACK_SHORTS.length, REEL_LIMIT);
  assert.deepEqual(
    FALLBACK_SHORTS.map((video) => video.id),
    [
      '4-R2TKCDbz8',
      'Nn53a30__jo',
      'yakQXUqtse0',
      '0_KbJ_-lOlg',
      'xMfb24xk-yM',
      's2SgPoT8uFc',
      't7NhIKGZIoU',
      'LGBmZCw3v58',
    ],
  );
  assert.equal(FALLBACK_SHORTS[0]?.title, UNCAPPING);
  for (const video of FALLBACK_SHORTS) {
    assert.match(video.watchUrl, /^https:\/\/www\.youtube\.com\/shorts\/[A-Za-z0-9_-]{11}$/);
    assert.equal(video.thumbnailUrl, `https://i.ytimg.com/vi/${video.id}/oar2.jpg`);
    assert.match(video.feedThumbnailUrl, new RegExp(`^https://i\\d\\.ytimg\\.com/vi/${video.id}/hqdefault\\.jpg$`));
    assert.equal(JSON.stringify(video).includes('view'), false);
  }
  assert.equal(JSON.stringify(FALLBACK_SHORTS).includes('subscriber'), false);
});

test('chooseShorts caps the reel and falls back when the feed has no Shorts', () => {
  const parsed = parseYouTubeFeed(FEED);
  assert.deepEqual(chooseShorts(parsed).map((video) => video.id), ['4-R2TKCDbz8', 'yakQXUqtse0']);
  assert.equal(chooseShorts([]), FALLBACK_SHORTS);

  const extra: HiveShort = {
    id: 'xe7yemG6YE8',
    title: 'Hive Diaries, Pt 34: Sting This Guy, He\'s Stealing My Bed! | hiveborn.com',
    published: '2026-11-25T21:36:29+00:00',
    watchUrl: 'https://www.youtube.com/shorts/xe7yemG6YE8',
    thumbnailUrl: shortPosterUrl('xe7yemG6YE8'),
    feedThumbnailUrl: 'https://i1.ytimg.com/vi/xe7yemG6YE8/hqdefault.jpg',
  };
  const nine = [...FALLBACK_SHORTS, extra];
  assert.equal(chooseShorts(nine).length, REEL_LIMIT);
  assert.equal(chooseShorts(nine)[0]?.id, FALLBACK_SHORTS[0]?.id);
  assert.equal(chooseShorts(nine).some((video) => video.id === extra.id), false);
});

test('loadHiveShorts uses the feed when it works and the snapshot when it does not', async () => {
  const live = await loadHiveShorts(async () => new Response(FEED, { status: 200 }));
  assert.deepEqual(live.map((video) => video.id), ['4-R2TKCDbz8', 'yakQXUqtse0']);

  const missing = await loadHiveShorts(async () => new Response('nope', { status: 503 }));
  assert.equal(missing, FALLBACK_SHORTS);

  const empty = await loadHiveShorts(async () => new Response('<feed></feed>', { status: 200 }));
  assert.equal(empty, FALLBACK_SHORTS);

  const broken = await loadHiveShorts(async () => {
    throw new Error('network down');
  });
  assert.equal(broken, FALLBACK_SHORTS);

  let requested = '';
  await loadHiveShorts(async (url) => {
    requested = url;
    return new Response(FEED, { status: 200 });
  });
  assert.equal(requested, HIVE_SHORTS_FEED_URL);
});
