import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import {
  GIVEAWAY_CLOSED_MESSAGE,
  GIVEAWAY_DUPLICATE_MESSAGE,
  GIVEAWAY_ERRORS,
  giveawayEntriesOpen,
  giveawayNotification,
  parseGiveawaySubmission,
  saveGiveawayEntry,
} from '@/lib/giveaway';
import { giveawayStoreConfigured, vercelGiveawayStore } from '@/lib/giveaway-store';

export const runtime = 'nodejs';

async function notifyOwner(entry: Parameters<typeof giveawayNotification>[0]) {
  if (!process.env.RESEND_API_KEY) {
    console.error('RESEND_API_KEY is not set - skipping giveaway notification');
    return;
  }
  const message = giveawayNotification(entry);
  const resend = new Resend(process.env.RESEND_API_KEY);
  await resend.emails.send({
    from: message.from,
    to: message.to,
    replyTo: message.replyTo,
    subject: message.subject,
    html: message.html,
  });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: GIVEAWAY_ERRORS.badRequest }, { status: 400 });
  }

  const parsed = parseGiveawaySubmission(body);
  if (parsed.honeypot) return NextResponse.json({ ok: true });
  if (!('draft' in parsed)) {
    return NextResponse.json({ ok: false, error: parsed.error }, { status: 400 });
  }
  if (!giveawayEntriesOpen()) {
    return NextResponse.json({ ok: false, error: GIVEAWAY_CLOSED_MESSAGE }, { status: 403 });
  }
  if (!giveawayStoreConfigured()) {
    console.error('Giveaway storage is not configured');
    return NextResponse.json({ ok: false, error: GIVEAWAY_ERRORS.unavailable }, { status: 503 });
  }

  try {
    const result = await saveGiveawayEntry(parsed.draft, vercelGiveawayStore());
    if (result.status === 'duplicate') {
      return NextResponse.json({ ok: false, error: GIVEAWAY_DUPLICATE_MESSAGE }, { status: 409 });
    }
    console.log('Stored giveaway entry', result.entry.id);
    try {
      await notifyOwner(result.entry);
    } catch (error) {
      console.error('Failed to send giveaway notification', error instanceof Error ? error.message : 'unknown');
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('Failed to save giveaway entry', error instanceof Error ? error.message : 'unknown');
    return NextResponse.json({ ok: false, error: GIVEAWAY_ERRORS.save }, { status: 500 });
  }
}
