import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Zap,
  Pause,
  Play
} from 'lucide-react';
import { initialBrandCategories } from '../data/brandCategories';
import {
  BRAND_META,
  resolveBrandId,
  resolveCategoryImage,
  doesProductMatchCategory
} from '../utils/productHelpers';
import SmartImage from './SmartImage';

const SLIDES = [
  {
    id: 'lapp',
    tabTitle: 'LAPP Cables',
    tabSubtitle: 'ÖLFLEX® & SKINTOP®',
    brandName: 'LAPP',
    accentColor: '#FF5900',
    eyebrow: 'Authorized LAPP Stockist · Bengaluru Hub',
    logoImg: '/assets/logos/lapp_original.png',
    fallbackLogoImg: '/assets/logos/lapp_clean.png',
    headline: 'Industrial Power, Control & Data Cables Ready to Dispatch',
    subheadline:
      'ÖLFLEX® Classic 110, 110 SY/CY, UNITRONIC® Data, SKINTOP® Glands & SILVYN® Conduits stocked for panel builders & OEMs.',
    primaryBtn: 'Shop LAPP Catalogue',
    secondaryBtn: 'Bulk BOM Quote',
    productHeroImg: '/assets/products/lapp_hero.png',
    fallbackHeroImg: '/assets/products/lapp_1.png',
    gradient: 'from-[#fff6ef] via-white to-[#ffeadc]',
    orbColor: 'rgba(255, 89, 0, 0.14)',
    badgeColor: 'text-[#c2410c] bg-white/90 border-orange-200 shadow-2xs'
  },
  {
    id: 'eaton',
    tabTitle: 'Eaton Switchgear',
    tabSubtitle: 'MCCB, DILM & UPS',
    brandName: 'EATON',
    accentColor: '#0065B3',
    eyebrow: 'Authorized Eaton Partner · Switchgear & Power',
    logoImg: '/assets/logos/eaton_clean.png',
    fallbackLogoImg: '/assets/logos/eaton_clean.png',
    headline: 'Circuit Protection, Contactors & Bussmann® Industrial Fuses',
    subheadline:
      'Genuine DILM Contactors, NZM MCCBs, ACB/VCB Breakers and Industrial 3-Phase UPS systems with full GST invoicing.',
    primaryBtn: 'Shop Eaton Range',
    secondaryBtn: 'Bulk BOM Quote',
    productHeroImg: '/assets/products/eaton_hero.png',
    fallbackHeroImg: '/assets/products/eaton_1.png',
    gradient: 'from-[#eef6ff] via-white to-[#dcebff]',
    orbColor: 'rgba(0, 101, 179, 0.14)',
    badgeColor: 'text-[#0065B3] bg-white/90 border-blue-200 shadow-2xs'
  },
  {
    id: 'partex',
    tabTitle: 'Partex Marking',
    tabSubtitle: 'Markers & Printers',
    brandName: 'PARTEX',
    accentColor: '#334155',
    eyebrow: 'Authorized Partex Partner · Sweden',
    logoImg: '/assets/logos/partex_clean.png',
    fallbackLogoImg: '/assets/logos/partex_clean.png',
    headline: 'Precision Wire Markers, Heat Shrink Tubes & Marking Machines',
    subheadline:
      'Over 4,400 genuine Partex marker variants, UV cable ties, engraved labels, and thermal ferrule printers in ready stock.',
    primaryBtn: 'Shop Partex Markers',
    secondaryBtn: 'Bulk BOM Quote',
    productHeroImg: '/assets/products/partex_hero.png',
    fallbackHeroImg: '/assets/products/partex_1.png',
    gradient: 'from-[#fffceb] via-white to-[#fff2ba]',
    orbColor: 'rgba(234, 179, 8, 0.16)',
    badgeColor: 'text-[#854d0e] bg-white/90 border-amber-300 shadow-2xs'
  },
  {
    id: 'mennekes',
    tabTitle: 'Mennekes CEE',
    tabSubtitle: 'IP44 / IP67 Plugs',
    brandName: 'MENNEKES',
    accentColor: '#D71920',
    eyebrow: 'Authorized Mennekes Partner · Germany',
    logoImg: '/assets/logos/mennekes_clean.png',
    fallbackLogoImg: '/assets/logos/mennekes_clean.png',
    headline: 'German-Engineered CEE Industrial Plugs, Sockets & Distribution',
    subheadline:
      '16A to 125A IP44/IP67 CEE plugs, panel inlets, switched/interlocked receptacles and AMAXX® distribution boards.',
    primaryBtn: 'Shop Mennekes CEE',
    secondaryBtn: 'Bulk BOM Quote',
    productHeroImg: '/assets/products/mennekes_hero.png',
    fallbackHeroImg: '/assets/products/mennekes_1.png',
    gradient: 'from-[#fff0f1] via-white to-[#ffe0e2]',
    orbColor: 'rgba(215, 25, 32, 0.14)',
    badgeColor: 'text-[#d9232d] bg-white/90 border-rose-200 shadow-2xs'
  },
  {
    id: 'allied',
    tabTitle: 'Allied Electricals',
    tabSubtitle: 'Armoured & Earthing',
    brandName: 'ALLIED PRODUCTS',
    accentColor: '#7E22CE',
    eyebrow: 'Siddhi Kabel Allied & Infrastructure Supply',
    logoImg: '/assets/logos/allied_clean.png',
    fallbackLogoImg: '/assets/siddhi_logo.png',
    headline: 'LT/HT Armoured Cables, Earthing Kits, Tools & LED Retrofits',
    subheadline:
      'Complete project balance-of-material support covering chemical earthing, VDE crimping tools, and industrial lighting.',
    primaryBtn: 'Shop Allied Range',
    secondaryBtn: 'Bulk BOM Quote',
    productHeroImg: '/assets/products/allied_hero.png',
    fallbackHeroImg: '/assets/products/allied_armoured_cables.png',
    gradient: 'from-[#f6f0ff] via-white to-[#ebdfff]',
    orbColor: 'rgba(126, 34, 206, 0.14)',
    badgeColor: 'text-[#7E22CE] bg-white/90 border-purple-200 shadow-2xs'
  }
];

