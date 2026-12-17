import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  ChevronDown,
  ArrowRight,
  LayoutGrid,
  ClipboardList,
  X,
  ShoppingCart,
  Heart,
  User,
  Phone,
  Zap,
  Cable,
  Cpu,
  Tag,
  Plug,
  Wrench,
  Building2,
  ExternalLink
} from 'lucide-react';
import {
  BRAND_META,
  resolveBrandId,
  doesProductMatchCategory,
  resolveCategoryImage
} from '../utils/productHelpers';
import SmartImage from './SmartImage';

const NAV_BRAND_TRIGGERS = [
  { id: 'lapp', shortLabel: 'LAPP', label: 'LAPP Cables', icon: Cable, tint: 'bg-[#fff2e6] text-[#ea580c]' },
  { id: 'eaton', shortLabel: 'Eaton', label: 'Eaton Switchgear', icon: Cpu, tint: 'bg-[#eaf4ff] text-[#0284c7]' },
  { id: 'partex', shortLabel: 'Partex', label: 'Partex Marking', icon: Tag, tint: 'bg-[#fef9db] text-[#b45309]' },
  { id: 'mennekes', shortLabel: 'Mennekes', label: 'Mennekes CEE', icon: Plug, tint: 'bg-[#ffeef0] text-[#d9232d]' },
  { id: 'allied', shortLabel: 'Allied', label: 'Allied Electricals', icon: Wrench, tint: 'bg-[#ecfdf3] text-[#16a34a]' }
];

