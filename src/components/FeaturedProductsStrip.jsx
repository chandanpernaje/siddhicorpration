import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import ProductCard from './ProductCard';
import useReveal from '../hooks/useReveal';

function HorizontalCarousel({ children }) {
  const scrollRef = useRef(null);
  const progressRef = useRef(null);

  const syncProgress = () => {
    const el = scrollRef.current;
    const bar = progressRef.current;
    if (!el || !bar) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 2) {
      bar.style.transform = 'scaleX(1)';
      return;
    }
    const minRatio = Math.max(0.18, el.clientWidth / el.scrollWidth);
    const pct = Math.min(1, Math.max(0, el.scrollLeft / maxScroll));
    const scale = minRatio + pct * (1 - minRatio);
    bar.style.transform = `scaleX(${scale})`;
  };

  useEffect(() => {
    syncProgress();
    window.addEventListener('resize', syncProgress, { passive: true });
    return () => window.removeEventListener('resize', syncProgress);
  }, [children]);

  const scrollBy = (dir) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir * 640, behavior: 'smooth' });
  };

  return (
    <div className="space-y-2">
      <div className="relative group/carousel">
        <button
          type="button"
          onClick={() => scrollBy(-1)}
          className="hidden md:flex absolute left-1.5 top-1/2 -translate-y-1/2 z-20 w-8 h-12 bg-white/90 hover:bg-white backdrop-blur-md border border-[#e3e3e3] hover:border-[#d9232d]/40 shadow-lg rounded-[6px] items-center justify-center text-[#3c3c3c] hover:text-[#d9232d] opacity-85 group-hover/carousel:opacity-100 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div
          ref={scrollRef}
          onScroll={syncProgress}
          className="flex gap-3 overflow-x-auto no-scrollbar py-2 px-0.5 scroll-smooth"
        >
          {children}
        </div>

        <button
          type="button"
          onClick={() => scrollBy(1)}
          className="hidden md:flex absolute right-1.5 top-1/2 -translate-y-1/2 z-20 w-8 h-12 bg-white/90 hover:bg-white backdrop-blur-md border border-[#e3e3e3] hover:border-[#d9232d]/40 shadow-lg rounded-[6px] items-center justify-center text-[#3c3c3c] hover:text-[#d9232d] opacity-85 group-hover/carousel:opacity-100 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Live Scroll Progress Track */}
      <div className="h-[3px] w-full bg-[#efeff4] rounded-full overflow-hidden">
        <div
          ref={progressRef}
          className="h-full w-full origin-left scale-x-[0.25] rounded-full bg-gradient-to-r from-[#d9232d] via-[#ff5900] to-[#086ac9] transition-transform duration-150 ease-out"
        />
      </div>
    </div>
  );
}

export default function FeaturedProductsStrip({
  title,
  subtitle,
  products = [],
  wishlistIds = [],
  onToggleWishlist,
  onSelectProduct,
  onAddToCart,
  onViewAll,
  viewAllLabel = 'VIEW ALL'
}) {
  const [revealRef, revealed] = useReveal();
  if (!products || products.length === 0) return null;
  const wishlistSet = new Set(wishlistIds);

  return (
    <div
      ref={revealRef}
      className={`max-w-[1440px] mx-auto w-full px-3 md:px-5 pt-2 reveal-section ${revealed ? 'is-revealed' : ''}`}
    >
      <section className="ecom-section relative overflow-hidden p-4 md:p-5 space-y-3.5">
        <div className="absolute top-0 left-0 right-0 h-[3px] spectrum-ribbon" />
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-[#efeff4]">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[#d9232d] to-[#086ac9] shrink-0 mt-0.5 sm:mt-0" />
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-[16px] sm:text-[18px] font-bold uppercase tracking-wide text-[#3c3c3c]">
                  {title}
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#fae0e1]/75 text-[#d9232d] text-[10px] font-bold uppercase tracking-wider">
                  <Flame className="w-3 h-3 fill-[#d9232d]" />
                  <span>Trending</span>
                </span>
              </div>
              {subtitle && <p className="text-[12px] text-[#6f6f6f] mt-0.5">{subtitle}</p>}
            </div>
          </div>
          {onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="btn-shine px-4 py-1.5 rounded-[4px] bg-[#fae0e1] hover:bg-[#d9232d] text-[#d9232d] hover:text-white text-[12px] font-bold uppercase transition-all duration-200 shrink-0 cursor-pointer"
            >
              {viewAllLabel}
            </button>
          )}
        </div>

        <HorizontalCarousel>
          {products.map((prod) => (
            <ProductCard
              key={prod.id}
              product={prod}
              compact
              isWishlisted={wishlistSet.has(prod.partNo || prod.id)}
              onToggleWishlist={onToggleWishlist}
              onSelectProduct={onSelectProduct}
              onAddToCart={onAddToCart}
            />
          ))}
        </HorizontalCarousel>
      </section>
    </div>
  );
}
