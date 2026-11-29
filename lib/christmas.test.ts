import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { CHRISTMAS_CHARM_PHOTOS } from './christmas';
import { COPY } from './copy';

const FORBIDDEN = [/runaway/i, /93 run/i, /22844/, /saturday/i, /6\s*oz/i, /google\.com\/maps/i];

test('christmas copy is a free surprise on every honey size', () => {
  const text = [
    COPY.christmasKicker,
    COPY.christmasBanner,
    COPY.christmasBannerDetail,
    COPY.christmasBadge,
    COPY.christmasStripHeading,
    COPY.christmasStripCaption,
  ].join('\n');

  assert.match(text, /Christmas at Hiveborn/);
  assert.match(text, /Every order is a surprise: some jars come with a special Christmas charm and a red holiday gift bag\./);
  assert.match(text, /Order to find out what you get/);
  assert.match(text, /No extra cost/);
  assert.match(text, /you can’t choose the charm/);
  assert.match(text, /20 oz/);
  assert.match(text, /10 oz/);
  assert.match(text, /2 oz/);
  assert.match(text, /Charms you might find/);
  assert.match(text, /Lucky jars get a special Christmas charm and a red holiday gift bag/);
  assert.match(text, /Not every jar has one/);
  assert.equal(COPY.christmasBadge, 'Christmas charm surprise');
  assert.doesNotMatch(text, /guaranteed/i);
  assert.doesNotMatch(text, /every (jar|order) (includes|comes with|gets)/i);
  assert.doesNotMatch(text, /\$\d/);
  for (const re of FORBIDDEN) {
    assert.doesNotMatch(text, re);
  }
});

test('gift guide names office gifts, stocking stuffers, and the four jar prices', () => {
  const text = [
    COPY.christmasGiftLine,
    COPY.giftGuideHeading,
    COPY.giftGuideIntro,
    COPY.officeGiftsTitle,
    COPY.officeGiftsBody,
    COPY.stockingTitle,
    COPY.stockingBody,
    COPY.anySizeTitle,
    COPY.anySizeBody,
  ].join('\n');
  assert.match(text, /Office gifts/);
  assert.match(text, /Treat coworkers, teams, and clients/);
  assert.match(text, /Stocking stuffers/);
  assert.match(text, /sweet treat for everyone on your list/);
  assert.match(text, /sweet treat for anyone/);
  assert.match(text, /A gift of any size for anyone/);
  assert.match(text, /Everybody loves local honey/);
  assert.match(text, /\$7 2 oz jar, \$18 three-pack, \$15 10 oz, \$25 20 oz/);
  assert.match(text, /3 for \$18/);
  assert.match(text, /Every order could be a lucky one with a Christmas charm and red gift bag/);
  assert.doesNotMatch(text, /budget/i);
  for (const value of Object.values(COPY)) {
    if (typeof value === 'string') assert.doesNotMatch(value, /budget/i);
  }
  assert.doesNotMatch(text, /only multi-jar price|no other bulk discount/i);
  assert.doesNotMatch(text, /6\s*oz|dozen|case price|percent off/i);
  assert.equal(COPY.metaTitle, 'Christmas at Hiveborn');
});

test('charm photos are the six holiday jars and do not show a red bag', () => {
  assert.equal(CHRISTMAS_CHARM_PHOTOS.length, 6);
  for (const photo of CHRISTMAS_CHARM_PHOTOS) {
    assert.equal(existsSync(new URL(`../public${photo.src}`, import.meta.url)), true, photo.src);
    assert.doesNotMatch(photo.src, /red-bag|gift-bag/i);
    assert.doesNotMatch(photo.alt, /included|guaranteed|red holiday gift bag/i);
    assert.match(photo.alt, /Hiveborn honey/);
  }
});
