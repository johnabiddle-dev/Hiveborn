import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { HiveActionSection } from '../app/hive-action';
import HivebornShop from '../app/home-shop';
import {
  HIVE_ACTION_HEADING,
  HIVE_ACTION_KICKER,
  HIVE_ACTION_LINKS,
  HIVE_ACTION_PREFERRED_SOURCE,
  HIVE_ACTION_SUBLINE,
} from './hive-action';
import { THEME } from './season';
import { FALLBACK_SHORTS, type HiveShort } from './youtube-feed';

test('hive action links point at subscribe, Instagram, Facebook, and Google', () => {
  assert.deepEqual(
    HIVE_ACTION_LINKS.map((link) => [link.label, link.href]),
    [
      ['Subscribe on YouTube', 'https://www.youtube.com/@hivebornhoney?sub_confirmation=1'],
      ['Instagram', 'https://www.instagram.com/hivebornhoney/'],
      ['Facebook', 'https://www.facebook.com/p/Hiveborn-61578893080880/'],
    ],
  );
  assert.equal(
    HIVE_ACTION_PREFERRED_SOURCE.href,
    'https://google.com/preferences/source?q=hiveborn.com',
  );
});

test('hive action reel renders real fallback Shorts and does not embed a player up front', () => {
  const html = renderToStaticMarkup(<HiveActionSection />);
  assert.match(html, new RegExp(HIVE_ACTION_KICKER));
  assert.match(html, new RegExp(HIVE_ACTION_HEADING));
  assert.match(html, new RegExp(HIVE_ACTION_SUBLINE));
  assert.doesNotMatch(html, /<iframe|<video|youtube\.com\/embed|youtube-nocookie|facebook\.com\/plugins/i);
  assert.doesNotMatch(html, /hero-pint-web|two-oz-gift|6oz|6-oz|views|subscribers/i);
  for (const video of FALLBACK_SHORTS) {
    assert.ok(html.includes(video.id), video.id);
    assert.ok(html.includes(video.title), video.title);
    assert.ok(html.includes(video.watchUrl), video.watchUrl);
    assert.ok(html.includes(`Play ${video.title}`), video.title);
  }
  for (const link of HIVE_ACTION_LINKS) {
    assert.ok(html.includes(link.href), link.href);
    assert.ok(html.includes(link.label), link.label);
  }
  assert.ok(html.includes(HIVE_ACTION_PREFERRED_SOURCE.href));
  assert.ok(html.includes('Previous clips'));
  assert.ok(html.includes('Next clips'));
  assert.ok(html.includes('carousel'));
});

test('hive action reel can render a fetched list without inventing clips', () => {
  const fetched: HiveShort[] = [FALLBACK_SHORTS[1], FALLBACK_SHORTS[0]].filter(
    (video): video is HiveShort => Boolean(video),
  );
  const html = renderToStaticMarkup(<HiveActionSection videos={fetched} />);
  assert.ok(html.includes(fetched[0].title));
  assert.ok(html.includes(fetched[1].title));
  assert.equal(html.includes(FALLBACK_SHORTS[2]?.title ?? 'missing'), false);
  assert.doesNotMatch(html, /<iframe|youtube-nocookie/i);
});

test("Keeper's Reserve page template shows the badge, tagline, price, and in-store notice", () => {
  const src = readFileSync(new URL('../app/product/[slug]/page.tsx', import.meta.url), 'utf8');
  assert.match(src, /product\.badge/);
  assert.match(src, /product\.tagline/);
  assert.match(src, /formatPriceCents\(product\.price\)/);
  assert.match(src, /COPY\.honeyShipNote/);
  assert.match(src, /<InStoreOnlyNotice/);
  assert.match(src, /<AddToCartButton/);
  const badgeAt = src.indexOf('product.badge');
  const titleAt = src.indexOf('<h1');
  const descAt = src.indexOf('{product.description}');
  const noticeAt = src.indexOf('<InStoreOnlyNotice');
  const addAt = src.indexOf('<AddToCartButton');
  assert.ok(badgeAt > 0 && badgeAt < titleAt && titleAt < descAt && descAt < noticeAt);
  assert.ok(addAt > noticeAt);
});

test('homepage leads with the gift sets, then the story and hive action', () => {
  const html = renderToStaticMarkup(<HivebornShop />);
  const hero = html.indexOf(THEME.primaryCta);
  const products = html.indexOf(THEME.productsHeading);
  const story = html.indexOf('From our hives to your table');
  const action = html.indexOf(HIVE_ACTION_HEADING);
  const pickupInfo = html.indexOf('Pickup &amp; shipping');

  assert.ok(hero >= 0 && products > hero, 'products follow the hero');
  assert.ok(story > products, 'story stays below the products');
  assert.ok(action > products, 'hive action stays below the products');
  assert.ok(pickupInfo > products, 'pickup info stays below the products');
  assert.match(html, /\$25\.00/);
  assert.match(html, /\$15\.00/);
  assert.match(html, /\$12\.00/);
  assert.match(html, /\$7\.00/);
  assert.match(html, /Keeper(?:'|&#x27;)s Reserve/);
  assert.match(html, /Limited, 21 jars/);
  assert.match(html, /Limited batch, 21 jars/);
  assert.match(html, /late season honey pull/);
  assert.match(html, /In store only at Battlefield Gelato/);
  assert.doesNotMatch(html, /18 jars|local shop/i);
  assert.match(html, /Add to Cart/);
  assert.equal((html.match(/Add to Cart/g) ?? []).length, 5);
  if (THEME.showCharmSurprise) {
    assert.equal((html.match(/Christmas charm surprise/g) ?? []).length, 4);
  }
  assert.doesNotMatch(html, /reaper|spicy jar|hot honey/i);

  const section = renderToStaticMarkup(<HiveActionSection />);
  assert.match(section, new RegExp(HIVE_ACTION_SUBLINE));
  for (const link of [...HIVE_ACTION_LINKS, HIVE_ACTION_PREFERRED_SOURCE]) {
    assert.ok(section.includes(`href="${link.href}"`), link.href);
    assert.ok(section.includes('rel="noopener noreferrer"'));
  }
});
