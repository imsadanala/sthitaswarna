import { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import LiveGoldRates from './components/LiveGoldRates';
import CityRatesTable from './components/CityRatesTable';
import LoanCalculator from './components/LoanCalculator';
import LoanResultModal from './components/LoanResultModal';
import CityDetailModal from './components/CityDetailModal';
import Footer from './components/Footer';
import { useGoldRates } from './hooks/useGoldRates';
import type { CityGoldRate, LoanInput, LoanResult } from './types';

interface LoanResultState {
  result: LoanResult;
  input: LoanInput;
}

const App = () => {
  const { data, status, error, refresh } = useGoldRates();
  const [activeSection, setActiveSection] = useState('rates');
  const [loanResult, setLoanResult] = useState<LoanResultState | null>(null);
  const [selectedCity, setSelectedCity] = useState<CityGoldRate | null>(null);

  useEffect(() => {
    const sections = ['rates', 'cities', 'calculator'];
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActiveSection(visible.target.id);
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: [0, 0.25, 0.5] }
    );

    sections.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = useCallback((section: string) => {
    document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleCalculate = useCallback((result: LoanResult, input: LoanInput) => {
    setLoanResult({ result, input });
  }, []);

  const closeLoanResult = useCallback(() => setLoanResult(null), []);
  const closeCityDetail = useCallback(() => setSelectedCity(null), []);

  return (
    <div className="min-h-screen bg-sandtan/15 text-slate-900 antialiased">
      <Navbar activeSection={activeSection} onNavigate={setActiveSection} />
      <main>
        <Hero onCheckEligibility={() => scrollToSection('calculator')} onViewRates={() => scrollToSection('rates')} />
        <div className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:space-y-16 sm:px-6 sm:py-14 lg:px-8">
          <LiveGoldRates data={data} status={status} error={error} onRefresh={refresh} />
          <CityRatesTable
            cities={data?.cities ?? []}
            isLoading={status === 'loading' && !data}
            onCitySelect={setSelectedCity}
          />
          <LoanCalculator rates={data?.rates ?? []} onCalculate={handleCalculate} />
        </div>
      </main>
      <Footer />

      {loanResult && (
        <LoanResultModal result={loanResult.result} input={loanResult.input} onClose={closeLoanResult} />
      )}
      {selectedCity && <CityDetailModal city={selectedCity} onClose={closeCityDetail} />}
    </div>
  );
};

export default App;