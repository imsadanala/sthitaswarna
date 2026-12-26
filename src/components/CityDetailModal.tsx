import { useEffect } from 'react';
import type { CityGoldRate } from '../types';
import { formatCurrency } from '../utils/formatCurrency';

interface CityDetailModalProps {
  city: CityGoldRate;
  onClose: () => void;
}

const CityDetailModal = ({ city, onClose }: CityDetailModalProps) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const purities = [
    { label: '24K Gold', sublabel: '99.9% purity', price: city.price24k },
    { label: '22K Gold', sublabel: '91.6% purity', price: city.price22k },
    { label: '18K Gold', sublabel: '75% purity', price: city.price18k },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="city-detail-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">{city.state}</p>
            <h2 id="city-detail-title" className="mt-0.5 text-xl font-bold text-slate-900">
              Gold Rate in {city.city}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-gold-500"
            aria-label="Close city details"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="divide-y divide-slate-100 px-5">
          {purities.map((item) => (
            <div key={item.label} className="flex items-center justify-between gap-4 py-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                <p className="text-xs text-slate-500">{item.sublabel}</p>
              </div>
              <div className="text-right">
                <p className="text-base font-bold text-slate-900">{formatCurrency(item.price)}</p>
                <p className="text-xs text-slate-500">per gram</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-slate-50 px-5 py-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CityDetailModal;