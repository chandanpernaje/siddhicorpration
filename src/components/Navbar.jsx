import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Home,
  Info,
  ChevronDown,
  ArrowRight,
  LayoutGrid,
  ClipboardList,
  X,
  ShoppingCart,
  Heart,
  User,
  ShieldCheck,
  Phone
} from 'lucide-react';
import {
  BRAND_META,
  resolveBrandId,
  doesProductMatchCategory,
  getCategoryThumbnail
} from '../utils/productHelpers';
import SmartImage from './SmartImage';

const BRAND_ACCENTS = {
  lapp: { bar: 'bg-[#FF5900]', ring: 'ring-[#FF5900]/30', text: 'text-[#FF5900]', hoverBg: 'hover:bg-orange-50/70' },
  eaton: { bar: 'bg-[#0065B3]', ring: 'ring-[#0065B3]/30', text: 'text-[#0065B3]', hoverBg: 'hover:bg-blue-50/70' },
  partex: { bar: 'bg-slate-700', ring: 'ring-slate-400/40', text: 'text-slate-800', hoverBg: 'hover:bg-slate-100/80' },
  mennekes: { bar: 'bg-[#D71920]', ring: 'ring-[#D71920]/30', text: 'text-[#D71920]', hoverBg: 'hover:bg-rose-50/70' },
  allied: { bar: 'bg-[#7E22CE]', ring: 'ring-[#7E22CE]/30', text: 'text-[#7E22CE]', hoverBg: 'hover:bg-purple-50/70' }
};

