import React, { useState, useMemo, useEffect } from 'react';
import {
  SlidersHorizontal,
  X,
  ChevronRight,
  ChevronLeft,
  Search,
  LayoutGrid,
  List,
  PackageSearch
} from 'lucide-react';
import {
  BRAND_META,
  resolveBrandId,
  getNetPrice,
  isPriceOnRequest,
  extractCoreOption,
  extractCrossSectionOption,
  extractSizeOptionLabel,
  normalizeColourDisplay,
  getColourSwatchHex,
  matchesEnhancedQuery,
  scoreProductSearch
} from '../utils/productHelpers';
import { SORT_OPTIONS, PRICE_RANGE_OPTIONS } from './FilterToolbar';
import ProductCard from './ProductCard';

const PAGE_SIZE = 24;

export default function CatalogListingPage({
  products = [],
  initialQuery = '',
  initialBrandFilter = 'all',
  onBackHome,
  onSelectBrand,
  onSelectProduct,
  onAddToCart,
  wishlistIds = [],
  onToggleWishlist
}) {
  const [localQuery, setLocalQuery] = useState(initialQuery);
  const [selectedBrands, setSelectedBrands] = useState(() =>
    initialBrandFilter && initialBrandFilter !== 'all' ? [initialBrandFilter] : []
  );
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedGroups, setSelectedGroups] = useState([]);
  const [selectedCores, setSelectedCores] = useState([]);
  const [selectedCrossSections, setSelectedCrossSections] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [selectedColours, setSelectedColours] = useState([]);
  const [selectedPrice, setSelectedPrice] = useState('all');
  const [selectedStock, setSelectedStock] = useState('all');
  const [sortBy, setSortBy] = useState('relevance');
  const [viewMode, setViewMode] = useState('grid');
  const [page, setPage] = useState(1);
  const [groupSearch, setGroupSearch] = useState('');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    setLocalQuery(initialQuery || '');
    setPage(1);
  }, [initialQuery]);

  useEffect(() => {
    if (initialBrandFilter && initialBrandFilter !== 'all') {
      setSelectedBrands([initialBrandFilter]);
    } else {
      setSelectedBrands([]);
    }
    setPage(1);
  }, [initialBrandFilter]);

  const wishlistSet = useMemo(() => new Set(wishlistIds), [wishlistIds]);

  const baseProducts = useMemo(() => {
    const q = (localQuery || '').trim();
    if (!q) return products;
    return products.filter((p) => matchesEnhancedQuery(p, q));
  }, [products, localQuery]);

  // Facets derived from baseProducts
  const facets = useMemo(() => {
    const brandCounts = {};
    const categoryCounts = {};
    const groupCounts = {};
    const coreCounts = {};
    const csCounts = {};
    const sizeCounts = {};
    const colourCounts = {};
    const stockCounts = {};

    for (const p of baseProducts) {
      const bId = resolveBrandId(p.make);
      brandCounts[bId] = (brandCounts[bId] || 0) + 1;

      if (selectedBrands.length === 0 || selectedBrands.includes(bId)) {
        if (p.makeGroup) categoryCounts[p.makeGroup] = (categoryCounts[p.makeGroup] || 0) + 1;
        if (p.productGroup) groupCounts[p.productGroup] = (groupCounts[p.productGroup] || 0) + 1;

        const coreVal = extractCoreOption(p);
        if (coreVal) coreCounts[coreVal] = (coreCounts[coreVal] || 0) + 1;

        const csVal = extractCrossSectionOption(p);
        if (csVal) csCounts[csVal] = (csCounts[csVal] || 0) + 1;

        const szVal = extractSizeOptionLabel(p);
        if (szVal) sizeCounts[szVal] = (sizeCounts[szVal] || 0) + 1;

        const colVal = normalizeColourDisplay(p.colour);
        if (colVal) colourCounts[colVal] = (colourCounts[colVal] || 0) + 1;

        const st = p.stockStatus || 'Ex-Stock';
        stockCounts[st] = (stockCounts[st] || 0) + 1;
      }
    }

    return {
      brands: Object.entries(brandCounts).sort((a, b) => b[1] - a[1]),
      categories: Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]),
      groups: Object.entries(groupCounts)
        .filter(([g]) => !groupSearch || g.toLowerCase().includes(groupSearch.toLowerCase()))
        .sort((a, b) => b[1] - a[1])
        .slice(0, 40),
      cores: Object.entries(coreCounts).sort((a, b) => (parseInt(a[0], 10) || 999) - (parseInt(b[0], 10) || 999)),
      crossSections: Object.entries(csCounts).sort(
        (a, b) => (parseFloat(a[0]) || 999) - (parseFloat(b[0]) || 999)
      ),
      sizes: Object.entries(sizeCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 24),
      colours: Object.entries(colourCounts).sort((a, b) => b[1] - a[1]),
      stocks: Object.entries(stockCounts).sort((a, b) => b[1] - a[1])
    };
  }, [baseProducts, selectedBrands, groupSearch]);

  const filteredProducts = useMemo(() => {
    const q = (localQuery || '').trim();
    const list = baseProducts.filter((p) => {
      const bId = resolveBrandId(p.make);
      if (selectedBrands.length > 0 && !selectedBrands.includes(bId)) return false;
      if (selectedCategories.length > 0 && !selectedCategories.includes(p.makeGroup)) return false;
      if (selectedGroups.length > 0 && !selectedGroups.includes(p.productGroup)) return false;

      if (selectedCores.length > 0) {
        const c = extractCoreOption(p);
        if (!c || !selectedCores.includes(c)) return false;
      }
      if (selectedCrossSections.length > 0) {
        const cs = extractCrossSectionOption(p);
        if (!cs || !selectedCrossSections.includes(cs)) return false;
      }
      if (selectedSizes.length > 0) {
        const sz = extractSizeOptionLabel(p);
        if (!sz || !selectedSizes.includes(sz)) return false;
      }
      if (selectedColours.length > 0) {
        const col = normalizeColourDisplay(p.colour);
        if (!col || !selectedColours.includes(col)) return false;
      }
      if (selectedStock !== 'all') {
        const st = p.stockStatus || 'Ex-Stock';
        if (st !== selectedStock) return false;
      }
      if (selectedPrice !== 'all') {
        const por = isPriceOnRequest(p);
        if (selectedPrice === 'por') return por;
        if (por) return false;
        const pr = PRICE_RANGE_OPTIONS.find((r) => r.id === selectedPrice);
        const net = getNetPrice(p);
        if (pr && (net < pr.min || net > pr.max)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'name-asc') {
      sorted.sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')));
    } else if (sortBy === 'price-asc') {
      sorted.sort((a, b) => {
        const ap = isPriceOnRequest(a) ? Infinity : getNetPrice(a);
        const bp = isPriceOnRequest(b) ? Infinity : getNetPrice(b);
        return ap - bp;
      });
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => {
        const ap = isPriceOnRequest(a) ? -1 : getNetPrice(a);
        const bp = isPriceOnRequest(b) ? -1 : getNetPrice(b);
        return bp - ap;
      });
    } else if (sortBy === 'recent') {
      sorted.sort((a, b) => Number(b.slNo || 0) - Number(a.slNo || 0));
    } else if (q) {
      sorted.sort((a, b) => scoreProductSearch(b, q) - scoreProductSearch(a, q));
    }

    return sorted;
  }, [
    baseProducts,
    localQuery,
    selectedBrands,
    selectedCategories,
    selectedGroups,
    selectedCores,
    selectedCrossSections,
    selectedSizes,
    selectedColours,
    selectedStock,
    selectedPrice,
    sortBy
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedProducts = filteredProducts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const toggleVal = (arr, val, setter) => {
    setPage(1);
    setter(arr.includes(val) ? arr.filter((x) => x !== val) : [...arr, val]);
  };

  const clearAllFilters = () => {
    setSelectedBrands([]);
    setSelectedCategories([]);
    setSelectedGroups([]);
    setSelectedCores([]);
    setSelectedCrossSections([]);
    setSelectedSizes([]);
    setSelectedColours([]);
    setSelectedPrice('all');
    setSelectedStock('all');
    setGroupSearch('');
    setPage(1);
  };

  const hasFilters =
    selectedBrands.length > 0 ||
    selectedCategories.length > 0 ||
    selectedGroups.length > 0 ||
    selectedCores.length > 0 ||
    selectedCrossSections.length > 0 ||
    selectedSizes.length > 0 ||
    selectedColours.length > 0 ||
    selectedPrice !== 'all' ||
    selectedStock !== 'all';

  const FilterPanel = (
    <div className="space-y-4 text-xs">
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
        <span className="text-xs font-black text-slate-900 uppercase tracking-wider">Filter Catalog</span>
        {(hasFilters || localQuery.trim()) && (
          <button
            type="button"
            onClick={() => {
              clearAllFilters();
              setLocalQuery('');
            }}
            className="text-[11px] font-bold text-[#C9252C] hover:underline cursor-pointer"
          >
            CLEAR ALL
          </button>
        )}
      </div>

      {/* Brand Facet */}
      {facets.brands.length > 0 && (
        <div className="border-b border-slate-100 pb-3.5 space-y-2">
          <h4 className="font-extrabold text-slate-800 text-xs">Brand</h4>
          <div className="space-y-1.5">
            {facets.brands.map(([bId, count]) => {
              const bMeta = BRAND_META[bId];
              return (
                <label key={bId} className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 hover:text-slate-950">
                  <input
                    type="checkbox"
                    checked={selectedBrands.includes(bId)}
                    onChange={() => toggleVal(selectedBrands, bId, setSelectedBrands)}
                    className="accent-[#C9252C] rounded cursor-pointer"
                  />
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: bMeta?.primaryColor || '#64748b' }}
                  />
                  <span className="flex-1 truncate font-medium">{bMeta?.makeName || bId}</span>
                  <span className="text-slate-400 text-[11px]">({count})</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {/* Category Facet */}
      {facets.categories.length > 0 && (
        <div className="border-b border-slate-100 pb-3.5 space-y-2">
          <h4 className="font-extrabold text-slate-800 text-xs">Product Category</h4>
          <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
            {facets.categories.map(([cat, count]) => (
              <label key={cat} className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 hover:text-slate-950">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(cat)}
                  onChange={() => toggleVal(selectedCategories, cat, setSelectedCategories)}
                  className="accent-[#C9252C] rounded cursor-pointer"
                />
                <span className="flex-1 truncate">{cat}</span>
                <span className="text-slate-400 text-[11px]">({count})</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Product Group / Series Facet */}
      {facets.groups.length > 1 && (
        <div className="border-b border-slate-100 pb-3.5 space-y-2">
          <h4 className="font-extrabold text-slate-800 text-xs">Product Group / Series</h4>
          <div className="relative">
            <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={groupSearch}
              onChange={(e) => setGroupSearch(e.target.value)}
              placeholder="Search series..."
              className="w-full h-7 pl-7 pr-2 text-[11px] bg-slate-50 border border-slate-200 rounded-md focus:outline-hidden focus:border-[#C9252C]"
            />
          </div>
          <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
            {facets.groups.map(([grp, count]) => (
              <label key={grp} className="flex items-center gap-2 cursor-pointer text-xs text-slate-700 hover:text-slate-950">
                <input
                  type="checkbox"
                  checked={selectedGroups.includes(grp)}
                  onChange={() => toggleVal(selectedGroups, grp, setSelectedGroups)}
                  className="accent-[#C9252C] rounded cursor-pointer"
                />
                <span className="flex-1 truncate">{grp}</span>
                <span className="text-slate-400 text-[11px]">({count})</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Core Facet */}
      {facets.cores.length > 0 && (
        <div className="border-b border-slate-100 pb-3.5 space-y-2">
          <h4 className="font-extrabold text-slate-800 text-xs">Core / Poles</h4>
          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {facets.cores.map(([core, count]) => (
              <label key={core} className="flex items-center gap-2 cursor-pointer text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={selectedCores.includes(core)}
                  onChange={() => toggleVal(selectedCores, core, setSelectedCores)}
                  className="accent-[#C9252C] rounded cursor-pointer"
                />
                <span className="flex-1 truncate">{core}</span>
                <span className="text-slate-400 text-[11px]">({count})</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Cross-Section Facet */}
      {facets.crossSections.length > 0 && (
        <div className="border-b border-slate-100 pb-3.5 space-y-2">
          <h4 className="font-extrabold text-slate-800 text-xs">Cross-section</h4>
          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {facets.crossSections.map(([cs, count]) => (
              <label key={cs} className="flex items-center gap-2 cursor-pointer text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={selectedCrossSections.includes(cs)}
                  onChange={() => toggleVal(selectedCrossSections, cs, setSelectedCrossSections)}
                  className="accent-[#C9252C] rounded cursor-pointer"
                />
                <span className="flex-1 truncate">{cs}</span>
                <span className="text-slate-400 text-[11px]">({count})</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Size / Rating Facet */}
      {facets.sizes.length > 0 && (
        <div className="border-b border-slate-100 pb-3.5 space-y-2">
          <h4 className="font-extrabold text-slate-800 text-xs">Size / Rating</h4>
          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {facets.sizes.map(([sz, count]) => (
              <label key={sz} className="flex items-center gap-2 cursor-pointer text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={selectedSizes.includes(sz)}
                  onChange={() => toggleVal(selectedSizes, sz, setSelectedSizes)}
                  className="accent-[#C9252C] rounded cursor-pointer"
                />
                <span className="flex-1 truncate">{sz}</span>
                <span className="text-slate-400 text-[11px]">({count})</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Colour Facet */}
      {facets.colours.length > 0 && (
        <div className="border-b border-slate-100 pb-3.5 space-y-2">
          <h4 className="font-extrabold text-slate-800 text-xs">Colour</h4>
          <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
            {facets.colours.map(([col, count]) => (
              <label key={col} className="flex items-center gap-2 cursor-pointer text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={selectedColours.includes(col)}
                  onChange={() => toggleVal(selectedColours, col, setSelectedColours)}
                  className="accent-[#C9252C] rounded cursor-pointer"
                />
                <span
                  className="w-3 h-3 rounded-full border border-slate-300 shrink-0"
                  style={{ backgroundColor: getColourSwatchHex(col) }}
                />
                <span className="flex-1 truncate">{col}</span>
                <span className="text-slate-400 text-[11px]">({count})</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Price Filter */}
      <div className="border-b border-slate-100 pb-3.5 space-y-2">
        <h4 className="font-extrabold text-slate-800 text-xs">Price Range (Net)</h4>
        <div className="space-y-1.5">
          {PRICE_RANGE_OPTIONS.map((pr) => (
            <label key={pr.id} className="flex items-center gap-2 cursor-pointer text-xs text-slate-700">
              <input
                type="radio"
                name="catalog-price"
                checked={selectedPrice === pr.id}
                onChange={() => {
                  setSelectedPrice(pr.id);
                  setPage(1);
                }}
                className="accent-[#C9252C] cursor-pointer"
              />
              <span>{pr.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Stock Availability Filter */}
      {facets.stocks.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-extrabold text-slate-800 text-xs">Stock Availability</h4>
          <div className="space-y-1.5">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-700">
              <input
                type="radio"
                name="catalog-stock"
                checked={selectedStock === 'all'}
                onChange={() => {
                  setSelectedStock('all');
                  setPage(1);
                }}
                className="accent-[#C9252C] cursor-pointer"
              />
              <span>All Availability</span>
            </label>
            {facets.stocks.map(([st, count]) => (
              <label key={st} className="flex items-center gap-2 cursor-pointer text-xs text-slate-700">
                <input
                  type="radio"
                  name="catalog-stock"
                  checked={selectedStock === st}
                  onChange={() => {
                    setSelectedStock(st);
                    setPage(1);
                  }}
                  className="accent-[#C9252C] cursor-pointer"
                />
                <span className="flex-1 truncate">{st}</span>
                <span className="text-slate-400 text-[11px]">({count})</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const pageHeading = localQuery.trim()
    ? `Search Results for "${localQuery.trim()}"`
    : selectedBrands.length === 1
      ? `${BRAND_META[selectedBrands[0]]?.makeName || selectedBrands[0]} Electrical Catalogue`
      : 'All Electrical Cables & Industrial Products';

  return (
    <main className="max-w-[1440px] mx-auto px-3 sm:px-6 md:px-8 py-4 space-y-4">
      <nav className="flex items-center gap-1.5 text-xs text-slate-500 flex-wrap">
        <button type="button" onClick={onBackHome} className="hover:text-[#C9252C] font-medium cursor-pointer">
          Home
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className="text-slate-900 font-bold">{pageHeading}</span>
      </nav>

      <div className="flex flex-col lg:flex-row gap-4 items-start">
        <aside className="hidden lg:block w-[265px] shrink-0 bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs sticky top-24 max-h-[calc(100vh-110px)] overflow-y-auto">
          {FilterPanel}
        </aside>

        <div className="flex-1 min-w-0 w-full space-y-3.5">
          {/* Header, Quick Brand Tabs, Sort Bar & View Toggle */}
          <div className="bg-white rounded-xl border border-slate-200/90 p-4 shadow-2xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h1 className="text-lg sm:text-xl font-black text-slate-950 tracking-tight">{pageHeading}</h1>
                <p className="text-xs text-slate-500 mt-0.5">
                  Showing{' '}
                  <strong className="text-slate-900">
                    {filteredProducts.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1}–
                    {Math.min(safePage * PAGE_SIZE, filteredProducts.length)}
                  </strong>{' '}
                  of <strong className="text-slate-900">{filteredProducts.length.toLocaleString('en-IN')}</strong>{' '}
                  verified industrial products
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(true)}
                  className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#C9252C] text-[#C9252C] text-xs font-bold cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Filters</span>
                </button>

                <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50 p-0.5">
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-label="Grid view"
                    className={`p-1.5 rounded-md cursor-pointer ${
                      viewMode === 'grid' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('list')}
                    aria-label="List view"
                    className={`p-1.5 rounded-md cursor-pointer ${
                      viewMode === 'list' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* In-Catalog Keyword Search + Quick Brand Pills */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {['lapp', 'eaton', 'partex', 'mennekes', 'allied'].map((bId) => {
                  const bMeta = BRAND_META[bId];
                  const active = selectedBrands.includes(bId);
                  return (
                    <button
                      key={bId}
                      type="button"
                      onClick={() => toggleVal(selectedBrands, bId, setSelectedBrands)}
                      onDoubleClick={() => onSelectBrand?.(bId)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                        active
                          ? 'text-white shadow-2xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-white hover:border-slate-300'
                      }`}
                      style={active ? { backgroundColor: bMeta.primaryColor, borderColor: bMeta.primaryColor } : {}}
                    >
                      {bMeta.makeName}
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={localQuery}
                  onChange={(e) => {
                    setLocalQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Refine by Part No, cable size, spec..."
                  className="w-full h-9 pl-8 pr-8 text-xs bg-slate-50 focus:bg-white border border-slate-200 focus:border-[#C9252C] rounded-lg focus:outline-hidden"
                />
                {localQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setLocalQuery('');
                      setPage(1);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Sort Bar */}
            <div className="flex items-center gap-1.5 pt-2 border-t border-slate-100 overflow-x-auto no-scrollbar text-xs">
              <span className="font-bold text-slate-600 shrink-0 mr-1">Sort By:</span>
              {SORT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setSortBy(opt.id);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-lg shrink-0 transition-colors cursor-pointer ${
                    sortBy === opt.id
                      ? 'bg-red-50 text-[#C9252C] font-bold border border-red-200/80'
                      : 'text-slate-700 hover:bg-slate-50 font-medium'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {/* Active Filter Chips */}
            {(hasFilters || localQuery.trim() !== '') && (
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
                <span className="text-[11px] font-bold text-slate-500 mr-1">Active:</span>
                {localQuery.trim() !== '' && (
                  <button
                    type="button"
                    onClick={() => setLocalQuery('')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-red-50 text-[#C9252C] border border-red-200 rounded-md cursor-pointer"
                  >
                    Search: &quot;{localQuery.trim()}&quot; <X className="w-3 h-3" />
                  </button>
                )}
                {selectedBrands.map((bId) => (
                  <button
                    key={bId}
                    type="button"
                    onClick={() => toggleVal(selectedBrands, bId, setSelectedBrands)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-slate-100 text-slate-800 rounded-md cursor-pointer"
                  >
                    Brand: {BRAND_META[bId]?.makeName || bId} <X className="w-3 h-3" />
                  </button>
                ))}
                {selectedCategories.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleVal(selectedCategories, c, setSelectedCategories)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-slate-100 text-slate-800 rounded-md cursor-pointer"
                  >
                    {c} <X className="w-3 h-3" />
                  </button>
                ))}
                {selectedGroups.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => toggleVal(selectedGroups, g, setSelectedGroups)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-slate-100 text-slate-800 rounded-md cursor-pointer"
                  >
                    {g} <X className="w-3 h-3" />
                  </button>
                ))}
                {selectedCores.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleVal(selectedCores, c, setSelectedCores)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-slate-100 text-slate-800 rounded-md cursor-pointer"
                  >
                    {c} <X className="w-3 h-3" />
                  </button>
                ))}
                {selectedCrossSections.map((cs) => (
                  <button
                    key={cs}
                    type="button"
                    onClick={() => toggleVal(selectedCrossSections, cs, setSelectedCrossSections)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-slate-100 text-slate-800 rounded-md cursor-pointer"
                  >
                    {cs} <X className="w-3 h-3" />
                  </button>
                ))}
                {selectedSizes.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => toggleVal(selectedSizes, sz, setSelectedSizes)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-slate-100 text-slate-800 rounded-md cursor-pointer"
                  >
                    Size: {sz} <X className="w-3 h-3" />
                  </button>
                ))}
                {selectedColours.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => toggleVal(selectedColours, col, setSelectedColours)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-slate-100 text-slate-800 rounded-md cursor-pointer"
                  >
                    Colour: {col} <X className="w-3 h-3" />
                  </button>
                ))}
                {selectedPrice !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedPrice('all')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-slate-100 text-slate-800 rounded-md cursor-pointer"
                  >
                    {PRICE_RANGE_OPTIONS.find((p) => p.id === selectedPrice)?.label} <X className="w-3 h-3" />
                  </button>
                )}
                {selectedStock !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedStock('all')}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-slate-100 text-slate-800 rounded-md cursor-pointer"
                  >
                    Stock: {selectedStock} <X className="w-3 h-3" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    clearAllFilters();
                    setLocalQuery('');
                  }}
                  className="text-[11px] font-bold text-[#C9252C] hover:underline ml-1 cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>

          {/* Product Grid / List */}
          {paginatedProducts.length > 0 ? (
            viewMode === 'list' ? (
              <div className="space-y-3">
                {paginatedProducts.map((prod) => (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    layout="list"
                    isWishlisted={wishlistSet.has(prod.partNo || prod.id)}
                    onToggleWishlist={onToggleWishlist}
                    onSelectProduct={onSelectProduct}
                    onAddToCart={onAddToCart}
                  />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-3">
                {paginatedProducts.map((prod) => (
                  <ProductCard
                    key={prod.id}
                    product={prod}
                    layout="grid"
                    isWishlisted={wishlistSet.has(prod.partNo || prod.id)}
                    onToggleWishlist={onToggleWishlist}
                    onSelectProduct={onSelectProduct}
                    onAddToCart={onAddToCart}
                  />
                ))}
              </div>
            )
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-12 text-center space-y-3 shadow-2xs">
              <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                <PackageSearch className="w-7 h-7" />
              </div>
              <h3 className="text-base font-extrabold text-slate-900">No matching products found</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                No products matched your current search or filter combination. Try clearing filters or searching by
                another Part No, brand, or cable size.
              </p>
              <button
                type="button"
                onClick={() => {
                  clearAllFilters();
                  setLocalQuery('');
                }}
                className="px-5 py-2 bg-[#C9252C] hover:bg-[#A31B21] text-white text-xs font-bold rounded-lg cursor-pointer transition-colors"
              >
                Reset Search &amp; Filters
              </button>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="bg-white rounded-xl border border-slate-200/90 p-3.5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
              <div className="text-xs text-slate-600">
                Page <strong className="text-slate-900">{safePage}</strong> of{' '}
                <strong className="text-slate-900">{totalPages}</strong>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => {
                    setPage((p) => Math.max(1, p - 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-40 hover:border-[#C9252C] hover:text-[#C9252C] flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Prev
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .slice(Math.max(0, safePage - 3), Math.min(totalPages, safePage + 2))
                  .map((pNum) => (
                    <button
                      key={pNum}
                      type="button"
                      onClick={() => {
                        setPage(pNum);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`w-8 h-8 rounded-lg text-xs font-bold cursor-pointer ${
                        pNum === safePage
                          ? 'bg-[#C9252C] text-white shadow-xs'
                          : 'border border-slate-200 text-slate-700 hover:border-[#C9252C]'
                      }`}
                    >
                      {pNum}
                    </button>
                  ))}
                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() => {
                    setPage((p) => Math.min(totalPages, p + 1));
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 disabled:opacity-40 hover:border-[#C9252C] hover:text-[#C9252C] flex items-center gap-1 cursor-pointer"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileFilterOpen(false)} />
          <div className="relative w-[300px] max-w-[85vw] bg-white h-full overflow-y-auto p-4 z-10 shadow-2xl">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100">
              <span className="font-black text-sm text-slate-900">Filters</span>
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="p-1 text-slate-500 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </main>
  );
}
