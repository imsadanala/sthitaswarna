export type GoldPurity = 24 | 22 | 18;

export interface GoldRate {
  purity: GoldPurity;
  pricePerGram: number;
  pricePerTenGram: number;
  change: number;
  changePercent: number;
  purityLabel: string;
}

export interface CityGoldRate {
  id: string;
  city: string;
  state: string;
  price24k: number;
  price22k: number;
  price18k: number;
}

export interface GoldRatesData {
  rates: GoldRate[];
  cities: CityGoldRate[];
  source: string;
  sourceUrl: string;
  sourceDate?: string;
  lastUpdated: string;
  fetchedAt: string;
  isFallback: boolean;
}

export type FetchStatus = 'idle' | 'loading' | 'success' | 'error';

export interface LoanInput {
  weightGrams: number;
  purity: GoldPurity;
  ltvPercent: number;
  annualInterestRate: number;
  tenureMonths: number;
  monthlyIncome: number;
}

export interface LoanResult {
  netWeightGrams: number;
  goldValue: number;
  eligibleLoanAmount: number;
  requestedLoanAmount: number;
  principalAmount: number;
  monthlyInterest: number;
  totalInterest: number;
  totalRepayment: number;
  emi: number;
  emiToIncomeRatio: number;
  isAffordable: boolean;
}

export interface ValidationErrors {
  weightGrams?: string;
  ltvPercent?: string;
  annualInterestRate?: string;
  tenureMonths?: string;
  monthlyIncome?: string;
  requestedLoanAmount?: string;
}