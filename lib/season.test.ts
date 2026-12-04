import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { ACTIVE_SEASON, HOLIDAY_ORDER_BY, SEASON_THEMES } from './season';

test('both seasonal looks are complete and their hero art exists', () => {
  for (const theme of Object.values(SEASON_THEMES)) {
    assert.equal(existsSync(new URL(`../public${theme.heroArt}`, import.meta.url)), true, theme.heroArt);
    assert.ok(theme.heroHeadline.length > 10);
    assert.ok(theme.productsHeading.length > 5);
    for (const id of [2, 3, 9]) assert.ok(theme.giftTags[id], `gift tag for ${id}`);
    assert.doesNotMatch(JSON.stringify(theme), /\$\d+\.\d\d|6\s*oz|hot honey|reaper/i);
  }
  assert.equal(SEASON_THEMES.evergreen.showCharmSurprise, false);
  assert.equal(SEASON_THEMES.christmas.showCharmSurprise, true);
  assert.ok(ACTIVE_SEASON in SEASON_THEMES);
});

test('no holiday shipping cutoff is promised until John sets one', () => {
  assert.equal(HOLIDAY_ORDER_BY, null);
});
