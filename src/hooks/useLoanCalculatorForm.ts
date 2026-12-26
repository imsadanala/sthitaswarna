import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import type { GoldPurity, GoldRate, LoanInput, LoanResult, ValidationErrors } from '../types';
import { calculateLoan, DEFAULT_LOAN_INPUT, getMaxLoanForIncome, validateLoanInput } from '../utils/loanCalculator';

export const useLoanCalculatorForm = (
  rates: GoldRate[],
  onCalculate: (result: LoanResult, input: LoanInput) => void
) => {
  const [form, setForm] = useState<LoanInput>(DEFAULT_LOAN_INPUT);
  const [requestedLoanAmount, setRequestedLoanAmount] = useState(0);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const selectedRate = useMemo(
    () => rates.find((rate) => rate.purity === form.purity),
    [rates, form.purity]
  );

  const estimatedValue = selectedRate ? form.weightGrams * selectedRate.pricePerGram : 0;
  const maxEligible = estimatedValue * (form.ltvPercent / 100);
  const affordableEmi = form.monthlyIncome * 0.5;
  const maxAffordableLoan = getMaxLoanForIncome(affordableEmi, form.annualInterestRate, form.tenureMonths);

  const updateField = <K extends keyof LoanInput>(key: K, value: LoanInput[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const handleNumberChange = (key: keyof LoanInput, rawValue: string) => {
    const value = rawValue === '' ? 0 : Number(rawValue);
    if (Number.isFinite(value)) updateField(key, value);
  };

  const handlePurityChange = (value: string) => {
    updateField('purity', Number(value) as GoldPurity);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasSubmitted(true);

    const validationErrors = validateLoanInput(form, requestedLoanAmount);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0 || !selectedRate) return;

    onCalculate(calculateLoan(form, selectedRate, requestedLoanAmount), form);
  };

  const handleReset = () => {
    setForm(DEFAULT_LOAN_INPUT);
    setRequestedLoanAmount(0);
    setErrors({});
    setHasSubmitted(false);
  };

  const getError = (field: keyof ValidationErrors) => (hasSubmitted ? errors[field] : undefined);

  return {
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
  };
};