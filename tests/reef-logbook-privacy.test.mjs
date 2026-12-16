// The Reef Logbook app's privacy policy (src/content/pages/about/reef-logbook-privacy.md). Google Play holds the old
// site's address for it, so the redirect matters as much as the page. The dist: tests read the built site (run
// `npm run build` first).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isUnlisted } from '../src/lib/unlisted.mjs';

const PAGE = '/about/reef-logbook-privacy/';
const built = () => readFileSync(`dist${PAGE}index.html`, 'utf8');

test('the address Google Play holds, /pages/reef-logbook-privacy, lands on the policy', () => {
  const redirects = JSON.parse(readFileSync('redirects.json', 'utf8'));
  assert.equal(redirects.find((r) => r.from === '/pages/reef-logbook-privacy')?.to, PAGE);
});

test('it is unlisted: in no section list and no sitemap', () => {
  assert.equal(isUnlisted(PAGE), true);
  assert.doesNotMatch(readFileSync('dist/sitemap-0.xml', 'utf8'), /reef-logbook-privacy/);
  assert.doesNotMatch(readFileSync('dist/about/index.html', 'utf8'), /reef-logbook-privacy/);
});

test('dist: it names the operator and every way to reach them (16 CFR 312.4(d))', () => {
  const html = built();
  assert.match(html, /published and run by Daniel Zimmerman/);
  assert.match(html, /href="mailto:info@wahoobay\.org"/);
  assert.match(html, /href="tel:9547864607"/);
  assert.match(html, /2700 North Ocean Blvd, Pompano Beach, FL 33062/);
});

test('dist: it has an effective date, and no blank or draft note left in it', () => {
  const html = built();
  assert.match(html, /Effective [A-Z][a-z]+ \d{1,2}, 20\d\d/);
  assert.doesNotMatch(html, /\[[A-Z][A-Z ,]+\]|\bDRAFT\b|not yet reviewed/);
});

test('dist: what the app collects is the design system\'s table, five rows', () => {
  const table = built().match(/<table class="wb-table">[\s\S]*?<\/table>/)?.[0] ?? '';
  assert.equal(table.match(/<tr>/g)?.length, 6);
});
