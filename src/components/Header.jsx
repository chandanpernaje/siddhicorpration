import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Clock,
  Phone,
  X,
  Search,
  ShieldCheck,
  ChevronDown,
  ChevronRight,
  LogOut,
  FileText,
  User,
  Heart,
  ShoppingCart,
  Menu,
  ClipboardList,
  ArrowRight,
  Layers
} from 'lucide-react';
import { companyInfo as defaultCompanyInfo, initialBrandCategories } from '../data/brandCategories';
import { formatINR } from '../utils/formatters';
import {
  BRAND_META,
  resolveBrandId,
  resolveProductImage,
  getNetPrice,
  isPriceOnRequest,
  matchesEnhancedQuery,
  scoreProductSearch
} from '../utils/productHelpers';
import SmartImage from './SmartImage';

const POPULAR_ELECTRICAL_SEARCHES = [
  'ÖLFLEX CLASSIC 110',
  'UNITRONIC LiYCY',
  'SKINTOP ST-M',
  'SILVYN RILL',
  'DILM Contactor',
  'Bussmann Fuse',
  'Partex Markers',
  'Mennekes 16A',
  'Armoured Cable'
];

export default function Header({
  cartCount = 0,
  cartTotal = 0,
  wishlistCount = 0,
  onOpenCart,
  onOpenWishlist,
  onOpenRfq,
  onOpenAccount,
  onOpenAuth,
  onOpenAdmin,
  onOpenMobileMenu,
  currentUser,
  currentAdmin,
  onLogout,
  searchQuery,
  setSearchQuery,
  onSubmitSearch,
  selectedCategory,
  setSelectedCategory,
  onSelectBrandCategory,
  onSelectProduct,
  products = [],
  brandCategories = initialBrandCategories,
  companyInfo = defaultCompanyInfo
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [cartPulse, setCartPulse] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const saved = localStorage.getItem('skc_recent_searches');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const desktopInputRef = useRef(null);
  const mobileInputRef = useRef(null);
  const searchContainerDesktopRef = useRef(null);
  const searchContainerMobileRef = useRef(null);
  const accountMenuRef = useRef(null);
  const prevCartRef = useRef({ count: cartCount, total: cartTotal });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      const inDesktopSearch = searchContainerDesktopRef.current?.contains(e.target);
      const inMobileSearch = searchContainerMobileRef.current?.contains(e.target);
      if (!inDesktopSearch && !inMobileSearch) {
        setSearchFocused(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    if (prevCartRef.current.count !== cartCount || prevCartRef.current.total !== cartTotal) {
      setCartPulse(true);
      prevCartRef.current = { count: cartCount, total: cartTotal };
      const timer = setTimeout(() => setCartPulse(false), 650);
      return () => clearTimeout(timer);
    }
  }, [cartCount, cartTotal]);

  const scopeBrandFilter =
    selectedCategory && !['all', 'home', 'catalogue', 'about', 'wishlist', 'rfq', 'account'].includes(selectedCategory)
      ? selectedCategory
      : 'all';

  const suggestions = useMemo(() => {
    const q = (searchQuery || '').trim();
    if (q.length < 1 || !Array.isArray(products) || products.length === 0) {
      return { products: [], totalMatches: 0, categories: [], brands: [], groups: [] };
    }
    const qLower = q.toLowerCase();

    const matchingBrands = Object.values(BRAND_META).filter(
      (b) => b.makeName.toLowerCase().includes(qLower) || b.shortName.toLowerCase().includes(qLower) || b.tagline.toLowerCase().includes(qLower)
    );

    const matchingCategories = [];
    Object.entries(brandCategories || initialBrandCategories).forEach(([bKey, list]) => {
      if (scopeBrandFilter !== 'all' && scopeBrandFilter !== bKey) return;
      (list || []).forEach((cat) => {
        if (
          cat.name.toLowerCase().includes(qLower) ||
          (cat.title && cat.title.toLowerCase().includes(qLower))
        ) {
          matchingCategories.push({
            brandId: bKey,
            brandName: BRAND_META[bKey]?.makeName || bKey,
            ...cat
          });
        }
      });
    });

    const matchedAll = products.filter((item) => {
      if (scopeBrandFilter !== 'all' && resolveBrandId(item.make) !== scopeBrandFilter) {
        return false;
      }
      return matchesEnhancedQuery(item, q);
    });

    const ranked = [...matchedAll]
      .sort((a, b) => scoreProductSearch(b, q) - scoreProductSearch(a, q))
      .slice(0, 6);

    const groupSet = new Map();
    for (const item of matchedAll) {
      if (item.productGroup && item.productGroup.toLowerCase().includes(qLower) && !groupSet.has(item.productGroup)) {
        groupSet.set(item.productGroup, {
          name: item.productGroup,
          brandId: resolveBrandId(item.make),
          make: item.make
        });
        if (groupSet.size >= 4) break;
      }
    }

    return {
      products: ranked,
      totalMatches: matchedAll.length,
      categories: matchingCategories.slice(0, 4),
      brands: matchingBrands.slice(0, 3),
      groups: Array.from(groupSet.values())
    };
  }, [searchQuery, scopeBrandFilter, products, brandCategories]);

  const persistRecentSearch = (term) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...recentSearches.filter((r) => r.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
    setRecentSearches(next);
    try {
      localStorage.setItem('skc_recent_searches', JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const triggerFullSearch = (termOverride) => {
    const finalQuery = (termOverride ?? searchQuery ?? '').trim();
    setSearchFocused(false);
    if (termOverride !== undefined) {
      setSearchQuery(finalQuery);
    }
    if (finalQuery) {
      persistRecentSearch(finalQuery);
    }
    if (onSubmitSearch) {
      onSubmitSearch(finalQuery, scopeBrandFilter);
    }
  };

  const handlePickResult = (item) => {
    setSearchFocused(false);
    if (searchQuery.trim()) persistRecentSearch(searchQuery.trim());
    if (onSelectProduct) onSelectProduct(item);
  };

  const renderSuggestionsDropdown = (isMobile = false) => {
    if (!searchFocused) return null;
    const trimmed = (searchQuery || '').trim();

    return (
      <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-[0_14px_38px_-10px_rgba(15,23,42,0.22)] z-50 overflow-hidden animate-fadeIn max-h-[470px] overflow-y-auto">
        {!trimmed ? (
          <div className="p-4 space-y-4">
            {recentSearches.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Recent Searches
                  </span>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setRecentSearches([]);
                      localStorage.removeItem('skc_recent_searches');
                    }}
                    className="text-[11px] font-bold text-[#C9252C] hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {recentSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        triggerFullSearch(term);
                      }}
                      className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-slate-50 hover:bg-red-50 text-slate-700 hover:text-[#C9252C] border border-slate-200 rounded-lg cursor-pointer transition-colors"
                    >
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{term}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                Popular Electrical &amp; Cable Searches
              </div>
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_ELECTRICAL_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      triggerFullSearch(term);
                    }}
                    className="px-2.5 py-1 text-xs font-medium bg-slate-100/90 hover:bg-red-50 hover:text-[#C9252C] text-slate-700 rounded-lg transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {suggestions.brands.length > 0 && (
              <div className="p-3 bg-slate-50/50">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5 px-1">
                  Authorized Brands
                </div>
                <div className="flex flex-wrap gap-1.5 px-1">
                  {suggestions.brands.map((br) => (
                    <button
                      key={br.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setSearchFocused(false);
                        setSelectedCategory(br.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold bg-white border border-slate-200 hover:border-[#C9252C] hover:text-[#C9252C] rounded-lg cursor-pointer transition-colors"
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: br.primaryColor }}
                      />
                      <span>{br.makeName} Store</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {suggestions.categories.length > 0 && (
              <div className="p-2.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 px-1.5">
                  Matching Categories
                </div>
                {suggestions.categories.map((cat) => (
                  <button
                    key={`${cat.brandId}-${cat.id}`}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setSearchFocused(false);
                      onSelectBrandCategory?.(cat.brandId, cat.id);
                    }}
                    className="w-full flex items-center justify-between px-2 py-1.5 text-xs hover:bg-slate-50 rounded-lg text-slate-700 cursor-pointer"
                  >
                    <span>
                      <strong className="text-slate-900">{cat.name}</strong>{' '}
                      <span className="text-slate-400">in {cat.brandName}</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                ))}
              </div>
            )}

            {suggestions.groups.length > 0 && (
              <div className="p-2.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1 px-1.5">
                  Product Series
                </div>
                <div className="flex flex-wrap gap-1.5 px-1.5">
                  {suggestions.groups.map((grp) => (
                    <button
                      key={grp.name}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        triggerFullSearch(grp.name);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold bg-slate-50 hover:bg-red-50 text-slate-700 hover:text-[#C9252C] border border-slate-200 rounded-md cursor-pointer"
                    >
                      <Layers className="w-3 h-3 text-slate-400" />
                      <span>{grp.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="p-2.5">
              <div className="flex items-center justify-between px-1.5 mb-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Matching Products ({suggestions.totalMatches})
                </span>
                {suggestions.totalMatches > 0 && (
                  <span className="text-[10px] text-slate-400">Press Enter for all results</span>
                )}
              </div>

              {suggestions.products.length > 0 ? (
                <div className="divide-y divide-slate-100">
                  {suggestions.products.map((item) => {
                    const por = isPriceOnRequest(item);
                    const net = getNetPrice(item);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handlePickResult(item);
                        }}
                        className={`w-full text-left hover:bg-slate-50 flex items-center gap-3 rounded-lg transition-colors cursor-pointer ${
                          isMobile ? 'px-2 py-2.5' : 'px-2.5 py-2'
                        }`}
                      >
                        <SmartImage
                          src={resolveProductImage(item)}
                          fallbackSrc={item.imageSource}
                          alt={item.title}
                          className="w-10 h-10 object-contain rounded-lg border border-slate-100 bg-white p-0.5 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                              {item.make}
                            </span>
                            <span className="text-[11px] font-mono font-bold text-slate-500">
                              #{item.partNo}
                            </span>
                            {item.stockStatus && (
                              <span className="text-[9.5px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                                {item.stockStatus}
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-bold text-slate-900 truncate mt-0.5">{item.title}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-xs font-black text-[#C9252C] font-mono block">
                            {por ? 'POR' : formatINR(net)}
                          </span>
                          {!por && (
                            <span className="text-[10px] text-slate-400">/{item.uom || 'M'}</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="px-2 py-4 text-center space-y-2">
                  <p className="text-xs text-slate-600 font-medium">
                    No direct matches found for &quot;{searchQuery}&quot;.
                  </p>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setSearchQuery('');
                    }}
                    className="text-xs font-bold text-[#C9252C] hover:underline cursor-pointer"
                  >
                    Clear search query
                  </button>
                </div>
              )}

              {suggestions.totalMatches > 0 && (
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    triggerFullSearch();
                  }}
                  className="w-full mt-2 py-2 px-3 text-xs font-bold text-[#C9252C] bg-red-50/70 hover:bg-red-50 border border-red-200/70 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>
                    View all {suggestions.totalMatches} result{suggestions.totalMatches === 1 ? '' : 's'} for &quot;
                    {trimmed}&quot;
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const primaryPhone = companyInfo?.phones?.[0] || '9886058511';
  const primaryEmail = companyInfo?.emails?.[0] || 'sales@siddhikabel.com';

  return (
    <header className="w-full bg-white border-b border-slate-200 sticky top-0 z-40 shadow-[0_1px_6px_rgba(15,23,42,0.06)] transition-all duration-200 no-print">
      <div
        className={`hidden sm:block bg-[#F7F8FA] text-slate-600 border-b border-slate-200/80 text-[11px] px-3 sm:px-6 md:px-8 overflow-hidden transition-all duration-200 ${
          scrolled ? 'max-h-0 py-0 opacity-0 border-b-0' : 'max-h-12 py-1.5 opacity-100'
        }`}
      >
        <div className="max-w-[1440px] mx-auto w-full flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-3 text-slate-600">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-slate-500 shrink-0" />
              <span>
                Mon–Fri: {companyInfo.hours?.monFri || '9:30 am to 6:30 pm'} · Sat:{' '}
                {companyInfo.hours?.sat || '9:30 am to 5:00 pm'}
              </span>
            </span>
            <span className="hidden lg:inline text-slate-300">|</span>
            <span className="hidden lg:inline font-semibold text-slate-700">
              Authorized Stockist: LAPP · EATON · PARTEX · MENNEKES
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenRfq}
              className="text-slate-700 hover:text-[#C9252C] transition-colors font-semibold cursor-pointer"
            >
              Bulk RFQ
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={onOpenCart}
              className="text-slate-600 hover:text-[#C9252C] transition-colors font-medium cursor-pointer"
            >
              Active Quotation
            </button>
            <span className="text-slate-300">|</span>
            <a
              href={`mailto:${primaryEmail}`}
              className="text-slate-600 hover:text-[#C9252C] transition-colors font-medium"
            >
              Help Desk
            </a>
            <span className="text-slate-300">|</span>
            <a
              href={`https://wa.me/91${primaryPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-slate-700 hover:text-emerald-700 font-semibold transition-colors"
            >
              <Phone className="w-3 h-3 text-emerald-600" />
              <span>+91 {primaryPhone}</span>
            </a>
          </div>
        </div>
      </div>

      <div className={`max-w-[1440px] mx-auto w-full px-3 sm:px-6 md:px-8 transition-all duration-200 ${scrolled ? 'py-1.5' : 'py-2.5'}`}>
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenMobileMenu}
              className="lg:hidden p-1.5 -ml-1 rounded-lg text-slate-700 hover:bg-slate-100 hover:text-[#C9252C] transition-colors cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setSelectedCategory('home')}
              className="flex items-center focus:outline-hidden cursor-pointer"
              title="Siddhi Kabel Corporation Pvt Ltd - Home"
            >
              <SmartImage
                src="/assets/siddhi_logo.png"
                alt="Siddhi Kabel Corporation Private Limited"
                className={`w-auto object-contain block transition-all duration-200 ${
                  scrolled ? 'h-8 sm:h-9' : 'h-8 sm:h-11'
                }`}
              />
            </button>
          </div>

          <div ref={searchContainerDesktopRef} className="hidden md:flex flex-1 max-w-2xl mx-2 lg:mx-4 relative">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                triggerFullSearch();
              }}
              className="w-full h-11 flex items-center border border-slate-300 bg-[#F3F4F6]/90 hover:bg-white hover:border-slate-400 focus-within:bg-white focus-within:border-[#C9252C] focus-within:ring-2 focus-within:ring-[#C9252C]/15 rounded-lg overflow-hidden shadow-2xs transition-all duration-150"
            >
              <select
                value={scopeBrandFilter}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedCategory(val);
                  if (['lapp', 'eaton', 'partex', 'mennekes', 'allied'].includes(val)) {
                    // Keep user on search or navigate when selecting brand scope
                  }
                }}
                aria-label="Filter search by brand"
                className="h-full max-w-[118px] lg:max-w-[155px] truncate text-xs text-slate-700 bg-slate-100/80 hover:bg-slate-200/60 px-2.5 lg:px-3 border-r border-slate-200 focus:outline-hidden cursor-pointer font-semibold transition-colors shrink-0"
              >
                <option value="all">All Brands</option>
                <option value="lapp">LAPP Cables</option>
                <option value="eaton">Eaton Switchgear</option>
                <option value="partex">Partex Marking</option>
                <option value="mennekes">Mennekes Plugs</option>
                <option value="allied">Allied Products</option>
              </select>

              <input
                ref={desktopInputRef}
                type="text"
                placeholder="Search cables, part no (e.g. 1119404, 4G2.5, DILM32), switchgear, plugs..."
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setSearchFocused(false);
                }}
                aria-label="Search products"
                className="w-full px-3.5 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden bg-transparent"
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    desktopInputRef.current?.focus();
                  }}
                  className="p-1.5 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              <button
                type="submit"
                className="h-full bg-[#C9252C] hover:bg-[#A31B21] text-white px-4 lg:px-5 transition-colors flex items-center justify-center gap-1.5 cursor-pointer shrink-0 font-bold text-xs"
                aria-label="Search catalog"
              >
                <Search className="w-4 h-4" />
                <span className="hidden xl:inline">Search</span>
              </button>
            </form>
            {renderSuggestionsDropdown(false)}
          </div>

          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenRfq}
              className="hidden xl:flex items-center gap-1.5 h-10 px-3 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-[#C9252C]/40 text-slate-700 hover:text-[#C9252C] text-xs font-bold transition-colors cursor-pointer"
              title="Submit Bulk Enquiry / Request for Quotation"
            >
              <ClipboardList className="w-4 h-4 text-[#C9252C]" />
              <span>Bulk RFQ</span>
            </button>

            <div ref={accountMenuRef} className="relative">
              {currentAdmin ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-2 text-left p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center text-xs shadow-2xs">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div className="hidden lg:flex flex-col">
                      <span className="text-xs font-bold text-slate-900 leading-tight max-w-[120px] truncate">
                        {currentAdmin.name}
                      </span>
                      <span className="text-[10px] font-bold text-slate-500 leading-none">Staff Account</span>
                    </div>
                    <ChevronDown className="hidden sm:block w-3.5 h-3.5 text-slate-500" />
                  </button>
                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-fadeIn">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <p className="text-xs font-bold text-slate-900">{currentAdmin.name}</p>
                        <p className="text-[11px] text-slate-500">{currentAdmin.email}</p>
                        <span className="inline-block mt-1 px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[10px] font-semibold rounded uppercase">
                          {currentAdmin.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setDropdownOpen(false);
                          onOpenAdmin?.();
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-semibold cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#C9252C]" />
                        Open Admin Portal
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDropdownOpen(false);
                          onOpenWishlist?.();
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5 text-slate-500" />
                        Saved Wishlist ({wishlistCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDropdownOpen(false);
                          onLogout();
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 font-medium cursor-pointer border-t border-slate-100 mt-1"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : currentUser ? (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setDropdownOpen(!dropdownOpen)}
                    className="flex items-center gap-2 text-left p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <div className="w-8 h-8 rounded-full bg-red-100 text-[#C9252C] font-bold flex items-center justify-center text-xs">
                      {currentUser.companyName ? currentUser.companyName.charAt(0) : 'C'}
                    </div>
                    <div className="hidden lg:flex flex-col">
                      <span className="text-xs font-bold text-slate-900 leading-tight max-w-[125px] truncate">
                        {currentUser.companyName}
                      </span>
                      <span className="text-[10px] font-bold text-[#C9252C] leading-none">{currentUser.id}</span>
                    </div>
                    <ChevronDown className="hidden sm:block w-3.5 h-3.5 text-slate-500" />
                  </button>
                  {dropdownOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-50 animate-fadeIn">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <p className="text-xs font-bold text-slate-800">{currentUser.companyName}</p>
                        <p className="text-[11px] text-slate-500">{currentUser.email}</p>
                        <span className="inline-block mt-1 px-1.5 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-semibold rounded">
                          ID: {currentUser.id}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setDropdownOpen(false);
                          onOpenAccount?.();
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium cursor-pointer"
                      >
                        <User className="w-3.5 h-3.5 text-slate-500" />
                        My Account &amp; History
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDropdownOpen(false);
                          onOpenCart();
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#C9252C]" />
                        Active Quotation ({cartCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDropdownOpen(false);
                          onOpenWishlist?.();
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5 text-[#C9252C]" />
                        Saved Wishlist ({wishlistCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDropdownOpen(false);
                          onOpenRfq?.();
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 flex items-center gap-2 font-medium cursor-pointer"
                      >
                        <ClipboardList className="w-3.5 h-3.5 text-slate-500" />
                        Bulk Enquiry (RFQ)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDropdownOpen(false);
                          onLogout();
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center gap-2 font-medium cursor-pointer border-t border-slate-100 mt-1"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenAuth('customer')}
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-50 transition-colors group cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full border border-slate-300 flex items-center justify-center text-slate-600 group-hover:border-[#C9252C] group-hover:text-[#C9252C]">
                    <User className="w-4 h-4" />
                  </div>
                  <div className="hidden lg:flex flex-col text-left">
                    <span className="text-[10px] text-slate-500 leading-tight">Login / Signup</span>
                    <span className="text-xs font-bold text-slate-900 leading-tight">My Account</span>
                  </div>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenWishlist}
              className="relative flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl border border-slate-200 text-slate-700 hover:text-[#C9252C] hover:border-[#C9252C]/40 hover:bg-red-50/40 transition-colors cursor-pointer"
              title={`Wishlist (${wishlistCount})`}
              aria-label="Open Wishlist"
            >
              <Heart className={`w-4 h-4 ${wishlistCount > 0 ? 'text-[#C9252C]' : ''}`} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-slate-900 text-white text-[10px] font-bold min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center ring-2 ring-white">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              className={`flex h-9 sm:h-11 w-9 sm:w-auto items-center justify-center sm:justify-start border text-slate-900 px-0 sm:px-3.5 py-1.5 rounded-xl transition-all duration-300 shadow-2xs hover:shadow-xs group cursor-pointer ${
                cartPulse
                  ? 'scale-105 bg-red-50 border-[#C9252C] ring-4 ring-[#C9252C]/15'
                  : 'bg-[#FAF3EB] hover:bg-[#F3E7D8] border-[#E8DAC8]'
              }`}
              title="View Quotation Cart"
              aria-label="Open Quotation Cart"
            >
              <div className="relative flex items-center justify-center w-8 h-8 sm:mr-2 shrink-0">
                <ShoppingCart
                  className={`w-5 h-5 text-[#C9252C] transition-transform duration-300 ${
                    cartPulse ? 'scale-110' : ''
                  }`}
                />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -left-1 bg-[#C9252C] text-white text-[10px] font-bold h-4 min-w-[16px] px-1 rounded-full flex items-center justify-center ring-2 ring-[#FAF3EB] shadow-2xs">
                    {cartCount}
                  </span>
                )}
              </div>
              <div className="hidden sm:flex flex-col text-left justify-center">
                <span className="text-[10px] font-bold text-[#8C4A1A] uppercase tracking-wider leading-none">
                  QUOTATION
                </span>
                <span className="text-xs font-bold text-slate-900 leading-tight mt-0.5 tabular-nums">
                  {formatINR(cartTotal)}
                </span>
              </div>
            </button>
          </div>
        </div>

        <div ref={searchContainerMobileRef} className="md:hidden mt-2 relative">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              triggerFullSearch();
            }}
            className="flex items-center border border-slate-300 focus-within:border-[#C9252C] rounded-lg overflow-hidden bg-white"
          >
            <input
              ref={mobileInputRef}
              type="text"
              placeholder="Search products, part no., brand..."
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSearchFocused(true);
              }}
              aria-label="Search products"
              className="w-full h-10 px-3 text-sm focus:outline-hidden"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="p-2 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              type="submit"
              aria-label="Search products"
              className="h-10 w-11 shrink-0 bg-[#C9252C] hover:bg-[#A31B21] text-white flex items-center justify-center"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
          {renderSuggestionsDropdown(true)}
        </div>
      </div>
    </header>
  );
}
