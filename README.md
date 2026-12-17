# Hiveborn Store

Next.js + Stripe + Resend store for honey gift sets, lotion, and dipper products. Kitchen mason-jar lid add-ons stay in the catalog as unpublished until sources are secured.

The site is live on the custom domain at **hiveborn.com** (www.hiveborn.com).

Webhook is registered at `https://www.hiveborn.com/api/webhook`.

You monitor orders primarily through the Stripe dashboard (Payments section). The webhook still runs for any server-side logic and attempts to send a confirmation email as a bonus (from `onboarding@resend.dev` with BCC to `johnabiddle@gmail.com`).

---

## Current production configuration

**In Vercel (Hiveborn project):**

- **Domains**: `hiveborn.com` and `www.hiveborn.com` should be added and assigned to the **Production** deployment. (Vercel will usually recommend a redirect from apex to www or vice versa — keep whatever you have working.)

- **Environment Variables** (Production scope, exact names required):

  - `NEXT_PUBLIC_APP_URL=https://www.hiveborn.com`  
    (Matches the current webhook registration shown in Stripe. Controls the success/cancel URLs customers are sent to after payment.)

  - `STRIPE_SECRET_KEY=sk_live_...` (or sk_test_... while testing)

  - `STRIPE_WEBHOOK_SECRET=whsec_...`  
    Must be the signing secret from the exact "Hiveborn Checkout" destination in Stripe that points at `https://www.hiveborn.com/api/webhook`. If you roll the secret in Stripe, update this and redeploy.

  - `RESEND_API_KEY=re_...`

  - `BLOB_READ_WRITE_TOKEN` — created by the private Blob store **hiveborn-giveaway** (Production, Preview, and Development). Giveaway entries are not orders and do not use Stripe.

After changing any of these, redeploy.

## Christmas giveaway

`/giveaway` takes one free form entry per person for a 10 oz honey gift set. Form entries stay open through December 31, 2026 at 11:59 PM ET. The winner is drawn at random on Thursday, December 31, 2026 at 8 PM ET. An online order that includes a 10 oz or 20 oz gift set, placed through December 31, 2026, counts as 10 entries. Orders of only small add-ons, such as a dipper, do not. Those order entries are not imported here — tally them from the order records at the drawing. Form submissions are stored as one private JSON file:

`giveaway/2026-christmas/entries.json` in the **hiveborn-giveaway** Blob store (Vercel → Storage).

Download that file to draw the form entries. The form asks for a name and one contact, an email address or a phone number. Each object still has name, email, phone, delivery, address, and time. New rows fill email or phone and leave delivery and address empty. Older rows may still have a delivery choice and a mailing address. A new entry also emails `johnabiddle@gmail.com` through Resend, from `Hiveborn <onboarding@resend.dev>`. When the entrant gave an email, that address is the reply-to.

To remove a test entry, edit that JSON and upload it again over the same pathname (Vercel Blob dashboard, or `vercel blob put` with `--force`). Deleting the file removes every entry, not just the test. The preview test entry, if it is still there, is named **Preview test entry** with email `preview-test@hiveborn.example`.

The line “Through December 31, 10% of all proceeds go to support a local family in need.” lives only in `lib/community-giving.ts`. Set `COMMUNITY_GIVING_ENABLED` to `false` to hide it everywhere.

**In Stripe Dashboard → Developers → Webhooks:**

The destination "Hiveborn Checkout" (or equivalent) should have Endpoint URL `https://www.hiveborn.com/api/webhook`.

You can view recent deliveries and the signing secret there (as in the screenshot you shared).

---

## Testing on the live domain

Even with the site on the real domain, use Stripe **test cards** until you're comfortable:

- Card: `4242 4242 4242 4242`
- Expiry: any future date
- CVC: `123`
- ZIP: any

After a successful payment you will land on the success page at `https://www.hiveborn.com/success?...`

The order will appear in Stripe → Payments (with the metadata we attach: shipping details, `isPickup` flag, etc.).

---

## Local development

```bash
npm run dev
```

Open http://localhost:3000.

For local webhooks you'd need the Stripe CLI or a tunnel (ngrok), but for normal work you can test the UI locally and do real purchases on the live domain.

## Key files

- `app/api/checkout/route.ts` — creates the Stripe Checkout session and attaches metadata
- `app/api/webhook/route.ts` — handles `checkout.session.completed`, sends Resend email (bonus)
- `app/checkout/page.tsx` — shipping/pickup form + policy text
- `app/success/success-content.tsx` — verifies the payment server-side and clears the cart
- `lib/products.ts` — product catalog (honey / house; unpublished accessory dropship SKUs)
- `lib/fulfillment.ts` — fulfillment: honey pickup vs VA/US ship (accessory split kept for a later relaunch)
- `app/product/[slug]/page.tsx` — product pages (unpublished SKUs 404)

## Environment variables (local)

Copy `.env.local.example` to `.env.local` and fill values. The example is set up for the live `www.hiveborn.com` domain.

## Deploy

The repo is connected to the Hiveborn Vercel project. The root is the `hiveborn` folder (or explicitly set if the repo contains multiple apps).

---

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Learn Next.js](https://nextjs.org/learn)

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js).