export default function Navbar({
  activeTab,
  onSelectTab,
  onSelectCategory,
  brandCategories = {},
  products = [],
  currentAdmin,
  currentUser,
  cartCount = 0,
  wishlistCount = 0,
  mobileMenuOpen = false,
  onCloseMobileMenu,
  onOpenCart,
  onOpenWishlist,
  onOpenAuth,
  companyInfo = {}
}) {
  const [openMenuId, setOpenMenuId] = useState(null);
  const [expandedMobileBrand, setExpandedMobileBrand] = useState('lapp');
  const navRef = useRef(null);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenMenuId(null);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setOpenMenuId(null);
        onCloseMobileMenu?.();
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [onCloseMobileMenu]);

  const brandItems = useMemo(
    () => [
      { id: 'lapp', logoImg: '/assets/logos/lapp_clean.png', alt: 'LAPP', title: 'LAPP' },
      { id: 'eaton', logoImg: '/assets/logos/eaton_clean.png', alt: 'EATON', title: 'EATON' },
      { id: 'partex', logoImg: '/assets/logos/partex_clean.png', alt: 'PARTEX', title: 'PARTEX' },
      { id: 'mennekes', logoImg: '/assets/logos/mennekes_clean.png', alt: 'MENNEKES', title: 'MENNEKES' },
      {
        id: 'allied',
        alt: 'ALLIED',
        title: 'ALLIED SERVICES & INFRASTRUCTURE',
        customLogo: (
          <svg
            viewBox="0 0 165 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-[78px] shrink-0 xl:h-4.5 xl:w-[110px]"
            aria-label="ALLIED SERVICES"
          >
            <path d="M10 2L4 12h5.5L8 22l7.5-11H10l0-9z" fill="#7E22CE" />
            <text
              x="20"
              y="17"
              fill="#7E22CE"
              fontFamily="Roboto, system-ui, sans-serif"
              fontWeight="900"
              fontSize="13.5"
              letterSpacing="0.6"
            >
              ALLIED
            </text>
            <text
              x="76"
              y="17"
              fill="#334155"
              fontFamily="Roboto, system-ui, sans-serif"
              fontWeight="700"
              fontSize="12"
              letterSpacing="0.5"
            >
              SERVICES
            </text>
          </svg>
        )
      }
    ],
    []
  );

  const megaMenuData = useMemo(() => {
    const map = {};
    ['lapp', 'eaton', 'partex', 'mennekes', 'allied'].forEach((bId) => {
      const bProducts = products.filter((p) => resolveBrandId(p.make) === bId);
      const cats = (brandCategories?.[bId] || []).map((cat) => {
        const catProds = bProducts.filter((p) => doesProductMatchCategory(p, bId, cat));
        const seriesMap = new Map();
        catProds.forEach((p) => {
          const pg = p.productGroup;
          if (pg) {
            seriesMap.set(pg, (seriesMap.get(pg) || 0) + 1);
          }
        });
        const topSeries = Array.from(seriesMap.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 4)
          .map(([name, count]) => ({ name, count }));

        return {
          ...cat,
          skuCount: catProds.length || cat.productsCount || 0,
          thumb: cat.image || getCategoryThumbnail(bId, cat.id),
          topSeries
        };
      });
      map[bId] = {
        totalSkus: bProducts.length,
        categories: cats
      };
    });
    return map;
  }, [brandCategories, products]);

  const handleTabClick = (tabId) => {
    setOpenMenuId(null);
    onCloseMobileMenu?.();
    onSelectTab(tabId);
  };

  const handleCategoryPick = (brandId, categoryId, seriesName) => {
    setOpenMenuId(null);
    onCloseMobileMenu?.();
    if (onSelectCategory) {
      onSelectCategory(brandId, categoryId, seriesName);
    } else {
      onSelectTab(brandId);
    }
  };

  const renderBrandVisual = (item) =>
    item.customLogo ? (
      item.customLogo
    ) : (
      <SmartImage
        src={item.logoImg}
        alt={item.alt}
        className="h-4 w-auto max-w-[58px] sm:max-w-[74px] lg:max-w-[58px] xl:h-5 xl:max-w-[84px] object-contain block mix-blend-multiply"
      />
    );

  const activeBrandMega = openMenuId && openMenuId !== 'catalogue' ? BRAND_META[openMenuId] : null;
  const activeBrandMegaData = activeBrandMega ? megaMenuData[openMenuId] : null;

  return (
    <>
      <nav
        ref={navRef}
        aria-label="Main navigation"
        onMouseLeave={() => setOpenMenuId(null)}
        className="relative w-full bg-white border-b border-slate-200/90 shadow-[0_2px_10px_-3px_rgba(15,23,42,0.06)] z-30 no-print"
      >
        <div className="max-w-[1440px] mx-auto w-full px-3 sm:px-6 md:px-8 py-1.5">
          {/* Desktop Navigation Bar */}
          <div className="hidden lg:flex items-center justify-between gap-1.5 xl:gap-2 min-w-0">
            <div className="flex items-center gap-1 xl:gap-1.5 min-w-0">
              <button
                type="button"
                onClick={() => handleTabClick('home')}
                aria-current={activeTab === 'home' ? 'page' : undefined}
                className={`h-8 xl:h-9 px-2 xl:px-3 rounded-lg text-xs tracking-wide whitespace-nowrap transition-all duration-150 flex items-center gap-1 xl:gap-1.5 cursor-pointer select-none border shrink-0 ${
                  activeTab === 'home'
                    ? 'bg-[#C9252C] text-white border-[#C9252C] shadow-sm font-bold'
                    : 'bg-white text-slate-700 hover:text-[#C9252C] hover:bg-red-50/40 border-slate-200/90 hover:border-[#C9252C]/40 font-semibold'
                }`}
              >
                <Home className="w-3.5 h-3.5 shrink-0" />
                <span>Home</span>
              </button>

              <button
                type="button"
                onMouseEnter={() => setOpenMenuId('catalogue')}
                onClick={() => handleTabClick('catalogue')}
                aria-current={activeTab === 'catalogue' ? 'page' : undefined}
                aria-expanded={openMenuId === 'catalogue'}
                className={`h-8 xl:h-9 px-2 xl:px-3 rounded-lg text-xs tracking-wide whitespace-nowrap transition-all duration-150 flex items-center gap-1 xl:gap-1.5 cursor-pointer select-none border shrink-0 ${
                  activeTab === 'catalogue' || openMenuId === 'catalogue'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm font-bold'
                    : 'bg-slate-50 text-slate-800 hover:text-[#C9252C] hover:bg-red-50/40 border-slate-200 font-semibold'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
                <span>All Electricals</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-150 shrink-0 ${
                    openMenuId === 'catalogue' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <span className="h-5 w-px bg-slate-200 mx-0.5 shrink-0" aria-hidden="true" />

              <div className="flex items-center gap-0.5 xl:gap-1 bg-slate-50/90 border border-slate-200/80 rounded-xl p-0.5 xl:p-1 min-w-0">
                {brandItems.map((item) => {
                  const isActive = activeTab === item.id;
                  const isMenuOpen = openMenuId === item.id;
                  const accent = BRAND_ACCENTS[item.id] || BRAND_ACCENTS.lapp;

                  return (
                    <div
                      key={item.id}
                      className="relative group/nav shrink-0"
                      onMouseEnter={() => setOpenMenuId(item.id)}
                    >
                      <button
                        type="button"
                        onClick={() => handleTabClick(item.id)}
                        aria-label={item.title}
                        aria-current={isActive ? 'page' : undefined}
                        aria-haspopup="menu"
                        aria-expanded={isMenuOpen}
                        className={`relative h-7 xl:h-8 px-1.5 xl:px-2.5 rounded-lg text-xs whitespace-nowrap transition-all duration-150 flex items-center justify-center gap-0.5 xl:gap-1 cursor-pointer select-none focus:outline-hidden ${
                          isActive
                            ? `bg-white shadow-sm ring-1 ${accent.ring}`
                            : isMenuOpen
                              ? 'bg-white shadow-xs ring-1 ring-slate-200'
                              : 'bg-transparent hover:bg-white hover:shadow-2xs'
                        }`}
                        title={item.title}
                      >
                        {renderBrandVisual(item)}
                        <ChevronDown
                          className={`w-3 h-3 text-slate-400 transition-transform duration-150 shrink-0 ${
                            isMenuOpen ? 'rotate-180 text-slate-700' : 'group-hover/nav:text-slate-600'
                          }`}
                        />
                        <span
                          className={`pointer-events-none absolute left-2 right-2 bottom-0.5 h-[2px] rounded-full transition-transform duration-200 origin-center ${
                            accent.bar
                          } ${isActive || isMenuOpen ? 'scale-x-100' : 'scale-x-0 group-hover/nav:scale-x-100'}`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-1 xl:gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleTabClick('rfq')}
                aria-current={activeTab === 'rfq' ? 'page' : undefined}
                className={`h-8 xl:h-9 px-2 xl:px-3 rounded-lg text-xs tracking-wide whitespace-nowrap transition-all duration-150 flex items-center gap-1 xl:gap-1.5 cursor-pointer select-none border ${
                  activeTab === 'rfq'
                    ? 'bg-[#C9252C] text-white border-[#C9252C] shadow-sm font-bold'
                    : 'bg-white text-slate-700 hover:text-[#C9252C] hover:bg-red-50/40 border-slate-200/90 font-semibold'
                }`}
              >
                <ClipboardList className="w-3.5 h-3.5 shrink-0" />
                <span className="xl:hidden">RFQ</span>
                <span className="hidden xl:inline">Bulk RFQ</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabClick('about')}
                aria-current={activeTab === 'about' ? 'page' : undefined}
                className={`h-8 xl:h-9 px-2 xl:px-3 rounded-lg text-xs tracking-wide whitespace-nowrap transition-all duration-150 flex items-center gap-1 xl:gap-1.5 cursor-pointer select-none border ${
                  activeTab === 'about'
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm font-bold'
                    : 'bg-white text-slate-700 hover:text-slate-950 hover:bg-slate-50 border-slate-200/90 font-semibold'
                }`}
              >
                <Info className="w-3.5 h-3.5 shrink-0" />
                <span className="xl:hidden">About</span>
                <span className="hidden xl:inline">About Us</span>
              </button>

              {currentAdmin && (
                <button
                  type="button"
                  onClick={() => handleTabClick('admin')}
                  className="h-8 xl:h-9 px-2 xl:px-3 rounded-lg text-xs whitespace-nowrap transition-all duration-150 flex items-center gap-1 xl:gap-1.5 cursor-pointer select-none border font-bold bg-slate-100 text-slate-800 hover:bg-slate-200 border-slate-300 shadow-2xs"
                >
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span className="xl:hidden">Admin</span>
                  <span className="hidden xl:inline">Admin Portal</span>
                </button>
              )}
            </div>
          </div>

          {/* Tablet / Mobile Compact Brand Strip */}
          <div className="lg:hidden space-y-1.5 py-0.5">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => handleTabClick('home')}
                className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold border flex items-center gap-1 cursor-pointer ${
                  activeTab === 'home'
                    ? 'bg-[#C9252C] text-white border-[#C9252C]'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </button>
              <button
                type="button"
                onClick={() => handleTabClick('catalogue')}
                className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold border flex items-center gap-1 cursor-pointer ${
                  activeTab === 'catalogue'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-800 border-slate-200'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>All Electricals</span>
              </button>
              <button
                type="button"
                onClick={() => handleTabClick('rfq')}
                className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold border flex items-center gap-1 cursor-pointer ${
                  activeTab === 'rfq'
                    ? 'bg-[#C9252C] text-white border-[#C9252C]'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                <ClipboardList className="w-3.5 h-3.5" />
                <span>Bulk RFQ</span>
              </button>
              <button
                type="button"
                onClick={() => handleTabClick('about')}
                className={`shrink-0 px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold border flex items-center gap-1 cursor-pointer ${
                  activeTab === 'about'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200'
                }`}
              >
                <Info className="w-3.5 h-3.5" />
                <span>About</span>
              </button>
              {currentAdmin && (
                <button
                  type="button"
                  onClick={() => handleTabClick('admin')}
                  className="shrink-0 px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-bold border bg-slate-100 text-slate-800 border-slate-300 flex items-center gap-1 cursor-pointer"
                >
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
                  <span>Admin</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar sm:grid sm:grid-cols-5 sm:overflow-visible bg-slate-50/80 p-1 rounded-xl border border-slate-200/75">
              {brandItems.map((item) => {
                const isActive = activeTab === item.id;
                const accent = BRAND_ACCENTS[item.id] || BRAND_ACCENTS.lapp;

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTabClick(item.id)}
                    aria-label={item.title}
                    className={`shrink-0 sm:shrink min-h-8 sm:min-h-9 px-2.5 sm:px-2 py-1 relative rounded-lg transition-all duration-150 flex items-center justify-center cursor-pointer select-none border ${
                      isActive
                        ? `bg-white border-slate-300 ring-1 ${accent.ring} shadow-xs`
                        : 'bg-white/90 border-slate-200/80 hover:border-slate-300 hover:bg-white'
                    }`}
                  >
                    {renderBrandVisual(item)}
                    {isActive && (
                      <span
                        className={`pointer-events-none absolute left-2 right-2 bottom-0.5 h-[2px] rounded-full ${accent.bar}`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Full-Width Multi-Column Mega Menu: All Electricals */}
        {openMenuId === 'catalogue' && (
          <div className="hidden lg:block absolute left-0 right-0 top-full bg-white border-t border-slate-200 shadow-[0_18px_42px_-12px_rgba(15,23,42,0.22)] z-50 animate-fadeIn">
            <div className="max-w-[1440px] mx-auto px-6 md:px-8 py-5">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    Siddhi Kabel Complete Electrical &amp; Industrial Catalogue
                  </h3>
                  <p className="text-xs text-slate-500">
                    Browse {products.length.toLocaleString('en-IN')} genuine products across 5 authorized brands
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleTabClick('catalogue')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#C9252C] hover:bg-[#A31B21] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <span>Browse Full Product Catalogue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-5 gap-5">
                {['lapp', 'eaton', 'partex', 'mennekes', 'allied'].map((bId) => {
                  const bMeta = BRAND_META[bId];
                  const bData = megaMenuData[bId] || { totalSkus: 0, categories: [] };
                  return (
                    <div key={bId} className="bg-slate-50/75 border border-slate-200/80 rounded-xl p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between border-b border-slate-200/70 pb-2">
                        <button
                          type="button"
                          onClick={() => handleTabClick(bId)}
                          className="text-xs font-black tracking-wide hover:underline cursor-pointer"
                          style={{ color: bMeta.primaryColor }}
                        >
                          {bMeta.makeName}
                        </button>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                          {bData.totalSkus} SKUs
                        </span>
                      </div>
                      <ul className="space-y-1.5">
                        {bData.categories.map((cat) => (
                          <li key={cat.id}>
                            <button
                              type="button"
                              onClick={() => handleCategoryPick(bId, cat.id)}
                              className="w-full text-left text-xs font-medium text-slate-700 hover:text-[#C9252C] flex items-center justify-between gap-1.5 py-0.5 cursor-pointer group"
                            >
                              <span className="truncate group-hover:underline">{cat.name}</span>
                              <span className="text-[10px] text-slate-400 shrink-0">{cat.skuCount}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Full-Width Multi-Column Mega Menu: Brand Specific */}
        {activeBrandMega && activeBrandMegaData && (
          <div className="hidden lg:block absolute left-0 right-0 top-full bg-white border-t border-slate-200 shadow-[0_18px_42px_-12px_rgba(15,23,42,0.22)] z-50 animate-fadeIn">
            <div className="h-1 w-full" style={{ backgroundColor: activeBrandMega.primaryColor }} />
            <div className="max-w-[1440px] mx-auto px-6 md:px-8 py-5">
              <div className="grid grid-cols-12 gap-6 items-start">
                <div className="col-span-3 bg-slate-50 border border-slate-200/90 rounded-xl p-4 space-y-3">
                  <div className="bg-white border border-slate-200/80 rounded-lg p-2.5 flex items-center justify-center h-12">
                    <SmartImage
                      src={activeBrandMega.originalLogoImg || activeBrandMega.logoImg}
                      fallbackSrc={activeBrandMega.logoImg}
                      alt={activeBrandMega.makeName}
                      className="max-h-7 w-auto object-contain"
                    />
                  </div>
                  <div>
                    <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Authorized Partner</span>
                    </div>
                    <h4 className="text-sm font-black text-slate-900 mt-1">{activeBrandMega.title}</h4>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">{activeBrandMega.tagline}</p>
                  </div>
                  <div className="text-xs font-bold text-slate-700 bg-white border border-slate-200 rounded-lg px-3 py-2 flex items-center justify-between">
                    <span>Available SKUs</span>
                    <span className="font-mono" style={{ color: activeBrandMega.primaryColor }}>
                      {activeBrandMegaData.totalSkus}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTabClick(openMenuId)}
                    className="w-full py-2 px-3 rounded-lg text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs hover:opacity-95 cursor-pointer transition-opacity"
                    style={{ backgroundColor: activeBrandMega.primaryColor }}
                  >
                    <span>Explore All {activeBrandMega.makeName}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="col-span-9 grid grid-cols-2 xl:grid-cols-3 gap-4 max-h-[65vh] overflow-y-auto pr-1">
                  {activeBrandMegaData.categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="border border-slate-200/80 hover:border-slate-300 rounded-xl p-3 bg-white hover:bg-slate-50/60 transition-colors space-y-2"
                    >
                      <button
                        type="button"
                        onClick={() => handleCategoryPick(openMenuId, cat.id)}
                        className="w-full text-left flex items-center gap-2.5 group cursor-pointer"
                      >
                        <SmartImage
                          src={cat.thumb}
                          alt={cat.name}
                          className="w-11 h-11 rounded-lg border border-slate-200 bg-white object-contain p-1 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-extrabold text-slate-900 group-hover:text-[#C9252C] transition-colors truncate">
                            {cat.name}
                          </div>
                          <div className="text-[10.5px] text-slate-500 font-medium">
                            {cat.skuCount} product{cat.skuCount === 1 ? '' : 's'}
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#C9252C] shrink-0" />
                      </button>

                      {cat.topSeries.length > 0 && (
                        <div className="pt-1.5 border-t border-slate-100 flex flex-wrap gap-1">
                          {cat.topSeries.map((ser) => (
                            <button
                              key={ser.name}
                              type="button"
                              onClick={() => handleCategoryPick(openMenuId, cat.id, ser.name)}
                              className="text-[10.5px] font-medium px-2 py-0.5 rounded bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-[#C9252C] transition-colors cursor-pointer truncate max-w-[180px]"
                              title={`${ser.name} (${ser.count})`}
                            >
                              {ser.name}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Slide-out Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={onCloseMobileMenu} />
          <aside className="relative w-[310px] max-w-[86vw] bg-white h-full overflow-y-auto shadow-2xl flex flex-col z-10 animate-fadeIn">
            <div className="bg-[#C9252C] text-white px-4 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold truncate">
                    {currentAdmin
                      ? currentAdmin.name
                      : currentUser
                        ? currentUser.companyName
                        : 'Siddhi Kabel B2B'}
                  </div>
                  {currentUser ? (
                    <div className="text-[11px] text-red-100 font-mono">{currentUser.id}</div>
                  ) : currentAdmin ? (
                    <div className="text-[11px] text-red-100">Staff Administrator</div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onCloseMobileMenu?.();
                        onOpenAuth?.('customer');
                      }}
                      className="text-xs underline text-white/95 font-semibold cursor-pointer"
                    >
                      Login / Register Company
                    </button>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseMobileMenu}
                className="p-1.5 rounded-lg text-white hover:bg-white/15 cursor-pointer"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 border-b border-slate-100 grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  onCloseMobileMenu?.();
                  onOpenCart?.();
                }}
                className="flex items-center justify-between p-2.5 bg-[#FAF3EB] rounded-xl border border-[#E8DAC8] font-bold text-slate-900 cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <ShoppingCart className="w-3.5 h-3.5 text-[#C9252C]" /> Quotation
                </span>
                <span className="bg-[#C9252C] text-white text-[10px] px-1.5 py-0.5 rounded-full">
                  {cartCount}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onCloseMobileMenu?.();
                  onOpenWishlist?.();
                }}
                className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200 font-bold text-slate-900 cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-[#C9252C]" /> Wishlist
                </span>
                <span className="bg-slate-800 text-white text-[10px] px-1.5 py-0.5 rounded-full">
                  {wishlistCount}
                </span>
              </button>
            </div>

            <div className="p-3 flex-1 space-y-3">
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => handleTabClick('catalogue')}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <LayoutGrid className="w-4 h-4" />
                    Browse All Products
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleTabClick('rfq')}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-red-50 text-[#C9252C] border border-red-200 text-xs font-bold cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <ClipboardList className="w-4 h-4" />
                    Request Bulk Quotation (RFQ)
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-1 mb-2">
                  Authorized Brands &amp; Categories
                </div>
                <div className="space-y-1.5">
                  {['lapp', 'eaton', 'partex', 'mennekes', 'allied'].map((bId) => {
                    const bMeta = BRAND_META[bId];
                    const cats = brandCategories?.[bId] || [];
                    const isExpanded = expandedMobileBrand === bId;
                    return (
                      <div key={bId} className="border border-slate-200 rounded-xl overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setExpandedMobileBrand(isExpanded ? null : bId)}
                          className="w-full px-3 py-2.5 bg-slate-50 flex items-center justify-between text-xs font-extrabold text-slate-900 cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full"
                              style={{ backgroundColor: bMeta.primaryColor }}
                            />
                            {bMeta.makeName}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-slate-500 transition-transform ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                          />
                        </button>
                        {isExpanded && (
                          <div className="divide-y divide-slate-100 bg-white">
                            <button
                              type="button"
                              onClick={() => handleTabClick(bId)}
                              className="w-full text-left px-3 py-2 text-xs font-bold text-[#C9252C] hover:bg-red-50/40 cursor-pointer"
                            >
                              All {bMeta.makeName} Products →
                            </button>
                            {cats.map((cat) => (
                              <button
                                key={cat.id}
                                type="button"
                                onClick={() => handleCategoryPick(bId, cat.id)}
                                className="w-full text-left px-3 py-2 text-xs text-slate-700 hover:bg-slate-50 cursor-pointer"
                              >
                                {cat.name}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-3 space-y-1 text-xs">
                <button
                  type="button"
                  onClick={() => handleTabClick('about')}
                  className="w-full text-left px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-50 font-semibold cursor-pointer"
                >
                  About Siddhi Kabel
                </button>
                {currentAdmin && (
                  <button
                    type="button"
                    onClick={() => handleTabClick('admin')}
                    className="w-full text-left px-3 py-2 rounded-lg text-slate-900 bg-slate-100 font-bold flex items-center gap-2 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Admin Portal
                  </button>
                )}
                <a
                  href={`https://wa.me/91${companyInfo?.phones?.[0] || '9886058511'}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-3 py-2 rounded-lg text-emerald-700 bg-emerald-50 font-bold"
                >
                  <Phone className="w-4 h-4" />
                  WhatsApp Sales: +91 {companyInfo?.phones?.[0] || '9886058511'}
                </a>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
