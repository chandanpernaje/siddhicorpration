import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Cable, Cpu, Tag, Plug, Wrench, Award } from 'lucide-react';
import {
  BRAND_META,
  resolveBrandId,
  resolveProductImage,
  doesProductMatchCategory,
  resolveCategoryImage
} from '../utils/productHelpers';
import SmartImage from './SmartImage';
import ProductCard from './ProductCard';
import useReveal from '../hooks/useReveal';

const CATEGORY_SERIES_LABELS = {
  lapp: {
    'power-and-control-cables': 'ÖLFLEX®',
    'data-communication-systems': 'UNITRONIC®',
    'cable-glands-and-nuts': 'SKINTOP®',
    'cable-protective': 'SILVYN®',
    'cabinet-single-core': 'ÖLFLEX® UNIPLUS',
    'domestic-housing-wire': 'ÖLFLEX® UNIPLUS INFRA'
  },
  eaton: {
    contactors: { top: 'Contactors', bottom: 'Motor and load switching' },
    'mcb-mpcb-mccb': { top: 'MCB, MPCB and MCCB', bottom: 'Circuit breakers' },
    acb: { top: 'ACB', bottom: 'Air circuit breakers' },
    vcb: { top: 'VCB', bottom: 'Vacuum circuit breakers' },
    'bussmann-fuse': { top: 'Bussmann® Fuses', bottom: 'Fuses and fuse holders' },
    ups: { top: 'Single / 3-Phase UPS', bottom: 'Uninterruptible power supply' }
  },
  partex: {
    'marking-machines': { top: 'Marking Machines', bottom: 'Printers for markers and labels' },
    'cable-wire-markers': { top: 'Cable and Wire Markers', bottom: 'PM, PTM, PY, PZ markers' },
    'cable-ties': { top: 'Cable Ties and Fixings', bottom: 'Ties, clips and mounts' },
    accessories: { top: 'Cable Accessories', bottom: 'Mounts, tools and fixings' },
    'customised-labels': { top: 'Component Markers', bottom: 'Markers for devices and panels' },
    'heat-shrink-tubes': { top: 'Cable Accessories & Heat Shrink', bottom: 'Protection and insulation' }
  },
  mennekes: {
    'cee-panel-receptacles': { top: 'CEE Panel Mounted Receptacles', bottom: 'Sockets for panels and machines' },
    'cee-plugs': { top: 'CEE Plugs', bottom: 'Industrial plugs' },
    'cee-connectors': { top: 'CEE Plugs and Connectors', bottom: 'Plugs with matching connectors' },
    'fused-switched-receptacles': {
      top: 'CEE Receptacles – Fused & Switched',
      bottom: 'Receptacles with built-in protection'
    },
    'panel-inlets': { top: 'CEE Panel Mounted Inlets', bottom: 'Inlets for equipment' },
    'amaxx-boards': { top: 'AMAXX Modular Distribution Boards', bottom: 'Modular distribution boards' }
  },
  allied: {
    'armoured-cables': 'XLPE / PVC',
    'earthing-kits': 'EARTHING',
    'repair-tools': '1000V VDE',
    'office-lighting': 'LED LIGHTING'
  }
};

const MAX_CAROUSEL_SKUS = 20;

const BRAND_SCROLL_TIMINGS = [
  { delaySec: 0, speedFactor: 1.0 },
  { delaySec: -5.4, speedFactor: 1.45 },
  { delaySec: -11.2, speedFactor: 0.85 },
  { delaySec: -3.1, speedFactor: 1.32 },
  { delaySec: -8.4, speedFactor: 1.15 }
];

