import React, { useState, useRef, useEffect } from 'react';
import {
  Clock,
  Phone,
  Search,
  ChevronDown,
  Heart,
  ShoppingCart,
  Home,
  Info,
  Building2,
  Check,
  Package,
  FileText,
} from 'lucide-react';
import { AppView, BrandId, CustomerAccount, Product } from '../types/catalog';
import { BRAND_ORDER } from '../data/brands';
import { PRODUCTS, formatINR, getNetUnitPrice } from '../data/products';
import { SiddhiLogo, BrandLogoMark } from './BrandLogos';
import { ProductTechnicalVisual } from './ProductTechnicalVisual';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  activeCustomer: CustomerAccount;
  customers: CustomerAccount[];
  onSwitchCustomer: (customer: CustomerAccount) => void;
  savedCount: number;
  quotationCount: number;
  quotationSubtotal: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  activeCustomer,
  customers,
  onSwitchCustomer,
  savedCount,
  quotationCount,
  quotationSubtotal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('all');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const suggestions: Product[] = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return PRODUCTS.filter((p) => {
      if (searchCategory !== 'all' && p.brand !== searchCategory) return false;
      return (
        p.partNo.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.series.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q)
      );
    }).slice(0, 6);
  }, [searchQuery, searchCategory]);

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setShowSuggestions(false);
    onNavigate({
      page: 'search',
      query: searchQuery.trim(),
      category: searchCategory,
    });
  };

  const isBrandActive = (brandId: BrandId) =>
    currentView.page === 'brand' && currentView.brandId === brandId;

  return (
    <>
      <header className="w-full bg-white/95 backdrop-blur-md border-b border-[#E8E3DD] sticky top-0 z-40 shadow-2xs transition-all duration-200 no-print">
        {/* Top Utility Info Bar */}
        <div className="hidden sm:block bg-[#FAF3EB] text-[#5C4A3A] border-b border-[#EFE5D9] text-[11px] px-3 sm:px-6 md:px-8 py-1.5">
          <div className="w-full flex flex-wrap justify-between items-center gap-2">
            <div className="flex items-center gap-2 text-[#705E4E]">
              <Clock className="w-3 h-3 text-slate-500 shrink-0" />
              <span>Mon–Fri: 9:30 am to 6:30 pm · Sat: 9:30 am to 5:00 pm</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'track-order' })}
                className="text-[#5C4A3A] hover:text-[#C9252C] transition-colors font-medium cursor-pointer"
              >
                Track Order
              </button>
              <span className="text-gray-300">|</span>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'help' })}
                className="text-[#5C4A3A] hover:text-[#C9252C] transition-colors font-medium cursor-pointer"
              >
                Help Center
              </button>
              <span className="text-gray-300">|</span>
              <a
                href="https://wa.me/919886058511"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-[#5C4A3A] hover:text-emerald-700 font-semibold transition-colors"
              >
                <Phone className="w-3 h-3 text-emerald-600" />
                <span className="tabular-nums">+91 9886058511</span>
              </a>
            </div>
          </div>
        </div>

        {/* Main Header Row */}
        <div className="w-full px-3 sm:px-6 md:px-8 py-2.5">
          <div className="flex items-center justify-between gap-4">
            {/* Brand Logo */}
            <div className="flex items-center shrink-0">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'home' })}
                className="flex items-center focus:outline-hidden cursor-pointer"
                title="Siddhi Kabel Corporation Pvt Ltd - Home"
              >
                <SiddhiLogo className="h-9 sm:h-11 w-auto block" />
              </button>
            </div>

            {/* Desktop Search Bar */}
            <div ref={searchBoxRef} className="hidden md:flex flex-1 max-w-2xl mx-4 relative">
              <form
                onSubmit={handleSearchSubmit}
                className="w-full flex items-center border-2 border-[#C9252C]/30 focus-within:border-[#C9252C] rounded-lg bg-white overflow-hidden shadow-2xs transition-colors"
              >
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  placeholder="Search cables, part no (e.g. 4G2.5, 38007076), switchgear..."
                  aria-label="Search products"
                  className="w-full px-3.5 py-2 text-sm text-slate-800 placeholder-slate-400 focus:outline-hidden"
                />
                <div className="h-6 w-px bg-gray-200" />
                <select
                  value={searchCategory}
                  onChange={(e) => setSearchCategory(e.target.value)}
                  aria-label="Filter by brand category"
                  className="text-xs text-slate-700 bg-transparent px-3 py-2 focus:outline-hidden cursor-pointer font-medium hover:bg-gray-50"
                >
                  <option value="all">All Categories</option>
                  <option value="lapp">Lapp Cables</option>
                  <option value="eaton">Eaton Switchgears</option>
                  <option value="partex">Partex Marking</option>
                  <option value="mennekes">Mennekes Plugs</option>
                  <option value="allied">Allied Products</option>
                </select>
                <button
                  type="submit"
                  className="bg-[#C9252C] hover:bg-[#A31B21] text-white px-4 py-2.5 transition-colors flex items-center justify-center cursor-pointer"
                  aria-label="Search"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>

              {/* Live Search Suggestions Dropdown */}
              {showSuggestions && searchQuery.trim().length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-50">
                  {suggestions.length > 0 ? (
                    <>
                      <div className="divide-y divide-slate-100">
                        {suggestions.map((product) => {
                          const netPrice = getNetUnitPrice(product.listPrice, product.defaultDiscount);
                          return (
                            <button
                              key={product.id}
                              type="button"
                              onClick={() => {
                                setShowSuggestions(false);
                                setSearchQuery('');
                                onNavigate({ page: 'product', partNo: product.partNo });
                              }}
                              className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-slate-50 text-left transition-colors cursor-pointer"
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <div className="w-10 h-8 rounded border border-slate-200 overflow-hidden shrink-0">
                                  <ProductTechnicalVisual
                                    visual={product.visual}
                                    partNo={product.partNo}
                                    size="thumb"
                                  />
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono text-xs font-bold text-[#C9252C]">
                                      {product.partNo}
                                    </span>
                                    <span className="text-[11px] text-slate-400 uppercase font-semibold">
                                      {product.brand}
                                    </span>
                                  </div>
                                  <p className="text-xs font-semibold text-slate-800 truncate">
                                    {product.name}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <p className="text-xs font-mono font-bold text-slate-900 tabular-nums">
                                  ₹{formatINR(netPrice)}
                                </p>
                                <p className="text-[10px] text-slate-500">{product.stockStatus}</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSearchSubmit()}
                        className="w-full bg-slate-50 hover:bg-slate-100 text-xs font-bold text-[#C9252C] py-2.5 px-4 text-center border-t border-slate-200 cursor-pointer"
                      >
                        View all results for &ldquo;{searchQuery.trim()}&rdquo; →
                      </button>
                    </>
                  ) : (
                    <div className="p-4 text-center text-xs text-slate-500">
                      No exact parts found for &ldquo;{searchQuery.trim()}&rdquo;. Try searching by part number (e.g. <span className="font-mono font-semibold text-slate-700">38007076</span>, <span className="font-mono font-semibold text-slate-700">278850</span>, <span className="font-mono font-semibold text-slate-700">13514</span>).
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Controls: Account, Saved Items, Quotation Cart */}
            <div className="flex items-center gap-2 sm:gap-3.5">
              {/* Customer Account Dropdown */}
              <div ref={accountRef} className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  className="flex items-center gap-2 text-left p-1 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-full bg-red-100 text-[#C9252C] font-bold flex items-center justify-center text-xs shrink-0">
                    {activeCustomer.name.charAt(0)}
                  </div>
                  <div className="hidden lg:flex flex-col">
                    <span className="text-xs font-bold text-slate-900 leading-tight max-w-[140px] truncate">
                      {activeCustomer.name}
                    </span>
                    <span className="text-[10px] font-bold text-[#C9252C] leading-none font-mono">
                      {activeCustomer.code}
                    </span>
                  </div>
                  <ChevronDown className="hidden sm:block w-3.5 h-3.5 text-gray-500" />
                </button>

                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-72 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
                    <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200">
                      <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        Active B2B Account
                      </p>
                      <p className="text-xs font-bold text-slate-900 mt-0.5">{activeCustomer.name}</p>
                      <p className="text-[11px] font-mono text-slate-500">
                        GSTIN: {activeCustomer.gstin}
                      </p>
                    </div>
                    <div className="p-1.5 border-b border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onNavigate({ page: 'quotation' });
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5 text-[#1E3A8A]" />
                        <span>Active Quotation Sheet ({quotationCount})</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAccountMenuOpen(false);
                          onNavigate({ page: 'track-order' });
                        }}
                        className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <Package className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Track Orders &amp; Dispatches</span>
                      </button>
                    </div>
                    <div className="p-2">
                      <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Switch Corporate Profile
                      </p>
                      <div className="space-y-1">
                        {customers.map((cust) => {
                          const selected = cust.id === activeCustomer.id;
                          return (
                            <button
                              key={cust.id}
                              type="button"
                              onClick={() => {
                                onSwitchCustomer(cust);
                                setAccountMenuOpen(false);
                              }}
                              className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                                selected
                                  ? 'bg-red-50 text-[#C9252C] font-bold'
                                  : 'text-slate-700 hover:bg-slate-50'
                              }`}
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <Building2 className="w-3 h-3 shrink-0" />
                                  <span className="truncate">{cust.name}</span>
                                </div>
                                <span className="text-[10px] font-mono text-slate-500 block pl-4">
                                  {cust.code}
                                </span>
                              </div>
                              {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Saved Items */}
              <button
                type="button"
                onClick={() => onNavigate({ page: 'saved' })}
                className={`relative flex items-center justify-center w-9 h-9 rounded-full border transition-colors cursor-pointer ${
                  currentView.page === 'saved'
                    ? 'border-[#C9252C] bg-red-50 text-[#C9252C]'
                    : 'border-gray-200 text-slate-700 hover:text-[#C9252C] hover:border-red-300'
                }`}
                title="Saved Items"
                aria-label="Saved Items"
              >
                <Heart className={`w-4 h-4 ${currentView.page === 'saved' ? 'fill-[#C9252C]' : ''}`} />
                {savedCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#C9252C] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center tabular-nums">
                    {savedCount}
                  </span>
                )}
              </button>

              {/* Quotation Cart Button */}
              <button
                type="button"
                onClick={() => onNavigate({ page: 'quotation' })}
                className={`flex h-10 sm:h-auto items-center justify-center sm:justify-start border text-slate-900 px-2.5 sm:px-3.5 py-1.5 rounded-xl transition-all duration-200 shadow-2xs hover:shadow-xs group cursor-pointer ${
                  currentView.page === 'quotation'
                    ? 'bg-[#F3E7D8] border-[#C9252C]/50 ring-1 ring-[#C9252C]/20'
                    : 'bg-[#FAF3EB] hover:bg-[#F3E7D8] border-[#E8DAC8]'
                }`}
                title="View Quotation Cart"
              >
                <div className="relative flex items-center justify-center w-7 h-7 sm:mr-2 shrink-0">
                  <ShoppingCart className="w-5 h-5 text-[#C9252C]" />
                  <span className="absolute -top-1 -left-1 bg-[#C9252C] text-white text-[10px] font-bold h-4 min-w-[16px] px-1 rounded-full flex items-center justify-center ring-2 ring-[#FAF3EB] tabular-nums">
                    {quotationCount}
                  </span>
                </div>
                <div className="hidden sm:flex flex-col text-left justify-center">
                  <span className="text-[10px] font-bold text-[#8C4A1A] uppercase tracking-wider leading-none">
                    QUOTATION
                  </span>
                  <span className="text-xs font-bold text-slate-900 leading-tight mt-0.5 font-mono tabular-nums">
                    ₹{formatINR(quotationSubtotal)}
                  </span>
                </div>
              </button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <form onSubmit={handleSearchSubmit} className="md:hidden mt-2 relative">
            <div className="flex items-center border border-gray-300 focus-within:border-[#C9252C] rounded-lg overflow-hidden bg-white">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products or part no."
                aria-label="Search products"
                className="w-full h-10 px-3 text-sm focus:outline-hidden"
              />
              <button
                type="submit"
                aria-label="Show product search results"
                className="h-10 w-10 shrink-0 bg-[#C9252C] hover:bg-[#A31B21] text-white flex items-center justify-center"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </header>

      {/* Main Brand Navigation Bar */}
      <nav
        aria-label="Main navigation"
        className="relative w-full bg-white border-b border-gray-200 shadow-2xs z-30 no-print"
      >
        <div className="w-full px-3 sm:px-6 md:px-8 py-1.5">
          <div className="grid grid-cols-3 gap-1.5 py-0.5 sm:grid-cols-4 lg:flex lg:items-center lg:justify-start lg:gap-2 lg:overflow-x-auto lg:no-scrollbar">
            {/* Home */}
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              aria-current={currentView.page === 'home' ? 'page' : undefined}
              className={`min-h-10 w-full px-2 py-1 rounded-lg text-[11px] lg:h-8 lg:min-h-0 lg:w-auto lg:px-3 lg:text-xs font-bold whitespace-nowrap transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer select-none lg:shrink-0 border ${
                currentView.page === 'home'
                  ? 'bg-[#C9252C] text-white border-[#C9252C] shadow-xs'
                  : 'bg-white text-slate-800 border-gray-200 hover:bg-slate-50 hover:border-gray-300'
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>

            {/* 5 Authorised Brands */}
            {BRAND_ORDER.map((brandId) => {
              const active = isBrandActive(brandId);
              return (
                <button
                  key={brandId}
                  type="button"
                  onClick={() => onNavigate({ page: 'brand', brandId })}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-10 w-full px-2 py-1 rounded-lg lg:h-8 lg:min-h-0 lg:w-auto lg:px-3 whitespace-nowrap transition-all duration-150 flex items-center justify-center cursor-pointer select-none lg:shrink-0 border ${
                    active
                      ? 'bg-[#FAF3EB] border-[#C9252C] ring-1 ring-[#C9252C]/25 shadow-2xs'
                      : 'bg-white border-transparent hover:bg-slate-50 hover:border-gray-200'
                  }`}
                >
                  <BrandLogoMark
                    brand={brandId}
                    className={
                      brandId === 'allied'
                        ? 'h-4 w-[78px] shrink-0 sm:h-5 sm:w-[112px] lg:w-[132px]'
                        : 'h-4 w-auto max-w-[72px] sm:h-5 sm:max-w-[90px]'
                    }
                  />
                </button>
              );
            })}

            {/* About Us */}
            <button
              type="button"
              onClick={() => onNavigate({ page: 'about' })}
              aria-current={currentView.page === 'about' ? 'page' : undefined}
              className={`min-h-10 w-full px-2 py-1 rounded-lg text-[11px] lg:h-8 lg:min-h-0 lg:w-auto lg:px-3 lg:text-xs font-semibold whitespace-nowrap transition-all duration-150 flex items-center justify-center gap-1.5 cursor-pointer select-none lg:shrink-0 border ${
                currentView.page === 'about'
                  ? 'bg-[#102A43] text-white border-[#102A43]'
                  : 'bg-white text-slate-800 hover:text-slate-950 hover:bg-slate-50 border-gray-200 hover:border-gray-300 shadow-2xs'
              }`}
            >
              <Info className={`w-3.5 h-3.5 ${currentView.page === 'about' ? 'text-white' : 'text-slate-600'}`} />
              <span>About Us</span>
            </button>
          </div>
        </div>
      </nav>
    </>
  );
};
