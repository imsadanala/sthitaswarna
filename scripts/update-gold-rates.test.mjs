import assert from 'node:assert/strict';
import test from 'node:test';
import { buildFeed, parseGoodReturnsRates } from './update-gold-rates.mjs';

const summaryHtml = `<!doctype html>
<html>
  <head><title>Gold Rate Today (26 December 2026), Gold Price in India</title></head>
  <body>
    <h1>Gold Rate Today (26 December 2026)</h1>
    <div class="gr-intro-content">
      <p>Today's gold price in India stands at <strong>&#8377;12,726</strong> per gram
      for 24 karat gold (99.9&percnt; purity), <strong>&#8377;11,665</strong> per gram
      for 22 karat gold (91.6&percnt; purity), and <strong>&#8377;9,544</strong> per gram
      for 18 karat gold (75&percnt; purity).</p>
    </div>
  </body>
</html>`;

test('parses the published 24K, 22K, and 18K per-gram rates', () => {
  assert.deepEqual(parseGoodReturnsRates(summaryHtml), {
    price24k: 12726,
    price22k: 11665,
    price18k: 9544,
    sourceDate: '26 December 2026',
  });
});

test('builds a complete non-fallback feed', () => {
  const parsed = parseGoodReturnsRates(summaryHtml);
  const feed = buildFeed(parsed, new Date('2026-12-26T04:14:30.483Z'));

  assert.equal(feed.isFallback, false);
  assert.equal(feed.fetchedAt, '2026-12-26T04:14:30.483Z');
  assert.deepEqual(
    feed.rates.map(({ purity, pricePerGram, pricePerTenGram }) => ({
      purity,
      pricePerGram,
      pricePerTenGram,
    })),
    [
      { purity: 24, pricePerGram: 12726, pricePerTenGram: 127260 },
      { purity: 22, pricePerGram: 11665, pricePerTenGram: 116650 },
      { purity: 18, pricePerGram: 9544, pricePerTenGram: 95440 },
    ]
  );
});

test('rejects a page without the full rate summary', () => {
  assert.throws(
    () => parseGoodReturnsRates('<html><body>No current prices available</body></html>'),
    /Could not find the 24K, 22K, and 18K rates/
  );
});

test('rejects implausible purity relationships', () => {
  const invalid = summaryHtml.replace('11,665', '1,665').replace('9,544', '5,544');
  assert.throws(() => parseGoodReturnsRates(invalid), /failed validation/);
});