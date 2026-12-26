import { useMemo, useState } from 'react';
import type { CityGoldRate } from '../types';
import { useDebounce } from '../hooks/useDebounce';
import { formatCurrency } from '../utils/formatCurrency';

interface CityRatesTableProps {
  cities: CityGoldRate[];
  isLoading: boolean;
  onCitySelect: (city: CityGoldRate) => void;
}

type SortKey = 'city' | 'price24k' | 'price22k' | 'price18k';
type SortDirection = 'asc' | 'desc';

const PAGE_SIZE_OPTIONS = [10, 25, 50];
const SORTABLE_COLUMNS: Array<{ key: SortKey; label: string }> = [
  { key: 'city', label: 'City' },
  { key: 'price24k', label: '24K / gram' },
  { key: 'price22k', label: '22K / gram' },
  { key: 'price18k', label: '18K / gram' },
];

const SortIcon = ({ active, direction }: { active: boolean; direction: SortDirection }) => (
  <svg
    className={`h-3.5 w-3.5 ${active ? 'text-gold-600' : 'text-slate-400'}`}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
    aria-hidden="true"
  >
    {active && direction === 'asc' ? (
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
    ) : (
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    )}
  </svg>
);

const SkeletonRows = () => (
  <>
    {Array.from({ length: 5 }).map((_, index) => (
      <tr key={index} className="animate-pulse">
        {Array.from({ length: 5 }).map((__, cellIndex) => (
          <td key={cellIndex} className="px-5 py-4">
            <div className={`h-4 rounded bg-slate-100 ${cellIndex > 1 ? 'ml-auto w-20' : 'w-28'}`} />
          </td>
        ))}
      </tr>
    ))}
  </>
);

const CityRatesTable = ({ cities, isLoading, onCitySelect }: CityRatesTableProps) => {
  const [search, setSearch] = useState('');
  const [stateFilter, setStateFilter] = useState('all');
  const [sortKey, setSortKey] = useState<SortKey>('city');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const debouncedSearch = useDebounce(search, 250);

  const states = useMemo(
    () => Array.from(new Set(cities.map((city) => city.state))).sort((a, b) => a.localeCompare(b)),
    [cities]
  );

  const filteredCities = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    return cities
      .filter((city) => {
        const matchesSearch =
          !query || city.city.toLowerCase().includes(query) || city.state.toLowerCase().includes(query);
        const matchesState = stateFilter === 'all' || city.state === stateFilter;
        return matchesSearch && matchesState;
      })
      .sort((a, b) => {
        const aValue = sortKey === 'city' ? a.city : a[sortKey];
        const bValue = sortKey === 'city' ? b.city : b[sortKey];
        const comparison =
          typeof aValue === 'string' && typeof bValue === 'string'
            ? aValue.localeCompare(bValue)
            : Number(aValue) - Number(bValue);
        return sortDirection === 'asc' ? comparison : -comparison;
      });
  }, [cities, debouncedSearch, stateFilter, sortKey, sortDirection]);

  const totalPages = Math.max(1, Math.ceil(filteredCities.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedCities = filteredCities.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection((direction) => (direction === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection(key === 'city' ? 'asc' : 'desc');
    }
    setPage(1);
  };

  const resetPage = () => setPage(1);

  return (
    <section id="cities" className="scroll-mt-20" aria-labelledby="cities-heading">
      <div className="mb-6">
        <h2 id="cities-heading" className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Gold Rates by City
        </h2>
        <p className="mt-1 text-sm text-slate-600 sm:text-base">
          Compare indicative 24K, 22K, and 18K gold prices across major Indian cities. Local jeweller prices may vary.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="relative flex-1">
            <label htmlFor="city-search" className="sr-only">Search city or state</label>
            <svg className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              id="city-search"
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                resetPage();
              }}
              placeholder="Search city or state…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition-colors placeholder:text-slate-400 focus:border-gold-400 focus:bg-white focus:ring-2 focus:ring-gold-100"
            />
          </div>

          <div className="flex gap-3">
            <label htmlFor="state-filter" className="sr-only">Filter by state</label>
            <select
              id="state-filter"
              value={stateFilter}
              onChange={(event) => {
                setStateFilter(event.target.value);
                resetPage();
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-gold-400 focus:ring-2 focus:ring-gold-100 sm:w-44"
            >
              <option value="all">All states</option>
              {states.map((state) => <option key={state} value={state}>{state}</option>)}
            </select>

            <label htmlFor="page-size" className="sr-only">Rows per page</label>
            <select
              id="page-size"
              value={pageSize}
              onChange={(event) => {
                setPageSize(Number(event.target.value));
                resetPage();
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-gold-400 focus:ring-2 focus:ring-gold-100"
            >
              {PAGE_SIZE_OPTIONS.map((size) => <option key={size} value={size}>{size} / page</option>)}
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <caption className="sr-only">City-wise gold rates for 24K, 22K, and 18K purity</caption>
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                {SORTABLE_COLUMNS.slice(0, 1).map((column) => (
                  <th key={column.key} scope="col" className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <button type="button" onClick={() => handleSort(column.key)} className="inline-flex items-center gap-1.5 hover:text-slate-800">
                      {column.label}
                      <SortIcon active={sortKey === column.key} direction={sortDirection} />
                    </button>
                  </th>
                ))}
                <th scope="col" className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">State</th>
                {SORTABLE_COLUMNS.slice(1).map((column) => (
                  <th key={column.key} scope="col" className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <button type="button" onClick={() => handleSort(column.key)} className="inline-flex items-center gap-1.5 hover:text-slate-800">
                      {column.label}
                      <SortIcon active={sortKey === column.key} direction={sortDirection} />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? <SkeletonRows /> : paginatedCities.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center">
                    <p className="text-sm font-medium text-slate-700">No cities found</p>
                    <p className="mt-1 text-sm text-slate-500">Try a different city name or state filter.</p>
                  </td>
                </tr>
              ) : (
                paginatedCities.map((city) => (
                  <tr
                    key={city.id}
                    onClick={() => onCitySelect(city)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onCitySelect(city);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`View gold rate details for ${city.city}`}
                    className="cursor-pointer transition-colors hover:bg-gold-50/50 focus:bg-gold-50/50 focus:outline-none"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold text-slate-600">
                          {city.city.charAt(0)}
                        </span>
                        <span className="text-sm font-semibold text-slate-900">{city.city}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-slate-600">{city.state}</td>
                    <td className="px-5 py-4 text-right text-sm font-semibold text-slate-900">{formatCurrency(city.price24k)}</td>
                    <td className="px-5 py-4 text-right text-sm font-semibold text-gold-700">{formatCurrency(city.price22k)}</td>
                    <td className="px-5 py-4 text-right text-sm font-semibold text-slate-900">{formatCurrency(city.price18k)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="text-sm text-slate-500">
            Showing <span className="font-medium text-slate-700">{filteredCities.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}</span>
            {' '}to <span className="font-medium text-slate-700">{Math.min(currentPage * pageSize, filteredCities.length)}</span>
            {' '}of <span className="font-medium text-slate-700">{filteredCities.length}</span> cities
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              disabled={currentPage === 1}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <span className="text-sm text-slate-600">Page {currentPage} of {totalPages}</span>
            <button
              type="button"
              onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
              disabled={currentPage === totalPages}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CityRatesTable;