function SpotlightCarousel({ items = [], renderItem, delaySec = 0, speedFactor = 1 }) {
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const nudgeRafRef = useRef(null);
  const resumeTimerRef = useRef(null);
  const draggedAtRef = useRef(0);
  const touchStateRef = useRef(null);
  const [isTouchPaused, setIsTouchPaused] = useState(false);

  const cycleCount = items.length === 0 ? 0 : items.length >= 7 ? 1 : Math.ceil(7 / items.length);
  const repeatedGroups = useMemo(() => {
    if (!items.length || !cycleCount) return [];
    const list = [];
    for (let c = 0; c < cycleCount; c += 1) {
      for (let i = 0; i < items.length; i += 1) {
        list.push({ prod: items[i], idx: `${c}-${i}` });
      }
    }
    return list;
  }, [items, cycleCount]);

  const perHalfCards = repeatedGroups.length;
  const baseDurationSec = Math.max(20, Math.round(perHalfCards * 3));
  const durationSec = Math.max(16, Math.round(baseDurationSec * speedFactor));

  useEffect(() => {
    return () => {
      if (nudgeRafRef.current) cancelAnimationFrame(nudgeRafRef.current);
      if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    };
  }, []);

  if (!items.length) return null;

  const wrapTime = (ms, totalMs) => {
    if (!totalMs) return 0;
    const mod = ms % totalMs;
    return mod < 0 ? mod + totalMs : mod;
  };

  const nudgeBy = (dir) => {
    const track = trackRef.current;
    const totalMs = durationSec * 1000;
    const anim = track?.getAnimations?.()?.[0];
    if (!anim || !totalMs) {
      viewportRef.current?.scrollBy({ left: dir * 440, behavior: 'smooth' });
      return;
    }
    if (nudgeRafRef.current) cancelAnimationFrame(nudgeRafRef.current);
    const shiftMs = dir * ((totalMs / Math.max(perHalfCards, 1)) * 1.8);
    const startVal = Number(anim.currentTime) || 0;
    const startTs = performance.now();
    const glideDuration = 320;

    const step = (now) => {
      const t = Math.min(1, (now - startTs) / glideDuration);
      const eased = 1 - Math.pow(1 - t, 3);
      anim.currentTime = wrapTime(startVal + shiftMs * eased, totalMs);
      if (t < 1) {
        nudgeRafRef.current = requestAnimationFrame(step);
      } else {
        nudgeRafRef.current = null;
      }
    };
    nudgeRafRef.current = requestAnimationFrame(step);
  };

  const handleTouchStart = (e) => {
    if (e.touches.length !== 1) return;
    if (resumeTimerRef.current) clearTimeout(resumeTimerRef.current);
    if (nudgeRafRef.current) cancelAnimationFrame(nudgeRafRef.current);
    const track = trackRef.current;
    const anim = track?.getAnimations?.()?.[0];
    const halfWidth = (track?.scrollWidth || 0) / 2;
    touchStateRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      startTimeMs: Number(anim?.currentTime) || 0,
      halfWidth: halfWidth > 0 ? halfWidth : 1200,
      locked: null
    };
  };

  const handleTouchMove = (e) => {
    const state = touchStateRef.current;
    if (!state || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - state.x;
    const dy = e.touches[0].clientY - state.y;

    if (!state.locked) {
      if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
        state.locked = 'vertical';
        return;
      }
      if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
        state.locked = 'horizontal';
        setIsTouchPaused(true);
      }
    }

    if (state.locked === 'horizontal') {
      const anim = trackRef.current?.getAnimations?.()?.[0];
      const totalMs = durationSec * 1000;
      if (anim && totalMs > 0) {
        const deltaMs = (-dx / state.halfWidth) * totalMs;
        anim.currentTime = wrapTime(state.startTimeMs + deltaMs, totalMs);
      }
      draggedAtRef.current = Date.now();
    }
  };

  const handleTouchEnd = () => {
    const state = touchStateRef.current;
    touchStateRef.current = null;
    if (state?.locked === 'horizontal') {
      resumeTimerRef.current = setTimeout(() => {
        setIsTouchPaused(false);
      }, 700);
    }
  };

  const handleClickCapture = (e) => {
    if (Date.now() - draggedAtRef.current < 160) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <div className="relative group/carousel flex-1 flex flex-col h-full">
      <button
        type="button"
        onClick={() => nudgeBy(-1)}
        className="hidden md:flex absolute left-1.5 top-1/2 -translate-y-1/2 z-20 w-8 h-12 bg-white/90 hover:bg-white backdrop-blur-md border border-[#e3e3e3] hover:border-[#d9232d]/40 shadow-lg rounded-[6px] items-center justify-center text-[#3c3c3c] hover:text-[#d9232d] opacity-0 group-hover/carousel:opacity-95 hover:opacity-100 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
        aria-label="Scroll left"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <div
        ref={viewportRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        onClickCapture={handleClickCapture}
        style={{
          maskImage: 'linear-gradient(to right, transparent 0%, #000 12px, #000 calc(100% - 22px), transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, #000 12px, #000 calc(100% - 22px), transparent 100%)'
        }}
        className="spotlight-marquee-viewport no-scrollbar flex-1 flex items-stretch py-0 my-0 px-0.5 [&_.ecom-card:hover]:!translate-y-0"
      >
        <div
          ref={trackRef}
          style={{
            animationDuration: `${durationSec}s`,
            animationDelay: `${delaySec}s`
          }}
          className={`spotlight-marquee-track shrink-0 min-h-full items-stretch ${isTouchPaused ? 'is-paused' : ''}`}
        >
          <div className="flex items-stretch min-h-full shrink-0 gap-3 pr-3">
            {repeatedGroups.map(({ prod, idx }) => renderItem(prod, `a-${prod.id || prod.partNo || idx}-${idx}`))}
          </div>
          <div className="spotlight-marquee-clone flex items-stretch min-h-full shrink-0 gap-3 pr-3" aria-hidden="true">
            {repeatedGroups.map(({ prod, idx }) => renderItem(prod, `b-${prod.id || prod.partNo || idx}-${idx}`))}
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => nudgeBy(1)}
        className="hidden md:flex absolute right-1.5 top-1/2 -translate-y-1/2 z-20 w-8 h-12 bg-white/90 hover:bg-white backdrop-blur-md border border-[#e3e3e3] hover:border-[#d9232d]/40 shadow-lg rounded-[6px] items-center justify-center text-[#3c3c3c] hover:text-[#d9232d] opacity-0 group-hover/carousel:opacity-95 hover:opacity-100 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
        aria-label="Scroll right"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}

