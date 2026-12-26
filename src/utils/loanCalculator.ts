import type { GoldRate, LoanInput, LoanResult, ValidationErrors } from '../types';

const PURITY_FACTOR: Record<LoanInput['purity'], number> = {
  24: 0.999,
  22: 0.916,
  18: 0.75,
};

export const DEFAULT_LOAN_INPUT: LoanInput = {
  weightGrams: 20,
  purity: 22,
  ltvPercent: 75,
  annualInterestRate: 9.5,
  tenureMonths: 12,
  monthlyIncome: 50000,
};

export const validateLoanInput = (
  input: LoanInput,
  requestedLoanAmount: number
): ValidationErrors => {
  const errors: ValidationErrors = {};

  if (!Number.isFinite(input.weightGrams) || input.weightGrams <= 0) {
    errors.weightGrams = 'Enter a gold weight greater than 0 grams.';
  } else if (input.weightGrams > 10000) {
    errors.weightGrams = 'Weight must be 10,000 grams or less.';
  }

  if (!Number.isFinite(input.ltvPercent) || input.ltvPercent < 1 || input.ltvPercent > 90) {
    errors.ltvPercent = 'LTV must be between 1% and 90%.';
  }

  if (
    !Number.isFinite(input.annualInterestRate) ||
    input.annualInterestRate < 1 ||
    input.annualInterestRate > 36
  ) {
    errors.annualInterestRate = 'Interest rate must be between 1% and 36%.';
  }

  if (
    !Number.isInteger(input.tenureMonths) ||
    input.tenureMonths < 1 ||
    input.tenureMonths > 120
  ) {
    errors.tenureMonths = 'Tenure must be a whole number between 1 and 120 months.';
  }

  if (!Number.isFinite(input.monthlyIncome) || input.monthlyIncome < 0) {
    errors.monthlyIncome = 'Monthly income cannot be negative.';
  }

  if (!Number.isFinite(requestedLoanAmount) || requestedLoanAmount < 0) {
    errors.requestedLoanAmount = 'Requested amount cannot be negative.';
  }

  return errors;
};

export const calculateLoan = (
  input: LoanInput,
  goldRate: GoldRate,
  requestedLoanAmount: number
): LoanResult => {
  const netWeightGrams = input.weightGrams * PURITY_FACTOR[input.purity];
  const goldValue = input.weightGrams * goldRate.pricePerGram;
  const eligibleLoanAmount = goldValue * (input.ltvPercent / 100);
  const requestedPrincipal = requestedLoanAmount > 0 ? requestedLoanAmount : eligibleLoanAmount;
  const principal = Math.min(requestedPrincipal, eligibleLoanAmount);
  const monthlyRate = input.annualInterestRate / 12 / 100;
  const months = input.tenureMonths;

  const emi =
    monthlyRate === 0
      ? principal / months
      : (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
        (Math.pow(1 + monthlyRate, months) - 1);

  const totalRepayment = emi * months;
  const totalInterest = totalRepayment - principal;
  const monthlyInterest = principal * monthlyRate;
  const emiToIncomeRatio =
    input.monthlyIncome > 0 ? (emi / input.monthlyIncome) * 100 : Number.POSITIVE_INFINITY;

  return {
    netWeightGrams,
    goldValue,
    eligibleLoanAmount,
    requestedLoanAmount: requestedPrincipal,
    principalAmount: principal,
    monthlyInterest,
    totalInterest,
    totalRepayment,
    emi,
    emiToIncomeRatio,
    isAffordable: input.monthlyIncome > 0 && emiToIncomeRatio <= 50,
  };
};

export const getMaxLoanForIncome = (emiBudget: number, annualRate: number, months: number): number => {
  const monthlyRate = annualRate / 12 / 100;
  if (monthlyRate === 0) return emiBudget * months;
  const factor = Math.pow(1 + monthlyRate, months);
  return (emiBudget * (factor - 1)) / (monthlyRate * factor);
};