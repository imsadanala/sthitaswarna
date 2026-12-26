import type { GoldPurity, GoldRate, GoldRatesData } from '../types';
import { CITY_STATE_MAP, GOODRETURNS_SOURCE_URL } from './cityData';
import { buildFallbackRates, createGoldRate, parseCityRates, parseRates } from './goldRateParser';

const CACHE_KEY = 'gold-rates-cache-v1';
const CACHE_TTL_MS = 5 * 60 * 1000;

const buildFallbackData = (): GoldRatesData => {
  const cities = Object.keys(CITY_STATE_MAP)
    .slice(0, 24)
    .map((city, index) => {
      const variation = ((index % 7) - 3) * 2;
      return {
        id: city.toLowerCase().replace(/\s+/g, '-'),
        city,
        state: CITY_STATE_MAP[city],
        price24k: 12727 + variation,
        price22k: 11666 + variation,
        price18k: 9545 + variation,
      };
    });

  return {
    rates: buildFallbackRates(),
    cities,
    source: 'Indicative rates (GoodReturns unavailable)',
    sourceUrl: GOODRETURNS_SOURCE_URL,
    lastUpdated: new Date().toISOString(),
    fetchedAt: new Date().toISOString(),
    isFallback: true,
  };
};

const readCache = (): GoldRatesData | null => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GoldRatesData;
    const age = Date.now() - new Date(parsed.fetchedAt).getTime();
    return age <= CACHE_TTL_MS ? parsed : null;
  } catch {
    return null;
  }
};

const writeCache = (data: GoldRatesData): void => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // Cache failures must not block rendering.
  }
};

const fetchHtml = async (url: string): Promise<string> => {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12000);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'text/html' },
    });
    if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
    return await response.text();
  } finally {
    window.clearTimeout(timeout);
  }
};

const fetchFromSource = async (): Promise<string> => {
  const proxyUrls = [
    `https://api.allorigins.win/raw?url=${encodeURIComponent(GOODRETURNS_SOURCE_URL)}`,
    `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(GOODRETURNS_SOURCE_URL)}`,
  ];
  const endpoints = import.meta.env.DEV ? ['/api/gold-rates', ...proxyUrls] : proxyUrls;

  let lastError: unknown = null;
  for (const endpoint of endpoints) {
    try {
      return await fetchHtml(endpoint);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Unable to fetch gold rates.');
};

export const getGoldRates = async (forceRefresh = false): Promise<GoldRatesData> => {
  if (!forceRefresh) {
    const cached = readCache();
    if (cached) return cached;
  }

  try {
    const html = await fetchFromSource();
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const parsedRates = parseRates(doc);

    if (parsedRates.length < 3) throw new Error('Gold price markup could not be parsed.');

    const rates = parsedRates.sort((a, b) => b.purity - a.purity);
    const data: GoldRatesData = {
      rates,
      cities: parseCityRates(doc, rates[0].pricePerGram),
      source: 'GoodReturns',
      sourceUrl: GOODRETURNS_SOURCE_URL,
      lastUpdated: new Date().toISOString(),
      fetchedAt: new Date().toISOString(),
      isFallback: false,
    };

    writeCache(data);
    return data;
  } catch {
    const cached = readCache();
    if (cached) {
      return { ...cached, source: `${cached.source} (cached)`, isFallback: true };
    }
    return buildFallbackData();
  }
};

export const getRateForPurity = (
  rates: GoldRate[],
  purity: GoldPurity
): GoldRate | undefined => rates.find((rate) => rate.purity === purity);

export const createRateForPurity = (
  rates: GoldRate[],
  purity: GoldPurity,
  pricePerGram: number
): GoldRate => {
  const existing = getRateForPurity(rates, purity);
  return existing ?? createGoldRate(purity, pricePerGram);
};