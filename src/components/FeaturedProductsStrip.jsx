import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import ProductCard from './ProductCard';

function HorizontalCarousel({ children }) {
  const scrollRef = useRef(null);

  const scrollBy = (dir) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir * 640, behavior: 'smooth' });
  };

  return (
    <div className="relative group/carousel">
      <button
        type="button"
        onClick={() => scrollBy(-1)}
        className="hidden md:flex absolute left-1 top-1/2 -translate-y-1/2 z-20 w-9 h-12 bg-white/95 hover:bg-white border border-slate-200 shadow-md rounded-lg items-center justify-center text-slate-700 hover:text-[#C9252C] opacity-85 group-hover/carousel:opacity-100 transition-opacity cursor-pointer"
        aria-label="Scroll left"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <div ref={scrollRef} className="flex gap-3 overflow-x-auto no-scrollbar py-1 px-0.5 scroll-smooth">
        {children}
      </div>

      <button
        type="button"
        onClick={() => scrollBy(1)}
        className="hidden md:flex absolute right-1 top-1/2 -translate-y-1/2 z-20 w-9 h-12 bg-white/95 hover:bg-white border border-slate-200 shadow-md rounded-lg items-center justify-center text-slate-700 hover:text-[#C9252C] opacity-85 group-hover/carousel:opacity-100 transition-opacity cursor-pointer"
        aria-label="Scroll right"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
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
  viewAllLabel = 'View All Products'
}) {
  if (!products || products.length === 0) return null;
  const wishlistSet = new Set(wishlistIds);

  return (
    <div className="max-w-[1440px] mx-auto w-full px-3 sm:px-6 md:px-8 pt-1 pb-1">
      <section className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-100 pb-2.5">
          <div>
            <h3 className="text-sm sm:text-base font-black text-slate-950 tracking-tight">{title}</h3>
            {subtitle && <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="px-3.5 py-1.5 rounded-lg bg-red-50 hover:bg-[#C9252C] text-[#C9252C] hover:text-white border border-red-200/70 text-xs font-bold inline-flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
            >
              <span>{viewAllLabel}</span>
              <ArrowRight className="w-3.5 h-3.5" />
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
