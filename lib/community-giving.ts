/**
 * Seasonal proceeds note. This is the only place the sentence lives.
 * Set COMMUNITY_GIVING_ENABLED to false to hide it on every page at once
 * (homepage banner, gift-set buy buttons, product pages, and /giveaway).
 * Turn it off after December 31, 2026.
 */
export const COMMUNITY_GIVING_ENABLED = true;

export const COMMUNITY_GIVING_MESSAGE =
  'Through December 31, 10% of all proceeds go to support a local family in need.';

export function communityGivingMessage(enabled = COMMUNITY_GIVING_ENABLED): string | null {
  return enabled ? COMMUNITY_GIVING_MESSAGE : null;
}
