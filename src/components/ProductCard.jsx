import React from 'react';
import { Heart, ShoppingCart, ArrowRight, Zap, Clock } from 'lucide-react';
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
  eagerImage = false,
  isWishlisted = false,
  onToggleWishlist,
  onSelectProduct,
  onAddToCart,
  accentColor
}) {
  if (!product) return null;

  const brandId = resolveBrandId(product.make);
  const brandMeta = BRAND_META[brandId] || BRAND_META.lapp;
  const cardImage = resolveProductImage(product);
  const por = isPriceOnRequest(product);
  const discountPct = Number(product.discount || 0);
  const netPrice = getNetPrice(product);
  const isExStock = String(product.stockStatus || 'Ex-Stock').toLowerCase() === 'ex-stock';
  const colourLabel = normalizeColourDisplay(product.colour);
  const uomLabel = product.uom || 'M';
  const displayPartNo = product.catalogMarkerGroup ? product.manufacturerVariantName : product.partNo;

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
        className="ecom-card p-3.5 sm:p-4 flex flex-col sm:flex-row gap-4 items-stretch cursor-pointer group"
      >
        <div className="card-stage-sheen relative w-full sm:w-44 h-40 sm:h-auto shrink-0 bg-gradient-to-b from-[#f2f6fc] to-[#fafcfe] border border-[#e5ecf6] rounded-[8px] flex items-center justify-center p-3.5 overflow-hidden">
          <SmartImage
            src={cardImage}
            fallbackSrc={product.imageSource}
            alt={product.catalogTitle || product.title}
            className="ecom-card-img max-h-[84%] max-w-[84%] w-auto h-auto object-contain drop-shadow-[0_6px_12px_rgba(15,23,42,0.09)] group-hover:-rotate-1"
          />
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
                  ? 'bg-[#fae0e1] border-[#d9232d] text-[#d9232d]'
                  : 'bg-white/95 border-[#efeff4] text-[#979797] hover:text-[#d9232d]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-[#d9232d]' : ''}`} />
            </button>
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span
                className="font-bold px-2 py-0.5 rounded-[3px] text-white text-[10px] uppercase"
                style={{ backgroundColor: accentColor || brandMeta.primaryColor }}
              >
                {product.make}
              </span>
              <span className="font-mono font-semibold text-[#3c3c3c] bg-[#efeff4] px-2 py-0.5 rounded-[3px]">
                #{displayPartNo}
              </span>
              {product.makeGroup && <span className="text-[#6f6f6f] truncate">{product.makeGroup}</span>}
              <span
                className={`ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-[3px] text-[10.5px] font-semibold ${
                  isExStock ? 'bg-[#f6fff5] text-[#0a7205]' : 'bg-[#ffebe0] text-[#f5681e]'
                }`}
              >
                {isExStock ? <Zap className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                {product.stockStatus || 'Ex-Stock'}
              </span>
            </div>

            <h3 className="text-[14px] font-medium text-[#3c3c3c] group-hover:text-[#086ac9] transition-colors leading-snug">
              {product.catalogTitle || product.title}
            </h3>

            {(product.subtitle || product.description) && (
              <p className="text-[12px] text-[#6f6f6f] line-clamp-2 leading-relaxed">
                {product.description || product.subtitle}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {specChips.map((chip) => (
                <span
                  key={chip}
                  className="text-[10.5px] font-medium px-2 py-0.5 rounded-[3px] bg-[#f9f9fb] text-[#6f6f6f] border border-[#efeff4]"
                >
                  {chip}
                </span>
              ))}
              <span className="text-[10.5px] font-medium px-2 py-0.5 rounded-[3px] bg-[#f9f9fb] text-[#6f6f6f] border border-[#efeff4]">
                MOQ: {product.moq || 1} {uomLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="sm:w-52 shrink-0 border-t sm:border-t-0 sm:border-l border-[#efeff4] pt-3 sm:pt-0 sm:pl-4 flex flex-col justify-between gap-3">
          <div>
            {por ? (
              <div>
                <div className="text-[14px] font-bold text-[#3c3c3c]">Price on Request</div>
                <p className="text-[11px] text-[#6f6f6f] mt-0.5">Add to quotation for B2B pricing</p>
              </div>
            ) : (
              <div>
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <span className="font-price text-[18px] font-extrabold text-[#1e293b]">
                    {formatINR(netPrice)}
                  </span>
                  <span className="text-[11px] text-[#6f6f6f]">/{uomLabel}</span>
                </div>
                {discountPct > 0 && (
                  <div className="flex items-center gap-1.5 text-[11.5px] mt-0.5">
                    <span className="text-[#979797] line-through">{formatINR(product.listPrice)}</span>
                    <span className="text-[#0a7205] font-bold">{discountPct}% OFF</span>
                  </div>
                )}
                <div className="text-[10.5px] text-[#6f6f6f] mt-0.5">+ 18% GST extra</div>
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
              className="w-full py-2 px-3 rounded-[4px] border border-[#d9232d] text-[#d9232d] hover:bg-[#d9232d] hover:text-white text-[12px] font-semibold uppercase flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>{product.catalogMarkerGroup ? 'Choose Character' : 'Add to Quotation'}</span>
            </button>
            <div className="text-center text-[11px] font-medium text-[#086ac9] flex items-center justify-center gap-1">
              <span>View Specifications</span>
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
      className={`ecom-card flex flex-col justify-between p-2.5 sm:p-3.5 relative group cursor-pointer ${
        compact ? 'w-[172px] sm:w-[205px] shrink-0 snap-start' : 'w-full'
      }`}
    >
      {/* Top-Left Choice / Offer Badge */}
      <div className="absolute top-2 left-2 z-10 flex flex-col gap-1 pointer-events-none">
        {product.catalogMarkerCharacterCount > 0 && (
          <span className="px-1.5 py-0.5 bg-[#086ac9] text-white text-[9.5px] font-bold rounded-[3px]">
            {product.catalogMarkerCharacterCount} choices
          </span>
        )}
        {discountPct > 0 && !por && (
          <span className="px-1.5 py-0.5 bg-[#0a7205] text-white text-[9.5px] font-bold rounded-[3px]">
            {discountPct}% OFF
          </span>
        )}
      </div>

      {/* Wishlist Heart Button */}
      {onToggleWishlist && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(product);
          }}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
          title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
          className={`absolute top-2.5 right-2.5 z-10 w-7 h-7 rounded-full border flex items-center justify-center transition-all hover:scale-110 active:scale-90 cursor-pointer shadow-2xs ${
            isWishlisted
              ? 'bg-[#fae0e1] border-[#d9232d]/40 text-[#d9232d]'
              : 'bg-white/95 border-[#efeff4] text-[#979797] hover:text-[#d9232d]'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-[#d9232d]' : ''}`} />
        </button>
      )}

      <div>
        {/* Product Image Stage */}
        <div className="card-stage-sheen h-[132px] sm:h-[156px] p-3 sm:p-3.5 flex items-center justify-center mb-2.5 rounded-[8px] border border-[#e5ecf6] overflow-hidden bg-gradient-to-b from-[#f2f6fc] to-[#fafcfe]">
          <SmartImage
            src={cardImage}
            fallbackSrc={product.imageSource}
            alt={product.catalogTitle || product.title}
            loading={eagerImage ? 'eager' : 'lazy'}
            decoding="async"
            className="ecom-card-img max-h-[84%] max-w-[84%] w-auto h-auto object-contain drop-shadow-[0_6px_12px_rgba(15,23,42,0.09)] group-hover:-rotate-1"
          />
        </div>

        {/* Stock & MOQ Status Row */}
        <div className="flex items-center justify-between gap-1.5 min-h-[20px] mb-1.5 text-[10.5px]">
          <span
            className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-[3px] font-semibold leading-none ${
              isExStock ? 'bg-[#f6fff5] text-[#0a7205]' : 'bg-[#ffebe0] text-[#f5681e]'
            }`}
          >
            {isExStock && <Zap className="w-2.5 h-2.5 fill-current" />}
            <span>{product.stockStatus || 'Ex-Stock'}</span>
          </span>
          <span className="text-[#6f6f6f] font-medium shrink-0">
            MOQ: {product.moq || 1} {uomLabel}
          </span>
        </div>

        {/* Product Title */}
        <h4
          title={product.catalogTitle || product.title}
          className="text-[12.5px] sm:text-[13px] leading-[1.38] text-[#3c3c3c] group-hover:text-[#086ac9] line-clamp-2 min-h-[35px] mb-1 font-medium transition-colors"
        >
          {product.catalogTitle || product.title}
        </h4>

        {/* Brand & Part No */}
        <div className="text-[11px] sm:text-[11.5px] text-[#6f6f6f] mb-1.5 truncate">
          By <span className="font-medium text-[#3c3c3c]">{product.make}</span> ·{' '}
          <span className="font-mono">#{displayPartNo}</span>
        </div>

        {/* Key Specs */}
        {specChips.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {specChips.map((chip) => (
              <span
                key={chip}
                className="text-[10px] font-medium px-1.5 py-0.5 rounded-[3px] bg-[#f9f9fb] text-[#6f6f6f] border border-[#efeff4] truncate max-w-full sm:max-w-[115px]"
              >
                {chip}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Pricing & Signature Outlined E-Commerce CTA */}
      <div className="pt-1.5 border-t border-[#efeff4]">
        {por ? (
          <div className="min-h-[38px] flex flex-col justify-center">
            <span className="text-[13.5px] font-bold text-[#3c3c3c]">Price on Request</span>
            <span className="text-[10.5px] text-[#6f6f6f]">Request quote per {uomLabel}</span>
          </div>
        ) : (
          <div className="min-h-[38px] space-y-0.5">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="font-price text-[15.5px] sm:text-[16.5px] font-extrabold text-[#1e293b]">
                {formatINR(netPrice)}
              </span>
              {discountPct > 0 && (
                <>
                  <span className="text-[11px] text-[#979797] line-through tabular-nums">
                    {formatINR(product.listPrice)}
                  </span>
                  <span className="text-[11px] font-bold text-[#0a7205]">{discountPct}% OFF</span>
                </>
              )}
            </div>
            <div className="text-[10px] text-[#6f6f6f]">+ 18% GST / {uomLabel}</div>
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (product.catalogMarkerGroup) onSelectProduct?.(product);
            else onAddToCart?.(product, product.moq || 1);
          }}
          className="mt-2.5 w-full py-1.5 px-2 rounded-[4px] border border-[#d9232d] text-[#d9232d] bg-white group-hover:bg-[#d9232d] group-hover:text-white active:scale-[0.98] text-[11px] sm:text-[12px] font-semibold uppercase flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer whitespace-nowrap shadow-2xs"
        >
          <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
          {product.catalogMarkerGroup ? (
            <span>Choose Char</span>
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
