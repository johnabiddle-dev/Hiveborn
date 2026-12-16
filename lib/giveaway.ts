import { CONTACT_EMAIL } from '@/lib/copy';

export const GIVEAWAY_PATH = '/giveaway';

/** Winner is drawn at this moment. US Eastern (EST in December). */
export const GIVEAWAY_DRAW_AT = '2026-12-31T20:00:00-05:00';

/** Form entries stay open through 11:59 PM ET on December 31, 2026. */
export const GIVEAWAY_ENTRIES_CLOSE_AT = '2026-12-31T23:59:59-05:00';

export const GIVEAWAY_HEADING = 'Win a 10 oz honey gift set';

export const GIVEAWAY_INTRO =
  'One 10 oz Hiveborn raw honey gift set. We mail it within Virginia, or you can pick it up in New Market.';

export const GIVEAWAY_RULES = [
  'No purchase necessary.',
  'Winner drawn at random.',
  'One free entry per person through the form.',
  'Form entries stay open through December 31, 2026 at 11:59 PM ET.',
  'Each online order at hiveborn.com that includes a gift set (20 oz gift set or 10 oz gift set), placed through December 31, 2026, counts as 10 entries, automatically, using the name and email on the order. Buyers do not need to fill out the form.',
  'Orders of only small add-on items (like a dipper) do not earn bonus entries.',
  'Open to Virginia residents 18 and older (we only ship honey within Virginia).',
  'One winner drawn at random Thursday, December 31, 2026 at 8 PM ET and contacted by email or text.',
  'Prize: one 10 oz Hiveborn raw honey gift set, mailed within Virginia or picked up in New Market.',
] as const;

export const GIVEAWAY_CONFIRMATION =
  'One winner will be drawn at random on Thursday, December 31, 2026 at 8 PM ET and contacted by email or text.';

export const GIVEAWAY_CLOSED_MESSAGE =
  'Entries are closed. They stayed open through December 31, 2026 at 11:59 PM ET. One winner is drawn at random on Thursday, December 31, 2026 at 8 PM ET.';

export const GIVEAWAY_BANNER_LINK = 'Enter to win a 10 oz honey gift set';

export const GIVEAWAY_BANNER_DETAIL = '— mailed in Virginia, or pickup in New Market.';

export const GIVEAWAY_ELIGIBILITY_LABEL = 'I am a Virginia resident and I am 18 or older.';

export const GIVEAWAY_DUPLICATE_MESSAGE = 'You’re already entered. One free form entry per person.';

/** Owner notification. Uses the public contact address. */
export const GIVEAWAY_NOTIFY_EMAIL = CONTACT_EMAIL;

export const GIVEAWAY_FROM = 'Hiveborn <onboarding@resend.dev>';

export const GIVEAWAY_ERRORS = {
  name: 'Please enter your name.',
  contact: 'Enter an email or a phone number so we can reach you.',
  email: 'That email doesn’t look right.',
  phone: 'Enter a phone number with an area code.',
  delivery: 'Choose mail or pickup in New Market.',
  address: 'Enter the Virginia address where we should mail the gift set.',
  virginia: 'Honey only ships within Virginia. Include a Virginia address.',
  eligible: 'Please confirm you are a Virginia resident and 18 or older.',
  save: 'We couldn’t save your entry. Please try again.',
  unavailable: 'Entries are temporarily unavailable. Please try again in a little while.',
  badRequest: 'Please try that again.',
} as const;

export type GiveawayDelivery = 'mail' | 'pickup';

export interface GiveawayDraft {
  name: string;
  email: string | null;
  phone: string | null;
  delivery: GiveawayDelivery;
  address: string | null;
}

export interface GiveawayEntry extends GiveawayDraft {
  id: string;
  createdAt: string;
}

export type GiveawayParseResult =
  | { honeypot: true }
  | { honeypot: false; error: string }
  | { honeypot: false; draft: GiveawayDraft };

export interface GiveawayStore {
  readManifest(): Promise<{ entries: GiveawayEntry[]; etag?: string }>;
  writeManifest(entries: GiveawayEntry[], etag: string | undefined): Promise<'ok' | 'conflict'>;
}

export type SaveGiveawayResult =
  | { status: 'saved'; entry: GiveawayEntry }
  | { status: 'duplicate' };

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function giveawayEntriesOpen(now = new Date()): boolean {
  return now.getTime() <= Date.parse(GIVEAWAY_ENTRIES_CLOSE_AT);
}

export function normalizeEmail(value: string): string | null {
  const email = value.trim().toLowerCase();
  if (!email || email.length > 200 || !EMAIL_PATTERN.test(email)) return null;
  return email;
}

/** 10-digit US number, or 11 digits starting with 1. */
export function normalizePhone(value: string | null | undefined): string | null {
  if (!value) return null;
  const digits = value.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) return digits.slice(1);
  if (digits.length === 10) return digits;
  return null;
}

export function isVirginiaAddress(address: string): boolean {
  return /\bvirginia\b/i.test(address) || /\bva\b/i.test(address);
}

export function sameEntrant(a: Pick<GiveawayDraft, 'email' | 'phone'>, b: Pick<GiveawayDraft, 'email' | 'phone'>): boolean {
  if (a.email && b.email && a.email === b.email) return true;
  const aPhone = normalizePhone(a.phone);
  const bPhone = normalizePhone(b.phone);
  return Boolean(aPhone && bPhone && aPhone === bPhone);
}

function readString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