const BRAND_SEQUENCE = ['lapp', 'eaton', 'partex', 'mennekes', 'allied'];

const BRAND_TILE_THEMES = {
  lapp: {
    accent: '#FF5900',
    pastel: 'bg-gradient-to-br from-[#fff7f0] via-[#fffcfa] to-[#ffecdc] border-[#f9d7ba]',
    badge: 'LAPP'
  },
  eaton: {
    accent: '#0065B3',
    pastel: 'bg-gradient-to-br from-[#eff6ff] via-[#f9fcff] to-[#e1edff] border-[#c8dcfb]',
    badge: 'EATON'
  },
  partex: {
    accent: '#D97706',
    pastel: 'bg-gradient-to-br from-[#fffdf0] via-[#fffef7] to-[#fef4ce] border-[#f3e198]',
    badge: 'PARTEX'
  },
  mennekes: {
    accent: '#D71920',
    pastel: 'bg-gradient-to-br from-[#fff2f3] via-[#fffafa] to-[#ffe4e6] border-[#f7c8ce]',
    badge: 'MENNEKES'
  },
  allied: {
    accent: '#15803d',
    pastel: 'bg-gradient-to-br from-[#f1fcf5] via-[#f9fefb] to-[#e4f8eb] border-[#c4ebd0]',
    badge: 'ALLIED'
  }
};

const SLIDE_INTERVAL_MS = 5000;

/* Independent per-box delays & intervals (supports 4, 5, or 6+ right-side boxes without lockstep movement) */
const RIGHT_SLOT_SCHEDULES = [
  { initialDelayMs: 1200, intervalMs: 4300 },
  { initialDelayMs: 2500, intervalMs: 5100 },
  { initialDelayMs: 3800, intervalMs: 4700 },
  { initialDelayMs: 5000, intervalMs: 5600 },
  { initialDelayMs: 6200, intervalMs: 5300 },
  { initialDelayMs: 7400, intervalMs: 6000 }
];