const BRAND_ACCENT_COLORS = {
  lapp: '#f97316',
  eaton: '#005eb8',
  partex: '#334155',
  mennekes: '#d9232d',
  allied: '#16a34a'
};

const BRAND_PASTEL_THEMES = {
  lapp: {
    icon: Cable,
    sectionBg: 'bg-gradient-to-br from-[#fff7f0] via-[#fffdfb] to-[#ffefe2] border-[#f7dac2]',
    sidebarBg: 'bg-[#fff2e6]/90 border-[#f6d5b8]',
    iconChip: 'bg-[#ffecd8] text-[#ea580c] border-[#fad0ab]'
  },
  eaton: {
    icon: Cpu,
    sectionBg: 'bg-gradient-to-br from-[#f1f7ff] via-[#fafcff] to-[#e6f0ff] border-[#cddff7]',
    sidebarBg: 'bg-[#e8f1ff]/90 border-[#c7dcfa]',
    iconChip: 'bg-[#dcebff] text-[#005eb8] border-[#bcd5fb]'
  },
  partex: {
    icon: Tag,
    sectionBg: 'bg-gradient-to-br from-[#fffdf0] via-[#fffef8] to-[#fef6d6] border-[#f3e29f]',
    sidebarBg: 'bg-[#fef7d8]/85 border-[#f1dc8a]',
    iconChip: 'bg-[#fef0b8] text-[#a16207] border-[#ecd16e]'
  },
  mennekes: {
    icon: Plug,
    sectionBg: 'bg-gradient-to-br from-[#fff2f3] via-[#fffafa] to-[#ffe5e8] border-[#f4cbd0]',
    sidebarBg: 'bg-[#ffe8eb]/90 border-[#f4c2c9]',
    iconChip: 'bg-[#ffdce0] text-[#d9232d] border-[#f4b6be]'
  },
  allied: {
    icon: Wrench,
    sectionBg: 'bg-gradient-to-br from-[#f1fcf5] via-[#f9fefb] to-[#e4f8eb] border-[#c4ebd0]',
    sidebarBg: 'bg-[#e5f9ec]/90 border-[#bce8cb]',
    iconChip: 'bg-[#d3f6df] text-[#15803d] border-[#aee6c1]'
  }
};

