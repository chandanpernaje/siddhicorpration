import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Factory,
  Globe,
  Award,
  Zap,
  Building2,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  FileText,
  Download
} from 'lucide-react';
import {
  lappCategories,
  eatonCategories,
  partexCategories,
  mennekesCategories,
  alliedCategories
} from '../data/brandCategories';
import { lappSeriesSubtitles, mennekesOptionLabels } from '../data/lappTechnicalData';
import { downloadCsv, rowsToCsv } from '../utils/formatters';
import {
  getNetPrice,
  isPriceOnRequest,
  extractCoreOption,
  extractCrossSectionOption,
  extractSizeOptionLabel,
  normalizeColourDisplay,
  matchesEnhancedQuery,
  scoreProductSearch,
  doesProductMatchCategory,
  getCategoryThumbnail
} from '../utils/productHelpers';
import FilterToolbar, { PRICE_RANGE_OPTIONS } from './FilterToolbar';
import LappPowerControlCatalog from './LappPowerControlCatalog';
import TechnicalComparisonTable from './TechnicalComparisonTable';
import ProductCard from './ProductCard';
import SmartImage from './SmartImage';

const COLOUR_ORDER = {
  BK: 1,
  GNYE: 2,
  BU: 3,
  BN: 4,
  RD: 5,
  WH: 6,
  GY: 7,
  VT: 8,
  PK: 9,
  OG: 10,
  TR: 11,
  YE: 12,
  GN: 13,
  DBU: 14
};

const getCrossSectionValue = (item) => {
  if (item?.crossSection) {
    const val = parseFloat(String(item.crossSection).replace(',', '.'));
    if (!Number.isNaN(val)) return val;
  }
  const m = String(item?.title || '').match(/\b1\s*[Xx]\s*(\d+(?:[.,]\d+)?)/i);
  return m ? parseFloat(m[1].replace(',', '.')) : 9999;
};

const sortByColorThenSize = (items) =>
  [...items].sort((a, b) => {
    const ca = COLOUR_ORDER[String(a?.colour || '').toUpperCase()] ?? 99;
    const cb = COLOUR_ORDER[String(b?.colour || '').toUpperCase()] ?? 99;
    return ca !== cb ? ca - cb : getCrossSectionValue(a) - getCrossSectionValue(b);
  });

const unitronicSortKey = (name) => {
  const upper = String(name || '').toUpperCase();
  if (upper.includes('LIYY') && !upper.includes('TP') && !upper.includes('LIYCY')) return 1;
  if (upper.includes('LIYCY') && !upper.includes('TP')) return 2;
  if (upper.includes('LIYY') && upper.includes('TP')) return 3;
  if (upper.includes('LIYCY') && upper.includes('TP')) return 4;
  return 99;
};

