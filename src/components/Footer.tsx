const Footer = () => (
  <footer className="border-t border-slate-200 bg-white">
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-gold-400 to-gold-600 text-sm font-bold text-white">
            G
          </span>
          <span className="text-sm font-bold text-slate-900">
            Gold<span className="text-gold-600">Rate</span>
          </span>
        </div>
        <p className="max-w-xl text-xs leading-relaxed text-slate-500">
          Gold rates are indicative and sourced from GoodReturns for informational purposes only. They may vary from actual jeweller prices. Loan calculations are estimates and not financial advice.
        </p>
        <p className="text-xs text-slate-500">© {new Date().getFullYear()} GoldRate</p>
      </div>
    </div>
  </footer>
);

export default Footer;