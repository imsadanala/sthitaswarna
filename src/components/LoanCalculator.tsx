import type { GoldRate, LoanInput, LoanResult } from '../types';
import { useLoanCalculatorForm } from '../hooks/useLoanCalculatorForm';
import { formatNumber } from '../utils/formatCurrency';
import LoanFormFields from './LoanFormFields';
import LoanEstimatePanel from './LoanEstimatePanel';

interface LoanCalculatorProps {
  rates: GoldRate[];
  onCalculate: (result: LoanResult, input: LoanInput) => void;
}

const LoanCalculator = ({ rates, onCalculate }: LoanCalculatorProps) => {
  const {
    form,
    requestedLoanAmount,
    setRequestedLoanAmount,
    selectedRate,
    estimatedValue,
    maxEligible,
    maxAffordableLoan,
    handleNumberChange,
    handlePurityChange,
    handleSubmit,
    handleReset,
    getError,
  } = useLoanCalculatorForm(rates, onCalculate);

  return (
    <section id="calculator" className="scroll-mt-20" aria-labelledby="calculator-heading">
      <div className="mb-6">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-gold-50 px-3 py-1 text-xs font-semibold text-gold-700">
          FREE TOOL
        </div>
        <h2 id="calculator-heading" className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Free Safe Loan Calculator
        </h2>
        <p className="mt-1 text-sm text-slate-600 sm:text-base">
          Estimate your gold loan eligibility, EMI, and total repayment using the live market rate.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <form onSubmit={handleSubmit} noValidate className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-6 lg:col-span-3">
          <LoanFormFields
            form={form}
            requestedLoanAmount={requestedLoanAmount}
            maxEligible={maxEligible}
            getError={getError}
            onNumberChange={handleNumberChange}
            onPurityChange={handlePurityChange}
            onRequestedAmountChange={setRequestedLoanAmount}
          />

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gold-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-gold-700 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:ring-offset-2"
            >
              Calculate Safe Loan
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-gold-500"
            >
              Reset
            </button>
          </div>
        </form>

        <LoanEstimatePanel
          purity={form.purity}
          selectedRate={selectedRate}
          estimatedValue={estimatedValue}
          maxEligible={maxEligible}
          maxAffordableLoan={maxAffordableLoan}
          monthlyIncome={form.monthlyIncome}
          requestedLoanAmount={requestedLoanAmount}
        />
      </div>

      <p className="mt-4 text-xs leading-relaxed text-slate-500">
        Calculations use {formatNumber(form.weightGrams || 0)}g of {form.purity}K gold and standard reducing-balance EMI. This is an estimate, not a loan offer. Lenders may deduct making charges, stone weight, and apply their own valuation.
      </p>
    </section>
  );
};

export default LoanCalculator;