export function parseGiveawaySubmission(body: unknown): GiveawayParseResult {
  const record = body && typeof body === 'object' ? (body as Record<string, unknown>) : {};
  if (readString(record.company)) return { honeypot: true };

  const name = readString(record.name);
  if (!name || name.length > 120) return { honeypot: false, error: GIVEAWAY_ERRORS.name };

  const emailRaw = readString(record.email);
  const phoneRaw = readString(record.phone);
  let email: string | null = null;
  let phone: string | null = null;

  if (emailRaw) {
    email = normalizeEmail(emailRaw);
    if (!email) return { honeypot: false, error: GIVEAWAY_ERRORS.email };
  }
  if (phoneRaw) {
    if (!normalizePhone(phoneRaw)) return { honeypot: false, error: GIVEAWAY_ERRORS.phone };
    phone = phoneRaw;
  }
  if (!email && !phone) return { honeypot: false, error: GIVEAWAY_ERRORS.contact };

  const delivery = record.delivery;
  if (delivery !== 'mail' && delivery !== 'pickup') {
    return { honeypot: false, error: GIVEAWAY_ERRORS.delivery };
  }

  let address: string | null = null;
  if (delivery === 'mail') {
    address = readString(record.address);
    if (address.length < 10 || address.length > 400) {
      return { honeypot: false, error: GIVEAWAY_ERRORS.address };
    }
    if (!isVirginiaAddress(address)) {
      return { honeypot: false, error: GIVEAWAY_ERRORS.virginia };
    }
  }

  if (record.eligible !== true) return { honeypot: false, error: GIVEAWAY_ERRORS.eligible };

  return { honeypot: false, draft: { name, email, phone, delivery, address } };
}

export function isGiveawayEntry(value: unknown): value is GiveawayEntry {
  if (!value || typeof value !== 'object') return false;
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.id === 'string' &&
    typeof entry.createdAt === 'string' &&
    typeof entry.name === 'string' &&
    (entry.email === null || typeof entry.email === 'string') &&
    (entry.phone === null || typeof entry.phone === 'string') &&
    (entry.delivery === 'mail' || entry.delivery === 'pickup') &&
    (entry.address === null || typeof entry.address === 'string')
  );
}

export function parseGiveawayEntries(value: unknown): GiveawayEntry[] {
  if (!Array.isArray(value)) throw new Error('Giveaway entries file is not a list');
  return value.map((item, index) => {
    if (!isGiveawayEntry(item)) throw new Error(`Giveaway entry ${index} is invalid`);
    return item;
  });
}

const SAVE_ATTEMPTS = 5;

export async function saveGiveawayEntry(
  draft: GiveawayDraft,
  store: GiveawayStore,
  options?: { now?: Date; id?: string },
): Promise<SaveGiveawayResult> {
  const entry: GiveawayEntry = {
    ...draft,
    id: options?.id ?? crypto.randomUUID(),
    createdAt: (options?.now ?? new Date()).toISOString(),
  };

  for (let attempt = 0; attempt < SAVE_ATTEMPTS; attempt++) {
    const { entries, etag } = await store.readManifest();
    if (entries.some((existing) => sameEntrant(existing, entry))) {
      return { status: 'duplicate' };
    }
    const result = await store.writeManifest([...entries, entry], etag);
    if (result === 'ok') return { status: 'saved', entry };
  }

  throw new Error('Could not save giveaway entry');
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function giveawayNotification(entry: GiveawayEntry): {
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  html: string;
} {
  const delivery =
    entry.delivery === 'mail' ? 'Mail it to me (Virginia address)' : 'Pick up in New Market';
  const address = entry.address ? escapeHtml(entry.address).replace(/\n/g, '<br>') : '—';
  const subjectName = entry.name.replace(/[\r\n]+/g, ' ').slice(0, 80);
  return {
    from: GIVEAWAY_FROM,
    to: GIVEAWAY_NOTIFY_EMAIL,
    replyTo: entry.email ?? undefined,
    subject: `Hiveborn giveaway entry: ${subjectName}`,
    html: `
      <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #173a2b; font-size: 22px;">New Hiveborn giveaway entry</h1>
        <p><strong>Name:</strong> ${escapeHtml(entry.name)}</p>
        <p><strong>Email:</strong> ${entry.email ? escapeHtml(entry.email) : '—'}</p>
        <p><strong>Phone:</strong> ${entry.phone ? escapeHtml(entry.phone) : '—'}</p>
        <p><strong>Delivery:</strong> ${delivery}</p>
        <p><strong>Mailing address:</strong><br>${address}</p>
        <p><strong>Entered:</strong> ${escapeHtml(entry.createdAt)}</p>
        <p style="color: #666; font-size: 12px;">Entry id ${escapeHtml(entry.id)}. The full list is the private Blob file giveaway/2026-christmas/entries.json in the hiveborn-giveaway store.</p>
      </div>
    `,
  };
}

/** User-facing giveaway sentences, for copy checks. */
export function publicGiveawayCopy(): string[] {
  return [
    GIVEAWAY_HEADING,
    GIVEAWAY_INTRO,
    ...GIVEAWAY_RULES,
    GIVEAWAY_CONFIRMATION,
    GIVEAWAY_CLOSED_MESSAGE,
    GIVEAWAY_BANNER_LINK,
    GIVEAWAY_BANNER_DETAIL,
    GIVEAWAY_ELIGIBILITY_LABEL,
    GIVEAWAY_DUPLICATE_MESSAGE,
    ...Object.values(GIVEAWAY_ERRORS),
  ];
}
