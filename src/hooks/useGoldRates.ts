import { useCallback, useEffect, useRef, useState } from 'react';
import type { FetchStatus, GoldRatesData } from '../types';
import { getGoldRates } from '../services/goldRateService';

interface UseGoldRatesResult {
  data: GoldRatesData | null;
  status: FetchStatus;
  error: string | null;
  refresh: () => Promise<void>;
}

const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

export const useGoldRates = (): UseGoldRatesResult => {
  const [data, setData] = useState<GoldRatesData | null>(null);
  const [status, setStatus] = useState<FetchStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const loadRates = useCallback(async (forceRefresh: boolean) => {
    const currentRequest = ++requestId.current;
    setStatus('loading');
    setError(null);

    try {
      const result = await getGoldRates(forceRefresh);
      if (currentRequest !== requestId.current) return;
      setData(result);
      setStatus('success');
    } catch (err) {
      if (currentRequest !== requestId.current) return;
      setError(err instanceof Error ? err.message : 'Failed to load gold rates.');
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    void loadRates(false);
    const interval = window.setInterval(() => void loadRates(true), REFRESH_INTERVAL_MS);
    return () => window.clearInterval(interval);
  }, [loadRates]);

  const refresh = useCallback(async () => {
    await loadRates(true);
  }, [loadRates]);

  return { data, status, error, refresh };
};