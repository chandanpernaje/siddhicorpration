import React from 'react';
import { Filter, X, Search, LayoutGrid, List, ArrowUpDown } from 'lucide-react';
import { getNetPrice, isPriceOnRequest } from '../utils/productHelpers';
import SmartImage from './SmartImage';

export const SORT_OPTIONS = [
  { id: 'relevance', label: 'Relevance' },
  { id: 'name-asc', label: 'Name: A to Z' },
  { id: 'price-asc', label: 'Price: Low to High' },
  { id: 'price-desc', label: 'Price: High to Low' },
  { id: 'recent', label: 'Recently Added' }
];

export const PRICE_RANGE_OPTIONS = [
  { id: 'all', label: 'All Prices', min: 0, max: Infinity },
  { id: 'under-100', label: 'Under ₹100', min: 0, max: 100 },
  { id: '100-500', label: '₹100 – ₹500', min: 100, max: 500 },
  { id: '500-2500', label: '₹500 – ₹2,500', min: 500, max: 2500 },
  { id: '2500-10000', label: '₹2,500 – ₹10,000', min: 2500, max: 10000 },
  { id: 'above-10000', label: '₹10,000 & Above', min: 10000, max: Infinity },
  { id: 'por', label: 'Price on Request', min: -1, max: -1 }
];

export function getAvailablePriceOptions(items = []) {
  if (!Array.isArray(items) || items.length === 0) return [];
  const matching = PRICE_RANGE_OPTIONS.filter((opt) => {
    if (opt.id === 'all') return false;
    return items.some((item) => {
      const por = isPriceOnRequest(item);
      if (opt.id === 'por') return por;
      if (por) return false;
      const net = getNetPrice(item);
      return net >= opt.min && net <= opt.max;
    });
  });
  if (matching.length <= 1) return [];
  return [PRICE_RANGE_OPTIONS[0], ...matching];
}

