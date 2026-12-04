import { PREFERRED_SOURCE_FALLBACK_HREF } from './preferred-source';
import { SOCIAL_LINKS } from './social';
import { youtubeSubscribeHref } from './youtube-feed';

/** Homepage feature that plays real Hiveborn YouTube Shorts. */
export const HIVE_ACTION_KICKER = 'From the New Market yard';

export const HIVE_ACTION_HEADING = 'Meet the bees behind your jar';

export const HIVE_ACTION_SUBLINE =
  'Short clips from our hives: inspections, uncapping, and the bees that fill these jars.';

function socialHref(label: (typeof SOCIAL_LINKS)[number]['label']): string {
  const link = SOCIAL_LINKS.find((item) => item.label === label);
  if (!link) {
    throw new Error(`Missing social link: ${label}`);
  }
  return link.href;
}

export const HIVE_ACTION_LINKS = [
  {
    id: 'youtube',
    label: 'Subscribe on YouTube',
    href: youtubeSubscribeHref(),
  },
  {
    id: 'instagram',
    label: 'Instagram',
    href: socialHref('Instagram'),
  },
  {
    id: 'facebook',
    label: 'Facebook',
    href: socialHref('Facebook'),
  },
] as const;

export const HIVE_ACTION_PREFERRED_SOURCE = {
  label: 'Add Hiveborn as a preferred source on Google',
  href: PREFERRED_SOURCE_FALLBACK_HREF,
} as const;
