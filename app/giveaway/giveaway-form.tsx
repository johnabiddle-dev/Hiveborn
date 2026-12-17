'use client';

import { useState, type FormEvent } from 'react';
import { GIVEAWAY_CONFIRMATION, GIVEAWAY_ERRORS } from '@/lib/giveaway';

const fieldClass =
  'w-full rounded-2xl border border-[var(--hb-gold)]/40 bg-white p-3 text-base text-[var(--hb-ink)] outline-none focus:border-[var(--hb-gold)]';

export function GiveawayForm() {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [company, setCompany] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError('');

    if (!name.trim()) {
      setError(GIVEAWAY_ERRORS.name);
      return;
    }
    if (!contact.trim()) {
      setError(GIVEAWAY_ERRORS.contact);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/giveaway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, contact, company }),
      });
      const payload = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
      if (!response.ok || !payload?.ok) {
        setError(payload?.error || GIVEAWAY_ERRORS.save);
        return;
      }
      setDone(true);
    } catch {
      setError(GIVEAWAY_ERRORS.save);
    } finally {
      setSubmitting(false);
    }
  }

  if (done) {
    return (
      <div className="mt-8 rounded-[1.5rem] bg-white p-6 ring-1 ring-[var(--hb-gold)]/30" role="status">
        <h2 className="font-display text-2xl font-semibold text-[var(--hb-evergreen)]">You’re entered</h2>
        <p className="mt-2 leading-relaxed text-zinc-700">{GIVEAWAY_CONFIRMATION}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative mt-8 rounded-[1.5rem] bg-white p-6 ring-1 ring-[var(--hb-gold)]/30">
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label htmlFor="giveaway-company">Company</label>
        <input
          id="giveaway-company"
          name="company"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={company}
          onChange={(event) => setCompany(event.target.value)}
        />
      </div>

      <div className="grid gap-4">
        <label className="grid gap-1.5 text-sm font-medium text-[var(--hb-ink)]">
          Name
          <input
            name="name"
            type="text"
            autoComplete="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={fieldClass}
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-[var(--hb-ink)]">
          Email or phone
          <input
            name="contact"
            type="text"
            autoComplete="on"
            required
            value={contact}
            onChange={(event) => setContact(event.target.value)}
            className={fieldClass}
          />
        </label>
      </div>

      {error && (
        <p role="alert" className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        aria-busy={submitting}
        className="hb-btn mt-5 w-full rounded-2xl py-3 font-medium disabled:opacity-60"
      >
        {submitting ? 'Sending your entry…' : 'Enter the giveaway'}
      </button>
    </form>
  );
}