const INNER_TRANSITION_MS = 850;

function RightFixedCategoryBox({ slotIdx, slotTiles = [], paused = false, onSelectCategory }) {
  const schedule = RIGHT_SLOT_SCHEDULES[slotIdx % RIGHT_SLOT_SCHEDULES.length];
  const [slotState, setSlotState] = useState({ currentIdx: 0, prevIdx: null, stepSeq: 0 });
  const [isHovered, setIsHovered] = useState(false);
  const startedRef = useRef(false);
  const clearTimerRef = useRef(null);

  const count = slotTiles.length;
  const currentIdx = count > 0 ? slotState.currentIdx % count : 0;
  const prevIdx =
    slotState.prevIdx !== null && count > 1 ? slotState.prevIdx % count : null;

  const activeTile = slotTiles[currentIdx];
  const outgoingTile = prevIdx !== null && prevIdx !== currentIdx ? slotTiles[prevIdx] : null;

  useEffect(() => {
    return () => {
      if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (paused || isHovered || count <= 1) return undefined;
    const waitMs = startedRef.current ? schedule.intervalMs : schedule.initialDelayMs;
    const timer = window.setTimeout(() => {
      startedRef.current = true;
      setSlotState((prev) => {
        const nextIdx = (prev.currentIdx + 1) % count;
        return {
          currentIdx: nextIdx,
          prevIdx: prev.currentIdx,
          stepSeq: prev.stepSeq + 1
        };
      });
      if (clearTimerRef.current) window.clearTimeout(clearTimerRef.current);
      clearTimerRef.current = window.setTimeout(() => {
        setSlotState((prev) => ({ ...prev, prevIdx: null }));
      }, INNER_TRANSITION_MS);
    }, waitMs);

    return () => window.clearTimeout(timer);
  }, [paused, isHovered, count, schedule.initialDelayMs, schedule.intervalMs, slotState.currentIdx]);

  if (!activeTile) return null;

  const renderTileCopy = (tile) => (
    <div className="min-w-0">
      <div className="flex items-center justify-between gap-1 mb-1">
        <span className="inline-block text-[9.5px] sm:text-[10px] font-bold uppercase text-[#d9232d] bg-white/90 group-hover:bg-[#d9232d] group-hover:text-white border border-[#f5c2c7]/60 px-1.5 py-0.5 rounded-[4px] transition-colors shadow-2xs">
          {tile.cta}
        </span>
        <ArrowRight className="w-3 h-3 text-[#64748b] group-hover:text-[#d9232d] group-hover:translate-x-0.5 transition-all" />
      </div>
      <h3 className="text-[12px] sm:text-[13px] font-bold text-[#1e293b] group-hover:text-[#086ac9] leading-snug line-clamp-2 transition-colors">
        {tile.title}
      </h3>
      <p className="text-[10.5px] sm:text-[11px] text-[#64748b] truncate mt-0.5">{tile.tag}</p>
    </div>
  );

  return (
    <button
      type="button"
      data-slot-delay={schedule.initialDelayMs}
      data-slot-interval={schedule.intervalMs}
      onClick={() => onSelectCategory?.(activeTile.brandId, activeTile.categoryId)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="ecom-card card-sheen bg-white p-2.5 sm:p-3 flex flex-col justify-between text-left group cursor-pointer relative overflow-hidden"
    >
      <span
        className="absolute top-0 left-0 right-0 h-[3px] opacity-85 group-hover:opacity-100 transition-[background-color,opacity] duration-700"
        style={{ backgroundColor: activeTile.accent }}
      />

      {/* Top Copy Slot: outer box stays fixed while outgoing & incoming text cross-slide inside */}
      <div className="grid grid-cols-1 grid-rows-1 min-h-[76px] sm:min-h-[80px] overflow-hidden min-w-0">
        {outgoingTile && (
          <div
            key={`out-copy-${slotState.stepSeq}`}
            className="col-start-1 row-start-1 inner-slide-out min-w-0"
            aria-hidden="true"
          >
            {renderTileCopy(outgoingTile)}
          </div>
        )}
        <div
          key={`in-copy-${slotState.stepSeq}`}
          className={`col-start-1 row-start-1 min-w-0 ${slotState.stepSeq > 0 ? 'inner-slide-in' : ''}`}
        >
          {renderTileCopy(activeTile)}
        </div>
      </div>

      {/* Bottom Thumbnail Slot: fixed white thumbnail frame with zero-blink dual-layer inner scroll */}
      <div className="h-[84px] sm:h-[104px] p-0.5 grid grid-cols-1 grid-rows-1 items-center justify-items-center mt-1.5 sm:mt-2 rounded-[8px] bg-white border border-white shadow-2xs overflow-hidden">
        {outgoingTile && (
          <div
            key={`out-img-${slotState.stepSeq}`}
            className="col-start-1 row-start-1 w-full h-full flex items-center justify-center inner-slide-out"
            aria-hidden="true"
          >
            <SmartImage
              src={outgoingTile.img}
              alt=""
              loading="eager"
              className="w-full h-full object-contain"
            />
          </div>
        )}
        <div
          key={`in-img-${slotState.stepSeq}`}
          className={`col-start-1 row-start-1 w-full h-full flex items-center justify-center ${
            slotState.stepSeq > 0 ? 'inner-slide-in' : ''
          }`}
        >
          <SmartImage
            src={activeTile.img}
            alt={activeTile.title}
            loading="eager"
            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      </div>
    </button>
  );
}

export default function HeroCarousel({
  onExploreBrand,
  onSelectCategory,
  onOpenQuote,
  brandCategories = initialBrandCategories,
  products = []
}) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const allCategoryTiles = useMemo(() => {
    const tiles = [];
    BRAND_SEQUENCE.forEach((bId) => {
      const cats = brandCategories?.[bId] || initialBrandCategories[bId] || [];
      const bProds = products.filter((p) => resolveBrandId(p.make) === bId);
      const bMeta = BRAND_META[bId] || {};
      const tileTheme = BRAND_TILE_THEMES[bId] || BRAND_TILE_THEMES.lapp;

      cats.forEach((cat) => {
        const skuCount = bProds.filter((p) => doesProductMatchCategory(p, bId, cat)).length;
        tiles.push({
          key: `${bId}-${cat.id}`,
          title: cat.name,
          tag:
            skuCount > 0
              ? `${skuCount.toLocaleString('en-IN')} Genuine SKUs`
              : cat.usedIn || bMeta.tagline || 'Explore Range',
          cta: tileTheme.badge,
          accent: tileTheme.accent,
          pastel: tileTheme.pastel,
          img: resolveCategoryImage(bId, cat),
          brandId: bId,
          categoryId: cat.id
        });
      });
    });
    return tiles;
  }, [brandCategories, products]);

  const index = slideIndex % SLIDES.length;
  const slide = SLIDES[index];

  const slotBuckets = useMemo(() => {
    const slotCount = Math.min(4, allCategoryTiles.length || 0);
    const buckets = Array.from({ length: slotCount }, () => []);
    if (!slotCount) return buckets;
    allCategoryTiles.forEach((tile, idx) => {
      buckets[idx % slotCount].push(tile);
    });
    return buckets;
  }, [allCategoryTiles]);

  useEffect(() => {
    if (paused) return undefined;
    const timer = window.setTimeout(() => {
      setSlideIndex((prev) => (prev + 1) % SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [slideIndex, paused]);

  const handleStep = (delta) => {
    setSlideIndex((prev) => (prev + delta + SLIDES.length) % SLIDES.length);
  };

  return (
    <section className="max-w-[1440px] mx-auto w-full px-3 md:px-5 pt-3.5 pb-1">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* LEFT: Premium Animated Hero Showcase + 5-Tab Live Progress Strip */}
        <div className="lg:col-span-8 ecom-section overflow-hidden flex flex-col justify-between group/hero">
          <div
            className={`relative flex-1 bg-gradient-to-br ${slide.gradient} transition-colors duration-1000 px-4 sm:px-11 py-4 sm:py-6 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-5 min-h-[215px] sm:min-h-[290px] overflow-hidden`}
          >
            {/* Subtle Engineering Texture + Breathing Ambient Radial Aura */}
            <div className="absolute inset-0 bg-tech-grid opacity-60 pointer-events-none" />
            <div
              className="hidden sm:block aura-pulse absolute -right-12 -top-12 w-72 h-72 rounded-full blur-3xl pointer-events-none transition-colors duration-1000"
              style={{ backgroundColor: slide.orbColor }}
            />
            <div
              className="absolute top-0 left-0 right-0 h-1 transition-colors duration-1000"
              style={{ backgroundColor: slide.accentColor }}
            />

            {/* Floating Glass Prev/Next/Pause Controls */}
            <button
              type="button"
              onClick={() => handleStep(-1)}
              className="hidden sm:flex absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-11 bg-white/85 backdrop-blur-sm hover:bg-white border border-slate-200/90 rounded-[6px] shadow-md items-center justify-center text-[#3c3c3c] hover:text-[#d9232d] opacity-75 group-hover/hero:opacity-100 transition-all cursor-pointer hover:scale-105"
              aria-label="Previous banner"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              className="hidden sm:flex absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-11 bg-white/85 backdrop-blur-sm hover:bg-white border border-slate-200/90 rounded-[6px] shadow-md items-center justify-center text-[#3c3c3c] hover:text-[#d9232d] opacity-75 group-hover/hero:opacity-100 transition-all cursor-pointer hover:scale-105"
              aria-label="Next banner"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume banner rotation' : 'Pause banner rotation'}
              className="hidden sm:flex absolute right-3 top-3 z-20 w-7 h-7 rounded-full bg-white/80 backdrop-blur-sm border border-slate-200/80 text-[#6f6f6f] hover:text-[#3c3c3c] items-center justify-center opacity-70 group-hover/hero:opacity-100 transition-opacity cursor-pointer shadow-2xs"
            >
              {paused ? <Play className="w-3 h-3 fill-current" /> : <Pause className="w-3 h-3" />}
            </button>

            {/* Left Editorial & CTA Content */}
            <div key={`copy-${slide.id}`} className="w-full flex-1 space-y-2 sm:space-y-2.5 z-10 min-w-0 hero-slow-transition">
              <div className="flex flex-wrap items-center gap-2">
                <div className="bg-white px-2.5 py-1 rounded-[6px] border border-slate-200/90 h-7 sm:h-8 flex items-center shrink-0 shadow-xs">
                  <SmartImage
                    src={slide.logoImg}
                    fallbackSrc={slide.fallbackLogoImg}
                    alt={slide.brandName}
                    className="h-4 sm:h-5 w-auto object-contain"
                  />
                </div>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full border text-[10px] sm:text-[10.5px] font-semibold ${slide.badgeColor}`}>
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate max-w-[200px] sm:max-w-none">{slide.eyebrow}</span>
                </span>
              </div>

              <h1 className="text-[18px] sm:text-[24px] xl:text-[28px] font-extrabold text-[#1e293b] leading-[1.18] tracking-tight max-w-xl">
                {slide.headline}
              </h1>

              <p className="text-[12px] sm:text-[13px] text-[#525866] leading-relaxed max-w-lg line-clamp-2 sm:line-clamp-3">
                {slide.subheadline}
              </p>

              <div className="pt-1.5 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => onExploreBrand(slide.id)}
                  className="btn-shine px-3 sm:px-5 py-2.5 rounded-[6px] bg-gradient-to-r from-[#d9232d] to-[#b91c24] text-white text-[11.5px] sm:text-[12.5px] font-bold uppercase tracking-wide flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
                >
                  <span className="truncate">{slide.primaryBtn}</span>
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => (onOpenQuote ? onOpenQuote() : onExploreBrand(slide.id))}
                  className="px-3 sm:px-4 py-2.5 rounded-[6px] bg-white/95 hover:bg-white text-[#3c3c3c] border border-slate-300 hover:border-[#3c3c3c] hover:shadow-xs text-[11.5px] sm:text-[12.5px] font-semibold transition-all cursor-pointer truncate"
                >
                  {slide.secondaryBtn}
                </button>
              </div>
            </div>

            {/* Right Clean Studio Floating Showcase Stage */}
            <div key={`stage-${slide.id}`} className="w-full sm:w-[230px] md:w-[260px] xl:w-[300px] shrink-0 z-10 hero-slow-transition">
              <div className="hero-float card-sheen bg-white/95 backdrop-blur-sm rounded-[12px] border border-white shadow-[0_14px_34px_-10px_rgba(15,23,42,0.2)] p-2.5 sm:p-3.5 flex flex-col items-center hover:-translate-y-1 transition-transform duration-300">
                <div className="w-full h-[150px] sm:h-[195px] md:h-[205px] p-0.5 flex items-center justify-center bg-white border border-[#e6edf7] rounded-[8px] overflow-hidden">
                  <SmartImage
                    src={slide.productHeroImg}
                    fallbackSrc={slide.fallbackHeroImg}
                    alt={slide.brandName}
                    className="w-full h-full object-contain transition-transform duration-500 hover:scale-105"
                  />
                </div>
                <div className="w-full pt-2 mt-1.5 border-t border-[#efeff4] flex items-center justify-between text-[11px]">
                  <span className="inline-flex items-center gap-1 text-[#0a7205] font-bold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0a7205] animate-pulse" />
                    <Zap className="w-3 h-3 fill-[#0a7205]" /> Ex-Stock Ready
                  </span>
                  <button
                    type="button"
                    onClick={() => onExploreBrand(slide.id)}
                    className="text-[#086ac9] font-bold hover:underline cursor-pointer"
                  >
                    Explore Range →
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive 5-Tab Bottom Caption Strip with Live Animated Progress Bar */}
          <div className="flex sm:grid sm:grid-cols-5 overflow-x-auto no-scrollbar bg-[#f7f9fd] border-t border-[#e2e8f2]">
            {SLIDES.map((s, idx) => {
              const isActive = idx === index;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  className={`relative min-w-[98px] sm:min-w-0 py-2 sm:py-2.5 px-2 text-center border-r last:border-r-0 border-[#e2e8f2] transition-colors cursor-pointer shrink-0 ${
                    isActive
                      ? 'text-[#d9232d] bg-[#fff0f1]'
                      : 'text-[#3c3c3c] hover:bg-white/80'
                  }`}
                >
                  <div className="text-[11px] sm:text-[12px] font-bold truncate">{s.tabTitle}</div>
                  <div className="hidden sm:block text-[10px] sm:text-[11px] text-[#6f6f6f] truncate mt-0.5">
                    {s.tabSubtitle}
                  </div>
                  {isActive && (
                    <span
                      key={`prog-${slideIndex}-${paused ? 'p' : 'r'}`}
                      className={`absolute left-0 right-0 bottom-0 h-[3px] bg-[#d9232d] ${
                        paused ? '' : 'hero-progress-bar'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT: Fixed 2x2 Category Boxes — Each Box Scrolls Its Own Content Independently With Distinct Delay & Timing */}
        <div className="lg:col-span-4 grid grid-cols-2 gap-2.5 sm:gap-3">
          {slotBuckets.map((tilesForSlot, slotIdx) => (
            <RightFixedCategoryBox
              key={`right-slot-${slotIdx}`}
              slotIdx={slotIdx}
              slotTiles={tilesForSlot}
              paused={paused}
              onSelectCategory={onSelectCategory}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
