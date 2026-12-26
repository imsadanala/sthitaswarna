import type { GoldRate } from '../types';
import { formatCurrency } from '../utils/formatCurrency';

interface GoldRateCardProps {
  rate: GoldRate;
  isPrimary?: boolean;
}

const GoldRateCard = ({ rate, isPrimary = false }: GoldRateCardProps) => {
  const isPositive = rate.change >= 0;
  const purityColor =
    rate.purity === 24 ? 'from-amber-400 to-yellow-600' : rate.purity === 22 ? 'from-gold-400 to-gold-600' : 'from-orange-300 to-orange-500';

  return (
    <article
      className={`relative overflow-hidden rounded-2xl border bg-white p-5 shadow-soft transition-transform duration-200 hover:-translate-y-0.5 sm:p-6 ${
        isPrimary ? 'border-gold-300 ring-1 ring-gold-200' : 'border-slate-200'
      }`}
    >
      <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${purityColor}`} aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-gold-50 text-sm font-bold text-gold-700">
              {rate.purity}K
            </span>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">{rate.purityLabel}</h3>
              <p className="text-xs text-slate-500">Per gram</p>
            </div>
          </div>
        </div>
        {rate.change !== 0 && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
              isPositive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
            }`}
          >
            <svg className={`h-3 w-3 ${isPositive ? '' : 'rotate-180'}`} fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
              <path d="M10 3l6 7h-4v7H8v-7H4l6-7z" />
            </svg>
            {isPositive ? '+' : ''}
            {rate.changePercent.toFixed(2)}%
          </span>
        )}
      </div>

      <div className="mt-5">
        <p className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          {formatCurrency(rate.pricePerGram)}
        </p>
        <p className="mt-1 text-sm text-slate-500">
          {formatCurrency(rate.pricePerTenGram)} for 10 grams
        </p>
      </div>

      {rate.change !== 0 && (
        <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <span className={isPositive ? 'text-emerald-600' : 'text-red-600'}>
            {isPositive ? '▲' : '▼'} {formatCurrency(Math.abs(rate.change))}
          </span>{' '}
          from previous close
        </p>
      )}
    </article>
  );
};

export default GoldRateCard;