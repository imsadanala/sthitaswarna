import type { GoldPurity, GoldRate } from '../types';
import { formatCurrency } from '../utils/formatCurrency';

interface LoanEstimatePanelProps {
  purity: GoldPurity;
  selectedRate: GoldRate | undefined;
  estimatedValue: number;
  maxEligible: number;
  maxAffordableLoan: number;
  monthlyIncome: number;
  requestedLoanAmount: number;
}

const LoanEstimatePanel = ({
  purity,
  selectedRate,
  estimatedValue,
  maxEligible,
  maxAffordableLoan,
  monthlyIncome,
  requestedLoanAmount,
}: LoanEstimatePanelProps) => (
  <aside className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 to-slate-800 p-5 text-white shadow-soft sm:p-6 lg:col-span-2">
    <h3 className="text-lg font-semibold">Quick Estimate</h3>
    <p className="mt-1 text-sm text-slate-300">Based on your current inputs</p>

    <dl className="mt-6 space-y-5">
      <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
        <dt className="text-sm text-slate-300">Current {purity}K rate</dt>
        <dd className="text-sm font-semibold text-white">
          {selectedRate ? `${formatCurrency(selectedRate.pricePerGram)}/g` : '—'}
        </dd>
      </div>
      <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
        <dt className="text-sm text-slate-300">Estimated gold value</dt>
        <dd className="text-lg font-bold text-gold-300">{formatCurrency(estimatedValue)}</dd>
      </div>
      <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
        <dt className="text-sm text-slate-300">Maximum eligible loan</dt>
        <dd className="text-lg font-bold text-white">{formatCurrency(maxEligible)}</dd>
      </div>
      <div className="flex items-center justify-between gap-4">
        <dt className="text-sm text-slate-300">Income-safe loan limit</dt>
        <dd className="text-sm font-semibold text-emerald-300">
          {monthlyIncome > 0 ? formatCurrency(maxAffordableLoan) : 'Add income'}
        </dd>
      </div>
    </dl>

    <div className="mt-6 rounded-xl bg-white/10 p-4">
      <p className="text-xs leading-relaxed text-slate-300">
        <span className="font-semibold text-white">Safety check:</span> A safe loan keeps your EMI below 50% of monthly income. Compare the eligible amount with your income-safe limit before borrowing.
      </p>
    </div>

    {requestedLoanAmount > maxEligible && maxEligible > 0 && (
      <p className="mt-4 rounded-lg bg-amber-400/15 px-3 py-2 text-xs text-amber-200" role="status">
        Requested amount exceeds the LTV-based eligible amount by {formatCurrency(requestedLoanAmount - maxEligible)}.
      </p>
    )}
  </aside>
);

export default LoanEstimatePanel;