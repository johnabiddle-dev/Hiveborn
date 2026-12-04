import type { Season } from './season';

/** Public path for the photo album. */
export const GALLERY_PATH = '/gallery';

export const GALLERY_SHOP_HREF = '/#products';
export const GALLERY_SHOP_LABEL = 'Shop the gift sets';

/** Share image cropped from the cedar hive photo. */
export const GALLERY_OG = {
  src: '/images/gallery-og.jpg',
  width: 1200,
  height: 630,
  alt: 'A cedar Hiveborn hive standing in the woods near New Market, Virginia',
} as const;

export const GALLERY_COPY: Record<
  Season,
  { kicker: string; heading: string; intro: string; description: string }
> = {
  christmas: {
    kicker: 'Christmas at Hiveborn',
    heading: 'From the hives',
    intro:
      'Bees on the comb, honey capped and ready, and the jars we wrap to give. From our hives in New Market.',
    description:
      'Photos from our hives in New Market, Virginia: bees on the comb, capped honey, and the gift jars we wrap by hand.',
  },
  evergreen: {
    kicker: 'Hiveborn · New Market',
    heading: 'From the hives',
    intro:
      'Bees on the comb, honey capped and ready, and the jars we fill by hand. From our hives in New Market.',
    description:
      'Photos from our hives in New Market, Virginia: bees on the comb, capped honey, and the jars we fill by hand.',
  },
};

export interface AlbumPhoto {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
}

/**
 * Hiveborn's own apiary and jar photos, in story order.
 * Files in public/album are the supplied JPEGs, copied as-is.
 */
export const ALBUM: readonly AlbumPhoto[] = [
  {
    id: 'cedar-hive',
    src: '/album/09-cedar-hive.jpg',
    width: 2000,
    height: 1500,
    alt: 'A cedar hive with a peaked roof, standing on a concrete block in a leafless woods.',
    caption: 'One of our hives, in the woods',
  },
  {
    id: 'open-hive',
    src: '/album/07-open-hive.jpg',
    width: 1500,
    height: 2000,
    alt: 'Looking down into an open hive box in the grass, wooden frames covered with honeybees.',
    caption: 'The hive open, frames full of bees',
  },
  {
    id: 'bees-on-frame',
    src: '/album/01-bees-on-frame.jpg',
    width: 1500,
    height: 2000,
    alt: 'A wooden frame held up, crowded with honeybees around a patch of open comb.',
    caption: 'Bees working a frame',
  },
  {
    id: 'golden-comb',
    src: '/album/02-bees-golden-comb.jpg',
    width: 1500,
    height: 2000,
    alt: 'Close view of honeybees on bright golden honeycomb, with sunlight on the wax.',
    caption: 'Golden comb in the sun',
  },
  {
    id: 'capped-honey',
    src: '/album/05-capped-honey.jpg',
    width: 1500,
    height: 2000,
    alt: 'Honeybees on a frame where wax cappings cover the cells of honey.',
    caption: 'Capped honey, ready for harvest',
  },
  {
    id: 'bees-in-sunlight',
    src: '/album/06-bees-in-sunlight.jpg',
    width: 2000,
    height: 1500,
    alt: 'Honeybees walking across sunlit golden honeycomb.',
    caption: 'Bees on the comb in full sun',
  },
  {
    id: 'open-comb',
    src: '/album/03-bees-on-open-comb.jpg',
    width: 1500,
    height: 2000,
    alt: 'Honeybees gathered on dark, mostly empty honeycomb in a wooden frame.',
    caption: 'Bees on open comb',
  },
  {
    id: 'clustered',
    src: '/album/04-bees-clustered-on-comb.jpg',
    width: 1500,
    height: 2000,
    alt: 'A dense group of honeybees on dark honeycomb, with empty cells below them.',
    caption: 'A cluster of bees on the comb',
  },
  {
    id: 'honeycomb-macro',
    src: '/album/08-honeycomb-macro.jpg',
    width: 2000,
    height: 1500,
    alt: 'Macro view of pale wax honeycomb, the cells mostly empty with a little honey in a few.',
    caption: 'Honeycomb, up close',
  },
  {
    id: 'pollen-entrance',
    src: '/album/16-pollen-at-entrance.jpg',
    width: 1080,
    height: 1920,
    alt: 'Honeybees crowded at a white hive entrance, several carrying pale balls of pollen.',
    caption: 'Bees bringing pollen into the hive',
  },
  {
    id: 'pollen-close',
    src: '/album/17-pollen-close.jpg',
    width: 1080,
    height: 1920,
    alt: 'Close view of honeybees at the hive entrance, one with a bright yellow load of pollen.',
    caption: 'Pollen at the entrance',
  },
  {
    id: 'brood-comb',
    src: '/album/18-brood-comb.jpg',
    width: 1080,
    height: 1920,
    alt: 'Honeybees spread across dark brood comb.',
    caption: 'Bees on brood comb',
  },
  {
    id: 'brood-close',
    src: '/album/19-brood-comb-close.jpg',
    width: 1080,
    height: 1920,
    alt: 'Honeybees covering dark brood comb, with wooden frames just above them.',
    caption: 'A closer look at the brood comb',
  },
  {
    id: 'jar-valley',
    src: '/album/12-20oz-jar-valley.jpg',
    width: 1500,
    height: 2000,
    alt: 'A mason jar of amber honey with the Hiveborn label and a honeycomb charm, mountains behind it.',
    caption: 'A 20 oz jar, and the valley behind it',
  },
  {
    id: 'jar-amber',
    src: '/album/13-20oz-jar-amber.jpg',
    width: 1500,
    height: 2000,
    alt: 'A mason jar of dark amber honey with a silver lid and the Hiveborn label, trees behind it.',
    caption: 'Dark amber honey in a 20 oz jar',
  },
  {
    id: 'gift-sets',
    src: '/album/14-gift-sets.jpg',
    width: 2000,
    height: 1500,
    alt: 'Three small jars of honey in gold gift bags on a wooden rail, one with a wooden dipper, and the valley behind them.',
    caption: 'Gift sets, with the valley behind them',
  },
  {
    id: 'santa-charm',
    src: '/album/10-2oz-santa-charm.jpg',
    width: 1500,
    height: 2000,
    alt: 'A small hexagon jar of honey with a gold lid, twine, and a Santa charm.',
    caption: 'A 2 oz jar with a Santa charm',
  },
  {
    id: 'snowman-charm',
    src: '/album/11-2oz-snowman-charm.jpg',
    width: 1500,
    height: 2000,
    alt: 'A small hexagon jar of honey with a gold lid, twine, and a snowman charm.',
    caption: 'A 2 oz jar with a snowman charm',
  },
  {
    id: 'label',
    src: '/album/15-label-closeup.jpg',
    width: 1500,
    height: 2000,
    alt: 'Close-up of a Hiveborn jar label: a gold bee inside a gear, and a second label reading Pure, Raw, Unfiltered Honey.',
    caption: 'The label, up close',
  },
];