const SPOTLIGHT_SECTIONS = [
  {
    brandId: 'lapp',
    heading: 'LAPP POWER, CONTROL, DATA CABLES & GLANDS',
    aboutLabel: 'ABOUT LAPP:',
    aboutText:
      'Lapp is a global manufacturer of industrial cables, connectors and cable accessories, headquartered in Stuttgart, Germany, founded in 1959 after inventing the ÖLFLEX® control cable. It supplies engineered connectivity solutions for automation, machinery and infrastructure, covering power and control cables, data communication, cable glands, protective conduits and control-cabinet wiring.',
    viewAllLabel: 'VIEW ALL LAPP',
    featuredCats: [
      'power-and-control-cables',
      'data-communication-systems',
      'cable-glands-and-nuts',
      'cable-protective',
      'cabinet-single-core',
      'domestic-housing-wire'
    ]
  },
  {
    brandId: 'eaton',
    heading: 'EATON SWITCHGEAR, BREAKERS, FUSES & UPS',
    aboutLabel: 'ABOUT EATON:',
    aboutText:
      'Eaton is a global intelligent power management company, headquartered in Dublin, Ireland, with roots going back to 1911. It makes electrical, industrial and mobility products that help people use power more safely, reliably and efficiently. Its electrical range covers switching, protection, backup power and distribution, from a single motor starter to a full substation.',
    viewAllLabel: 'VIEW ALL EATON',
    featuredCats: ['contactors', 'mcb-mpcb-mccb', 'acb', 'vcb', 'bussmann-fuse', 'ups']
  },
  {
    brandId: 'partex',
    heading: 'PARTEX WIRE MARKERS, TIES & PRINTING SYSTEMS',
    aboutLabel: 'ABOUT PARTEX:',
    aboutText:
      'Partex Marking Systems is a global specialist in industrial identification, headquartered in Gullspång, Sweden, with roots going back to 1948. It designs marking and fixing products that keep wiring, cables and components clearly labeled and organized. Its range covers marking machines, wire and cable markers, cable ties, customised labels, heat shrink tubing and panel accessories.',
    viewAllLabel: 'VIEW ALL PARTEX',
    featuredCats: [
      'marking-machines',
      'cable-wire-markers',
      'cable-ties',
      'accessories',
      'customised-labels',
      'heat-shrink-tubes'
    ]
  },
  {
    brandId: 'mennekes',
    heading: 'MENNEKES CEE PLUGS, RECEPTACLES & INLETS',
    aboutLabel: 'ABOUT MENNEKES:',
    aboutText:
      'Mennekes is a German manufacturer of industrial plugs, sockets and connectivity systems, headquartered in Kirchhundem, Germany, founded in 1935. It builds rugged, standardized CEE electrical connectors engineered for safe power distribution in demanding environments. Its range covers panel-mounted receptacles, plugs, couplers, fused and switched sockets, panel inlets and AMAXX® distribution boards.',
    viewAllLabel: 'VIEW ALL MENNEKES',
    featuredCats: [
      'cee-panel-receptacles',
      'cee-plugs',
      'cee-connectors',
      'fused-switched-receptacles',
      'panel-inlets',
      'amaxx-boards'
    ]
  },
  {
    brandId: 'allied',
    heading: 'SIDDHI ALLIED ARMOURED CABLES, EARTHING & MRO TOOLS',
    aboutLabel: 'ABOUT ALLIED PRODUCTS:',
    aboutText:
      "Allied Products is Siddhi Kabel's complementary range of electrical infrastructure, safety and maintenance supplies sourced for turnkey industrial and commercial projects. It rounds out panel and site procurement alongside our core OEM lines, covering LT/HT armoured and unarmoured cables, chemical earthing kits, 1000V VDE insulated repair tools and LED lighting systems.",
    viewAllLabel: 'VIEW ALL ALLIED',
    featuredCats: ['armoured-cables', 'earthing-kits', 'repair-tools', 'office-lighting']
  }
];