export default function Navbar({
  activeTab,
  onSelectTab,
  onSelectCategory,
  brandCategories = {},
  products = [],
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
          .slice(0, 5)
          .map(([name, count]) => ({ name, count }));

        return {
          ...cat,
          skuCount: catProds.length || cat.productsCount || 0,
          thumb: resolveCategoryImage(bId, cat),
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

  const corporateWebsiteUrl =
    companyInfo?.corporateWebsiteUrl || companyInfo?.website || 'https://siddhikebel.vercel.app/';
  const activeBrandMega =
    openMenuId && openMenuId !== 'catalogue' && openMenuId !== 'about' ? BRAND_META[openMenuId] : null;
  const activeBrandMegaData = activeBrandMega ? megaMenuData[openMenuId] : null;

  return (
    <>
      <nav
        ref={navRef}
        aria-label="Main category navigation"
        onMouseLeave={() => setOpenMenuId(null)}
        className="relative w-full bg-gradient-to-r from-[#f3f7ff] via-[#fcfdff] to-[#fff4f6] border-b border-[#e2e8f2] z-30 no-print"
      >
        <div className="max-w-[1440px] mx-auto px-3 md:px-5 relative">
          {/* Category Flyout Strip (Responsive Mobile -> Laptop -> Wide Desktop) */}
          <div className="flex items-center justify-between gap-1 lg:gap-1.5 overflow-x-auto lg:overflow-visible no-scrollbar py-2">
            {/* Ex-Stock Dispatch Highlight Pill */}
            <button
              type="button"
              onClick={() => handleTabClick('catalogue')}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] bg-gradient-to-r from-[#fff8cf] to-[#ffefaf] border border-[#f2d672] text-[#1e293b] hover:text-[#d9232d] shrink-0 transition-colors cursor-pointer shadow-2xs"
            >
              <span className="w-5 h-5 rounded-full bg-white/90 flex items-center justify-center shrink-0">
                <Zap className="w-3 h-3 text-[#f5681e] fill-[#f5681e]" />
              </span>
              <span className="text-[11.5px] xl:text-[12px] font-bold whitespace-nowrap">
                Ex-Stock<span className="hidden xl:inline"> Dispatch</span>
              </span>
            </button>

            {/* All Electricals Mega Trigger */}
            <div onMouseEnter={() => setOpenMenuId('catalogue')} className="shrink-0 relative group/item">
              <button
                type="button"
                onClick={() => handleTabClick('catalogue')}
                aria-expanded={openMenuId === 'catalogue'}
                className={`relative flex items-center gap-1.5 px-2 xl:px-2.5 py-1.5 text-[11.5px] xl:text-[12px] font-semibold whitespace-nowrap rounded-[6px] transition-colors cursor-pointer ${
                  activeTab === 'catalogue' || openMenuId === 'catalogue'
                    ? 'text-[#d9232d] bg-[#feeaed]'
                    : 'text-[#1e293b] hover:text-[#d9232d] hover:bg-white/80'
                }`}
              >
                <span className="w-5 h-5 rounded-md bg-[#ffeef0] text-[#d9232d] flex items-center justify-center shrink-0">
                  <LayoutGrid className="w-3 h-3" />
                </span>
                <span>All Electricals</span>
                <ChevronDown
                  className={`hidden lg:inline w-3 h-3 transition-transform ${
                    openMenuId === 'catalogue' ? 'rotate-180 text-[#d9232d]' : 'text-[#979797]'
                  }`}
                />
                <span
                  className={`pointer-events-none hidden lg:block absolute left-2 right-2 bottom-0 h-[2px] rounded-full bg-[#d9232d] transition-transform duration-200 origin-center ${
                    activeTab === 'catalogue' || openMenuId === 'catalogue' ? 'scale-x-100' : 'scale-x-0 group-hover/item:scale-x-100'
                  }`}
                />
              </button>
            </div>

            {/* Brand & Category Mega Flyout Triggers */}
            {NAV_BRAND_TRIGGERS.map((item) => {
              const isActive = activeTab === item.id;
              const isMenuOpen = openMenuId === item.id;
              const BrandIcon = item.icon;
              return (
                <div
                  key={item.id}
                  onMouseEnter={() => setOpenMenuId(item.id)}
                  className="shrink-0 relative group/item"
                >
                  <button
                    type="button"
                    onClick={() => handleTabClick(item.id)}
                    aria-expanded={isMenuOpen}
                    className={`relative flex items-center gap-1.5 px-2 xl:px-2.5 py-1.5 text-[11.5px] xl:text-[12px] whitespace-nowrap rounded-[6px] transition-colors cursor-pointer ${
                      isActive || isMenuOpen
                        ? 'text-[#d9232d] bg-[#feeaed] font-bold'
                        : 'text-[#1e293b] hover:text-[#d9232d] hover:bg-white/80 font-semibold'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${item.tint}`}>
                      <BrandIcon className="w-3 h-3" />
                    </span>
                    <span className="lg:hidden xl:inline">{item.label}</span>
                    <span className="hidden lg:inline xl:hidden">{item.shortLabel}</span>
                    <ChevronDown
                      className={`hidden lg:inline w-3 h-3 transition-transform ${
                        isMenuOpen ? 'rotate-180 text-[#d9232d]' : 'text-[#979797]'
                      }`}
                    />
                    <span
                      className={`pointer-events-none hidden lg:block absolute left-2 right-2 bottom-0 h-[2px] rounded-full bg-[#d9232d] transition-transform duration-200 origin-center ${
                        isActive || isMenuOpen ? 'scale-x-100' : 'scale-x-0 group-hover/item:scale-x-100'
                      }`}
                    />
                  </button>
                </div>
              );
            })}

            <div onMouseEnter={() => setOpenMenuId('about')} className="hidden md:block shrink-0 relative group/item">
              <button
                type="button"
                onClick={() => setOpenMenuId((prev) => (prev === 'about' ? null : 'about'))}
                aria-expanded={openMenuId === 'about'}
                aria-haspopup="menu"
                className={`relative flex items-center gap-1.5 px-2 xl:px-2.5 py-1.5 text-[11.5px] xl:text-[12px] font-semibold whitespace-nowrap rounded-[6px] transition-colors cursor-pointer ${
                  activeTab === 'about' || openMenuId === 'about'
                    ? 'text-[#d9232d] bg-[#feeaed]'
                    : 'text-[#1e293b] hover:text-[#d9232d] hover:bg-white/80'
                }`}
              >
                <span className="w-5 h-5 rounded-md bg-[#eef2ff] text-[#4f46e5] flex items-center justify-center shrink-0">
                  <Building2 className="w-3 h-3" />
                </span>
                <span>
                  About<span className="hidden xl:inline">&nbsp;Us</span>
                </span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform ${
                    openMenuId === 'about' ? 'rotate-180 text-[#d9232d]' : 'text-[#979797]'
                  }`}
                />
                <span
                  className={`pointer-events-none hidden lg:block absolute left-2 right-2 bottom-0 h-[2px] rounded-full bg-[#d9232d] transition-transform duration-200 origin-center ${
                    activeTab === 'about' || openMenuId === 'about'
                      ? 'scale-x-100'
                      : 'scale-x-0 group-hover/item:scale-x-100'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Dropdown Menu: About Us */}
          {openMenuId === 'about' && (
            <div
              role="menu"
              aria-label="About Us menu"
              className="hidden md:block absolute right-3 md:right-5 top-full w-[264px] bg-gradient-to-b from-[#ffffff]/98 to-[#f5f8fd]/98 backdrop-blur-md shadow-[0_20px_50px_-12px_rgba(15,23,42,0.22)] border border-t-0 border-[#e2e8f2] rounded-b-[10px] py-1.5 z-40 animate-fadeIn"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => handleTabClick('about')}
                className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 text-[12.5px] font-semibold text-[#1e293b] hover:bg-[#feeaed]/70 hover:text-[#d9232d] transition-colors cursor-pointer"
              >
                <span className="w-6 h-6 rounded-md bg-[#eef2ff] text-[#4f46e5] flex items-center justify-center shrink-0">
                  <Building2 className="w-3.5 h-3.5" />
                </span>
                <span>About Siddhi Kabel</span>
              </button>
              <div className="my-1 border-t border-[#e2e8f2]" />
              {corporateWebsiteUrl ? (
                <a
                  href={corporateWebsiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  role="menuitem"
                  onClick={() => setOpenMenuId(null)}
                  className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 text-[12px] font-semibold text-[#086ac9] hover:bg-[#e6f1ff]/70 transition-colors"
                >
                  <span className="w-6 h-6 rounded-md bg-[#e6f1ff] text-[#086ac9] flex items-center justify-center shrink-0">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                  <span className="leading-snug">Go to our new corporate website</span>
                </a>
              ) : (
                <div
                  role="menuitem"
                  aria-disabled="true"
                  className="w-full px-3.5 py-2.5 text-left flex items-center gap-2.5 text-[12px] font-semibold text-[#086ac9]"
                >
                  <span className="w-6 h-6 rounded-md bg-[#e6f1ff] text-[#086ac9] flex items-center justify-center shrink-0">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                  <span className="leading-snug">Go to our new corporate website</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Multi-Column Mega Flyout: All Electricals */}
        {openMenuId === 'catalogue' && (
          <div className="hidden lg:block absolute left-0 right-0 top-full bg-gradient-to-b from-[#ffffff]/98 to-[#f5f8fd]/98 backdrop-blur-md shadow-[0_20px_50px_-12px_rgba(15,23,42,0.22)] border-t border-[#e2e8f2] rounded-b-[12px] z-40 animate-fadeIn">
            <div className="max-w-[1440px] mx-auto px-6 py-5">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#efeff4]">
                <div>
                  <h3 className="text-[15px] font-bold text-[#3c3c3c]">
                    All Electrical Cables, Switchgear, Marking &amp; Industrial Connectors
                  </h3>
                  <p className="text-[12px] text-[#6f6f6f]">
                    {products.length.toLocaleString('en-IN')} genuine OEM products ready for B2B quotation
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleTabClick('catalogue')}
                  className="text-[12px] font-semibold text-[#d9232d] hover:underline cursor-pointer flex items-center gap-1"
                >
                  <span>Explore Full Catalogue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-5 gap-5">
                {['lapp', 'eaton', 'partex', 'mennekes', 'allied'].map((bId) => {
                  const bMeta = BRAND_META[bId];
                  const bData = megaMenuData[bId] || { totalSkus: 0, categories: [] };
                  return (
                    <div key={bId} className="space-y-2.5 border-r last:border-r-0 border-[#efeff4] pr-3 last:pr-0">
                      <button
                        type="button"
                        onClick={() => handleTabClick(bId)}
                        className="flex items-center justify-between w-full text-left pb-2 border-b border-[#efeff4] group cursor-pointer"
                      >
                        <span className="text-[13px] font-bold text-[#3c3c3c] group-hover:text-[#d9232d]">
                          {bMeta.makeName}
                        </span>
                        <span className="text-[11px] font-medium text-[#6f6f6f] bg-[#f9f9fb] px-1.5 py-0.5 rounded">
                          {bData.totalSkus}
                        </span>
                      </button>
                      <ul className="space-y-1.5">
                        {bData.categories.map((cat) => (
                          <li key={cat.id}>
                            <button
                              type="button"
                              onClick={() => handleCategoryPick(bId, cat.id)}
                              className="w-full text-left text-[12px] text-[#6f6f6f] hover:text-[#d9232d] hover:underline flex items-center justify-between gap-2 py-0.5 cursor-pointer"
                            >
                              <span className="truncate">{cat.name}</span>
                              <span className="text-[10.5px] text-[#979797] shrink-0">{cat.skuCount}</span>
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

        {/* Multi-Column Mega Flyout: Specific Brand */}
        {activeBrandMega && activeBrandMegaData && (
          <div className="hidden lg:block absolute left-0 right-0 top-full bg-gradient-to-b from-[#ffffff]/98 to-[#f5f8fd]/98 backdrop-blur-md shadow-[0_20px_50px_-12px_rgba(15,23,42,0.22)] border-t border-[#e2e8f2] rounded-b-[12px] z-40 animate-fadeIn">
            <div className="h-[3px] w-full" style={{ backgroundColor: activeBrandMega.primaryColor }} />
            <div className="max-w-[1440px] mx-auto px-6 py-5">
              <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#efeff4]">
                <div className="flex items-center gap-3">
                  <div className="h-8 px-2.5 bg-white border border-[#efeff4] rounded flex items-center">
                    <SmartImage
                      src={activeBrandMega.originalLogoImg || activeBrandMega.logoImg}
                      fallbackSrc={activeBrandMega.logoImg}
                      alt={activeBrandMega.makeName}
                      className="max-h-5 w-auto object-contain"
                    />
                  </div>
                  <div>
                    <h3 className="text-[15px] font-bold text-[#3c3c3c]">{activeBrandMega.title}</h3>
                    <p className="text-[11.5px] text-[#6f6f6f]">
                      {activeBrandMega.tagline} · {activeBrandMegaData.totalSkus} Genuine SKUs
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleTabClick(openMenuId)}
                  className="text-[12px] font-semibold text-[#d9232d] hover:underline cursor-pointer flex items-center gap-1"
                >
                  <span>Explore All {activeBrandMega.makeName}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-3 xl:grid-cols-6 gap-5 max-h-[380px] overflow-y-auto">
                {activeBrandMegaData.categories.map((cat) => (
                  <div key={cat.id} className="space-y-2">
                    <button
                      type="button"
                      onClick={() => handleCategoryPick(openMenuId, cat.id)}
                      className="flex items-center gap-2 group w-full text-left cursor-pointer"
                    >
                      <SmartImage
                        src={cat.thumb}
                        alt={cat.name}
                        className="w-9 h-9 object-contain rounded border border-[#efeff4] p-0.5 shrink-0 bg-white"
                      />
                      <div className="min-w-0">
                        <span className="text-[12.5px] font-semibold text-[#3c3c3c] group-hover:text-[#d9232d] leading-snug block line-clamp-2">
                          {cat.name}
                        </span>
                        <span className="text-[10.5px] text-[#979797]">{cat.skuCount} items</span>
                      </div>
                    </button>

                    {cat.topSeries.length > 0 && (
                      <ul className="space-y-1 pl-1">
                        {cat.topSeries.map((ser) => (
                          <li key={ser.name}>
                            <button
                              type="button"
                              onClick={() => handleCategoryPick(openMenuId, cat.id, ser.name)}
                              className="text-[11.5px] text-[#6f6f6f] hover:text-[#d9232d] hover:underline text-left block truncate max-w-full cursor-pointer"
                            >
                              {ser.name}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Slide-out Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden no-print">
          <div className="fixed inset-0 bg-black/60" onClick={onCloseMobileMenu} />
          <aside className="relative w-[300px] max-w-[85vw] bg-white h-full overflow-y-auto shadow-2xl flex flex-col z-10 animate-fadeIn">
            <div className="bg-[#d9232d] text-white px-4 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[13px] font-bold truncate">
                    {currentUser ? currentUser.companyName : 'Siddhi Kabel B2B'}
                  </div>
                  {currentUser ? (
                    <div className="text-[11px] text-white/85 font-mono">{currentUser.id}</div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onCloseMobileMenu?.();
                        onOpenAuth?.('customer');
                      }}
                      className="text-[12px] underline text-white/95 font-semibold cursor-pointer"
                    >
                      Login / Register Company
                    </button>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseMobileMenu}
                className="p-1.5 rounded text-white hover:bg-white/15 cursor-pointer"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 border-b border-[#efeff4] grid grid-cols-2 gap-2 text-[12px]">
              <button
                type="button"
                onClick={() => {
                  onCloseMobileMenu?.();
                  onOpenCart?.();
                }}
                className="flex items-center justify-between p-2.5 bg-[#f9f9fb] rounded-[6px] border border-[#e3e3e3] font-semibold text-[#3c3c3c] cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <ShoppingCart className="w-3.5 h-3.5 text-[#d9232d]" /> Quotation
                </span>
                <span className="bg-[#d9232d] text-white text-[10px] px-1.5 py-0.5 rounded-full">{cartCount}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onCloseMobileMenu?.();
                  onOpenWishlist?.();
                }}
                className="flex items-center justify-between p-2.5 bg-[#f9f9fb] rounded-[6px] border border-[#e3e3e3] font-semibold text-[#3c3c3c] cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-[#d9232d]" /> Wishlist
                </span>
                <span className="bg-[#3c3c3c] text-white text-[10px] px-1.5 py-0.5 rounded-full">
                  {wishlistCount}
                </span>
              </button>
            </div>

            <div className="p-3 flex-1 space-y-3">
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => handleTabClick('catalogue')}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-[6px] bg-[#3c3c3c] text-white text-[12.5px] font-bold cursor-pointer"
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
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-[6px] bg-[#fae0e1]/60 text-[#d9232d] border border-[#d9232d]/20 text-[12.5px] font-bold cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <ClipboardList className="w-4 h-4" />
                    Request Bulk Quote (RFQ)
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#6f6f6f] px-1 mb-2">
                  Shop by Brand &amp; Category
                </div>
                <div className="space-y-1.5">
                  {['lapp', 'eaton', 'partex', 'mennekes', 'allied'].map((bId) => {
                    const bMeta = BRAND_META[bId];
                    const cats = brandCategories?.[bId] || [];
                    const isExpanded = expandedMobileBrand === bId;
                    return (
                      <div key={bId} className="border border-[#e3e3e3] rounded-[6px] overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setExpandedMobileBrand(isExpanded ? null : bId)}
                          className="w-full px-3 py-2.5 bg-[#f9f9fb] flex items-center justify-between text-[12.5px] font-bold text-[#3c3c3c] cursor-pointer"
                        >
                          <span className="flex items-center gap-2">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: bMeta.primaryColor }} />
                            {bMeta.makeName}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-[#6f6f6f] transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                          />
                        </button>
                        {isExpanded && (
                          <div className="divide-y divide-[#efeff4] bg-white">
                            <button
                              type="button"
                              onClick={() => handleTabClick(bId)}
                              className="w-full text-left px-3 py-2 text-[12px] font-semibold text-[#d9232d] hover:bg-[#f9f9fb] cursor-pointer"
                            >
                              All {bMeta.makeName} Products →
                            </button>
                            {cats.map((cat) => (
                              <button
                                key={cat.id}
                                type="button"
                                onClick={() => handleCategoryPick(bId, cat.id)}
                                className="w-full text-left px-3 py-2 text-[12px] text-[#3c3c3c] hover:bg-[#f9f9fb] cursor-pointer"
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

              <div className="border-t border-[#efeff4] pt-3 space-y-1 text-[12px]">
                <button
                  type="button"
                  onClick={() => handleTabClick('about')}
                  className="w-full text-left px-3 py-2 rounded text-[#3c3c3c] hover:bg-[#f9f9fb] font-medium cursor-pointer"
                >
                  About Siddhi Kabel
                </button>
                {corporateWebsiteUrl ? (
                  <a
                    href={corporateWebsiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={onCloseMobileMenu}
                    className="flex items-center gap-2 px-3 py-2 rounded text-[#086ac9] hover:bg-[#e6f1ff]/60 font-medium"
                  >
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    <span>Go to our new corporate website</span>
                  </a>
                ) : (
                  <div className="flex items-center gap-2 px-3 py-2 rounded text-[#086ac9] font-medium">
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    <span>Go to our new corporate website</span>
                  </div>
                )}
                <a
                  href={`https://wa.me/91${companyInfo?.phones?.[0] || '9886058511'}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-3 py-2 rounded text-[#0a7205] bg-[#f6fff5] font-semibold"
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
