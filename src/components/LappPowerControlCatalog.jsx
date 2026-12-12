import React, { useState, useMemo, useEffect } from 'react';
import { ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import { lappPowerSections } from '../data/lappTechnicalData';
import {
  getNetPrice,
  isPriceOnRequest,
  matchesEnhancedQuery,
  scoreProductSearch,
  normalizeColourDisplay
} from '../utils/productHelpers';
import FilterToolbar, { PRICE_RANGE_OPTIONS } from './FilterToolbar';
import ProductCard from './ProductCard';

export default function LappPowerControlCatalog({
  products = [],
  logoImg = '/assets/logos/lapp_clean.png',
  initialSeries = 'all',
  onSelectProduct,
  onAddToCart,
  wishlistIds = [],
  onToggleWishlist
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [coreFilter, setCoreFilter] = useState('all');
  const [sizeFilter, setSizeFilter] = useState('all');
  const [colourFilter, setColourFilter] = useState('all');
  const [priceFilter, setPriceFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [sortBy, setSortBy] = useState('relevance');
  const [viewMode, setViewMode] = useState('grid');
  const [activeSlice, setActiveSlice] = useState(initialSeries || 'all');

  useEffect(() => {
    setActiveSlice(initialSeries || 'all');
  }, [initialSeries]);
  const [pageMap, setPageMap] = useState({});
  const ITEMS_PER_PAGE = viewMode === 'list' ? 8 : 10;

  const wishlistSet = useMemo(() => new Set(wishlistIds), [wishlistIds]);

  const colourOptions = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      const col = normalizeColourDisplay(p.colour);
      if (col) set.add(col);
    });
    return Array.from(set).sort();
  }, [products]);

  const stockOptions = useMemo(() => {
    const set = new Set();
    products.forEach((p) => {
      if (p.stockStatus) set.add(p.stockStatus);
    });
    return Array.from(set);
  }, [products]);

  const matchesFilters = (item) => {
    const queryOk = matchesEnhancedQuery(item, searchQuery);
    const coreBlob = `${item.core || ''} ${item.title || ''}`.toLowerCase();
    const coreNum = coreFilter.replace(' Core', '');
    const coreOk =
      coreFilter === 'all' ||
      new RegExp(`\\b${coreNum}\\s*(g|x|core)\\b`, 'i').test(coreBlob) ||
      coreBlob.includes(`${coreNum}g`) ||
      coreBlob.includes(`${coreNum}x`);
    const sizeBlob = `${item.crossSection || ''} ${item.core || ''} ${item.title || ''}`.toLowerCase();
    const sizeNum = sizeFilter.replace(' Sqmm', '');
    const sizeOk = sizeFilter === 'all' || sizeBlob.includes(sizeNum.toLowerCase());
    const colOk = colourFilter === 'all' || normalizeColourDisplay(item.colour) === colourFilter;
    const stockOk = stockFilter === 'all' || (item.stockStatus || 'Ex-Stock') === stockFilter;
    let priceOk = true;
    if (priceFilter !== 'all') {
      const por = isPriceOnRequest(item);
      if (priceFilter === 'por') priceOk = por;
      else if (por) priceOk = false;
      else {
        const pr = PRICE_RANGE_OPTIONS.find((r) => r.id === priceFilter);
        const net = getNetPrice(item);
        if (pr) priceOk = net >= pr.min && net <= pr.max;
      }
    }
    return queryOk && coreOk && sizeOk && colOk && stockOk && priceOk;
  };

  const sortItems = (list) => {
    const q = searchQuery.trim();
    const arr = [...list];
    if (sortBy === 'name-asc') arr.sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')));
    else if (sortBy === 'price-asc') {
      arr.sort((a, b) => (isPriceOnRequest(a) ? Infinity : getNetPrice(a)) - (isPriceOnRequest(b) ? Infinity : getNetPrice(b)));
    } else if (sortBy === 'price-desc') {
      arr.sort((a, b) => (isPriceOnRequest(b) ? -1 : getNetPrice(b)) - (isPriceOnRequest(a) ? -1 : getNetPrice(a)));
    } else if (sortBy === 'recent') {
      arr.sort((a, b) => Number(b.slNo || 0) - Number(a.slNo || 0));
    } else if (q) {
      arr.sort((a, b) => scoreProductSearch(b, q) - scoreProductSearch(a, q));
    }
    return arr;
  };

  const changePage = (sectionId, delta, totalItems) => {
    const maxPage = Math.max(0, Math.ceil(totalItems / ITEMS_PER_PAGE) - 1);
    setPageMap((prev) => {
      const current = prev[sectionId] || 0;
      const next = Math.max(0, Math.min(maxPage, current + delta));
      return { ...prev, [sectionId]: next };
    });
  };

  const resetAll = () => {
    setSearchQuery('');
    setCoreFilter('all');
    setSizeFilter('all');
    setColourFilter('all');
    setPriceFilter('all');
    setStockFilter('all');
    setSortBy('relevance');
    setActiveSlice('all');
    setPageMap({});
  };

  const sameGroup = (a, b) =>
    String(a || '').replace(/\s+/g, '').toLowerCase() === String(b || '').replace(/\s+/g, '').toLowerCase();

  const sections = lappPowerSections.map((sec) => ({
    ...sec,
    items: sortItems(products.filter((item) => sameGroup(item.productGroup, sec.key) && matchesFilters(item)))
  }));

  const visibleSections = activeSlice === 'all' ? sections : sections.filter((s) => s.key === activeSlice);
  const totalShown = visibleSections.reduce((acc, s) => acc + s.items.length, 0);

  const slicerItems = [
    { id: 'all', label: 'All Series', count: products.length },
    ...lappPowerSections.map((sec) => ({
      id: sec.key,
      label: sec.shortLabel,
      count: products.filter((item) => sameGroup(item.productGroup, sec.key)).length
    }))
  ];

  return (
    <div className="space-y-4">
      <FilterToolbar
        badge="Lapp"
        logoImg={logoImg}
        title="ÖLFLEX® Power and Control Cables"
        subtitle="Flexible oil-resistant cables for machinery, production lines, panels & HVAC"
        accentColor="#FF5900"
        slicerItems={slicerItems}
        activeSlice={activeSlice}
        onSelectSlice={(val) => {
          setActiveSlice(val);
          setPageMap({});
        }}
        searchQuery={searchQuery}
        setSearchQuery={(v) => {
          setSearchQuery(v);
          setPageMap({});
        }}
        coreFilter={coreFilter}
        setCoreFilter={(v) => {
          setCoreFilter(v);
          setPageMap({});
        }}
        coreOptions={['2 Core', '3 Core', '4 Core', '5 Core', '7 Core', '12 Core', '18 Core', '25 Core']}
        crossSectionFilter={sizeFilter}
        setCrossSectionFilter={(v) => {
          setSizeFilter(v);
          setPageMap({});
        }}
        crossSectionOptions={['0.5 Sqmm', '0.75 Sqmm', '1.0 Sqmm', '1.5 Sqmm', '2.5 Sqmm', '4.0 Sqmm', '6.0 Sqmm', '10 Sqmm', '16 Sqmm']}
        colourFilter={colourFilter}
        setColourFilter={(v) => {
          setColourFilter(v);
          setPageMap({});
        }}
        colourOptions={colourOptions}
        priceFilter={priceFilter}
        setPriceFilter={(v) => {
          setPriceFilter(v);
          setPageMap({});
        }}
        stockFilter={stockFilter}
        setStockFilter={(v) => {
          setStockFilter(v);
          setPageMap({});
        }}
        stockOptions={stockOptions}
        sortBy={sortBy}
        setSortBy={setSortBy}
        viewMode={viewMode}
        setViewMode={setViewMode}
        totalShown={totalShown}
        totalCount={products.length}
        onReset={resetAll}
      />

      <div className="space-y-4">
        {visibleSections.map((section) => {
          const total = section.items.length;
          const maxPage = Math.max(0, Math.ceil(total / ITEMS_PER_PAGE) - 1);
          const page = Math.min(pageMap[section.id] || 0, maxPage);
          const start = page * ITEMS_PER_PAGE;
          const slice = section.items.slice(start, start + ITEMS_PER_PAGE);

          return (
            <section key={section.id} id={section.id} className="space-y-2.5 scroll-mt-24">
              <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 shadow-2xs">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-black text-slate-900 m-0">
                    {section.num} {section.key}
                  </h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${section.pillClass}`}>
                    {section.pill}
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium hidden md:inline">{section.specs}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full border border-slate-200">
                    {total > 0 ? `${start + 1}–${Math.min(start + ITEMS_PER_PAGE, total)} of ${total} Items` : '0 Items'}
                  </span>
                  {total > ITEMS_PER_PAGE && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={page === 0}
                        onClick={() => changePage(section.id, -1, total)}
                        className="w-7 h-7 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-[#FF5900] hover:text-white hover:border-[#FF5900] disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
                        title="Previous page"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={page >= maxPage}
                        onClick={() => changePage(section.id, 1, total)}
                        className="w-7 h-7 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-[#FF5900] hover:text-white hover:border-[#FF5900] disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
                        title="Next page"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {slice.length > 0 ? (
                viewMode === 'list' ? (
                  <div className="space-y-2.5">
                    {slice.map((item) => (
                      <ProductCard
                        key={item.id}
                        product={item}
                        layout="list"
                        accentColor="#FF5900"
                        isWishlisted={wishlistSet.has(item.partNo || item.id)}
                        onToggleWishlist={onToggleWishlist}
                        onSelectProduct={onSelectProduct}
                        onAddToCart={onAddToCart}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-5 gap-2.5 sm:gap-3">
                    {slice.map((item) => (
                      <ProductCard
                        key={item.id}
                        product={item}
                        layout="grid"
                        accentColor="#FF5900"
                        isWishlisted={wishlistSet.has(item.partNo || item.id)}
                        onToggleWishlist={onToggleWishlist}
                        onSelectProduct={onSelectProduct}
                        onAddToCart={onAddToCart}
                      />
                    ))}
                  </div>
                )
              ) : (
                <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-xs text-slate-500">
                  No cables in {section.key} match the current filter.
                </div>
              )}
            </section>
          );
        })}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs mt-4">
        <h3 className="text-sm font-extrabold text-slate-900 mb-3 flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#FF5900]" />
          <span>Technical Comparison • Lapp Control Cable Sub-Groups</span>
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-[11.5px]">
            <thead>
              <tr className="bg-slate-50 border-b-2 border-slate-200 text-left text-slate-600 font-bold">
                <th className="py-2 px-2.5">Product Group</th>
                <th className="py-2 px-2.5">Core Coding Scheme</th>
                <th className="py-2 px-2.5">Internal Protection / Screening</th>
                <th className="py-2 px-2.5">Outer Sheath Type</th>
                <th className="py-2 px-2.5">Standard / Certification</th>
                <th className="py-2 px-2.5">Primary Use Case</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr className="hover:bg-slate-50">
                <td className="py-2 px-2.5 font-bold text-slate-900">ÖLFLEX® CLASSIC 110</td>
                <td className="py-2 px-2.5">Black cores with white numbers</td>
                <td className="py-2 px-2.5">None (Standard Flexible)</td>
                <td className="py-2 px-2.5">Special Oil-Resistant PVC (Grey)</td>
                <td className="py-2 px-2.5">VDE Reg. No. 7030, CE</td>
                <td className="py-2 px-2.5">General machine tools &amp; control cabinets</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="py-2 px-2.5 font-bold text-slate-900">ÖLFLEX® CLASSIC 110 SY</td>
                <td className="py-2 px-2.5">Black cores with white numbers</td>
                <td className="py-2 px-2.5 font-bold text-slate-900">Galvanised Steel Wire Braid (SY)</td>
                <td className="py-2 px-2.5">Transparent PVC (Shows Braid)</td>
                <td className="py-2 px-2.5">VDE-based, CE</td>
                <td className="py-2 px-2.5">Heavy mechanical duty &amp; cable trays</td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="py-2 px-2.5 font-bold text-slate-900">ÖLFLEX® CLASSIC 110 CY</td>
                <td className="py-2 px-2.5">Black cores with white numbers</td>
                <td className="py-2 px-2.5 font-bold text-slate-900">Tinned Copper Wire Braid (CY)</td>
                <td className="py-2 px-2.5">Special PVC (EMC Compliant)</td>
                <td className="py-2 px-2.5">VDE-based, CE, EMC Directive</td>
                <td className="py-2 px-2.5">
                  <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                    <li>Plant engineering, Industrial machinery, HVAC systems</li>
                    <li>Conveyor and transport systems</li>
                    <li>EMC-sensitive environments (electromagnetic compatibility)</li>
                  </ul>
                </td>
              </tr>
              <tr className="hover:bg-slate-50">
                <td className="py-2 px-2.5 font-bold text-slate-900">ÖLFLEX® 100 I</td>
                <td className="py-2 px-2.5 font-bold text-slate-900">Colour coded as per IS 694</td>
                <td className="py-2 px-2.5">Unshielded</td>
                <td className="py-2 px-2.5">Flame Retardant PVC (FR)</td>
                <td className="py-2 px-2.5 font-bold text-emerald-700">BIS IS 694:2010 (ISI Marked)</td>
                <td className="py-2 px-2.5">Indian plant engineering &amp; infrastructure</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
