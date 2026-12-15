import React, { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Flame, History } from 'lucide-react';
import ProductCard from './ProductCard';
import useReveal from '../hooks/useReveal';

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
  }, [products]);

  if (!products || products.length === 0) return null;
  const wishlistSet = new Set(wishlistIds);
  const isRecent = String(title || '').toUpperCase().includes('RECENT');

  const scrollByPage = (dir) => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(280, el.clientWidth + 12);
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <div
      ref={revealRef}
      className={`max-w-[1440px] mx-auto w-full px-3 md:px-5 pt-2 reveal-section ${revealed ? 'is-revealed' : ''}`}
    >
      <section className="ecom-section bg-gradient-to-br from-[#fff7f3] via-[#fffdfc] to-[#fff1f4] border-[#f4dce0] relative overflow-hidden p-4 md:p-5 space-y-3.5">
        <div className="absolute top-0 left-0 right-0 h-[3px] spectrum-ribbon" />
        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-[#f3e1e4]">
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-[10px] bg-[#ffe7ea] border border-[#f8c8ce] text-[#d9232d] flex items-center justify-center shrink-0 shadow-2xs mt-0.5 sm:mt-0">
              {isRecent ? <History className="w-4.5 h-4.5" /> : <Flame className="w-4.5 h-4.5 fill-[#d9232d]" />}
            </span>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-[16px] sm:text-[18px] font-bold uppercase tracking-wide text-[#1e293b]">
                  {title}
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[#f6c8ce] text-[#d9232d] text-[10px] font-bold uppercase tracking-wider shadow-2xs">
                  <Flame className="w-3 h-3 fill-[#d9232d]" />
                  <span>{isRecent ? 'History' : 'Trending'}</span>
                </span>
              </div>
              {subtitle && <p className="text-[12px] text-[#526075] mt-0.5">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => scrollByPage(-1)}
                className="w-8 h-8 bg-white hover:bg-[#d9232d] border border-[#e3e3e3] hover:border-[#d9232d] rounded-[6px] flex items-center justify-center text-[#3c3c3c] hover:text-white transition-colors cursor-pointer shadow-2xs"
                aria-label="Previous products"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollByPage(1)}
                className="w-8 h-8 bg-white hover:bg-[#d9232d] border border-[#e3e3e3] hover:border-[#d9232d] rounded-[6px] flex items-center justify-center text-[#3c3c3c] hover:text-white transition-colors cursor-pointer shadow-2xs"
                aria-label="Next products"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            {onViewAll && (
              <button
                type="button"
                onClick={onViewAll}
                className="btn-shine px-4 py-1.5 rounded-[6px] bg-white hover:bg-[#d9232d] border border-[#f5c2c7] text-[#d9232d] hover:text-white text-[12px] font-bold uppercase transition-all duration-200 cursor-pointer shadow-2xs"
              >
                {viewAllLabel}
              </button>
            )}
          </div>
        </div>

        <div className="space-y-2.5">
          <div
            ref={scrollRef}
            onScroll={syncProgress}
            className="flex items-stretch gap-3 overflow-x-auto no-scrollbar snap-x snap-mandatory py-0.5 px-0 scroll-smooth [&_.ecom-card:hover]:!translate-y-0"
          >
            {products.map((prod) => (
              <div
                key={prod.id}
                className="shrink-0 snap-start flex items-stretch w-[calc((100%-12px)/2)] sm:w-[calc((100%-24px)/3)] lg:w-[calc((100%-48px)/5)] xl:w-[calc((100%-60px)/6)]"
              >
                <ProductCard
                  product={prod}
                  isWishlisted={wishlistSet.has(prod.partNo || prod.id)}
                  onToggleWishlist={onToggleWishlist}
                  onSelectProduct={onSelectProduct}
                  onAddToCart={onAddToCart}
                />
              </div>
            ))}
          </div>

          {/* Live Scroll Progress Track */}
          <div className="h-[3px] w-full bg-[#f0e3e6] rounded-full overflow-hidden">
            <div
              ref={progressRef}
              className="h-full w-full origin-left scale-x-[0.25] rounded-full bg-gradient-to-r from-[#d9232d] via-[#ff5900] to-[#086ac9] transition-transform duration-150 ease-out"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