function pickDiverseBrandProducts(brandProducts, limit = MAX_CAROUSEL_SKUS) {
  if (!brandProducts || brandProducts.length === 0) return [];
  const picked = [];
  const seenIds = new Set();
  const seenGroups = new Set();
  const seenImages = new Set();

  // Prefer priced items with diverse series/productGroup first
  const sorted = [...brandProducts].sort((a, b) => {
    const aHasPrice = Number(a.listPrice || 0) > 0 && !a.priceOnRequest ? 1 : 0;
    const bHasPrice = Number(b.listPrice || 0) > 0 && !b.priceOnRequest ? 1 : 0;
    if (bHasPrice !== aHasPrice) return bHasPrice - aHasPrice;
    return 0;
  });

  // Pass 1: unique group AND unique image
  for (const item of sorted) {
    const key = `${item.makeGroup || ''}::${item.productGroup || ''}`;
    const img = resolveProductImage(item);
    if (!seenGroups.has(key) && !seenImages.has(img)) {
      seenIds.add(item.id);
      seenGroups.add(key);
      seenImages.add(img);
      picked.push(item);
      if (picked.length >= limit) return picked;
    }
  }

  // Pass 2: unique group (even if fallback image repeats when limited assets exist)
  for (const item of sorted) {
    if (seenIds.has(item.id)) continue;
    const key = `${item.makeGroup || ''}::${item.productGroup || ''}`;
    if (!seenGroups.has(key)) {
      seenIds.add(item.id);
      seenGroups.add(key);
      picked.push(item);
      if (picked.length >= limit) return picked;
    }
  }

  for (const item of sorted) {
    if (!seenIds.has(item.id)) {
      seenIds.add(item.id);
      picked.push(item);
      if (picked.length >= limit) break;
    }
  }
  return picked;
}

