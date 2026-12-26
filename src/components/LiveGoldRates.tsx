import type { FetchStatus, GoldRatesData } from '../types';
import GoldRateCard from './GoldRateCard';
import StatusBanner from './StatusBanner';
import { formatDateTime, formatTime } from '../utils/formatCurrency';

interface LiveGoldRatesProps {
  data: GoldRatesData | null;
  status: FetchStatus;
  error: string | null;
  onRefresh: () => Promise<void>;
}

const LiveGoldRates = ({ data, status, error, onRefresh }: LiveGoldRatesProps) => {
  const isLoading = status === 'loading';

  return (
    <section id="rates" className="scroll-mt-20" aria-labelledby="rates-heading">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            LIVE MARKET RATES
          </div>
          <h2 id="rates-heading" className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Today&apos;s Gold Price in India
          </h2>
          <p className="mt-1 text-sm text-slate-600 sm:text-base">
            Real-time indicative rates sourced from {data?.source ?? 'GoodReturns'}.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void onRefresh()}
          disabled={isLoading}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
        >
          <svg
            className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          {isLoading ? 'Refreshing…' : 'Refresh Rates'}
        </button>
      </div>

      {data && (
        <div className="mb-5">
          <StatusBanner isFallback={data.isFallback} lastUpdated={formatDateTime(data.lastUpdated)} source={data.source} />
        </div>
      )}

      {error && !data && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {error}
        </div>
      )}

      {status === 'loading' && !data ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[24, 22, 18].map((item) => (
            <div key={item} className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-slate-100" aria-hidden="true" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data?.rates.map((rate) => (
            <GoldRateCard key={rate.purity} rate={rate} isPrimary={rate.purity === 22} />
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-col gap-2 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>
          Last updated: {data ? formatTime(data.lastUpdated) : '—'} · Auto-refreshes every 5 minutes
        </p>
        <a
          href={data?.sourceUrl ?? 'https://www.goodreturns.in/gold-rates/'}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 font-medium text-gold-700 hover:text-gold-800 hover:underline"
        >
          View source on GoodReturns
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
          </svg>
        </a>
      </div>
    </section>
  );
};

export default LiveGoldRates;