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
  Layers,
  MapPin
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
  const scrollProgressRef = useRef(null);

  useEffect(() => {
    let rafId = null;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const y = window.scrollY;
        setScrolled(y > 36);
        if (scrollProgressRef.current) {
          const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
          const pct = maxScroll > 0 ? Math.min(1, Math.max(0, y / maxScroll)) : 0;
          scrollProgressRef.current.style.transform = `scaleX(${pct})`;
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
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
      (b) =>
        b.makeName.toLowerCase().includes(qLower) ||
        b.shortName.toLowerCase().includes(qLower) ||
        b.tagline.toLowerCase().includes(qLower)
    );

    const matchingCategories = [];
    Object.entries(brandCategories || initialBrandCategories).forEach(([bKey, list]) => {
      if (scopeBrandFilter !== 'all' && scopeBrandFilter !== bKey) return;
      (list || []).forEach((cat) => {
        if (cat.name.toLowerCase().includes(qLower) || (cat.title && cat.title.toLowerCase().includes(qLower))) {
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

    const ranked = [...matchedAll].sort((a, b) => scoreProductSearch(b, q) - scoreProductSearch(a, q)).slice(0, 6);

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
      <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-[#e3e3e3] rounded-b-[8px] shadow-[0_4px_18px_rgba(0,0,0,0.16)] z-50 overflow-hidden animate-fadeIn max-h-[460px] overflow-y-auto">
        {!trimmed ? (
          <div className="p-4 space-y-4">
            {recentSearches.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-[#6f6f6f]">
                    Recent Searches
                  </span>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setRecentSearches([]);
                      localStorage.removeItem('skc_recent_searches');
                    }}
                    className="text-[11px] font-semibold text-[#d9232d] hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        triggerFullSearch(term);
                      }}
                      className="flex items-center gap-1.5 px-2.5 py-1 text-[12px] bg-[#f9f9fb] hover:bg-[#fae0e1] hover:text-[#d9232d] text-[#3c3c3c] border border-[#e3e3e3] rounded cursor-pointer transition-colors"
                    >
                      <Clock className="w-3 h-3 text-[#6f6f6f]" />
                      <span>{term}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[#6f6f6f] mb-2">
                Popular Electrical &amp; Cable Searches
              </div>
              <div className="flex flex-wrap gap-2">
                {POPULAR_ELECTRICAL_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      triggerFullSearch(term);
                    }}
                    className="px-3 py-1.5 text-[12px] bg-[#efeff4] hover:bg-[#fae0e1] hover:text-[#d9232d] text-[#3c3c3c] rounded transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-[#efeff4]">
            {suggestions.brands.length > 0 && (
              <div className="p-3 bg-[#f9f9fb]">
                <div className="text-[11px] font-semibold uppercase text-[#6f6f6f] mb-1.5 px-1">
                  Authorized Brands
                </div>
                <div className="flex flex-wrap gap-2 px-1">
                  {suggestions.brands.map((br) => (
                    <button
                      key={br.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setSearchFocused(false);
                        setSelectedCategory(br.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[12px] font-semibold bg-white border border-[#e3e3e3] hover:border-[#d9232d] hover:text-[#d9232d] rounded cursor-pointer transition-colors"
                    >
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: br.primaryColor }} />
                      <span>{br.makeName} Store</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {suggestions.categories.length > 0 && (
              <div className="p-3">
                <div className="text-[11px] font-semibold uppercase text-[#6f6f6f] mb-1 px-1">Categories</div>
                {suggestions.categories.map((cat) => (
                  <button
                    key={`${cat.brandId}-${cat.id}`}
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setSearchFocused(false);
                      onSelectBrandCategory?.(cat.brandId, cat.id);
                    }}
                    className="w-full flex items-center justify-between px-2 py-1.5 text-[13px] hover:bg-[#f9f9fb] rounded text-[#3c3c3c] cursor-pointer"
                  >
                    <span>
                      in <strong className="text-[#d9232d]">{cat.name}</strong>{' '}
                      <span className="text-[11px] text-[#6f6f6f]">({cat.brandName})</span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#979797]" />
                  </button>
                ))}
              </div>
            )}

            {suggestions.groups.length > 0 && (
              <div className="p-3">
                <div className="text-[11px] font-semibold uppercase text-[#6f6f6f] mb-1.5 px-1">
                  Product Series
                </div>
                <div className="flex flex-wrap gap-1.5 px-1">
                  {suggestions.groups.map((grp) => (
                    <button
                      key={grp.name}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        triggerFullSearch(grp.name);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11.5px] font-medium bg-[#efeff4] hover:bg-[#fae0e1] text-[#3c3c3c] hover:text-[#d9232d] rounded cursor-pointer"
                    >
                      <Layers className="w-3 h-3 text-[#6f6f6f]" />
                      <span>{grp.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="p-3">
              <div className="flex items-center justify-between px-1 mb-1.5">
                <span className="text-[11px] font-semibold uppercase text-[#6f6f6f]">
                  Matching Products ({suggestions.totalMatches})
                </span>
                {suggestions.totalMatches > 0 && (
                  <span className="text-[11px] text-[#979797]">Press Enter for all results</span>
                )}
              </div>

              {suggestions.products.length > 0 ? (
                <div className="space-y-1">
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
                        className={`w-full text-left hover:bg-[#f9f9fb] flex items-center gap-3 rounded transition-colors cursor-pointer ${
                          isMobile ? 'p-2' : 'p-2'
                        }`}
                      >
                        <SmartImage
                          src={resolveProductImage(item)}
                          fallbackSrc={item.imageSource}
                          alt={item.title}
                          className="w-10 h-10 object-contain rounded border border-[#efeff4] bg-white p-0.5 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[13px] font-medium text-[#3c3c3c] line-clamp-1">{item.title}</div>
                          <div className="flex items-center gap-2 text-[11px] text-[#6f6f6f] flex-wrap mt-0.5">
                            <span>By {item.make}</span>
                            <span className="font-mono font-semibold text-[#3c3c3c]">#{item.partNo}</span>
                            {item.stockStatus && (
                              <span className="text-[10px] font-semibold text-[#0a7205] bg-[#f6fff5] px-1.5 py-0.5 rounded">
                                {item.stockStatus}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-[13px] font-bold text-[#3c3c3c] block">
                            {por ? 'POR' : formatINR(net)}
                          </span>
                          {!por && (
                            <span className="text-[10px] text-[#6f6f6f]">/{item.uom || 'M'}</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="px-2 py-4 text-center space-y-2">
                  <p className="text-[13px] text-[#6f6f6f]">
                    No direct matches found for &quot;{searchQuery}&quot;.
                  </p>
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setSearchQuery('');
                    }}
                    className="text-[12px] font-semibold text-[#d9232d] hover:underline cursor-pointer"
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
                  className="w-full mt-2.5 py-2 px-3 text-[12px] font-bold text-[#d9232d] bg-[#fae0e1]/50 hover:bg-[#d9232d] hover:text-white rounded-[4px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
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
    <header
      className={`w-full sticky top-0 z-40 transition-all duration-200 no-print border-b ${
        scrolled
          ? 'bg-[#fafbfe]/95 backdrop-blur-md border-slate-200/90 shadow-[0_6px_22px_-8px_rgba(15,23,42,0.14)]'
          : 'bg-gradient-to-b from-[#ffffff] to-[#f6f9fd] border-[#dde4f0] shadow-[0_1px_6px_rgba(15,23,42,0.05)]'
      }`}
    >
      {/* Slim Corporate Dispatch Strip (Desktop) */}
      <div
        className={`hidden sm:block bg-gradient-to-r from-[#fff3f3] via-[#fffaf2] to-[#f0f6ff] text-[#475569] border-b border-[#f0e3e7] text-[11px] px-3 md:px-5 overflow-hidden transition-all duration-200 ${
          scrolled ? 'max-h-0 py-0 opacity-0 border-b-0' : 'max-h-10 py-1.5 opacity-100'
        }`}
      >
        <div className="max-w-[1440px] mx-auto w-full flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3 h-3 text-[#6f6f6f] shrink-0" />
              <span>
                Mon–Fri: {companyInfo.hours?.monFri || '9:30 am to 6:30 pm'} · Sat:{' '}
                {companyInfo.hours?.sat || '9:30 am to 5:00 pm'}
              </span>
            </span>
            <span className="hidden lg:inline text-[#c4c4c4]">|</span>
            <span className="hidden lg:inline font-medium text-[#3c3c3c]">
              Authorized OEM Stockist: LAPP · EATON · PARTEX · MENNEKES
            </span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onOpenRfq}
              className="text-[#3c3c3c] hover:text-[#d9232d] transition-colors font-semibold cursor-pointer"
            >
              Bulk BOM Quote
            </button>
            <span className="text-[#c4c4c4]">|</span>
            <a href={`mailto:${primaryEmail}`} className="hover:text-[#d9232d] transition-colors">
              {primaryEmail}
            </a>
            <span className="text-[#c4c4c4]">|</span>
            <a
              href={`https://wa.me/91${primaryPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-[#0a7205] font-semibold hover:underline"
            >
              <Phone className="w-3 h-3" />
              <span>+91 {primaryPhone}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main E-Commerce Header Row */}
      <div className="max-w-[1440px] mx-auto px-3 md:px-5 py-2 md:py-0 md:h-[62px] flex items-center justify-between gap-2 md:gap-4">
        {/* Left: Mobile Menu + Brand Logo + Dispatch Hub */}
        <div className="flex items-center gap-2 md:gap-3.5 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-1.5 -ml-1 text-[#3c3c3c] hover:text-[#d9232d] rounded cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={() => setSelectedCategory('home')}
            className="flex items-center focus:outline-none cursor-pointer min-w-0"
            title="Siddhi Kabel Corporation Pvt Ltd - Home"
          >
            <SmartImage
              src="/assets/siddhi_logo.png"
              alt="Siddhi Kabel Corporation Private Limited"
              className="h-7 sm:h-9 md:h-10 w-auto object-contain block"
            />
          </button>

          <button
            type="button"
            onClick={() => onOpenRfq?.()}
            className="hidden xl:flex items-center gap-2 px-2.5 py-1.5 rounded-[8px] bg-[#fff5f5] hover:bg-[#ffe9eb] border border-[#fad5d8] transition-colors text-left cursor-pointer"
            title="Bengaluru Central Dispatch Hub"
          >
            <span className="w-7 h-7 rounded-full bg-white border border-[#fad5d8] flex items-center justify-center shrink-0 shadow-2xs">
              <MapPin className="w-3.5 h-3.5 text-[#d9232d]" />
            </span>
            <div className="leading-tight">
              <div className="text-[10.5px] font-medium text-[#64748b]">Dispatch Hub · GST Ready</div>
              <div className="text-[12px] font-bold text-[#1e293b]">
                {currentUser?.pincode ? `${currentUser.city || 'PIN'} ${currentUser.pincode}` : 'Bengaluru 560085'}
              </div>
            </div>
          </button>
        </div>

        {/* Center: Search Bar with Scope Filter + Instant Suggestions */}
        <div ref={searchContainerDesktopRef} className="hidden md:flex flex-1 max-w-[650px] relative">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              triggerFullSearch();
            }}
            className="flex items-center w-full shadow-2xs rounded-[8px]"
          >
            <select
              value={scopeBrandFilter}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter search by brand"
              className="h-[40px] max-w-[96px] lg:max-w-[128px] text-[12px] text-[#1e293b] bg-[#eaeff7] hover:bg-[#dfe7f3] px-2 lg:px-2.5 border border-r-0 border-[#dce3ef] rounded-l-[8px] focus:outline-none cursor-pointer font-semibold shrink-0"
            >
              <option value="all">All Brands</option>
              <option value="lapp">LAPP Cables</option>
              <option value="eaton">Eaton Switchgear</option>
              <option value="partex">Partex Marking</option>
              <option value="mennekes">Mennekes Plugs</option>
              <option value="allied">Allied Products</option>
            </select>

            <div className="relative flex-1">
              <input
                ref={desktopInputRef}
                type="text"
                placeholder="Search Product, Part No (e.g. 1119404, 4G2.5), Brand..."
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
                className="w-full h-[40px] pl-3.5 pr-9 text-[13px] bg-[#f3f6fb] text-[#1e293b] placeholder-[#64748b] border border-[#dce3ef] focus:bg-white focus:border-[#d9232d] focus:outline-none transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    desktopInputRef.current?.focus();
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6f6f6f] hover:text-[#3c3c3c] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="submit"
              className="btn-shine h-[40px] px-4 bg-[#d9232d] hover:bg-[#be1d26] text-white rounded-r-[6px] flex items-center justify-center cursor-pointer shrink-0"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>
          {renderSuggestionsDropdown(false)}
        </div>

        {/* Right: E-Commerce Account, Bulk RFQ, Wishlist & Quotation Cart */}
        <div className="flex items-center gap-1 sm:gap-2 md:gap-3.5 shrink-0">
          {/* Account Dropdown */}
          <div ref={accountMenuRef} className="relative">
            {currentAdmin ? (
              <div>
                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-1.5 px-2 py-1.5 rounded-[6px] hover:bg-[#f9f9fb] text-[#3c3c3c] cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-[#d9232d]" />
                  <span className="hidden lg:inline text-[12px] font-semibold max-w-[110px] truncate">
                    {currentAdmin.name}
                  </span>
                  <ChevronDown className="hidden sm:block w-3.5 h-3.5 text-[#6f6f6f]" />
                </button>
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white rounded-[8px] shadow-[0_4px_18px_rgba(0,0,0,0.16)] border border-[#e3e3e3] py-1.5 z-50 animate-fadeIn">
                    <div className="px-4 py-2 border-b border-[#efeff4]">
                      <p className="text-[13px] font-bold text-[#3c3c3c]">{currentAdmin.name}</p>
                      <p className="text-[11px] text-[#6f6f6f]">{currentAdmin.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        onOpenAdmin?.();
                      }}
                      className="w-full text-left px-4 py-2 text-[12.5px] font-semibold text-[#3c3c3c] hover:bg-[#f9f9fb] flex items-center gap-2 cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4 text-[#d9232d]" />
                      Open Admin Portal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        onOpenWishlist?.();
                      }}
                      className="w-full text-left px-4 py-2 text-[12.5px] text-[#3c3c3c] hover:bg-[#f9f9fb] flex items-center gap-2 cursor-pointer"
                    >
                      <Heart className="w-4 h-4 text-[#6f6f6f]" />
                      Saved Wishlist ({wishlistCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        onLogout();
                      }}
                      className="w-full text-left px-4 py-2 text-[12.5px] text-[#d9232d] hover:bg-[#fae0e1]/40 flex items-center gap-2 font-medium cursor-pointer border-t border-[#efeff4] mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : currentUser ? (
              <div>
                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-1.5 px-2 py-1.5 rounded-[6px] hover:bg-[#f9f9fb] text-[#3c3c3c] cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-full bg-[#fae0e1] text-[#d9232d] font-bold flex items-center justify-center text-xs shrink-0">
                    {currentUser.companyName ? currentUser.companyName.charAt(0) : 'B'}
                  </div>
                  <div className="hidden lg:flex flex-col text-left">
                    <span className="text-[11.5px] font-semibold text-[#3c3c3c] leading-tight max-w-[115px] truncate">
                      {currentUser.companyName}
                    </span>
                    <span className="text-[10px] font-medium text-[#0a7205]">{currentUser.id}</span>
                  </div>
                  <ChevronDown className="hidden sm:block w-3.5 h-3.5 text-[#6f6f6f]" />
                </button>
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white rounded-[8px] shadow-[0_4px_18px_rgba(0,0,0,0.16)] border border-[#e3e3e3] py-1.5 z-50 animate-fadeIn">
                    <div className="px-4 py-2 border-b border-[#efeff4]">
                      <p className="text-[13px] font-bold text-[#3c3c3c]">{currentUser.companyName}</p>
                      <p className="text-[11px] text-[#6f6f6f]">{currentUser.email}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        onOpenAccount?.();
                      }}
                      className="w-full text-left px-4 py-2 text-[12.5px] text-[#3c3c3c] hover:bg-[#f9f9fb] flex items-center gap-2 cursor-pointer"
                    >
                      <User className="w-4 h-4 text-[#6f6f6f]" />
                      My Account &amp; History
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        onOpenCart();
                      }}
                      className="w-full text-left px-4 py-2 text-[12.5px] text-[#3c3c3c] hover:bg-[#f9f9fb] flex items-center gap-2 cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-[#d9232d]" />
                      Active Quotation ({cartCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        onOpenWishlist?.();
                      }}
                      className="w-full text-left px-4 py-2 text-[12.5px] text-[#3c3c3c] hover:bg-[#f9f9fb] flex items-center gap-2 cursor-pointer"
                    >
                      <Heart className="w-4 h-4 text-[#d9232d]" />
                      Saved Wishlist ({wishlistCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        onOpenRfq?.();
                      }}
                      className="w-full text-left px-4 py-2 text-[12.5px] text-[#3c3c3c] hover:bg-[#f9f9fb] flex items-center gap-2 cursor-pointer"
                    >
                      <ClipboardList className="w-4 h-4 text-[#6f6f6f]" />
                      Bulk Enquiry (RFQ)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        onLogout();
                      }}
                      className="w-full text-left px-4 py-2 text-[12.5px] text-[#d9232d] hover:bg-[#fae0e1]/40 flex items-center gap-2 font-medium cursor-pointer border-t border-[#efeff4] mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth('customer')}
                className="flex items-center gap-1.5 px-2 py-1.5 rounded-[8px] hover:bg-[#eef4ff] text-[#1e293b] hover:text-[#086ac9] transition-colors cursor-pointer group"
              >
                <span className="w-8 h-8 rounded-full bg-[#eef4ff] group-hover:bg-[#086ac9] text-[#086ac9] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                  <User className="w-4 h-4" />
                </span>
                <span className="hidden lg:inline text-[12.5px] font-semibold">Login Now</span>
              </button>
            )}
          </div>

          {/* Bulk RFQ Quick Link */}
          <button
            type="button"
            onClick={onOpenRfq}
            className="hidden xl:flex items-center gap-1.5 px-2 py-1.5 rounded-[8px] hover:bg-[#effaf6] text-[#1e293b] hover:text-[#0a7205] text-[12.5px] font-semibold transition-colors cursor-pointer group"
            title="Submit Bulk BOM Enquiry / RFQ"
          >
            <span className="w-8 h-8 rounded-full bg-[#effaf6] group-hover:bg-[#0a7205] text-[#0a7205] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
              <ClipboardList className="w-4 h-4" />
            </span>
            <span>Bulk RFQ</span>
          </button>

          {/* Wishlist */}
          <button
            type="button"
            onClick={onOpenWishlist}
            className="relative flex items-center gap-1.5 p-1.5 sm:px-2 sm:py-1.5 rounded-[8px] hover:bg-[#fff2f3] text-[#1e293b] hover:text-[#d9232d] transition-colors cursor-pointer group"
            title={`Wishlist (${wishlistCount})`}
            aria-label="Open Wishlist"
          >
            <div className="relative w-8 h-8 rounded-full bg-[#fff2f3] group-hover:bg-[#d9232d] text-[#d9232d] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
              <Heart className={`w-4 h-4 ${wishlistCount > 0 ? 'fill-current' : ''}`} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#1e293b] text-white text-[9.5px] font-bold min-w-[16px] h-[16px] px-1 rounded-full flex items-center justify-center ring-2 ring-white">
                  {wishlistCount}
                </span>
              )}
            </div>
            <span className="hidden xl:inline text-[12.5px] font-semibold">Wishlist</span>
          </button>

          {/* Quotation Cart Button */}
          <button
            type="button"
            onClick={onOpenCart}
            className={`relative flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-[8px] border transition-all duration-200 cursor-pointer group ${
              cartPulse
                ? 'bg-[#fae0e1]/70 border-[#d9232d] ring-4 ring-[#d9232d]/15 scale-[1.04]'
                : 'bg-gradient-to-r from-[#fff5f5] to-[#fff9fa] border-[#f7cfd3] hover:border-[#d9232d] hover:shadow-sm'
            }`}
            title="View Quotation Cart"
            aria-label="Open Quotation Cart"
          >
            <div className="relative w-8 h-8 rounded-full bg-[#d9232d] text-white flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform">
              <ShoppingCart className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-[#1e293b] text-white text-[9.5px] font-bold min-w-[17px] h-[17px] px-1 rounded-full flex items-center justify-center ring-2 ring-white">
                  {cartCount}
                </span>
              )}
            </div>
            <div className="hidden sm:flex flex-col text-left leading-tight">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#d9232d]">Quotation</span>
              <span className="font-price text-[12.5px] font-bold text-[#1e293b] group-hover:text-[#d9232d] transition-colors">
                {formatINR(cartTotal)}
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div ref={searchContainerMobileRef} className="md:hidden px-3 pb-2.5 relative">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            triggerFullSearch();
          }}
          className="flex items-center"
        >
          <input
            ref={mobileInputRef}
            type="text"
            placeholder="Search Product, Part No., Brand..."
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchFocused(true);
            }}
            aria-label="Search products"
            className="w-full h-[38px] pl-3 pr-8 text-[13px] bg-[#efeff4] text-[#3c3c3c] placeholder-[#6f6f6f] rounded-l-[6px] border border-transparent focus:bg-white focus:border-[#d9232d] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="p-2 text-[#6f6f6f] hover:text-[#3c3c3c]"
              aria-label="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="submit"
            aria-label="Search products"
            className="h-[38px] px-3.5 shrink-0 bg-[#d9232d] hover:bg-[#be1d26] text-white rounded-r-[6px] flex items-center justify-center"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
        {renderSuggestionsDropdown(true)}
      </div>

      {/* Zero-Rerender Scroll Progress Gradient Hairline */}
      <div className="h-[2px] w-full bg-transparent overflow-hidden pointer-events-none">
        <div
          ref={scrollProgressRef}
          className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#d9232d] via-[#ff5900] to-[#086ac9] transition-transform duration-75"
        />
      </div>
    </header>
  );
}