export default function BrandCatalogPage({
  brandId = 'lapp',
  activeCategory,
  initialSeries = null,
  onSelectCategory,
  onAddToCart,
  onSelectProduct,
  wishlistIds = [],
  onToggleWishlist,
  onNotify,
  products = [],
  brandCategories
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSlice, setActiveSlice] = useState('all');
  const [coreFilter, setCoreFilter] = useState('all');
  const [crossSectionFilter, setCrossSectionFilter] = useState('all');
  const [sizeFilter, setSizeFilter] = useState('all');
  const [colourFilter, setColourFilter] = useState('all');
  const [priceFilter, setPriceFilter] = useState('all');
  const [stockFilter, setStockFilter] = useState('all');
  const [sortBy, setSortBy] = useState('relevance');
  const [viewMode, setViewMode] = useState('grid');
  const [pageMap, setPageMap] = useState({});
  const pendingSliceRef = useRef(null);

  const wishlistSet = useMemo(() => new Set(wishlistIds), [wishlistIds]);

  useEffect(() => {
    if (initialSeries) {
      setActiveSlice(initialSeries);
    } else if (pendingSliceRef.current) {
      setActiveSlice(pendingSliceRef.current);
      pendingSliceRef.current = null;
    } else {
      setActiveSlice('all');
    }
    setCoreFilter('all');
    setCrossSectionFilter('all');
    setSizeFilter('all');
    setColourFilter('all');
    setPriceFilter('all');
    setStockFilter('all');
    setSortBy('relevance');
    setSearchQuery('');
    setPageMap({});
  }, [brandId, activeCategory, initialSeries]);

  const ITEMS_PER_PAGE = viewMode === 'list' ? 8 : 10;

  const groupPartexMarkers = (items) => {
    if (brandId !== 'partex') return items;
    const groupedMap = new Map();
    const result = [];
    items.forEach((item) => {
      const title = String(item.title || '');
      const variantMatch = title.match(/^[A-Z]+\+?\s+[\d.,]+(?:\s*\/\s*[\d.,]+)?/i);
      const profileName =
        item.manufacturerVariantName || (variantMatch?.[0] ? variantMatch[0].replace(/\s+/g, ' ') : null);
      if (!item.manufacturerMarkerSeries || !item.manufacturerMarkerCharacter || !profileName) {
        result.push(item);
        return;
      }
      const key = `${item.manufacturerFamilyTitle || item.productGroup}:${item.manufacturerMarkerSeries}:${profileName}:${
        item.manufacturerMarkerPack || ''
      }`;
      let entry = groupedMap.get(key);
      if (!entry) {
        entry = { ...item, catalogMarkerGroup: true, catalogMarkerSkuCount: 0, characters: new Set() };
        groupedMap.set(key, entry);
        result.push(entry);
      }
      entry.catalogMarkerSkuCount += 1;
      entry.characters.add(item.manufacturerMarkerCharacter);
    });
    return result.map((entry) => {
      if (!entry.catalogMarkerGroup) return entry;
      const variantTitleMatch = String(entry.title || '').match(/^[A-Z]+\+?\s+[\d.,]+(?:\s*\/\s*[\d.,]+)?/i);
      const profileLabel =
        (variantTitleMatch?.[0] ? variantTitleMatch[0].replace(/\s+/g, ' ') : null) || entry.manufacturerVariantName;
      const count = entry.characters.size;
      const { characters, ...rest } = entry;
      return {
        ...rest,
        catalogMarkerCharacterCount: count,
        catalogTitle: `${profileLabel}${entry.manufacturerMarkerPack ? ` · ${entry.manufacturerMarkerPack}` : ''} · ${count} character choices`
      };
    });
  };

  const changePage = (sectionTitle, delta, totalItems) => {
    const maxPage = Math.max(0, Math.ceil(totalItems / ITEMS_PER_PAGE) - 1);
    setPageMap((prev) => {
      const curr = prev[sectionTitle] || 0;
      const next = Math.max(0, Math.min(maxPage, curr + delta));
      return { ...prev, [sectionTitle]: next };
    });
  };

  const BRAND_META_LOCAL = {
    lapp: {
      makeName: 'Lapp',
      title: 'LAPP INDIA',
      logoImg: '/assets/logos/lapp_clean.png',
      primaryColor: '#FF5900',
      categories: brandCategories?.lapp || lappCategories,
      catalogFileName: 'siddhi-kabel-lapp-pricelist.csv',
      statsIcon: <Factory className="w-6 h-6 text-[#FF5900]" />
    },
    eaton: {
      makeName: 'Eaton',
      title: 'EATON CORPORATION',
      logoImg: '/assets/logos/eaton_clean.png',
      primaryColor: '#0065B3',
      categories: brandCategories?.eaton || eatonCategories,
      catalogFileName: 'siddhi-kabel-eaton-pricelist.csv',
      statsIcon: <Globe className="w-8 h-8 text-[#0065B3]" />
    },
    partex: {
      makeName: 'Partex',
      title: 'PARTEX MARKING SYSTEMS',
      logoImg: '/assets/logos/partex_clean.png',
      primaryColor: '#475569',
      categories: brandCategories?.partex || partexCategories,
      catalogFileName: 'siddhi-kabel-partex-pricelist.csv',
      statsIcon: <Award className="w-8 h-8 text-slate-700" />
    },
    mennekes: {
      makeName: 'Mennekes',
      title: 'MENNEKES ELEKTROTECHNIK',
      logoImg: '/assets/logos/mennekes_clean.png',
      primaryColor: '#D71920',
      categories: brandCategories?.mennekes || mennekesCategories,
      catalogFileName: 'siddhi-kabel-mennekes-pricelist.csv',
      statsIcon: <Zap className="w-8 h-8 text-[#D71920]" />
    },
    allied: {
      makeName: 'Allied Products',
      title: 'SIDDHI ALLIED PRODUCTS & SERVICES',
      logoImg: '/assets/logos/allied_clean.png',
      primaryColor: '#7E22CE',
      categories: brandCategories?.allied || alliedCategories,
      catalogFileName: 'siddhi-kabel-allied-pricelist.csv',
      statsIcon: <Building2 className="w-8 h-8 text-[#7E22CE]" />
    }
  };

  const brand = BRAND_META_LOCAL[brandId] || BRAND_META_LOCAL.lapp;
  const categories = brand.categories || [];

  const brandProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.make.toLowerCase() === brand.makeName.toLowerCase() ||
          (brandId === 'allied' &&
            (p.make.toLowerCase().includes('allied') || p.make.toLowerCase().includes('siddhi')))
      ),
    [products, brand.makeName, brandId]
  );

  const isAllView = !activeCategory || activeCategory === 'all';
  const currentCategory = isAllView
    ? {
        id: 'all',
        name: 'All Products',
        title: `All ${brand.makeName} Products`,
        description: `Complete catalog of genuine ${brand.makeName} industrial products across all categories.`
      }
    : categories.find((c) => c.id === activeCategory) ||
      categories[0] || {
        id: 'all',
        name: 'All Products',
        title: `${brand.title} Products`,
        description: `Complete catalog of genuine ${brand.makeName} industrial products.`
      };

  const categoryProducts = useMemo(
    () => (isAllView ? brandProducts : brandProducts.filter((item) => doesProductMatchCategory(item, brandId, currentCategory))),
    [brandProducts, brandId, currentCategory, isAllView]
  );

  const sliceKey = isAllView ? 'makeGroup' : 'productGroup';
  const sliceCounts = {};
  categoryProducts.forEach((item) => {
    const key = item[sliceKey] || item.makeGroup;
    sliceCounts[key] = (sliceCounts[key] || 0) + 1;
  });

  const orderedSliceKeys = Object.keys(sliceCounts).sort((a, b) => {
    const ua = unitronicSortKey(a);
    const ub = unitronicSortKey(b);
    return ua !== ub ? ua - ub : 0;
  });

  const slicerItems =
    orderedSliceKeys.length > 1
      ? [
          { id: 'all', label: 'All', count: categoryProducts.length },
          ...orderedSliceKeys.map((k) => ({
            id: k,
            label: (brandId === 'mennekes' && mennekesOptionLabels[String(k).toLowerCase()]) || k,
            count: sliceCounts[k]
          }))
        ]
      : [];

  const { coreOptions, crossSectionOptions, sizeOptions, colourOptions, stockOptions } = useMemo(() => {
    const coreSet = new Set();
    const csSet = new Set();
    const sizeSet = new Set();
    const colourSet = new Set();
    const stockSet = new Set();

    categoryProducts.forEach((item) => {
      const c = extractCoreOption(item);
      if (c) coreSet.add(c);
      const cs = extractCrossSectionOption(item);
      if (cs) csSet.add(cs);
      const sz = extractSizeOptionLabel(item);
      if (sz) sizeSet.add(sz);
      const col = normalizeColourDisplay(item.colour);
      if (col) colourSet.add(col);
      if (item.stockStatus) stockSet.add(item.stockStatus);
    });

    return {
      coreOptions: Array.from(coreSet).sort((a, b) => (parseInt(a, 10) || 999) - (parseInt(b, 10) || 999)),
      crossSectionOptions: Array.from(csSet).sort((a, b) => (parseFloat(a) || 999) - (parseFloat(b) || 999)),
      sizeOptions: Array.from(sizeSet).slice(0, 18),
      colourOptions: Array.from(colourSet).sort(),
      stockOptions: Array.from(stockSet)
    };
  }, [categoryProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim();
    const list = categoryProducts.filter((item) => {
      const sliceOk = activeSlice === 'all' || (item[sliceKey] || item.makeGroup) === activeSlice;
      const queryOk = matchesEnhancedQuery(item, q);
      const coreOk = coreFilter === 'all' || extractCoreOption(item) === coreFilter;
      const csOk = crossSectionFilter === 'all' || extractCrossSectionOption(item) === crossSectionFilter;
      const sizeOk = sizeFilter === 'all' || extractSizeOptionLabel(item) === sizeFilter;
      const colourOk = colourFilter === 'all' || normalizeColourDisplay(item.colour) === colourFilter;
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
      return sliceOk && queryOk && coreOk && csOk && sizeOk && colourOk && stockOk && priceOk;
    });

    if (sortBy === 'name-asc') {
      return [...list].sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')));
    }
    if (sortBy === 'price-asc') {
      return [...list].sort(
        (a, b) => (isPriceOnRequest(a) ? Infinity : getNetPrice(a)) - (isPriceOnRequest(b) ? Infinity : getNetPrice(b))
      );
    }
    if (sortBy === 'price-desc') {
      return [...list].sort(
        (a, b) => (isPriceOnRequest(b) ? -1 : getNetPrice(b)) - (isPriceOnRequest(a) ? -1 : getNetPrice(a))
      );
    }
    if (sortBy === 'recent') {
      return [...list].sort((a, b) => Number(b.slNo || 0) - Number(a.slNo || 0));
    }
    if (q) {
      return [...list].sort((a, b) => scoreProductSearch(b, q) - scoreProductSearch(a, q));
    }
    return list;
  }, [
    categoryProducts,
    activeSlice,
    sliceKey,
    searchQuery,
    coreFilter,
    crossSectionFilter,
    sizeFilter,
    colourFilter,
    stockFilter,
    priceFilter,
    sortBy
  ]);

  let sections = [];
  if (searchQuery.trim() !== '' || sortBy !== 'relevance') {
    sections = [
      {
        title: searchQuery.trim() ? `Search Results for "${searchQuery}"` : `${currentCategory.title}`,
        subtitle: `${filteredProducts.length} matching products`,
        items: filteredProducts
      }
    ];
  } else if (isAllView) {
    const byMakeGroup = {};
    filteredProducts.forEach((item) => {
      const key = item.makeGroup;
      if (!byMakeGroup[key]) byMakeGroup[key] = [];
      byMakeGroup[key].push(item);
    });
    sections = [];
    Object.keys(byMakeGroup).forEach((mg) => {
      if (mg.toLowerCase() === 'cabinet single core') {
        const byProductGroup = {};
        byMakeGroup[mg].forEach((item) => {
          const pg = item.productGroup || mg;
          if (!byProductGroup[pg]) byProductGroup[pg] = [];
          byProductGroup[pg].push(item);
        });
        Object.keys(byProductGroup).forEach((pg) => {
          sections.push({
            title: pg,
            subtitle: lappSeriesSubtitles[pg] || `${byProductGroup[pg].length} verified products`,
            items: sortByColorThenSize(byProductGroup[pg]),
            targetCategoryId: 'cabinet-single-core',
            targetSlice: pg
          });
        });
      } else {
        sections.push({
          title: mg,
          subtitle: `${byMakeGroup[mg].length} verified products`,
          items: byMakeGroup[mg]
        });
      }
    });
  } else {
    const byProductGroup = {};
    filteredProducts.forEach((item) => {
      const key = item.productGroup || item.makeGroup;
      if (!byProductGroup[key]) byProductGroup[key] = [];
      byProductGroup[key].push(item);
    });
    sections = Object.keys(byProductGroup).map((pg) => {
      const isSingleCore =
        pg.toUpperCase().includes('UNIPLUS') ||
        (byProductGroup[pg][0]?.makeGroup || '').toLowerCase() === 'cabinet single core';
      return {
        title: pg,
        subtitle: lappSeriesSubtitles[pg] || `${byProductGroup[pg].length} items in ${pg} series`,
        items: isSingleCore ? sortByColorThenSize(byProductGroup[pg]) : byProductGroup[pg]
      };
    });
  }

  const showPowerControlView =
    brandId === 'lapp' &&
    ((!isAllView && currentCategory.id === 'power-and-control-cables') ||
      (isAllView && activeSlice.toLowerCase() === 'power and control cables'));

  const handleDownloadBrandPriceList = () => {
    const headers = ['Part No', 'Make', 'Category', 'Series', 'Description', 'Core', 'Cross Section', 'MOQ', 'UOM', 'List Price (INR)', 'Discount (%)', 'Stock Status'];
    const rows = brandProducts.map((p) => ({
      'Part No': p.partNo,
      Make: p.make,
      Category: p.makeGroup || '',
      Series: p.productGroup || '',
      Description: p.title || '',
      Core: p.core || '',
      'Cross Section': p.crossSection || '',
      MOQ: p.moq || 1,
      UOM: p.uom || 'M',
      'List Price (INR)': p.priceOnRequest ? 'Price on Request' : p.listPrice,
      'Discount (%)': p.discount || 0,
      'Stock Status': p.stockStatus || 'Ex-Stock'
    }));
    downloadCsv(brand.catalogFileName, rowsToCsv(headers, rows));
    onNotify?.(`Downloaded ${brand.makeName} Price Sheet (${rows.length} SKUs).`, 'success');
  };

  return (
    <div className="max-w-[1440px] mx-auto w-full py-4 px-3 md:px-5 space-y-4">
      {/* Brand Header Banner */}
      <div className="ecom-section bg-gradient-to-r from-[#f4f8ff] via-[#fbfcfe] to-[#fff5f6] bg-tech-grid relative overflow-hidden p-4 pt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[#d8e1f0]">
        <div
          className="absolute top-0 left-0 right-0 h-[3px]"
          style={{ backgroundColor: brand.primaryColor }}
        />
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="bg-white border border-[#e3e3e3] rounded-[6px] px-3 py-2 flex items-center justify-center shrink-0 h-12 shadow-2xs">
            <SmartImage
              src={brand.logoImg}
              alt={brand.makeName}
              className="h-6 sm:h-7 w-auto object-contain block mix-blend-multiply"
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-[17px] sm:text-[19px] font-bold text-[#3c3c3c] tracking-tight">
                {currentCategory.title}
              </h1>
              <span
                className="text-[10.5px] font-bold px-2 py-0.5 rounded-[3px] text-white shadow-2xs"
                style={{ backgroundColor: brand.primaryColor }}
              >
                {brandProducts.length} Genuine SKUs
              </span>
            </div>
            <p className="text-[12px] text-[#6f6f6f] mt-0.5 line-clamp-2">{currentCategory.description}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDownloadBrandPriceList}
          className="card-sheen inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-[4px] border border-[#e3e3e3] bg-white hover:border-[#d9232d] hover:-translate-y-0.5 hover:shadow-sm text-[12px] font-semibold text-[#3c3c3c] transition-all duration-200 cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-[#d9232d]" />
          <span>Download {brand.makeName} Price List</span>
        </button>
      </div>

      <div className="w-full flex flex-col lg:flex-row gap-4 items-start">
        {/* Mobile & Tablet Horizontal Category Pill Bar */}
        <div className="w-full lg:hidden ecom-section p-3 space-y-2 border border-[#efeff4]">
          <div className="flex items-center justify-between gap-2 px-1">
            <span className="text-[11px] font-bold text-[#3c3c3c] uppercase tracking-wider">
              {brand.makeName} Categories
            </span>
            <span className="text-[10.5px] font-medium text-[#6f6f6f]">
              {brandProducts.length} SKUs · Swipe →
            </span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => onSelectCategory(null)}
              className={`shrink-0 px-3 py-1.5 rounded-[4px] text-[12px] font-bold border transition-colors cursor-pointer ${
                isAllView ? 'text-white shadow-2xs' : 'bg-[#f9f9fb] text-[#3c3c3c] border-[#e3e3e3]'
              }`}
              style={isAllView ? { backgroundColor: brand.primaryColor, borderColor: brand.primaryColor } : {}}
            >
              All {brand.makeName}
            </button>
            {categories.map((cat) => {
              const active = !isAllView && activeCategory === cat.id;
              const catImg = cat.image || getCategoryThumbnail(brandId, cat.id);
              return (
                <button
                  key={`mob-${cat.id}`}
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className={`shrink-0 px-2.5 py-1 rounded-[4px] text-[12px] font-semibold border flex items-center gap-1.5 transition-colors cursor-pointer ${
                    active ? 'text-white font-bold shadow-2xs' : 'bg-white text-[#3c3c3c] border-[#e3e3e3]'
                  }`}
                  style={active ? { backgroundColor: brand.primaryColor, borderColor: brand.primaryColor } : {}}
                >
                  <SmartImage
                    src={catImg}
                    alt=""
                    className="w-5 h-5 rounded object-contain bg-white border border-[#efeff4] p-0.5 shrink-0"
                  />
                  <span className="whitespace-nowrap">{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Desktop Sticky Category Sidebar */}
        <aside className="hidden lg:block w-60 shrink-0 ecom-section p-4 space-y-3 lg:sticky lg:top-[78px] border border-[#efeff4]">
          <div className="space-y-3">
            <div
              className="border-b pb-2.5 flex items-center justify-between"
              style={{ borderBottomColor: `${brand.primaryColor}20` }}
            >
              <div>
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">Categories</h3>
                <p className="text-xs font-bold" style={{ color: brand.primaryColor }}>
                  {brand.makeName} Store
                </p>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-700">
                {brandProducts.length} Items
              </span>
            </div>

            <nav className="space-y-1">
              <button
                type="button"
                onClick={() => onSelectCategory(null)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-all duration-150 cursor-pointer ${
                  isAllView ? 'text-white shadow-2xs font-bold' : 'text-slate-700 hover:bg-slate-50'
                }`}
                style={isAllView ? { backgroundColor: brand.primaryColor } : {}}
              >
                <span>All {brand.makeName} Products</span>
                <ChevronRight className={`w-3.5 h-3.5 shrink-0 ml-1 ${isAllView ? 'text-white' : 'text-slate-400'}`} />
              </button>

              {categories.map((cat) => {
                const active = !isAllView && activeCategory === cat.id;
                const catImg = cat.image || getCategoryThumbnail(brandId, cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onSelectCategory(cat.id)}
                    className={`w-full text-left px-2.5 py-2 rounded-lg text-xs font-semibold flex items-center justify-between gap-2 transition-all duration-150 cursor-pointer ${
                      active ? 'text-white shadow-2xs font-bold' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                    style={active ? { backgroundColor: brand.primaryColor } : {}}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <SmartImage
                        src={catImg}
                        alt=""
                        className="w-6 h-6 rounded object-contain bg-white border border-slate-200/70 p-0.5 shrink-0"
                      />
                      <span className="truncate">{cat.name}</span>
                    </div>
                    <ChevronRight className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-white' : 'text-slate-400'}`} />
                  </button>
                );
              })}
            </nav>

            <div
              className="border rounded-xl p-3 text-center space-y-1.5 mt-3"
              style={{
                backgroundColor: `${brand.primaryColor}0D`,
                borderColor: `${brand.primaryColor}30`
              }}
            >
              <FileText className="w-5 h-5 mx-auto" style={{ color: brand.primaryColor }} />
              <p className="text-[11px] font-bold text-slate-800">{brand.makeName} Master Sheet</p>
              <button
                type="button"
                onClick={handleDownloadBrandPriceList}
                className="w-full text-center py-1.5 px-2 bg-white hover:bg-slate-50 border border-slate-300 rounded-md text-[10.5px] font-bold text-slate-700 shadow-2xs transition-colors cursor-pointer"
              >
                Export CSV Price List
              </button>
            </div>
          </div>
        </aside>

        <main className="w-full lg:w-auto flex-1 min-w-0 space-y-4">
          {showPowerControlView ? (
            <LappPowerControlCatalog
              products={brandProducts.filter((p) => (p.makeGroup || '').toLowerCase().includes('power'))}
              logoImg={brand.logoImg}
              initialSeries={activeSlice !== 'all' && activeSlice.toLowerCase() !== 'power and control cables' ? activeSlice : 'all'}
              onSelectProduct={onSelectProduct}
              onAddToCart={onAddToCart}
              wishlistIds={wishlistIds}
              onToggleWishlist={onToggleWishlist}
            />
          ) : (
            <>
              <FilterToolbar
                badge={brand.makeName}
                logoImg={brand.logoImg}
                title={currentCategory.title}
                subtitle={currentCategory.description}
                slicerLabel={brandId === 'mennekes' ? 'Product options' : 'Series'}
                accentColor={brand.primaryColor}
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
                coreOptions={coreOptions}
                crossSectionFilter={crossSectionFilter}
                setCrossSectionFilter={(v) => {
                  setCrossSectionFilter(v);
                  setPageMap({});
                }}
                crossSectionOptions={crossSectionOptions}
                sizeFilter={sizeFilter}
                setSizeFilter={(v) => {
                  setSizeFilter(v);
                  setPageMap({});
                }}
                sizeOptions={sizeOptions}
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
                totalShown={filteredProducts.length}
                totalCount={categoryProducts.length}
                onReset={() => {
                  setSearchQuery('');
                  setActiveSlice('all');
                  setCoreFilter('all');
                  setCrossSectionFilter('all');
                  setSizeFilter('all');
                  setColourFilter('all');
                  setPriceFilter('all');
                  setStockFilter('all');
                  setSortBy('relevance');
                  setPageMap({});
                }}
              />

              {sections.length > 0 ? (
                sections.map((section, sIdx) => {
                  const displayItems =
                    searchQuery.trim() === '' && sortBy === 'relevance'
                      ? groupPartexMarkers(section.items)
                      : section.items;
                  const isMarkerGrouped = displayItems.length !== section.items.length;
                  const sectionSubtitle = isMarkerGrouped
                    ? `${displayItems.length} product sheets · ${section.items.length} SKUs`
                    : section.subtitle;

                  let visibleItems = displayItems;
                  if (isAllView && searchQuery.trim() === '' && sortBy === 'relevance') {
                    const sorted = [...displayItems].sort(
                      (a, b) => unitronicSortKey(a.productGroup) - unitronicSortKey(b.productGroup)
                    );
                    const picked = [];
                    const seenGroups = new Set();
                    for (const entry of sorted) {
                      const pg = entry.productGroup || '';
                      if (!seenGroups.has(pg)) {
                        seenGroups.add(pg);
                        picked.push(entry);
                        if (picked.length >= 5) break;
                      }
                    }
                    if (picked.length < 5) {
                      for (const entry of sorted) {
                        if (!picked.includes(entry)) {
                          picked.push(entry);
                          if (picked.length >= 5) break;
                        }
                      }
                    }
                    visibleItems = picked;
                  } else {
                    const total = displayItems.length;
                    const maxPage = Math.max(0, Math.ceil(total / ITEMS_PER_PAGE) - 1);
                    const offset = Math.min(pageMap[section.title] || 0, maxPage) * ITEMS_PER_PAGE;
                    visibleItems = displayItems.slice(offset, offset + ITEMS_PER_PAGE);
                  }

                  const total = displayItems.length;
                  const maxPage = Math.max(0, Math.ceil(total / ITEMS_PER_PAGE) - 1);
                  const currentPage = Math.min(pageMap[section.title] || 0, maxPage);
                  const offsetStart = currentPage * ITEMS_PER_PAGE;

                  return (
                    <div key={sIdx} className="space-y-2.5">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 pb-1.5 pt-1 gap-2">
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-4 rounded-full" style={{ backgroundColor: brand.primaryColor }} />
                          <h3 className="text-sm font-black text-slate-900 tracking-tight">{section.title}</h3>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200 shrink-0">
                            {isAllView && searchQuery.trim() === '' && sortBy === 'relevance'
                              ? `${Math.min(5, total)} of ${total} ${isMarkerGrouped ? 'Product Sheets' : 'Products'}`
                              : `${offsetStart + 1}–${Math.min(offsetStart + ITEMS_PER_PAGE, total)} of ${total} ${
                                  isMarkerGrouped ? 'Product Sheets' : 'Items'
                                }`}
                          </span>
                        </div>

                        <div className="flex items-center gap-2.5">
                          {sectionSubtitle && (
                            <span className="text-[11.5px] font-semibold text-slate-500 hidden md:inline">
                              • {sectionSubtitle}
                            </span>
                          )}
                          {(!isAllView || searchQuery.trim() !== '' || sortBy !== 'relevance') && total > ITEMS_PER_PAGE && (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={currentPage === 0}
                                onClick={() => changePage(section.title, -1, total)}
                                className="w-7 h-7 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-[#C9252C] hover:text-white hover:border-[#C9252C] disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
                                title="Previous page"
                              >
                                <ChevronLeft className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                disabled={currentPage >= maxPage}
                                onClick={() => changePage(section.title, 1, total)}
                                className="w-7 h-7 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-[#C9252C] hover:text-white hover:border-[#C9252C] disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
                                title="Next page"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </button>
                            </div>
                          )}
                          {isAllView && searchQuery.trim() === '' && sortBy === 'relevance' && total > 5 && (
                            <button
                              type="button"
                              onClick={() => {
                                if (section.targetCategoryId) {
                                  if (section.targetSlice) pendingSliceRef.current = section.targetSlice;
                                  onSelectCategory(section.targetCategoryId);
                                  return;
                                }
                                const matchedCat = categories.find(
                                  (c) =>
                                    c.name.toLowerCase() === section.title.toLowerCase() ||
                                    c.id.toLowerCase() === section.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')
                                );
                                if (matchedCat) onSelectCategory(matchedCat.id);
                                else setActiveSlice(section.title);
                              }}
                              className="flex items-center gap-1.5 text-xs font-bold transition-all px-2.5 py-1 rounded-md cursor-pointer group shadow-2xs hover:opacity-90"
                              style={{ backgroundColor: `${brand.primaryColor}15`, color: brand.primaryColor }}
                              title={`View all ${total} ${section.title} products`}
                            >
                              <span>View More</span>
                              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                            </button>
                          )}
                        </div>
                      </div>

                      {viewMode === 'list' ? (
                        <div className="space-y-2.5">
                          {visibleItems.map((item) => (
                            <ProductCard
                              key={item.id}
                              product={item}
                              layout="list"
                              accentColor={brand.primaryColor}
                              isWishlisted={wishlistSet.has(item.partNo || item.id)}
                              onToggleWishlist={onToggleWishlist}
                              onSelectProduct={onSelectProduct}
                              onAddToCart={onAddToCart}
                            />
                          ))}
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-5 gap-2.5 sm:gap-3">
                          {visibleItems.map((item) => (
                            <ProductCard
                              key={item.id}
                              product={item}
                              layout="grid"
                              accentColor={brand.primaryColor}
                              isWishlisted={wishlistSet.has(item.partNo || item.id)}
                              onToggleWishlist={onToggleWishlist}
                              onSelectProduct={onSelectProduct}
                              onAddToCart={onAddToCart}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3">
                  <FileText className="w-10 h-10 text-slate-300 mx-auto" />
                  <h4 className="text-sm font-bold text-slate-800">
                    No matching products found in {currentCategory.name}
                  </h4>
                  <p className="text-xs text-slate-500">
                    Try clearing one or more filters or selecting another category from the sidebar.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveSlice('all');
                      setCoreFilter('all');
                      setCrossSectionFilter('all');
                      setSizeFilter('all');
                      setColourFilter('all');
                      setPriceFilter('all');
                      setStockFilter('all');
                    }}
                    className="px-4 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    Clear All Filters
                  </button>
                </div>
              )}

              {!isAllView && sections.length > 0 && (
                <TechnicalComparisonTable
                  categoryId={currentCategory.id}
                  categoryTitle={currentCategory.title}
                  productSections={sections}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
