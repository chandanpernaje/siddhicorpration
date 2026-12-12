import React from 'react';
import { Filter, X, Search, LayoutGrid, List, ArrowUpDown } from 'lucide-react';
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
  searchQuery,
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
  colourFilter = 'all',
  setColourFilter,
  colourOptions = [],
  priceFilter = 'all',
  setPriceFilter,
  stockFilter = 'all',
  setStockFilter,
  stockOptions = [],
  sortBy = 'relevance',
  setSortBy,
  viewMode = 'grid',
  setViewMode,
  totalShown,
  totalCount,
  onReset
}) {
  const activeFilters = [];
  if (activeSlice && activeSlice !== 'all') {
    const matched = slicerItems.find((s) => s.id === activeSlice);
    activeFilters.push({
      key: 'slice',
      label: `${slicerLabel}: ${matched?.label || activeSlice}`,
      clear: () => onSelectSlice?.('all')
    });
  }
  if (coreFilter && coreFilter !== 'all') {
    activeFilters.push({ key: 'core', label: `Core: ${coreFilter}`, clear: () => setCoreFilter?.('all') });
  }
  if (crossSectionFilter && crossSectionFilter !== 'all') {
    activeFilters.push({
      key: 'cs',
      label: `Cross-section: ${crossSectionFilter}`,
      clear: () => setCrossSectionFilter?.('all')
    });
  }
  if (sizeFilter && sizeFilter !== 'all') {
    activeFilters.push({ key: 'size', label: `Size: ${sizeFilter}`, clear: () => setSizeFilter?.('all') });
  }
  if (colourFilter && colourFilter !== 'all') {
    activeFilters.push({ key: 'colour', label: `Colour: ${colourFilter}`, clear: () => setColourFilter?.('all') });
  }
  if (priceFilter && priceFilter !== 'all') {
    const pLabel = PRICE_RANGE_OPTIONS.find((p) => p.id === priceFilter)?.label || priceFilter;
    activeFilters.push({ key: 'price', label: `Price: ${pLabel}`, clear: () => setPriceFilter?.('all') });
  }
  if (stockFilter && stockFilter !== 'all') {
    activeFilters.push({ key: 'stock', label: `Stock: ${stockFilter}`, clear: () => setStockFilter?.('all') });
  }
  if (searchQuery && searchQuery.trim() !== '') {
    activeFilters.push({
      key: 'search',
      label: `Search: "${searchQuery.trim()}"`,
      clear: () => setSearchQuery?.('')
    });
  }

  return (
    <div className="bg-white border border-slate-200/90 rounded-xl p-3.5 sm:p-4 shadow-2xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100">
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

        <div className="flex items-center gap-2 shrink-0">
          <div className="text-[11px] font-semibold text-slate-600 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-full">
            Showing <strong className="text-slate-950">{totalShown}</strong> of{' '}
            <strong className="text-slate-950">{totalCount}</strong>
          </div>

          {setViewMode && (
            <div className="hidden sm:flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  viewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                  viewMode === 'list' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <List className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {slicerItems.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mr-1 flex items-center gap-1 shrink-0">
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
                className={`inline-flex items-center gap-1.5 text-[10.5px] font-semibold px-2.5 py-1 rounded-lg border transition-all cursor-pointer shadow-2xs ${
                  active
                    ? 'text-white font-extrabold shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                }`}
                style={active ? { backgroundColor: accentColor, borderColor: accentColor } : {}}
              >
                <span className="text-left leading-tight">{item.label}</span>
                <span
                  className={`text-[9px] font-black min-w-[16px] h-[16px] px-1 rounded-full flex items-center justify-center shrink-0 ${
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

      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:flex-wrap">
          <span className="col-span-2 sm:col-auto text-[10.5px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1 shrink-0">
            <Filter className="w-3 h-3" style={{ color: accentColor }} />
            <span>Filters:</span>
          </span>

          {coreOptions.length > 0 && setCoreFilter && (
            <select
              value={coreFilter}
              onChange={(e) => setCoreFilter(e.target.value)}
              aria-label="Filter by Core"
              className="text-xs font-semibold bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-hidden cursor-pointer"
            >
              <option value="all">Core: All</option>
              {coreOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          )}

          {crossSectionOptions.length > 0 && setCrossSectionFilter && (
            <select
              value={crossSectionFilter}
              onChange={(e) => setCrossSectionFilter(e.target.value)}
              aria-label="Filter by Cross-section"
              className="text-xs font-semibold bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-hidden cursor-pointer"
            >
              <option value="all">Cross-section: All</option>
              {crossSectionOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          )}

          {sizeOptions.length > 0 && setSizeFilter && (
            <select
              value={sizeFilter}
              onChange={(e) => setSizeFilter(e.target.value)}
              aria-label="Filter by Size or Rating"
              className="text-xs font-semibold bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-hidden cursor-pointer"
            >
              <option value="all">Size / Rating: All</option>
              {sizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          )}

          {colourOptions.length > 0 && setColourFilter && (
            <select
              value={colourFilter}
              onChange={(e) => setColourFilter(e.target.value)}
              aria-label="Filter by Colour"
              className="text-xs font-semibold bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-hidden cursor-pointer"
            >
              <option value="all">Colour: All</option>
              {colourOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          )}

          {setPriceFilter && (
            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              aria-label="Filter by Price"
              className="text-xs font-semibold bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-hidden cursor-pointer"
            >
              {PRICE_RANGE_OPTIONS.map((opt) => (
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
              className="text-xs font-semibold bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-hidden cursor-pointer"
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

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
          {setSortBy && (
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span className="text-[11px] font-bold text-slate-600 shrink-0">Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
                className="text-xs font-bold bg-transparent text-slate-900 focus:outline-hidden cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div
            className="flex items-center bg-slate-50 hover:bg-white focus-within:bg-white border rounded-lg pl-3 pr-1 py-1 transition-all w-full sm:w-64"
            style={{ borderColor: searchQuery ? accentColor : '#cbd5e1' }}
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter Part No, series, spec..."
              className="w-full bg-transparent text-xs text-slate-900 placeholder-slate-400 outline-none py-0.5"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                title="Clear filter search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <span
              className="w-6 h-6 rounded-md flex items-center justify-center text-white shrink-0 ml-1"
              style={{ backgroundColor: accentColor }}
            >
              <Search className="w-3 h-3" />
            </span>
          </div>
        </div>
      </div>

      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <span className="text-[10.5px] font-bold text-slate-500 mr-1">Active Filters:</span>
          {activeFilters.map((af) => (
            <button
              key={af.key}
              type="button"
              onClick={af.clear}
              className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold bg-slate-100 hover:bg-red-50 text-slate-800 hover:text-[#C9252C] border border-slate-200 rounded-md cursor-pointer transition-colors"
            >
              <span>{af.label}</span>
              <X className="w-3 h-3" />
            </button>
          ))}
          <button
            type="button"
            onClick={onReset}
            className="text-[11px] font-bold text-[#C9252C] hover:underline ml-1 cursor-pointer"
          >
            Clear All
          </button>
        </div>
      )}
    </div>
  );
}
