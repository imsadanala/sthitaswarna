interface StatusBannerProps {
  isFallback: boolean;
  lastUpdated: string;
  source: string;
}

const StatusBanner = ({ isFallback, lastUpdated, source }: StatusBannerProps) => {
  if (!isFallback) return null;

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="status">
      <div className="flex items-start gap-3">
        <svg className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0 3.75h.008v.008H12v-.008zM10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
        </svg>
        <p>
          Showing <span className="font-semibold">indicative rates</span> because live data from {source} could not be loaded.
          Last updated: <span className="font-medium">{lastUpdated}</span>. Do not use for actual transactions.
        </p>
      </div>
    </div>
  );
};

export default StatusBanner;