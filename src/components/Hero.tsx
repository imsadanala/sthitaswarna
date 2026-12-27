interface HeroProps {
  onCheckEligibility: () => void;
  onViewRates: () => void;
}

const Hero = ({ onCheckEligibility, onViewRates }: HeroProps) => (
  <section className="relative overflow-hidden bg-gradient-to-b from-nightshadow via-nightblue to-sandtan text-white">
    <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-sandtan/25 blur-3xl" aria-hidden="true" />
    <div className="pointer-events-none absolute -left-20 top-20 h-64 w-64 rounded-full bg-sandtan/20 blur-3xl" aria-hidden="true" />
    <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
      <div className="max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-sandtan/40 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-sandtan shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-sandtan" aria-hidden="true" />
          Live Gold Prices · Sourced from GoodReturns
        </span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
          Live Gold Prices.
          <span className="block text-sandtan">Free Safe Loan Calculator.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
          Track today&apos;s 24K, 22K, and 18K gold rates across Indian cities. Instantly estimate your gold loan eligibility with transparent LTV, EMI, and affordability checks.
        </p>
        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onCheckEligibility}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-sandtan px-6 py-3 text-sm font-semibold text-nightshadow shadow-sm transition-all hover:bg-sandshadow hover:shadow-md focus:outline-none focus:ring-2 focus:ring-sandtan focus:ring-offset-2"
          >
            Try Free Safe Loan Calculator
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
          <button
            type="button"
            onClick={onViewRates}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-sandtan"
          >
            View Live Gold Prices
          </button>
        </div>
      </div>
    </div>
  </section>
);

export default Hero;