export default function BrandShowcases({
  products = [],
  brandCategories = {},
  wishlistIds = [],
  onToggleWishlist,
  onSelectProduct,
  onAddToCart,
  onSelectBrand,
  onSelectCategory
}) {
  const [brandsRevealRef, brandsRevealed] = useReveal();
  const [selectedCatByBrand, setSelectedCatByBrand] = useState({
    lapp: 'power-and-control-cables',
    eaton: 'contactors',
    partex: 'marking-machines',
    mennekes: 'cee-panel-receptacles',
    allied: 'armoured-cables'
  });
  const wishlistSet = useMemo(() => new Set(wishlistIds), [wishlistIds]);

  const brandData = useMemo(() => {
    const map = {};
    ['lapp', 'eaton', 'partex', 'mennekes', 'allied'].forEach((bId) => {
      const bProducts = products.filter((p) => resolveBrandId(p.make) === bId);
      const bCats = brandCategories?.[bId] || [];
      const catCounts = {};
      const catFeaturedMap = {};
      bCats.forEach((cat) => {
        const matched = bProducts.filter((p) => doesProductMatchCategory(p, bId, cat));
        catCounts[cat.id] = matched.length;
        catFeaturedMap[cat.id] = pickDiverseBrandProducts(matched, MAX_CAROUSEL_SKUS);
      });
      map[bId] = {
        totalSkus: bProducts.length,
        featuredSkus: pickDiverseBrandProducts(bProducts, MAX_CAROUSEL_SKUS),
        categories: bCats,
        catCounts,
        catFeaturedMap
      };
    });
    return map;
  }, [products, brandCategories]);

  return (
    <div className="max-w-[1440px] mx-auto w-full px-3 md:px-5 pt-2 pb-4 space-y-4">
      {/* Moglix Two-Pane Category & Brand Spotlight Sections */}
      {SPOTLIGHT_SECTIONS.map((sec, brandIdx) => {
        const scrollTiming = BRAND_SCROLL_TIMINGS[brandIdx % BRAND_SCROLL_TIMINGS.length];
        const bMeta = BRAND_META[sec.brandId];
        const data = brandData[sec.brandId] || {
          totalSkus: 0,
          featuredSkus: [],
          categories: [],
          catCounts: {},
          catFeaturedMap: {}
        };
        const orderedCats = [
          ...sec.featuredCats.map((catId) => data.categories.find((c) => c.id === catId)).filter(Boolean),
          ...data.categories.filter((c) => !sec.featuredCats.includes(c.id))
        ];
        const relatedCats = orderedCats.slice(0, 6);

        const defaultCatId = relatedCats[0]?.id || data.categories[0]?.id || null;
        const activeCatId = selectedCatByBrand[sec.brandId] || defaultCatId;
        const activeCatObj =
          relatedCats.find((c) => c.id === activeCatId) ||
          data.categories.find((c) => c.id === activeCatId) ||
          relatedCats[0] ||
          null;
        const carouselSkus = activeCatObj
          ? data.catFeaturedMap?.[activeCatObj.id] || []
          : data.featuredSkus;

        const accentColor = BRAND_ACCENT_COLORS[sec.brandId] || '#d9232d';
        const theme = BRAND_PASTEL_THEMES[sec.brandId] || BRAND_PASTEL_THEMES.lapp;
        const BrandIcon = theme.icon;

        return (
          <section
            key={sec.brandId}
            id={`brand-${sec.brandId}`}
            className={`ecom-section ${theme.sectionBg} relative overflow-hidden p-3.5 sm:p-4 md:p-5 scroll-mt-24`}
          >
            {/* Top 3px OEM Brand Accent Stripe */}
            <div
              className="absolute top-0 left-0 right-0 h-[3px]"
              style={{ backgroundColor: accentColor }}
            />

            {/* Section Header */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200/70">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className={`w-9 h-9 rounded-[10px] border flex items-center justify-center shrink-0 shadow-2xs ${theme.iconChip}`}>
                  <BrandIcon className="w-4.5 h-4.5" />
                </span>
                <h2 className="text-[16px] sm:text-[18px] font-bold uppercase tracking-wide text-[#1e293b]">
                  {sec.heading}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onSelectBrand?.(sec.brandId)}
                className="btn-shine px-4 py-1.5 rounded-[6px] bg-white hover:bg-[#d9232d] border border-[#f5c2c7] text-[#d9232d] hover:text-white text-[12px] font-bold uppercase transition-all duration-200 hover:shadow-sm shrink-0 cursor-pointer"
              >
                VIEW ALL
              </button>
            </div>

            {/* About the Brand Strip */}
            {sec.aboutText && (
              <div className="bg-white/75 border-b border-slate-200/70 px-3 sm:px-3.5 py-2.5 mb-3.5 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-2.5 rounded-b-[6px]">
                <span className="text-[11px] font-bold uppercase tracking-wide text-[#1e293b] shrink-0">
                  {sec.aboutLabel || `ABOUT ${bMeta.makeName.toUpperCase()}:`}
                </span>
                <p className="text-[12px] sm:text-[12.5px] leading-relaxed text-[#475569]">
                  {sec.aboutText}
                </p>
              </div>
            )}

            {/* Two-Pane Body: Left Brand + Related Categories Sidebar | Right Live SKU Carousel */}
            <div className="flex flex-col lg:flex-row items-stretch gap-3.5 lg:gap-4">
              <div className={`w-full lg:w-[360px] xl:w-[420px] shrink-0 rounded-[10px] border p-3 flex flex-col gap-2.5 ${theme.sidebarBg}`}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[12.5px] sm:text-[13px] font-bold text-[#1e293b]">
                    Authorized Brand &amp; Subcategories
                  </h3>
                </div>

                {/* Brand Store Card */}
                <button
                  type="button"
                  onClick={() => onSelectBrand?.(sec.brandId)}
                  className="w-full bg-white rounded-[8px] border border-white/90 hover:border-[#d9232d]/60 hover:-translate-y-0.5 shadow-2xs hover:shadow-sm p-2.5 flex items-center justify-between gap-2 text-left transition-all duration-200 cursor-pointer group shrink-0"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="h-8 w-16 rounded-[6px] bg-[#f8fafc] border border-[#e8edf5] p-1 flex items-center justify-center shrink-0">
                      <SmartImage
                        src={bMeta.originalLogoImg || bMeta.logoImg}
                        fallbackSrc={bMeta.logoImg}
                        alt={bMeta.makeName}
                        className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[12px] sm:text-[12.5px] font-bold text-[#1e293b] group-hover:text-[#d9232d] transition-colors truncate">
                        {bMeta.makeName} Store
                      </div>
                      <div className="text-[10.5px] text-[#64748b]">{data.totalSkus} Genuine SKUs</div>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-[#086ac9] group-hover:translate-x-0.5 transition-transform shrink-0">
                    Browse range →
                  </span>
                </button>

                {/* Related Subcategory Tiles (fills full height evenly with equal row gaps) */}
                <div
                  className={`flex-1 grid ${
                    relatedCats.length <= 4 ? 'grid-cols-2' : 'grid-cols-3'
                  } lg:grid-rows-2 gap-2.5`}
                >
                  {relatedCats.map((cat) => {
                    const catImg = resolveCategoryImage(sec.brandId, cat);
                    const catCount = data.catCounts?.[cat.id] ?? 0;
                    const seriesMeta = CATEGORY_SERIES_LABELS[sec.brandId]?.[cat.id];
                    const isCustomPair = typeof seriesMeta === 'object' && seriesMeta !== null;
                    const seriesLabel = isCustomPair ? seriesMeta.top : seriesMeta;
                    const tileTitle = isCustomPair && seriesMeta.bottom ? seriesMeta.bottom : cat.name;
                    const isActiveCat = activeCatObj?.id === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        aria-pressed={isActiveCat}
                        onClick={() => {
                          if (activeCatObj?.id === cat.id) return;
                          setSelectedCatByBrand((prev) => ({
                            ...prev,
                            [sec.brandId]: cat.id
                          }));
                        }}
                        style={
                          isActiveCat
                            ? {
                                borderColor: accentColor,
                                boxShadow: `0 0 0 1.5px ${accentColor}, 0 6px 16px -4px rgba(15,23,42,0.14)`
                              }
                            : undefined
                        }
                        className={`h-full relative rounded-[8px] border p-2 flex flex-col items-center justify-start text-center transition-all duration-200 group cursor-pointer ${
                          isActiveCat
                            ? 'bg-white'
                            : 'bg-white/95 hover:bg-white border-white/90 hover:border-[#d9232d]/60 shadow-2xs hover:shadow-sm'
                        }`}
                      >
                        {isActiveCat && (
                          <span
                            className="absolute top-0 left-2 right-2 h-[2.5px] rounded-b-full"
                            style={{ backgroundColor: accentColor }}
                          />
                        )}
                        <div className="relative w-full h-[72px] sm:h-[78px] xl:h-[84px] shrink-0 rounded-[6px] bg-white border border-[#edf1f7] p-1 flex items-center justify-center mb-1.5 overflow-hidden">
                          <SmartImage
                            src={catImg}
                            alt={cat.name}
                            loading="lazy"
                            className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="w-full flex-1 flex flex-col items-center justify-start gap-0.5">
                          {seriesLabel && (
                            <div className="w-full min-h-[26px] sm:min-h-[28px] flex items-center justify-center">
                              <span
                                className={`text-[9.5px] sm:text-[10px] font-extrabold leading-[1.25] line-clamp-2 ${
                                  isCustomPair ? '' : 'uppercase tracking-wide'
                                }`}
                                style={{ color: accentColor }}
                              >
                                {seriesLabel}
                              </span>
                            </div>
                          )}
                          <div className="w-full min-h-[26px] sm:min-h-[28px] flex items-start justify-center">
                            <span
                              className={`text-[10px] sm:text-[11px] xl:text-[11px] leading-[1.25] line-clamp-2 transition-colors ${
                                isActiveCat
                                  ? 'font-bold text-[#0f172a]'
                                  : 'font-semibold text-[#1e293b] group-hover:text-[#d9232d]'
                              }`}
                            >
                              {tileTitle}
                            </span>
                          </div>
                          {!seriesLabel && (
                            <span className="text-[9.5px] sm:text-[10px] text-[#64748b] mt-0.5">{catCount} SKUs</span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Live Product Cards Infinite Horizontal Marquee */}
              <div className="flex-1 min-w-0 flex flex-col">
                {carouselSkus.length > 0 ? (
                  <SpotlightCarousel
                    key={`${sec.brandId}-${activeCatObj?.id || 'default'}`}
                    items={carouselSkus}
                    delaySec={scrollTiming.delaySec}
                    speedFactor={scrollTiming.speedFactor}
                    renderItem={(prod, uniqueKey) => (
                      <ProductCard
                        key={uniqueKey}
                        product={prod}
                        compact
                        eagerImage
                        isWishlisted={wishlistSet.has(prod.partNo || prod.id)}
                        onToggleWishlist={onToggleWishlist}
                        onSelectProduct={onSelectProduct}
                        onAddToCart={onAddToCart}
                      />
                    )}
                  />
                ) : (
                  <div className="flex-1 min-h-[260px] rounded-[10px] bg-white/90 border border-slate-200 p-6 flex flex-col items-center justify-center text-center">
                    <div className="text-[14px] font-bold text-[#1e293b] mb-1">
                      {activeCatObj?.name || bMeta.makeName}
                    </div>
                    <p className="text-[12px] text-[#64748b] max-w-md mb-4">
                      No standard catalog SKUs are listed under this category yet. View details in the brand catalog or select another category.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      {defaultCatId && defaultCatId !== activeCatObj?.id && (
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedCatByBrand((prev) => ({ ...prev, [sec.brandId]: defaultCatId }))
                          }
                          className="px-3.5 py-1.5 rounded-[6px] bg-slate-100 hover:bg-slate-200 text-[#1e293b] text-[11.5px] font-bold cursor-pointer"
                        >
                          Show {relatedCats[0]?.name || `${bMeta.makeName} Default`}
                        </button>
                      )}
                      {activeCatObj && (
                        <button
                          type="button"
                          onClick={() => onSelectCategory?.(sec.brandId, activeCatObj.id)}
                          className="px-3.5 py-1.5 rounded-[6px] bg-[#086ac9] hover:bg-[#0654a1] text-white text-[11.5px] font-bold cursor-pointer"
                        >
                          Open Category Page →
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      })}

      {/* Featured OEM Brands Strip */}
      <section
        ref={brandsRevealRef}
        className={`ecom-section bg-gradient-to-br from-[#f3f6fc] via-[#fafbfe] to-[#eef2fb] border-[#d8e1f1] relative overflow-hidden p-4 md:p-5 reveal-section ${
          brandsRevealed ? 'is-revealed' : ''
        }`}
      >
        <div className="absolute top-0 left-0 right-0 h-[3px] spectrum-ribbon" />
        <div className="flex items-center justify-between pb-3.5 border-b border-[#dde5f2] mb-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-[10px] bg-[#ffe7ea] border border-[#f8c8ce] text-[#d9232d] flex items-center justify-center shrink-0 shadow-2xs">
              <Award className="w-4.5 h-4.5" />
            </span>
            <h2 className="text-[16px] sm:text-[18px] font-bold uppercase tracking-wide text-[#1e293b]">
              TOP AUTHORIZED INDUSTRIAL BRANDS
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onSelectBrand?.('catalogue')}
            className="btn-shine px-4 py-1.5 rounded-[6px] bg-white hover:bg-[#d9232d] border border-[#f5c2c7] text-[#d9232d] hover:text-white text-[12px] font-bold uppercase transition-all duration-200 hover:shadow-sm cursor-pointer shrink-0 shadow-2xs"
          >
            VIEW ALL
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {['lapp', 'eaton', 'partex', 'mennekes', 'allied'].map((bId) => {
            const bMeta = BRAND_META[bId];
            const skuCount = brandData[bId]?.totalSkus || 0;
            const accent = BRAND_ACCENT_COLORS[bId] || '#d9232d';
            return (
              <button
                key={bId}
                type="button"
                onClick={() => onSelectBrand?.(bId)}
                className="ecom-card card-sheen bg-white/95 hover:bg-white relative overflow-hidden p-4 flex flex-col items-center justify-center text-center cursor-pointer group"
              >
                <div
                  className="absolute top-0 left-0 right-0 h-[3px] opacity-85 group-hover:opacity-100 transition-opacity"
                  style={{ backgroundColor: accent }}
                />
                <div className="h-16 w-full rounded-[8px] bg-white border border-[#e7edf7] flex items-center justify-center p-2 mb-2.5 overflow-hidden">
                  <SmartImage
                    src={bMeta.originalLogoImg || bMeta.logoImg}
                    fallbackSrc={bMeta.logoImg}
                    alt={bMeta.makeName}
                    className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <span className="text-[13.5px] font-bold text-[#1e293b] group-hover:text-[#d9232d] transition-colors">
                  {bMeta.makeName}
                </span>
                <span className="text-[11px] text-[#64748b] line-clamp-1 mt-0.5">{bMeta.tagline}</span>
                <div className="mt-2 flex flex-wrap items-center justify-center gap-1.5">
                  <span className="text-[10.5px] font-semibold text-[#086ac9] bg-[#e6f1ff] group-hover:bg-[#d5e7ff] px-2.5 py-0.5 rounded-full transition-colors whitespace-nowrap">
                    {skuCount.toLocaleString('en-IN')} SKUs
                  </span>
                  <span className="text-[10.5px] font-bold text-[#d9232d] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200 whitespace-nowrap">
                    Browse range →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
