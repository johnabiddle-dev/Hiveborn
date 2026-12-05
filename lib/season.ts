/**
 * Seasonal look for the storefront.
 *
 * To switch back to the year-round look after the holidays, change ACTIVE_SEASON
 * to 'evergreen' and redeploy. Nothing else needs to change: prices, products,
 * cart, and checkout are the same in both looks. Only colors, hero art, headings,
 * and the Christmas-only sections (charm surprise, gift guide) change.
 */
export type Season = 'christmas' | 'evergreen';

export const ACTIVE_SEASON: Season = 'christmas';

export interface SeasonTheme {
  season: Season;
  /** Browser tab / search title suffix. */
  seoTitle: string;
  heroArt: string;
  heroArtAlt: string;
  heroKicker: string;
  heroHeadline: string;
  heroSub: string;
  heroGiftLine: string;
  primaryCta: string;
  secondaryCta: { label: string; href: string };
  productsKicker: string;
  productsHeading: string;
  productsIntro: string;
  /** Short gift-tag label shown on each honey card, keyed by product id. */
  giftTags: Record<number, string>;
  showCharmSurprise: boolean;
  showGiftGuide: boolean;
  shippingHeading: string;
}

export const SEASON_THEMES: Record<Season, SeasonTheme> = {
  christmas: {
    season: 'christmas',
    seoTitle: 'Raw Honey Christmas Gifts from New Market, VA',
    heroArt: '/images/season-christmas-hero.webp',
    heroArtAlt: '',
    heroKicker: 'Christmas at Hiveborn · New Market, Virginia',
    heroHeadline: 'Give the gift of summer this winter.',
    heroSub: 'Raw, unfiltered honey from our family’s hives in the Shenandoah Valley, hand-harvested and wrapped to give.',
    heroGiftLine: 'Stocking stuffers from $7, office gifts by the handful, and a sweet treat for everyone on your list.',
    primaryCta: 'Shop Christmas gifts',
    secondaryCta: { label: 'Gift Guide', href: '#gift-guide' },
    productsKicker: 'Wrapped and ready to give',
    productsHeading: 'Christmas gift sets',
    productsIntro:
      'Every gift set comes in a gift bag with a wooden dipper. The 2 oz jar comes in a gold gift bag. Keeper\'s Reserve is a limited latch-top jar in a red organza bag.',
    giftTags: { 3: 'The showstopper', 2: 'For teachers & coworkers', 9: 'Stocking stuffer' },
    showCharmSurprise: true,
    showGiftGuide: true,
    shippingHeading: 'Getting your gifts in time for Christmas',
  },
  evergreen: {
    season: 'evergreen',
    seoTitle: 'Raw Honey Gift Sets from New Market, VA',
    heroArt: '/images/season-evergreen-hero.webp',
    heroArtAlt: '',
    heroKicker: 'Hiveborn · New Market, Virginia',
    heroHeadline: 'Raw honey, straight from our hives.',
    heroSub: 'Raw, unfiltered honey from our family’s hives in the Shenandoah Valley, harvested by hand.',
    heroGiftLine: 'Gift sets from $7. Free pickup in New Market, or shipped anywhere in Virginia.',
    primaryCta: 'Shop the honey',
    secondaryCta: { label: 'Our story', href: '#story' },
    productsKicker: 'From our hives',
    productsHeading: 'Honey gift sets',
    productsIntro:
      'Every gift set comes in a gift bag with a wooden dipper. The 2 oz jar comes in a gold gift bag. Keeper\'s Reserve is a limited latch-top jar in a red organza bag.',
    giftTags: { 3: 'Our biggest jar', 2: 'Everyday favorite', 9: 'Try a taste' },
    showCharmSurprise: false,
    showGiftGuide: false,
    shippingHeading: 'Pickup & shipping',
  },
};

export const THEME: SeasonTheme = SEASON_THEMES[ACTIVE_SEASON];

/**
 * Optional "order by" line for holiday shipping. Left empty on purpose until
 * John confirms a real cutoff date (for example 'Order by Dec 17 for Virginia
 * delivery before Christmas'). When null, the site shows no cutoff promise.
 */
export const HOLIDAY_ORDER_BY: string | null = null;
