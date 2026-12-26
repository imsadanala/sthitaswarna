import type { GoldPurity, GoldRate, GoldRatesData } from '../types';
import { CITY_STATE_MAP, GOODRETURNS_SOURCE_URL } from './cityData';
import { buildFallbackRates, createGoldRate, parseCityRates, parseRates } from './goldRateParser';

const CACHE_KEY = 'gold-rates-cache-v2';
const CACHE_TTL_MS = 5 * 60 * 1000;
const LIVE_FEED_URL = `${import.meta.env.BASE_URL}live-gold-rates.json`;
const REQUIRED_PURITIES: GoldPurity[] = [24, 22, 18];

const isValidPrice = (price: number): boolean =>
  Number.isFinite(price) && price > 1000 && price < 100000;

const hasPlausiblePurities = (rates: GoldRate[]): boolean => {
  const price24k = rates.find((rate) => rate.purity === 24)?.pricePerGram ?? 0;
  const price22k = rates.find((rate) => rate.purity === 22)?.pricePerGram ?? 0;
  const price18k = rates.find((rate) => rate.purity === 18)?.pricePerGram ?? 0;
  if (price24k <= 0) return false;

  const ratio22k = price22k / price24k;
  const ratio18k = price18k / price24k;
  return ratio22k > 0.85 && ratio22k < 0.95 && ratio18k > 0.7 && ratio18k < 0.8;
};

const normalizeRates = (value: unknown): GoldRate[] | null => {
  if (!Array.isArray(value)) return null;

  const rates: GoldRate[] = [];
  for (const purity of REQUIRED_PURITIES) {
    const candidate = value.find(
      (item): item is Partial<GoldRate> =>
        typeof item === 'object' && item !== null && (item as Partial<GoldRate>).purity === purity
    );
    const pricePerGram = Number(candidate?.pricePerGram);
    if (!candidate || !isValidPrice(pricePerGram)) return null;

    const change = Number(candidate.change);
    const changePercent = Number(candidate.changePercent);
    rates.push(
      createGoldRate(
        purity,
        pricePerGram,
        Number.isFinite(change) ? change : 0,
        Number.isFinite(changePercent) ? changePercent : 0
      )
    );
  }

  return hasPlausiblePurities(rates) ? rates : null;
};

const buildEstimatedCities = (base24k: number): GoldRatesData['cities'] =>
  Object.keys(CITY_STATE_MAP)
    .slice(0, 24)
    .map((city) => ({
      id: city.toLowerCase().replace(/\s+/g, '-'),
      city,
      state: CITY_STATE_MAP[city],
      price24k: Math.round(base24k),
      price22k: Math.round(base24k * 0.916),
      price18k: Math.round(base24k * 0.75),
    }));

const buildFallbackData = (): GoldRatesData => {
  const rates = buildFallbackRates();
  const timestamp = new Date().toISOString();

  return {
    rates,
    cities: buildEstimatedCities(rates[0].pricePerGram),
    source: 'Indicative rates (GoodReturns unavailable)',
    sourceUrl: GOODRETURNS_SOURCE_URL,
    lastUpdated: timestamp,
    fetchedAt: timestamp,
    isFallback: true,
  };
};

const readCache = (): GoldRatesData | null => {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<GoldRatesData> | null;
    if (!parsed || typeof parsed !== 'object') return null;

    const rates = normalizeRates(parsed.rates);
    const fetchedAt = typeof parsed.fetchedAt === 'string' ? parsed.fetchedAt : '';
    const age = Date.now() - new Date(fetchedAt).getTime();
    if (!rates || !Number.isFinite(age) || age > CACHE_TTL_MS) return null;

    return {
      rates,
      cities: buildEstimatedCities(rates[0].pricePerGram),
      source: typeof parsed.source === 'string' ? parsed.source : 'GoodReturns',
      sourceUrl: GOODRETURNS_SOURCE_URL,
      sourceDate: typeof parsed.sourceDate === 'string' ? parsed.sourceDate : undefined,
      lastUpdated: typeof parsed.lastUpdated === 'string' ? parsed.lastUpdated : fetchedAt,
      fetchedAt,
      isFallback: Boolean(parsed.isFallback),
    };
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

const fetchWithTimeout = async (url: string, accept: string): Promise<Response> => {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 12000);

  try {
    return await fetch(url, {
      signal: controller.signal,
      cache: 'no-store',
      headers: { Accept: accept },
    });
  } finally {
    window.clearTimeout(timeout);
  }
};

const fetchHtml = async (url: string): Promise<string> => {
  const response = await fetchWithTimeout(url, 'text/html');
  if (!response.ok) throw new Error(`Request failed with status ${response.status}`);
  return response.text();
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

const fetchLiveFeed = async (): Promise<GoldRatesData> => {
  const response = await fetchWithTimeout(LIVE_FEED_URL, 'application/json');
  if (!response.ok) throw new Error(`Live rate feed returned status ${response.status}`);

  const payload = (await response.json()) as Partial<GoldRatesData> | null;
  const rates = normalizeRates(payload?.rates);
  if (!payload || !rates) throw new Error('Live rate feed is missing valid 24K, 22K, and 18K rates.');

  const validDate = (value: unknown): value is string =>
    typeof value === 'string' && Number.isFinite(new Date(value).getTime());
  const fetchedAt = validDate(payload.fetchedAt) ? payload.fetchedAt : new Date().toISOString();

  return {
    rates,
    cities: buildEstimatedCities(rates[0].pricePerGram),
    source: 'GoodReturns (automated feed)',
    sourceUrl: GOODRETURNS_SOURCE_URL,
    sourceDate: typeof payload.sourceDate === 'string' ? payload.sourceDate : undefined,
    lastUpdated: validDate(payload.lastUpdated) ? payload.lastUpdated : fetchedAt,
    fetchedAt,
    isFallback: false,
  };
};

const fetchScrapedRates = async (): Promise<GoldRatesData> => {
  const html = await fetchFromSource();
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const rates = normalizeRates(parseRates(doc));
  if (!rates) throw new Error('Gold price markup could not be parsed.');

  const timestamp = new Date().toISOString();
  return {
    rates,
    cities: parseCityRates(doc, rates[0].pricePerGram),
    source: 'GoodReturns',
    sourceUrl: GOODRETURNS_SOURCE_URL,
    lastUpdated: timestamp,
    fetchedAt: timestamp,
    isFallback: false,
  };
};

export const getGoldRates = async (forceRefresh = false): Promise<GoldRatesData> => {
  if (!forceRefresh) {
    const cached = readCache();
    if (cached) return cached;
  }

  try {
    const data = await fetchLiveFeed();
    writeCache(data);
    return data;
  } catch {
    try {
      const data = await fetchScrapedRates();
      writeCache(data);
      return data;
    } catch {
      const cached = readCache();
      if (cached) {
        return { ...cached, source: `${cached.source} (cached)`, isFallback: true };
      }
      return buildFallbackData();
    }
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