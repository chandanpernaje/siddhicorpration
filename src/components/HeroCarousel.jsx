import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Zap,
  Pause,
  Play
} from 'lucide-react';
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

const GOLD_PROMO_TILES = [
  {
    title: 'Control Cables',
    tag: 'ÖLFLEX® 110 / SY / CY',
    cta: '350+ SKUs',
    accent: '#FF5900',
    pastel: 'bg-gradient-to-br from-[#fff7f0] via-[#fffcfa] to-[#ffecdc] border-[#f9d7ba]',
    img: '/assets/products/hd_lapp_1.png',
    brandId: 'lapp',
    categoryId: 'power-and-control-cables'
  },
  {
    title: 'MCCB & Contactors',
    tag: 'Eaton Switchgear',
    cta: 'Shop OEM',
    accent: '#0065B3',
    pastel: 'bg-gradient-to-br from-[#eff6ff] via-[#f9fcff] to-[#e1edff] border-[#c8dcfb]',
    img: '/assets/products/eaton_1.png',
    brandId: 'eaton',
    categoryId: 'contactors'
  },
  {
    title: 'Wire & Cable Markers',
    tag: 'Partex Marking',
    cta: '4,400+ Variants',
    accent: '#D97706',
    pastel: 'bg-gradient-to-br from-[#fffdf0] via-[#fffef7] to-[#fef4ce] border-[#f3e198]',
    img: '/assets/products/partex_2.png',
    brandId: 'partex',
    categoryId: 'cable-wire-markers'
  },
  {
    title: 'CEE Plugs & Sockets',
    tag: 'Mennekes IP44/IP67',
    cta: '190+ SKUs',
    accent: '#D71920',
    pastel: 'bg-gradient-to-br from-[#fff2f3] via-[#fffafa] to-[#ffe4e6] border-[#f7c8ce]',
    img: '/assets/products/mennekes_2.png',
    brandId: 'mennekes',
    categoryId: 'cee-plugs'
  }
];

