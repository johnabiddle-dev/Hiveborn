import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { renderToStaticMarkup } from 'react-dom/server';
import ReturnsPage, { metadata } from '../app/returns/page';
import HivebornShop from '../app/home-shop';
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_TEL, COPY, RETURNS_PATH } from './copy';
import sitemap from '../app/sitemap';

test('returns policy is final sale, with a case-by-case path for a broken jar', () => {
  assert.equal(RETURNS_PATH, '/returns');
  assert.equal(
    COPY.returnsNoReturns,
    'Because raw honey is a food product, all sales are final. Hiveborn does not accept returns or exchanges.',
  );
  assert.equal(COPY.returnsDamaged, 'If a jar arrives broken or damaged, we handle it case by case.');
  assert.equal(COPY.returnsDamagedContact, `Email ${CONTACT_EMAIL} or text ${CONTACT_PHONE} and tell us what arrived.`);
  assert.equal(COPY.returnsHomeLine, 'All sales are final.');
  assert.equal(
    metadata.title && typeof metadata.title === 'object' && 'absolute' in metadata.title
      ? metadata.title.absolute
      : '',
    'Returns policy | Hiveborn',
  );
  assert.match(metadata.description ?? '', /does not accept returns or exchanges/);
  assert.match(metadata.description ?? '', /all sales are final/i);
  assert.equal(metadata.alternates?.canonical, RETURNS_PATH);
  assert.doesNotMatch(
    [COPY.returnsIntro, COPY.returnsNoReturns, COPY.returnsDamaged, COPY.returnsDamagedContact, COPY.returnsMetaDescription].join('\n'),
    /orders@hiveborn\.com/i,
  );

  const html = renderToStaticMarkup(<ReturnsPage />);
  assert.match(html, /Returns policy/);
  assert.match(html, /No returns and no exchanges/);
  assert.ok(html.includes(COPY.returnsNoReturns));
  assert.ok(html.includes(COPY.returnsDamaged));
  assert.ok(html.includes(`mailto:${CONTACT_EMAIL}`));
  assert.ok(html.includes(CONTACT_EMAIL));
  assert.ok(html.includes(`tel:${CONTACT_PHONE_TEL}`));
  assert.ok(html.includes(CONTACT_PHONE));
  assert.match(html, /MerchantReturnNotPermitted/);
  assert.doesNotMatch(html, /orders@hiveborn\.com/i);
  assert.doesNotMatch(html, /Satisfaction guaranteed|within 30 days/i);
});

test('footer, pickup section, sitemap, and the old refund URL point at /returns', () => {
  const layout = readFileSync(new URL('../app/layout.tsx', import.meta.url), 'utf8');
  assert.ok(layout.includes('RETURNS_PATH'));
  assert.equal((layout.match(/Returns policy/g) ?? []).length >= 2, true);

  const home = renderToStaticMarkup(<HivebornShop />);
  assert.match(home, /All sales are final/);
  assert.match(home, /href="\/returns"/);
  assert.doesNotMatch(home, /Satisfaction guaranteed|within 30 days|not happy/i);
  const pickup = home.indexOf('Pickup &amp; shipping');
  const returnsLink = home.indexOf('href="/returns"');
  assert.ok(pickup >= 0 && returnsLink > pickup, 'returns mention stays in the pickup section');

  const urls = sitemap().map((entry) => entry.url);
  assert.ok(urls.some((url) => url.endsWith('/returns')));

  const config = readFileSync(new URL('../next.config.ts', import.meta.url), 'utf8');
  assert.match(config, /permanent\('\/refund-policy', '\/returns'\)/);
  assert.match(config, /permanent\('\/return-policy', '\/returns'\)/);
});
