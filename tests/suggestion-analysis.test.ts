import assert from 'node:assert/strict';
import test from 'node:test';

import { analyzeHtml, validateSuggestionUrl } from '../lib/suggestion-analysis.ts';
import { inspectSuggestionUrl, readSuggestionPayload, SuggestionInspectionError } from '../lib/suggestion-inspection.ts';

test('normalizes tracking data while preserving a public canonical URL', () => {
  const result = validateSuggestionUrl('https://www.example.com/tools/?utm_source=newsletter&ref=home#overview');
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.equal(result.canonicalUrl, 'https://example.com/tools?ref=home');
    assert.equal(result.url.hostname, 'www.example.com');
  }
});

test('rejects credentialed and private-network targets', () => {
  for (const url of ['https://user:pass@example.com', 'http://example.com', 'https://127.0.0.1/admin', 'https://2130706433/admin', 'https://169.254.169.254/latest', 'https://[::1]/admin', 'https://example.com:8080', 'https://sub.local', 'https://host.internal', 'https://example.com\\@127.0.0.1/', 'https://example.com/?access_token=secret', 'https://example.com/oauth/callback']) {
    assert.equal(validateSuggestionUrl(url).ok, false);
  }
});

test('extracts metadata and classifies an icon resource', () => {
  const analysis = analyzeHtml('https://icons.example.com', '<html><head><title>Vectorica — SVG icons for interfaces</title><meta name="description" content="A polished icon library for product and interface teams."></head><body><h1>SVG icons for product interfaces</h1><p>Browse icons for your next app.</p></body></html>');
  assert.equal(analysis.resourceName, 'Vectorica');
  assert.equal(analysis.category, 'Icons');
  assert.match(analysis.reason, /icon/i);
});

test('uses Open Graph metadata and identifies color resources', () => {
  const analysis = analyzeHtml('https://palette.example.com', '<meta property="og:title" content="Hue Space"><meta property="og:description" content="Create accessible color palettes and gradients."><body><h1>Color palettes for digital interfaces</h1><p>Explore gradients and accessible colors for your product.</p></body>');
  assert.equal(analysis.resourceName, 'Hue Space');
  assert.equal(analysis.category, 'Colors');
});

test('rejects unrelated, blocked, and metadata-only pages', () => {
  for (const html of [
    '<title>Example Domain</title><body>Welcome to a generic example page.</body>',
    '<title>Online courses for developers</title><body>Buy our famous chocolate desserts and coffee.</body>',
    '<title>Just a moment...</title><body>Software tools for designers.</body>',
    '<title>Software tools</title><meta http-equiv="refresh" content="0;url=https://other.com"><body>Software tools for designers.</body>',
  ]) assert.throws(() => analyzeHtml('https://example.com', html));
});

const usefulPage = '<html><head><title>Open source icon library for developers</title><meta name="description" content="SVG icons for web apps and product interfaces."></head><body><h1>Icons for digital products</h1><p>Search and download SVG icons for your user interface.</p></body></html>';
const page = (status = 200, type = 'text/html', html = usefulPage) => new Response(html, { status, headers: { 'Content-Type': type } });

test('checks redirects, broken links, downloads, and oversized pages before extracting data', async () => {
  const unannouncedLargeBody = new Response(new ReadableStream({ start(controller) { controller.enqueue(new Uint8Array(600000)); controller.close(); } }), { headers: { 'Content-Type': 'text/html' } });
  for (const response of [page(302), page(404), page(200, 'application/pdf'), new Response(usefulPage, { headers: { 'Content-Type': 'text/html', 'Content-Length': '600000' } }), unannouncedLargeBody]) {
    await assert.rejects(inspectSuggestionUrl('https://useful.dev', async () => response), SuggestionInspectionError);
  }
});

test('fetches a direct HTML page with redirects disabled and applies topic checks', async () => {
  let redirect: RequestRedirect | undefined;
  const analysis = await inspectSuggestionUrl('https://useful.dev', async (_url, init) => { redirect = init?.redirect; return page(); });
  assert.equal(redirect, 'manual');
  assert.equal(analysis.category, 'Icons');
  await assert.rejects(inspectSuggestionUrl('https://useful.dev', async () => page(200, 'text/html', '<title>Recipe book</title><body>Learn to bake bread and cakes at home.</body>')), /does not clearly relate/);
  const learning = await inspectSuggestionUrl('https://learn.dev', async () => page(200, 'text/html', '<title>Learn software development</title><body><h1>Programming courses</h1><p>Hands-on coding tutorials for beginners.</p></body>'));
  assert.equal(learning.category, 'Inspiration');
});

test('rejects oversized JSON requests before processing submission data', async () => {
  const request = new Request('https://app.example/api/suggestions', { method: 'POST', body: JSON.stringify({ url: 'https://example.com', filler: 'x'.repeat(17000) }) });
  await assert.rejects(readSuggestionPayload(request), error => error instanceof SuggestionInspectionError && error.status === 413);
});
