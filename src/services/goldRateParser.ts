import type { CityGoldRate, GoldPurity, GoldRate } from '../types';
import { CITY_STATE_MAP } from './cityData';

const roundRate = (value: number): number => Math.round(value);

const normalizeText = (text: string): string => text.replace(/\s+/g, ' ').trim();

const parseNumber = (text: string): number => {
  const value = Number.parseFloat(text.replace(/[^0-9.]/g, ''));
  return Number.isFinite(value) ? value : 0;
};

export const createGoldRate = (
  purity: GoldPurity,
  pricePerGram: number,
  change = 0,
  changePercent = 0
): GoldRate => ({
  purity,
  pricePerGram: roundRate(pricePerGram),
  pricePerTenGram: roundRate(pricePerGram * 10),
  change: roundRate(change),
  changePercent,
  purityLabel: purity === 24 ? '24K (99.9%)' : purity === 22 ? '22K (91.6%)' : '18K (75%)',
});

export const parseRates = (doc: Document): GoldRate[] => {
  const result: GoldRate[] = [];
  const purityMap: Array<{ purity: GoldPurity; pattern: RegExp }> = [
    { purity: 24, pattern: /24\s*(karat|carat|k)\s*gold/i },
    { purity: 22, pattern: /22\s*(karat|carat|k)\s*gold/i },
    { purity: 18, pattern: /18\s*(karat|carat|k)\s*gold/i },
  ];

  for (const { purity, pattern } of purityMap) {
    for (const heading of Array.from(doc.querySelectorAll('h2, h3, h4, p, strong'))) {
      const text = normalizeText(heading.textContent ?? '');
      if (!pattern.test(text)) continue;

      const container = heading.closest('div') ?? heading.parentElement;
      const priceText = normalizeText(container?.textContent ?? '');
      const match = priceText.match(/₹\s*([0-9,]+)\s*(?:\/|per)\s*(?:gram|gm)/i);
      if (!match) continue;

      const price = parseNumber(match[1]);
      if (price > 1000) {
        result.push(createGoldRate(purity, price));
        break;
      }
    }
  }

  return result;
};

export const parseCityRates = (doc: Document, base24k: number): CityGoldRate[] => {
  const cities: CityGoldRate[] = [];
  const seen = new Set<string>();

  for (const link of Array.from(doc.querySelectorAll('a[href*="gold-rates-in"]'))) {
    const href = link.getAttribute('href') ?? '';
    const cityMatch = href.match(/gold-rates-in-([a-z-]+)/i);
    if (!cityMatch) continue;

    const city = cityMatch[1]
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');

    if (seen.has(city) || !CITY_STATE_MAP[city]) continue;

    const row = link.closest('tr') ?? link.parentElement;
    const rowText = normalizeText(row?.textContent ?? '');
    const prices = rowText.match(/₹?\s*[0-9,]{4,}/g);
    const price24k = prices?.[0] ? parseNumber(prices[0]) : 0;
    const price22k = prices?.[1] ? parseNumber(prices[1]) : 0;

    if (price24k > 1000) {
      seen.add(city);
      cities.push({
        id: city.toLowerCase().replace(/\s+/g, '-'),
        city,
        state: CITY_STATE_MAP[city],
        price24k: roundRate(price24k),
        price22k: roundRate(price22k > 1000 ? price22k : price24k * 0.916),
        price18k: roundRate(price24k * 0.75),
      });
    }
  }

  if (cities.length === 0 && base24k > 0) {
    return Object.keys(CITY_STATE_MAP)
      .slice(0, 24)
      .map((city) => ({
        id: city.toLowerCase().replace(/\s+/g, '-'),
        city,
        state: CITY_STATE_MAP[city],
        price24k: base24k,
        price22k: roundRate(base24k * 0.916),
        price18k: roundRate(base24k * 0.75),
      }));
  }

  return cities;
};

export const buildFallbackRates = (): GoldRate[] => [
  createGoldRate(24, 12727, 74, 0.58),
  createGoldRate(22, 11666, 68, 0.59),
  createGoldRate(18, 9545, 55, 0.58),
];