import type { LoanInput, LoanResult } from '../types';
import ModalShell from './ModalShell';
import LoanResultSummary from './LoanResultSummary';

interface LoanResultModalProps {
  result: LoanResult;
  input: LoanInput;
  onClose: () => void;
}

const LoanResultModal = ({ result, input, onClose }: LoanResultModalProps) => (
  <ModalShell labelledBy="loan-result-title" onClose={onClose}>
    <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-5 py-5 sm:px-7">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-gold-600">Loan Summary</p>
        <h2 id="loan-result-title" className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
          Your Safe Loan Estimate
        </h2>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-gold-500"
        aria-label="Close loan summary"
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <LoanResultSummary result={result} input={input} />

    <div className="border-t border-slate-100 px-5 py-4 sm:px-7">
      <button
        type="button"
        onClick={onClose}
        className="w-full rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-gold-500 focus:ring-offset-2"
      >
        Done
      </button>
    </div>
  </ModalShell>
);

export default LoanResultModal;