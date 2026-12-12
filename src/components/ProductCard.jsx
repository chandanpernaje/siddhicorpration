import React from 'react';
import { Heart, ShoppingCart, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { formatINR } from '../utils/formatters';
import {
  BRAND_META,
  resolveBrandId,
  resolveProductImage,
  getNetPrice,
  isPriceOnRequest,
  normalizeColourDisplay
} from '../utils/productHelpers';
import SmartImage from './SmartImage';

export default function ProductCard({
  product,
  compact = false,
  layout = 'grid',
  isWishlisted = false,
  onToggleWishlist,
  onSelectProduct,
  onAddToCart,
  accentColor
}) {
  if (!product) return null;

  const brandId = resolveBrandId(product.make);
  const brandMeta = BRAND_META[brandId] || BRAND_META.lapp;
  const primaryColor = accentColor || brandMeta.primaryColor;
  const cardImage = resolveProductImage(product);
  const por = isPriceOnRequest(product);
  const discountPct = Number(product.discount || 0);
  const netPrice = getNetPrice(product);
  const isExStock = String(product.stockStatus || 'Ex-Stock').toLowerCase() === 'ex-stock';
  const colourLabel = normalizeColourDisplay(product.colour);
  const uomLabel = product.uom || 'M';

  const specChips = [
    product.core && String(product.core).trim(),
    product.crossSection &&
      !String(product.core || '').includes(String(product.crossSection)) &&
      (/^\d/.test(String(product.crossSection).trim()) ? `${product.crossSection} Sqmm` : product.crossSection),
    colourLabel
  ]
    .filter(Boolean)
    .slice(0, 2);

  if (layout === 'list') {
    return (
      <div
        onClick={() => onSelectProduct?.(product)}
        className="bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl p-3.5 sm:p-4 shadow-2xs hover:shadow-md transition-all duration-200 flex flex-col sm:flex-row gap-4 items-stretch cursor-pointer group"
      >
        <div className="relative w-full sm:w-40 h-36 sm:h-auto shrink-0 bg-slate-50/60 border border-slate-100 rounded-lg flex items-center justify-center p-3 overflow-hidden">
          <SmartImage
            src={cardImage}
            fallbackSrc={product.imageSource}
            alt={product.catalogTitle || product.title}
            className="max-h-28 max-w-full object-contain group-hover:scale-105 transition-transform duration-200"
          />
          {discountPct > 0 && !por && (
            <span className="absolute top-2 left-2 px-1.5 py-0.5 bg-emerald-600 text-white text-[10px] font-black rounded shadow-2xs">
              {discountPct}% OFF
            </span>
          )}
          {onToggleWishlist && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleWishlist(product);
              }}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              className={`absolute top-2 right-2 w-7 h-7 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                isWishlisted
                  ? 'bg-red-50 border-[#C9252C]/40 text-[#C9252C]'
                  : 'bg-white/95 border-slate-200 text-slate-400 hover:text-[#C9252C]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-[#C9252C]' : ''}`} />
            </button>
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span
                className="font-extrabold px-2 py-0.5 rounded text-white uppercase tracking-wide text-[10px]"
                style={{ backgroundColor: primaryColor }}
              >
                {product.make}
              </span>
              <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                #{product.catalogMarkerGroup ? product.manufacturerVariantName : product.partNo}
              </span>
              {product.makeGroup && (
                <span className="text-slate-500 font-medium truncate">{product.makeGroup}</span>
              )}
              <span
                className={`ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                  isExStock
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {isExStock ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                {product.stockStatus || 'Ex-Stock'}
              </span>
            </div>

            <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-[#C9252C] transition-colors leading-snug">
              {product.catalogTitle || product.title}
            </h3>

            {(product.subtitle || product.description) && (
              <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                {product.description || product.subtitle}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {specChips.map((chip) => (
                <span
                  key={chip}
                  className="text-[10.5px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200/80"
                >
                  {chip}
                </span>
              ))}
              <span className="text-[10.5px] font-semibold px-2 py-0.5 rounded bg-slate-50 text-slate-600 border border-slate-200/80">
                MOQ: {product.moq || 1} {uomLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="sm:w-52 shrink-0 border-t sm:border-t-0 sm:border-l border-slate-100 pt-3 sm:pt-0 sm:pl-4 flex flex-col justify-between gap-3">
          <div>
            {por ? (
              <div>
                <div className="text-sm font-extrabold text-slate-800">Price on Request</div>
                <p className="text-[11px] text-slate-500 mt-0.5">Add to quotation for B2B quote</p>
              </div>
            ) : (
              <div>
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <span className="text-lg font-black text-slate-950 font-mono tabular-nums">
                    {formatINR(netPrice)}
                  </span>
                  <span className="text-[11px] text-slate-500 font-medium">/ {uomLabel}</span>
                </div>
                {discountPct > 0 && (
                  <div className="flex items-center gap-1.5 text-[11px] mt-0.5">
                    <span className="text-slate-400 line-through font-mono">
                      {formatINR(product.listPrice)}
                    </span>
                    <span className="text-emerald-700 font-bold">{discountPct}% OFF</span>
                  </div>
                )}
                <div className="text-[10px] text-slate-500 mt-0.5">+ 18% GST extra</div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (product.catalogMarkerGroup) onSelectProduct?.(product);
                else onAddToCart?.(product, product.moq || 1);
              }}
              className="w-full py-2 px-3 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-2xs hover:opacity-95 cursor-pointer"
              style={{ backgroundColor: primaryColor }}
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>{product.catalogMarkerGroup ? 'Choose Character' : 'Add to Quotation'}</span>
            </button>
            <div className="text-center text-[11px] font-semibold text-slate-500 group-hover:text-[#C9252C] flex items-center justify-center gap-1">
              <span>View specifications</span>
              <ArrowRight className="w-3 h-3" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      onClick={() => onSelectProduct?.(product)}
      className={`bg-white border border-slate-200/90 hover:border-slate-300 rounded-xl overflow-hidden shadow-2xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between group cursor-pointer ${
        compact ? 'w-[205px] sm:w-[220px] shrink-0 snap-start' : 'w-full'
      } ${brandMeta.cardBorderHover}`}
    >
      <div>
        <div className="w-full h-28 sm:h-40 bg-white relative overflow-hidden border-b border-slate-100 flex items-center justify-center p-2 sm:p-3">
          <SmartImage
            src={cardImage}
            fallbackSrc={product.imageSource}
            alt={product.catalogTitle || product.title}
            loading="lazy"
            className="max-h-full max-w-full object-contain block mx-auto group-hover:scale-105 transition-transform duration-200"
          />

          <div className="absolute top-2 left-2 flex flex-col gap-1 z-10 pointer-events-none">
            {product.catalogMarkerCharacterCount > 0 && (
              <span className="px-1.5 py-0.5 bg-indigo-600 text-white text-[9.5px] font-black rounded shadow-2xs">
                {product.catalogMarkerCharacterCount} choices
              </span>
            )}
            {discountPct > 0 && !por && (
              <span className="px-1.5 py-0.5 bg-emerald-600 text-white text-[9.5px] font-black rounded shadow-2xs">
                {discountPct}% OFF
              </span>
            )}
          </div>

          {onToggleWishlist && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleWishlist(product);
              }}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
              title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
              className={`absolute top-2 right-2 z-10 w-7 h-7 rounded-full border flex items-center justify-center transition-all cursor-pointer shadow-2xs ${
                isWishlisted
                  ? 'bg-red-50 border-[#C9252C]/40 text-[#C9252C]'
                  : 'bg-white/95 border-slate-200 text-slate-400 hover:text-[#C9252C] hover:border-[#C9252C]/30'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-[#C9252C]' : ''}`} />
            </button>
          )}
        </div>

        <div className="px-2.5 sm:px-3 pt-2 sm:pt-2.5 pb-1.5 space-y-1.5">
          <div className="flex items-center justify-between gap-1 text-[10px]">
            <span className="font-extrabold uppercase tracking-wide px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 truncate max-w-[85px] sm:max-w-[95px]">
              {product.make}
            </span>
            <span
              className={`inline-flex items-center gap-0.5 font-bold px-1.5 py-0.5 rounded-full shrink-0 ${
                isExStock ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'
              }`}
            >
              {product.stockStatus || 'Ex-Stock'}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-1.5 gap-y-0.5 text-[10px] sm:text-[10.5px] text-slate-500 font-medium border-b border-slate-100 pb-1">
            <span className="truncate max-w-full">
              {product.catalogMarkerGroup ? 'Profile:' : 'Part:'}{' '}
              <strong className="text-slate-900 font-mono font-bold">
                {product.catalogMarkerGroup ? product.manufacturerVariantName : product.partNo}
              </strong>
            </span>
            <span className="shrink-0">
              MOQ: <strong className="text-slate-900 font-bold">{product.moq || 1}</strong>
            </span>
          </div>

          <h4
            className="text-xs font-bold text-slate-900 group-hover:text-[#C9252C] transition-colors leading-snug line-clamp-2 min-h-[32px]"
            title={product.catalogTitle || product.title}
          >
            {product.catalogTitle || product.title}
          </h4>

          {specChips.length > 0 && (
            <div className="flex flex-wrap gap-1 pt-0.5">
              {specChips.map((chip) => (
                <span
                  key={chip}
                  className="text-[9.5px] font-semibold px-1.5 py-0.5 rounded bg-slate-50 text-slate-600 border border-slate-200/70 truncate max-w-full sm:max-w-[115px]"
                >
                  {chip}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-2.5 sm:px-3 pb-2.5 sm:pb-3 pt-2 mt-1 border-t border-slate-100 space-y-2">
        <div>
          {por ? (
            <div className="min-h-[32px] flex flex-col justify-center">
              <span className="text-xs font-extrabold text-slate-800">Price on Request</span>
              <span className="text-[10px] text-slate-500">Custom quote per {uomLabel}</span>
            </div>
          ) : (
            <div className="min-h-[32px]">
              <div className="flex items-baseline gap-1 flex-wrap">
                <span className="text-[15px] font-black text-slate-950 font-mono tabular-nums">
                  {formatINR(netPrice)}
                </span>
                <span className="text-[10px] text-slate-500 font-medium">/{uomLabel}</span>
                {discountPct > 0 && (
                  <span className="text-[10px] text-slate-400 line-through font-mono ml-0.5">
                    {formatINR(product.listPrice)}
                  </span>
                )}
              </div>
              <div className="text-[9.5px] text-slate-500 font-medium">+ 18% GST extra</div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (product.catalogMarkerGroup) onSelectProduct?.(product);
            else onAddToCart?.(product, product.moq || 1);
          }}
          className="w-full py-1.5 sm:py-2 px-2 sm:px-2.5 text-white rounded-lg text-[11px] sm:text-[11.5px] font-bold flex items-center justify-center gap-1 sm:gap-1.5 transition-all shadow-2xs hover:opacity-95 cursor-pointer active:scale-[0.98] whitespace-nowrap"
          style={{ backgroundColor: primaryColor }}
        >
          <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
          {product.catalogMarkerGroup ? (
            <span>Choose Character</span>
          ) : (
            <>
              <span className="sm:hidden">Add to Quote</span>
              <span className="hidden sm:inline">Add to Quotation</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