export default function FilterToolbar({
  badge,
  logoImg,
  title,
  subtitle,
  slicerLabel = 'Series',
  accentColor = '#C9252C',
  slicerItems = [],
  activeSlice = 'all',
  onSelectSlice,
  searchQuery = '',
  setSearchQuery,
  coreFilter = 'all',
  setCoreFilter,
  coreOptions = [],
  crossSectionFilter = 'all',
  setCrossSectionFilter,
  crossSectionOptions = [],
  sizeFilter = 'all',
  setSizeFilter,
  sizeOptions = [],
  priceFilter = 'all',
  setPriceFilter,
  priceOptions = PRICE_RANGE_OPTIONS,
  stockFilter = 'all',
  setStockFilter,
  stockOptions = [],
  sortBy = 'relevance',
  setSortBy,
  viewMode = 'grid',
  setViewMode,
  totalShown,
  totalCount,
  onReset,
  hideHeader = false
}) {
  const unifiedSizeValue = sizeOptions.length > 0 ? sizeFilter : crossSectionFilter;
  const unifiedSizeSetter = sizeOptions.length > 0 ? setSizeFilter : setCrossSectionFilter;
  const unifiedSizeOptions = sizeOptions.length > 0 ? sizeOptions : crossSectionOptions;
  const resolvedPriceOptions = Array.isArray(priceOptions) ? priceOptions : [];

  const activeFilters = [];
  if (activeSlice && activeSlice !== 'all') {
    const matched = slicerItems.find((s) => s.id === activeSlice);
    activeFilters.push({
      key: 'slice',
      label: `${slicerLabel}: ${matched?.label || activeSlice}`,
      clear: () => onSelectSlice?.('all')
    });
  }
  if (coreOptions.length > 1 && coreFilter && coreFilter !== 'all') {
    activeFilters.push({ key: 'core', label: `Core: ${coreFilter}`, clear: () => setCoreFilter?.('all') });
  }
  if (unifiedSizeOptions.length > 1 && unifiedSizeValue && unifiedSizeValue !== 'all') {
    activeFilters.push({
      key: 'size',
      label: `Size: ${unifiedSizeValue}`,
      clear: () => unifiedSizeSetter?.('all')
    });
  }
  if (resolvedPriceOptions.length > 1 && priceFilter && priceFilter !== 'all') {
    const pLabel = resolvedPriceOptions.find((p) => p.id === priceFilter)?.label || priceFilter;
    activeFilters.push({ key: 'price', label: `Price: ${pLabel}`, clear: () => setPriceFilter?.('all') });
  }
  if (stockOptions.length > 1 && stockFilter && stockFilter !== 'all') {
    activeFilters.push({ key: 'stock', label: `Stock: ${stockFilter}`, clear: () => setStockFilter?.('all') });
  }
  if (searchQuery && searchQuery.trim() !== '') {
    activeFilters.push({
      key: 'search',
      label: `Search: "${searchQuery.trim()}"`,
      clear: () => setSearchQuery?.('')
    });
  }

  const showShowingCount = activeFilters.length > 0 || (Number.isFinite(totalShown) && Number.isFinite(totalCount) && totalShown !== totalCount);

  const hasDropdownFilters =
    (coreOptions.length > 1 && setCoreFilter) ||
    (unifiedSizeOptions.length > 1 && unifiedSizeSetter) ||
    (resolvedPriceOptions.length > 1 && setPriceFilter) ||
    (stockOptions.length > 1 && setStockFilter);

  return (
    <div className="ecom-section p-3.5 sm:p-4 space-y-3 border border-[#e3e8f0] bg-white">
      {!hideHeader && (
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#efeff4]">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            {logoImg ? (
              <div className="bg-white px-2 py-0.5 rounded border border-slate-100 flex items-center shrink-0">
                <SmartImage
                  src={logoImg}
                  alt={badge || title}
                  className="h-4 sm:h-5 w-auto object-contain block mix-blend-multiply"
                />
              </div>
            ) : badge ? (
              <span
                className="text-white text-[10.5px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wide shrink-0"
                style={{ backgroundColor: accentColor }}
              >
                {badge}
              </span>
            ) : null}
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-black text-slate-900 leading-tight">{title}</h2>
              {subtitle && (
                <p className="text-[11px] text-slate-500 font-medium mt-0.5 line-clamp-2">{subtitle}</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Primary Prominent Row: Large Search Bar + Sort: Relevance Right Next to Search + View Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
        <div
          className="flex-1 min-w-0 flex items-center bg-white border-2 rounded-[8px] pl-3.5 pr-1.5 h-10 shadow-2xs transition-colors"
          style={{ borderColor: searchQuery ? accentColor : '#cbd5e1' }}
        >
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery?.(e.target.value)}
            placeholder="Search by Part No, Series, Size or Specification..."
            className="w-full bg-transparent text-[13px] font-medium text-slate-900 placeholder-slate-400 outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery?.('')}
              className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer shrink-0"
              title="Clear search"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <span
            className="w-7 h-7 rounded-[6px] flex items-center justify-center text-white shrink-0 ml-1 shadow-2xs"
            style={{ backgroundColor: accentColor }}
          >
            <Search className="w-3.5 h-3.5" />
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {setSortBy && (
            <div className="flex items-center gap-1.5 bg-white border border-slate-300 hover:border-slate-400 rounded-[8px] px-3 h-10 shadow-2xs flex-1 sm:flex-initial">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="text-[11.5px] font-bold text-slate-600 shrink-0">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="text-[12.5px] font-bold bg-transparent text-slate-900 focus:outline-none cursor-pointer pr-1"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          {setViewMode && (
            <div className="hidden sm:flex items-center border border-slate-300 rounded-[8px] overflow-hidden bg-slate-50 p-0.5 h-10 shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`h-full px-2 rounded-[6px] transition-colors cursor-pointer flex items-center justify-center ${
                  viewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                className={`h-full px-2 rounded-[6px] transition-colors cursor-pointer flex items-center justify-center ${
                  viewMode === 'list' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Series / Product Options Slicer */}
      {slicerItems.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-2.5 border-t border-slate-100">
          <span className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider mr-1 flex items-center gap-1 shrink-0">
            <Filter className="w-3 h-3" style={{ color: accentColor }} />
            <span>{slicerLabel}:</span>
          </span>
          {slicerItems.map((item) => {
            const active = activeSlice === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSlice?.(item.id)}
                className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-lg border transition-all cursor-pointer shadow-2xs ${
                  active
                    ? 'text-white font-bold shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                }`}
                style={active ? { backgroundColor: accentColor, borderColor: accentColor } : {}}
              >
                <span className="text-left leading-tight">{item.label}</span>
                <span
                  className={`text-[9.5px] font-bold min-w-[18px] h-[16px] px-1 rounded-full flex items-center justify-center shrink-0 ${
                    active ? 'bg-slate-900/80 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Clean Technical Filters Row (No Duplicate Sections, No Colour Filter, Relevant Price Only) */}
      {(hasDropdownFilters || activeFilters.length > 0 || showShowingCount) && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-slate-100">
          {hasDropdownFilters ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10.5px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 shrink-0">
                <Filter className="w-3 h-3" style={{ color: accentColor }} />
                <span>Filters:</span>
              </span>

              {coreOptions.length > 1 && setCoreFilter && (
                <select
                  value={coreFilter}
                  onChange={(e) => setCoreFilter(e.target.value)}
                  aria-label="Filter by Core"
                  className="h-8 text-xs font-semibold bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-lg px-2.5 text-slate-800 focus:outline-none cursor-pointer"
                >
                  <option value="all">Core: All</option>
                  {coreOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              )}

              {unifiedSizeOptions.length > 1 && unifiedSizeSetter && (
                <select
                  value={unifiedSizeValue}
                  onChange={(e) => unifiedSizeSetter(e.target.value)}
                  aria-label="Filter by Size"
                  className="h-8 text-xs font-semibold bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-lg px-2.5 text-slate-800 focus:outline-none cursor-pointer"
                >
                  <option value="all">All Sizes</option>
                  {unifiedSizeOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              )}

              {resolvedPriceOptions.length > 1 && setPriceFilter && (
                <select
                  value={priceFilter}
                  onChange={(e) => setPriceFilter(e.target.value)}
                  aria-label="Filter by Price"
                  className="h-8 text-xs font-semibold bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-lg px-2.5 text-slate-800 focus:outline-none cursor-pointer"
                >
                  {resolvedPriceOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.id === 'all' ? 'Price: All' : opt.label}
                    </option>
                  ))}
                </select>
              )}

              {stockOptions.length > 1 && setStockFilter && (
                <select
                  value={stockFilter}
                  onChange={(e) => setStockFilter(e.target.value)}
                  aria-label="Filter by Stock Availability"
                  className="h-8 text-xs font-semibold bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-lg px-2.5 text-slate-800 focus:outline-none cursor-pointer"
                >
                  <option value="all">Stock: All</option>
                  {stockOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              )}
            </div>
          ) : (
            <div />
          )}

          {showShowingCount && (
            <div className="text-[11px] font-semibold text-slate-600 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-full shrink-0">
              Showing <strong className="text-slate-950">{totalShown}</strong> of{' '}
              <strong className="text-slate-950">{totalCount}</strong>
            </div>
          )}
        </div>
      )}

      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#efeff4]">
          <span className="text-[11px] font-bold text-[#6f6f6f] mr-1">Active Filters:</span>
          {activeFilters.map((af) => (
            <button
              key={af.key}
              type="button"
              onClick={af.clear}
              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-[#efeff4] hover:bg-[#fae0e1] text-[#3c3c3c] hover:text-[#d9232d] rounded-[4px] cursor-pointer transition-colors"
            >
              <span>{af.label}</span>
              <X className="w-3 h-3" />
            </button>
          ))}
          <button
            type="button"
            onClick={onReset}
            className="text-[11px] font-bold text-[#d9232d] hover:underline ml-1 cursor-pointer"
          >
            Clear All
          </button>
        </div>
      )}
    </div>
  );
}