export default function HeroCarousel({ onExploreBrand, onSelectCategory, onOpenQuote }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const slide = SLIDES[index];

  useEffect(() => {
    if (paused) return undefined;
    const timer = window.setTimeout(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5200);
    return () => window.clearTimeout(timer);
  }, [index, paused]);

  return (
    <section className="max-w-[1440px] mx-auto w-full px-3 md:px-5 pt-3.5 pb-1">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* LEFT: Premium Animated Hero Showcase + 5-Tab Live Progress Strip */}
        <div
          className="lg:col-span-8 ecom-section overflow-hidden flex flex-col justify-between group/hero"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className={`relative flex-1 bg-gradient-to-br ${slide.gradient} px-4 sm:px-11 py-4 sm:py-6 flex flex-col sm:flex-row items-center justify-between gap-4 sm:gap-5 min-h-[215px] sm:min-h-[290px] overflow-hidden`}>
            {/* Subtle Engineering Texture + Breathing Ambient Radial Aura */}
            <div className="absolute inset-0 bg-tech-grid opacity-60 pointer-events-none" />
            <div
              className="hidden sm:block aura-pulse absolute -right-12 -top-12 w-72 h-72 rounded-full blur-3xl pointer-events-none transition-colors duration-500"
              style={{ backgroundColor: slide.orbColor }}
            />
            <div className="absolute top-0 left-0 right-0 h-1 transition-colors duration-300" style={{ backgroundColor: slide.accentColor }} />

            {/* Floating Glass Prev/Next/Pause Controls */}
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)}
              className="hidden sm:flex absolute left-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-11 bg-white/85 backdrop-blur-sm hover:bg-white border border-slate-200/90 rounded-[6px] shadow-md items-center justify-center text-[#3c3c3c] hover:text-[#d9232d] opacity-75 group-hover/hero:opacity-100 transition-all cursor-pointer hover:scale-105"
              aria-label="Previous banner"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % SLIDES.length)}
              className="hidden sm:flex absolute right-2.5 top-1/2 -translate-y-1/2 z-20 w-8 h-11 bg-white/85 backdrop-blur-sm hover:bg-white border border-slate-200/90 rounded-[6px] shadow-md items-center justify-center text-[#3c3c3c] hover:text-[#d9232d] opacity-75 group-hover/hero:opacity-100 transition-all cursor-pointer hover:scale-105"
              aria-label="Next banner"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume banner rotation' : 'Pause banner rotation'}
              className="hidden sm:flex absolute right-3 top-3 z-20 w-7 h-7 rounded-full bg-white/80 backdrop-blur-sm border border-slate-200/80 text-[#6f6f6f] hover:text-[#3c3c3c] items-center justify-center opacity-0 group-hover/hero:opacity-100 transition-opacity cursor-pointer shadow-2xs"
            >
              {paused ? <Play className="w-3 h-3 fill-current" /> : <Pause className="w-3 h-3" />}
            </button>

            {/* Left Editorial & CTA Content */}
            <div key={`copy-${slide.id}`} className="w-full flex-1 space-y-2 sm:space-y-2.5 z-10 min-w-0 animate-slideUp">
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
            <div key={`stage-${slide.id}`} className="w-full sm:w-[230px] md:w-[260px] xl:w-[300px] shrink-0 z-10 animate-slideUp">
              <div className="hero-float card-sheen bg-white/95 backdrop-blur-sm rounded-[12px] border border-white shadow-[0_14px_34px_-10px_rgba(15,23,42,0.2)] p-2.5 sm:p-3.5 flex flex-col items-center hover:-translate-y-1 transition-transform duration-300">
                <div className="w-full h-[140px] sm:h-[185px] md:h-[195px] p-3 sm:p-4 flex items-center justify-center bg-gradient-to-b from-[#f1f6fc] to-[#fafcfe] border border-[#e6edf7] rounded-[8px] overflow-hidden">
                  <SmartImage
                    src={slide.productHeroImg}
                    fallbackSrc={slide.fallbackHeroImg}
                    alt={slide.brandName}
                    className="max-h-[88%] max-w-[88%] w-auto h-auto object-contain drop-shadow-[0_12px_22px_rgba(15,23,42,0.14)] transition-transform duration-500 hover:scale-105"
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
                  onClick={() => setIndex(idx)}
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
                      key={`prog-${index}-${paused ? 'p' : 'r'}`}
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

        {/* RIGHT: 2x2 Quick-Action Promotional Grid with Brand Pastel Tints & Sheen */}
        <div className="lg:col-span-4 grid grid-cols-2 gap-2.5 sm:gap-3">
          {GOLD_PROMO_TILES.map((tile) => (
            <button
              key={tile.title}
              type="button"
              onClick={() => onSelectCategory?.(tile.brandId, tile.categoryId)}
              className={`ecom-card card-sheen ${tile.pastel} p-2.5 sm:p-3 flex flex-col justify-between text-left group cursor-pointer relative overflow-hidden`}
            >
              <span
                className="absolute top-0 left-0 right-0 h-[3px] opacity-85 group-hover:opacity-100 transition-opacity"
                style={{ backgroundColor: tile.accent }}
              />
              <div>
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="inline-block text-[9.5px] sm:text-[10px] font-bold uppercase text-[#d9232d] bg-white/90 group-hover:bg-[#d9232d] group-hover:text-white border border-[#f5c2c7]/60 px-1.5 py-0.5 rounded-[4px] transition-colors shadow-2xs">
                    {tile.cta}
                  </span>
                  <ArrowRight className="w-3 h-3 text-[#64748b] group-hover:text-[#d9232d] group-hover:translate-x-0.5 transition-all" />
                </div>
                <h3 className="text-[12px] sm:text-[13.5px] font-bold text-[#1e293b] group-hover:text-[#086ac9] leading-snug transition-colors">
                  {tile.title}
                </h3>
                <p className="text-[10.5px] sm:text-[11px] text-[#64748b] truncate">{tile.tag}</p>
              </div>
              <div className="h-[78px] sm:h-[96px] p-2.5 flex items-center justify-center mt-1.5 sm:mt-2 rounded-[8px] bg-white/90 border border-white shadow-2xs overflow-hidden">
                <SmartImage
                  src={tile.img}
                  alt={tile.title}
                  className="max-h-[86%] max-w-[86%] w-auto h-auto object-contain drop-shadow-[0_6px_12px_rgba(15,23,42,0.1)] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-2"
                />
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
