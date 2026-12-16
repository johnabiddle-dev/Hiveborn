import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { COMMUNITY_GIVING_MESSAGE } from './community-giving';
import { CONTACT_EMAIL } from './copy';
import {
  GIVEAWAY_DRAW_AT,
  GIVEAWAY_ENTRIES_CLOSE_AT,
  GIVEAWAY_ERRORS,
  GIVEAWAY_NOTIFY_EMAIL,
  GIVEAWAY_RULES,
  giveawayEntriesOpen,
  giveawayNotification,
  isVirginiaAddress,
  normalizeEmail,
  normalizePhone,
  parseGiveawaySubmission,
  publicGiveawayCopy,
  saveGiveawayEntry,
  type GiveawayDraft,
  type GiveawayEntry,
  type GiveawayStore,
} from './giveaway';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function source(path: string): string {
  return readFileSync(join(root, path), 'utf8');
}

const FORBIDDEN = [/saturday/i, /reaper/i, /hot honey/i, /\$12\b/, /\b12 oz\b/i, /orders@hiveborn\.com/i];

test('giveaway rules match the drawing and stay clear of other offers', () => {
  const copy = publicGiveawayCopy().join('\n');
  assert.match(copy, /No purchase necessary/);
  assert.match(copy, /Winner drawn at random/);
  assert.match(copy, /One free entry per person through the form/);
  assert.match(copy, /20 oz gift set or 10 oz gift set/);
  assert.match(copy, /counts as 10 entries/);
  assert.match(copy, /do not need to fill out the form/);
  assert.match(copy, /small add-on items \(like a dipper\) do not earn bonus entries/);
  assert.match(copy, /Virginia residents 18 and older/);
  assert.match(copy, /Form entries stay open through December 31, 2026 at 11:59 PM ET/);
  assert.match(copy, /placed through December 31, 2026/);
  assert.match(copy, /Thursday, December 31, 2026 at 8 PM ET/);
  assert.doesNotMatch(copy, /December 20/);
  assert.doesNotMatch(copy, /Sunday/);
  assert.match(copy, /10 oz Hiveborn raw honey gift set/);
  assert.match(copy, /New Market/);
  for (const line of publicGiveawayCopy()) {
    for (const pattern of FORBIDDEN) {
      assert.doesNotMatch(line, pattern, line);
    }
    assert.doesNotMatch(line, /january|february|march|april|may|june|july|august|september|october|november/i);
    for (const mention of line.match(/december\s+\d+/gi) ?? []) {
      assert.match(mention, /december\s+31/i, line);
    }
  }
  assert.equal(GIVEAWAY_RULES.length, 9);
});

test('giveaway page sources do not name excluded products or the orders mailbox', () => {
  const files = [
    'app/giveaway/page.tsx',
    'app/giveaway/giveaway-form.tsx',
    'app/giveaway-banner.tsx',
    'app/api/giveaway/route.ts',
    'lib/giveaway.ts',
    'lib/giveaway-store.ts',
    'README.md',
  ];
  for (const file of files) {
    const text = source(file);
    for (const pattern of FORBIDDEN) {
      assert.doesNotMatch(text, pattern, file);
    }
    assert.doesNotMatch(text, /December 20/, file);
  }
});

test('form entries stay open through December 31, 2026 at 11:59 PM ET', () => {
  assert.equal(GIVEAWAY_DRAW_AT, '2026-12-31T20:00:00-05:00');
  assert.equal(GIVEAWAY_ENTRIES_CLOSE_AT, '2026-12-31T23:59:59-05:00');
  assert.equal(giveawayEntriesOpen(new Date('2026-12-16T12:00:00-05:00')), true);
  assert.equal(giveawayEntriesOpen(new Date('2026-12-31T20:00:00-05:00')), true);
  assert.equal(giveawayEntriesOpen(new Date('2026-12-31T23:59:59-05:00')), true);
  assert.equal(giveawayEntriesOpen(new Date('2027-01-01T00:00:00-05:00')), false);
});

test('email and phone normalize for one-entry matching', () => {
  assert.equal(normalizeEmail('  Ada@Example.com '), 'ada@example.com');
  assert.equal(normalizeEmail('not-an-email'), null);
  assert.equal(normalizePhone('(540) 555-0100'), '5405550100');
  assert.equal(normalizePhone('1-540-555-0100'), '5405550100');
  assert.equal(normalizePhone('555-0100'), null);
  assert.equal(isVirginiaAddress('12 Main St, Richmond, VA 23220'), true);
  assert.equal(isVirginiaAddress('12 Main St, Richmond, Virginia 23220'), true);
  assert.equal(isVirginiaAddress('12 Main St, Austin, TX 78701'), false);
});

function submission(overrides: Record<string, unknown> = {}) {
  return {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    phone: '',
    delivery: 'pickup',
    address: '',
    eligible: true,
    company: '',
    ...overrides,
  };
}

test('submission requires a name and email or phone', () => {
  assert.equal(parseGiveawaySubmission(submission({ name: '  ' })).honeypot, false);
  const missing = parseGiveawaySubmission(submission({ name: '  ' }));
  assert.ok('error' in missing && missing.error === GIVEAWAY_ERRORS.name);

  const noContact = parseGiveawaySubmission(submission({ email: '', phone: '' }));
  assert.ok('error' in noContact && noContact.error === GIVEAWAY_ERRORS.contact);

  const badEmail = parseGiveawaySubmission(submission({ email: 'ada' }));
  assert.ok('error' in badEmail && badEmail.error === GIVEAWAY_ERRORS.email);

  const phoneOnly = parseGiveawaySubmission(submission({ email: '', phone: '540-555-0199' }));
  assert.ok('draft' in phoneOnly && phoneOnly.draft.phone === '540-555-0199');
  assert.equal(phoneOnly.honeypot, false);
});

