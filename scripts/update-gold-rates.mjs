import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE_URL = 'https://www.goodreturns.in/gold-rates/';
const OUTPUT_FILE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../public/live-gold-rates.json'
);

const decodeEntities = (value) =>
  value
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

export const parseGoodReturnsRates = (html) => {
  const text = decodeEntities(html)
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const summaryPattern =
    /gold price in India stands at\s*₹?\s*([\d,]+)\s*per gram for 24 karat gold.*?₹?\s*([\d,]+)\s*per gram for 22 karat gold.*?₹?\s*([\d,]+)\s*per gram for 18 karat gold/i;
  const match = text.match(summaryPattern);

  if (!match) {
    throw new Error('Could not find the 24K, 22K, and 18K rates in the GoodReturns summary.');
  }

  const [price24k, price22k, price18k] = match.slice(1, 4).map((value) => Number(value.replaceAll(',', '')));
  const validPrices = [price24k, price22k, price18k].every(
    (price) => Number.isFinite(price) && price > 1000 && price < 100000
  );
  const plausiblePurities =
    price22k / price24k > 0.85 && price22k / price24k < 0.95 &&
    price18k / price24k > 0.7 && price18k / price24k < 0.8;

  if (!validPrices || !plausiblePurities) {
    throw new Error(`Parsed rates failed validation: 24K=${price24k}, 22K=${price22k}, 18K=${price18k}`);
  }

  const sourceDate =
    text.match(/Gold Rate Today\s*\(([^)]+)\)/i)?.[1] ??
    html.match(/<title>[^<]*?\(([^)]+)\)/i)?.[1] ??
    null;

  return { price24k, price22k, price18k, sourceDate };
};

const createRate = (purity, pricePerGram) => ({
  purity,
  pricePerGram,
  pricePerTenGram: pricePerGram * 10,
  change: 0,
  changePercent: 0,
  purityLabel: purity === 24 ? '24K (99.9%)' : purity === 22 ? '22K (91.6%)' : '18K (75%)',
});

export const buildFeed = ({ price24k, price22k, price18k, sourceDate }, fetchedAt = new Date()) => ({
  rates: [
    createRate(24, price24k),
    createRate(22, price22k),
    createRate(18, price18k),
  ],
  source: 'GoodReturns',
  sourceUrl: SOURCE_URL,
  sourceDate,
  lastUpdated: fetchedAt.toISOString(),
  fetchedAt: fetchedAt.toISOString(),
  isFallback: false,
});

const fetchSource = async () => {
  const response = await fetch(SOURCE_URL, {
    signal: AbortSignal.timeout(30000),
    headers: {
      Accept: 'text/html,application/xhtml+xml',
      'Accept-Language': 'en-IN,en;q=0.9',
      'User-Agent': 'Mozilla/5.0 (compatible; SthitaSwarnaGoldRates/1.0; +https://github.com/imsadanala/sthitaswarna)',
    },
  });

  if (!response.ok) throw new Error(`GoodReturns returned HTTP ${response.status}.`);
  const html = await response.text();
  if (html.length < 10000) throw new Error(`GoodReturns returned an unexpectedly small response (${html.length} bytes).`);
  return html;
};

const readExistingFeed = async () => {
  try {
    return JSON.parse(await readFile(OUTPUT_FILE, 'utf8'));
  } catch {
    return null;
  }
};

const main = async () => {
  const html = await fetchSource();
  const parsed = parseGoodReturnsRates(html);
  const nextFeed = buildFeed(parsed);
  const existingFeed = await readExistingFeed();
  const existingPrices = existingFeed?.rates?.map((rate) => rate.pricePerGram).join(',');
  const nextPrices = nextFeed.rates.map((rate) => rate.pricePerGram).join(',');

  if (existingPrices === nextPrices && existingFeed?.sourceDate === nextFeed.sourceDate) {
    console.log(`Gold rates unchanged: 24K=₹${parsed.price24k}, 22K=₹${parsed.price22k}, 18K=₹${parsed.price18k}.`);
    return;
  }

  await mkdir(path.dirname(OUTPUT_FILE), { recursive: true });
  await writeFile(OUTPUT_FILE, `${JSON.stringify(nextFeed, null, 2)}\n`, 'utf8');
  console.log(`Updated ${OUTPUT_FILE}: 24K=₹${parsed.price24k}, 22K=₹${parsed.price22k}, 18K=₹${parsed.price18k}.`);
};

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}