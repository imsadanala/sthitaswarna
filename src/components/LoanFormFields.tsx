import type { GoldPurity, ValidationErrors } from '../types';
import FormField from './FormField';

export const inputClassName =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-gold-400 focus:ring-2 focus:ring-gold-100';

const PURITY_OPTIONS: Array<{ value: GoldPurity; label: string }> = [
  { value: 24, label: '24K (99.9% pure)' },
  { value: 22, label: '22K (91.6% pure)' },
  { value: 18, label: '18K (75% pure)' },
];

interface LoanFormFieldsProps {
  form: {
    weightGrams: number;
    purity: GoldPurity;
    ltvPercent: number;
    annualInterestRate: number;
    tenureMonths: number;
    monthlyIncome: number;
  };
  requestedLoanAmount: number;
  maxEligible: number;
  getError: (field: keyof ValidationErrors) => string | undefined;
  onNumberChange: (key: keyof LoanFormFieldsProps['form'], value: string) => void;
  onPurityChange: (value: string) => void;
  onRequestedAmountChange: (value: number) => void;
}

const LoanFormFields = ({
  form,
  requestedLoanAmount,
  maxEligible,
  getError,
  onNumberChange,
  onPurityChange,
  onRequestedAmountChange,
}: LoanFormFieldsProps) => (
  <div className="grid gap-5 sm:grid-cols-2">
    <FormField id="gold-weight" label="Gold weight (grams)" error={getError('weightGrams')} hint="Net weight of the gold ornament">
      <input
        id="gold-weight"
        type="number"
        min="0"
        step="0.1"
        inputMode="decimal"
        value={form.weightGrams || ''}
        onChange={(event) => onNumberChange('weightGrams', event.target.value)}
        className={inputClassName}
        placeholder="e.g. 20"
        aria-invalid={Boolean(getError('weightGrams'))}
        aria-describedby={getError('weightGrams') ? 'gold-weight-error' : 'gold-weight-hint'}
      />
    </FormField>

    <FormField id="gold-purity" label="Gold purity">
      <select
        id="gold-purity"
        value={form.purity}
        onChange={(event) => onPurityChange(event.target.value)}
        className={inputClassName}
      >
        {PURITY_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
    </FormField>

    <FormField id="ltv-percent" label="Loan-to-value (LTV) %" error={getError('ltvPercent')} hint="RBI-compliant lenders typically offer up to 75%">
      <input
        id="ltv-percent"
        type="number"
        min="1"
        max="90"
        step="1"
        inputMode="decimal"
        value={form.ltvPercent || ''}
        onChange={(event) => onNumberChange('ltvPercent', event.target.value)}
        className={inputClassName}
        aria-invalid={Boolean(getError('ltvPercent'))}
        aria-describedby={getError('ltvPercent') ? 'ltv-percent-error' : 'ltv-percent-hint'}
      />
    </FormField>

    <FormField id="interest-rate" label="Interest rate (% per annum)" error={getError('annualInterestRate')}>
      <input
        id="interest-rate"
        type="number"
        min="1"
        max="36"
        step="0.1"
        inputMode="decimal"
        value={form.annualInterestRate || ''}
        onChange={(event) => onNumberChange('annualInterestRate', event.target.value)}
        className={inputClassName}
        aria-invalid={Boolean(getError('annualInterestRate'))}
        aria-describedby={getError('annualInterestRate') ? 'interest-rate-error' : undefined}
      />
    </FormField>

    <FormField id="tenure" label="Loan tenure (months)" error={getError('tenureMonths')}>
      <input
        id="tenure"
        type="number"
        min="1"
        max="120"
        step="1"
        inputMode="numeric"
        value={form.tenureMonths || ''}
        onChange={(event) => onNumberChange('tenureMonths', event.target.value)}
        className={inputClassName}
        aria-invalid={Boolean(getError('tenureMonths'))}
        aria-describedby={getError('tenureMonths') ? 'tenure-error' : undefined}
      />
    </FormField>

    <FormField id="monthly-income" label="Monthly income (₹)" error={getError('monthlyIncome')} hint="Used to check EMI affordability (50% rule)">
      <input
        id="monthly-income"
        type="number"
        min="0"
        step="1000"
        inputMode="numeric"
        value={form.monthlyIncome || ''}
        onChange={(event) => onNumberChange('monthlyIncome', event.target.value)}
        className={inputClassName}
        aria-invalid={Boolean(getError('monthlyIncome'))}
        aria-describedby={getError('monthlyIncome') ? 'monthly-income-error' : 'monthly-income-hint'}
      />
    </FormField>

    <div className="sm:col-span-2">
      <FormField
        id="requested-amount"
        label="Requested loan amount (₹, optional)"
        error={getError('requestedLoanAmount')}
        hint={`Leave 0 to use your maximum eligible amount of ₹${Math.round(maxEligible).toLocaleString('en-IN')}`}
      >
        <input
          id="requested-amount"
          type="number"
          min="0"
          step="1000"
          inputMode="numeric"
          value={requestedLoanAmount || ''}
          onChange={(event) => onRequestedAmountChange(Math.max(0, Number(event.target.value) || 0))}
          className={inputClassName}
          placeholder="0"
          aria-invalid={Boolean(getError('requestedLoanAmount'))}
          aria-describedby={getError('requestedLoanAmount') ? 'requested-amount-error' : 'requested-amount-hint'}
        />
      </FormField>
    </div>
  </div>
);

export default LoanFormFields;