test('mail requires a Virginia address and pickup does not', () => {
  const missing = parseGiveawaySubmission(submission({ delivery: 'mail', address: '' }));
  assert.ok('error' in missing && missing.error === GIVEAWAY_ERRORS.address);

  const otherState = parseGiveawaySubmission(
    submission({ delivery: 'mail', address: '10 King St, Austin, TX 78701' }),
  );
  assert.ok('error' in otherState && otherState.error === GIVEAWAY_ERRORS.virginia);

  const mailed = parseGiveawaySubmission(
    submission({ delivery: 'mail', address: '10 King St, Richmond, VA 23220' }),
  );
  assert.ok('draft' in mailed);
  if (!('draft' in mailed)) return;
  assert.equal(mailed.draft.delivery, 'mail');
  assert.equal(mailed.draft.address, '10 King St, Richmond, VA 23220');
  assert.equal(mailed.draft.email, 'ada@example.com');

  const pickup = parseGiveawaySubmission(submission());
  assert.ok('draft' in pickup && pickup.draft.address === null);
});

test('eligibility is required and a filled honeypot is dropped', () => {
  const ineligible = parseGiveawaySubmission(submission({ eligible: false }));
  assert.ok('error' in ineligible && ineligible.error === GIVEAWAY_ERRORS.eligible);

  const bot = parseGiveawaySubmission(submission({ company: 'https://spam.example' }));
  assert.deepEqual(bot, { honeypot: true });
});

function memoryStore(initial: GiveawayEntry[] = []): GiveawayStore & { saved: () => GiveawayEntry[] } {
  let entries = initial.map((entry) => ({ ...entry }));
  let etag: string | undefined = initial.length ? 'etag-0' : undefined;
  let version = 0;
  return {
    saved: () => entries.map((entry) => ({ ...entry })),
    async readManifest() {
      return { entries: entries.map((entry) => ({ ...entry })), etag };
    },
    async writeManifest(next, expected) {
      if (expected !== etag) return 'conflict';
      entries = next.map((entry) => ({ ...entry }));
      version += 1;
      etag = `etag-${version}`;
      return 'ok';
    },
  };
}

function draft(overrides: Partial<GiveawayDraft> = {}): GiveawayDraft {
  return {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    phone: null,
    delivery: 'pickup',
    address: null,
    ...overrides,
  };
}

test('one entry per email or phone, including a retried write', async () => {
  const store = memoryStore();
  const first = await saveGiveawayEntry(draft({ phone: '540-555-0100' }), store, {
    id: 'one',
    now: new Date('2026-12-16T15:00:00Z'),
  });
  assert.equal(first.status, 'saved');
  const again = await saveGiveawayEntry(draft(), store, { id: 'two' });
  assert.equal(again.status, 'duplicate');
  const byPhone = await saveGiveawayEntry(
    draft({ email: 'other@example.com', phone: '(540) 555-0100' }),
    store,
    { id: 'three' },
  );
  assert.equal(byPhone.status, 'duplicate');
  const someoneElse = await saveGiveawayEntry(draft({ email: 'bea@example.com', phone: '540-555-0199' }), store, {
    id: 'four',
  });
  assert.equal(someoneElse.status, 'saved');
  assert.deepEqual(
    store.saved().map((entry) => entry.id),
    ['one', 'four'],
  );
});

test('a conflicting manifest write retries without dropping the other entry', async () => {
  const existing: GiveawayEntry = {
    id: 'kept',
    createdAt: '2026-12-16T12:00:00.000Z',
    name: 'Kept',
    email: 'kept@example.com',
    phone: null,
    delivery: 'pickup',
    address: null,
  };
  let phase: 'stale' | 'fresh' = 'stale';
  const saved: GiveawayEntry[] = [existing];
  const store: GiveawayStore = {
    async readManifest() {
      if (phase === 'stale') return { entries: [], etag: 'old' };
      return { entries: saved.map((entry) => ({ ...entry })), etag: 'new' };
    },
    async writeManifest(entries, etag) {
      if (etag === 'old') {
        phase = 'fresh';
        return 'conflict';
      }
      saved.splice(0, saved.length, ...entries);
      return 'ok';
    },
  };

  const result = await saveGiveawayEntry(draft({ email: 'new@example.com' }), store, { id: 'new' });
  assert.equal(result.status, 'saved');
  assert.deepEqual(
    saved.map((entry) => entry.email),
    ['kept@example.com', 'new@example.com'],
  );
});

test('owner notification goes to the contact address and escapes the entry', () => {
  assert.equal(GIVEAWAY_NOTIFY_EMAIL, 'johnabiddle@gmail.com');
  assert.equal(GIVEAWAY_NOTIFY_EMAIL, CONTACT_EMAIL);
  const message = giveawayNotification({
    id: 'id-1',
    createdAt: '2026-12-16T15:00:00.000Z',
    name: 'Ada <script>',
    email: 'ada@example.com',
    phone: '540-555-0100',
    delivery: 'mail',
    address: '10 King St\nRichmond, VA 23220',
  });
  assert.equal(message.to, 'johnabiddle@gmail.com');
  assert.equal(message.from, 'Hiveborn <onboarding@resend.dev>');
  assert.equal(message.replyTo, 'ada@example.com');
  assert.match(message.html, /Ada &lt;script&gt;/);
  assert.match(message.html, /Richmond, VA 23220/);
  assert.doesNotMatch(message.html, /orders@hiveborn\.com/);
  assert.doesNotMatch(`${message.to} ${message.from}`, /orders@hiveborn\.com/);
  assert.doesNotMatch(COMMUNITY_GIVING_MESSAGE, /giveaway/i);
});
