'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  GIVEAWAY_CONFIRMATION,
  GIVEAWAY_ELIGIBILITY_LABEL,
  GIVEAWAY_ERRORS,
  type GiveawayDelivery,
} from '@/lib/giveaway';

const fieldClass =
  'w-full rounded-2xl border border-[var(--hb-gold)]/40 bg-white p-3 text-base text-[var(--hb-ink)] outline-none focus:border-[var(--hb-gold)]';

export function GiveawayForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [delivery, setDelivery] = useState<GiveawayDelivery | ''>('');
  const [address, setAddress] = useState('');
  const [eligible, setEligible] = useState(false);
  const [company, setCompany] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  function editText(setter: (value: string) => void) {
    return (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setError('');
      setter(event.target.value);
    };
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setError('');

    if (!name.trim()) {
      setError(GIVEAWAY_ERRORS.name);
      return;
    }
    if (!email.trim() && !phone.trim()) {
      setError(GIVEAWAY_ERRORS.contact);
      return;
    }
    if (delivery !== 'mail' && delivery !== 'pickup') {
      setError(GIVEAWAY_ERRORS.delivery);
      return;
    }
    if (delivery === 'mail' && address.trim().length < 10) {
      setError(GIVEAWAY_ERRORS.address);
      return;
    }
    if (!eligible) {
      setError(GIVEAWAY_ERRORS.eligible);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/giveaway', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          delivery,
          address: delivery === 'mail' ? address : '',
          eligible,
          company,
        }),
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
          onChange={editText(setCompany)}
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
            onChange={editText(setName)}
            className={fieldClass}
          />
        </label>

        <label className="grid gap-1.5 text-sm font-medium text-[var(--hb-ink)]">
          Email
          <input
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={editText(setEmail)}
            className={fieldClass}
          />
        </label>
        <label className="grid gap-1.5 text-sm font-medium text-[var(--hb-ink)]">
          Phone
          <input
            name="phone"
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            value={phone}
            onChange={editText(setPhone)}
            className={fieldClass}
          />
        </label>
        <p className="-mt-1 text-xs text-zinc-500">Email or phone — at least one, so we can reach the winner.</p>

        <fieldset className="grid gap-2">
          <legend className="text-sm font-medium text-[var(--hb-ink)]">How should we get the prize to you?</legend>
          <label className="flex items-start gap-2.5 text-sm leading-snug text-zinc-700">
            <input
              type="radio"
              name="delivery"
              value="mail"
              checked={delivery === 'mail'}
              onChange={() => {
                setError('');
                setDelivery('mail');
              }}
              className="mt-0.5"
            />
            Mail it to me (Virginia address)
          </label>
          <label className="flex items-start gap-2.5 text-sm leading-snug text-zinc-700">
            <input
              type="radio"
              name="delivery"
              value="pickup"
              checked={delivery === 'pickup'}
              onChange={() => {
                setError('');
                setDelivery('pickup');
              }}
              className="mt-0.5"
            />
            Pick up in New Market
          </label>
        </fieldset>

        {delivery === 'mail' && (
          <label className="grid gap-1.5 text-sm font-medium text-[var(--hb-ink)]">
            Mailing address
            <textarea
              name="address"
              rows={3}
              required
              autoComplete="street-address"
              placeholder="Street, city, VA, ZIP"
              value={address}
              onChange={editText(setAddress)}
              className={fieldClass}
            />
            <span className="text-xs font-normal text-zinc-500">Virginia addresses only.</span>
          </label>
        )}

        <label className="flex items-start gap-2.5 text-sm leading-snug text-zinc-700">
          <input
            type="checkbox"
            name="eligible"
            checked={eligible}
            onChange={(event) => {
              setError('');
              setEligible(event.target.checked);
            }}
            className="mt-0.5"
          />
          {GIVEAWAY_ELIGIBILITY_LABEL}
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
