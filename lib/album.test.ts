import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { ALBUM, GALLERY_COPY, GALLERY_OG, GALLERY_PATH, GALLERY_SHOP_HREF, GALLERY_SHOP_LABEL } from './album';
import sitemap from '../app/sitemap';

const FORBIDDEN = [/saturday/i, /reaper/i, /hot honey/i, /6\s*oz/i, /\$12/, /runaway/i, /93 run/i, /22844/];

test('album is the 19 supplied photos, each with alt text and a short caption', () => {
  assert.equal(ALBUM.length, 19);
  const ids = new Set<string>();
  const srcs = new Set<string>();
  for (const photo of ALBUM) {
    assert.equal(ids.has(photo.id), false, photo.id);
    assert.equal(srcs.has(photo.src), false, photo.src);
    ids.add(photo.id);
    srcs.add(photo.src);
    assert.match(photo.src, /^\/album\/.+\.jpg$/);
    assert.equal(existsSync(new URL(`../public${photo.src}`, import.meta.url)), true, photo.src);
    assert.ok(photo.width >= 1000 && photo.height >= 1000);
    assert.ok(photo.alt.length > 24, photo.id);
    assert.ok(photo.caption.length > 8 && photo.caption.length < 60, photo.caption);
    assert.notEqual(photo.alt, photo.caption);
    for (const re of FORBIDDEN) {
      assert.doesNotMatch(photo.alt, re, photo.id);
      assert.doesNotMatch(photo.caption, re, photo.id);
    }
  }
  assert.equal(ALBUM.find((photo) => photo.id === 'capped-honey')?.caption, 'Capped honey, ready for harvest');
});

test('gallery copy works in both seasons and points at the gift sets', () => {
  for (const copy of Object.values(GALLERY_COPY)) {
    assert.equal(copy.heading, 'From the hives');
    assert.match(copy.intro, /New Market/);
    assert.match(copy.description, /New Market, Virginia/);
    for (const re of FORBIDDEN) assert.doesNotMatch(JSON.stringify(copy), re);
  }
  assert.notEqual(GALLERY_COPY.christmas.intro, GALLERY_COPY.evergreen.intro);
  assert.equal(GALLERY_PATH, '/gallery');
  assert.equal(GALLERY_SHOP_HREF, '/#products');
  assert.equal(GALLERY_SHOP_LABEL, 'Shop the gift sets');
  assert.equal(existsSync(new URL(`../public${GALLERY_OG.src}`, import.meta.url)), true);
  assert.equal(GALLERY_OG.width, 1200);
  assert.equal(GALLERY_OG.height, 630);
});

test('sitemap, nav, footer, and the story link include the gallery', () => {
  const urls = sitemap().map((entry) => entry.url);
  assert.ok(urls.some((url) => url.endsWith('/gallery')));
  const layout = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8');
  const home = readFileSync(new URL('../app/home-shop.tsx', import.meta.url), 'utf8');
  const galleryHrefs = layout.match(/["']\/gallery["']/g) ?? [];
  assert.ok(galleryHrefs.length >= 2, 'nav and footer should both link to the gallery');
  assert.match(home, /See more from the hives/);
  assert.match(home, /href="\/gallery"/);
});
