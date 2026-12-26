import type { LoanInput, LoanResult } from '../types';
import { formatCurrency, formatNumber } from '../utils/formatCurrency';

const DetailRow = ({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) => (
  <div className="flex items-center justify-between gap-4 px-4 py-3.5">
    <dt className="text-sm text-slate-600">{label}</dt>
    <dd className={`text-sm ${strong ? 'font-bold text-slate-900' : 'font-semibold text-slate-900'}`}>{value}</dd>
  </div>
);

interface LoanResultSummaryProps {
  result: LoanResult;
  input: LoanInput;
}

const LoanResultSummary = ({ result, input }: LoanResultSummaryProps) => {
  const isOverLtv = result.requestedLoanAmount > result.eligibleLoanAmount + 0.01;
  const safetyTone = result.isAffordable
    ? { bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-800', label: 'Affordable' }
    : { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', label: 'High EMI burden' };

  return (
    <div className="space-y-5 px-5 py-6 sm:px-7">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-gradient-to-br from-gold-500 to-gold-700 p-5 text-white">
          <p className="text-sm text-gold-100">Recommended loan amount</p>
          <p className="mt-2 text-3xl font-bold tracking-tight">
            {formatCurrency(result.principalAmount)}
          </p>
          <p className="mt-1 text-xs text-gold-100">
            {input.ltvPercent}% LTV on {formatNumber(input.weightGrams)}g of {input.purity}K gold
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
          <p className="text-sm text-slate-500">Monthly EMI</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{formatCurrency(result.emi)}</p>
          <p className="mt-1 text-xs text-slate-500">
            for {input.tenureMonths} months at {input.annualInterestRate}% p.a.
          </p>
        </div>
      </div>

      <div className={`rounded-xl border px-4 py-3 ${safetyTone.bg} ${safetyTone.border}`}>
        <div className="flex items-center justify-between gap-3">
          <p className={`text-sm font-semibold ${safetyTone.text}`}>{safetyTone.label}</p>
          <span className={`text-xs font-medium ${safetyTone.text}`}>
            {Number.isFinite(result.emiToIncomeRatio)
              ? `${result.emiToIncomeRatio.toFixed(1)}% of income`
              : 'Income not provided'}
          </span>
        </div>
        <p className={`mt-1 text-xs ${safetyTone.text}`}>
          {result.isAffordable
            ? 'Your EMI is within the recommended 50% of monthly income.'
            : 'Your EMI exceeds 50% of monthly income. Consider a smaller amount or longer tenure.'}
        </p>
      </div>

      {isOverLtv && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800" role="alert">
          The requested amount exceeds your LTV-based eligibility of {formatCurrency(result.eligibleLoanAmount)}. The recommended amount shown above is capped accordingly.
        </p>
      )}

      <dl className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
        <DetailRow label="Estimated gold value" value={formatCurrency(result.goldValue)} />
        <DetailRow label="LTV-based eligible amount" value={formatCurrency(result.eligibleLoanAmount)} />
        <DetailRow label="Principal used for EMI" value={formatCurrency(result.principalAmount)} />
        <DetailRow label="Total interest payable" value={formatCurrency(result.totalInterest)} />
        <DetailRow label="Total repayment" value={formatCurrency(result.totalRepayment)} strong />
        <DetailRow label="Net pure gold weight" value={`${formatNumber(result.netWeightGrams)}g`} />
      </dl>

      <p className="text-xs leading-relaxed text-slate-500">
        This estimate is for planning only and does not constitute financial advice. Gold loans carry auction risk if repayments are missed. Compare lenders, processing fees, and foreclosure terms before borrowing.
      </p>
    </div>
  );
};

export default LoanResultSummary;