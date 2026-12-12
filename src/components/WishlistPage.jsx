import React from 'react';
import { Heart, ArrowRight, ShoppingCart, Trash2 } from 'lucide-react';
import { formatINR } from '../utils/formatters';
import { resolveProductImage, getNetPrice, isPriceOnRequest } from '../utils/productHelpers';
import SmartImage from './SmartImage';

export default function WishlistPage({
  wishlistProducts = [],
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
  onBrowseCatalog
}) {
  return (
    <main className="max-w-[1440px] mx-auto px-3 md:px-5 py-4 space-y-4">
      <div className="ecom-section p-4 md:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[18px] sm:text-[20px] font-bold text-[#3c3c3c] uppercase tracking-wide">
            Saved Wishlist ({wishlistProducts.length} {wishlistProducts.length === 1 ? 'Item' : 'Items'})
          </h1>
          <p className="text-[12px] text-[#6f6f6f] mt-0.5">
            Quickly revisit shortlisted cables, switchgear, markers, or plugs and add them to your quotation.
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseCatalog}
          className="px-4 py-1.5 rounded-[4px] bg-[#fae0e1] hover:bg-[#d9232d] text-[#d9232d] hover:text-white text-[12px] font-bold uppercase inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <span>Continue Browsing</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {wishlistProducts.length === 0 ? (
        <div className="ecom-section p-12 text-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-[#fae0e1]/60 text-[#d9232d] mx-auto flex items-center justify-center">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="text-[16px] font-bold text-[#3c3c3c]">Your Wishlist is Empty</h2>
          <p className="text-[12.5px] text-[#6f6f6f] max-w-md mx-auto">
            Click the heart icon on any LAPP, Eaton, Partex, Mennekes, or Allied product to save it here for quick
            quoting later.
          </p>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="mt-2 px-5 py-2.5 bg-[#d9232d] hover:bg-[#be1d26] text-white text-[12.5px] font-bold uppercase rounded-[4px] cursor-pointer transition-colors"
          >
            Browse Electrical Catalogue
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3.5">
          {wishlistProducts.map((product) => {
            const por = isPriceOnRequest(product);
            const net = getNetPrice(product);
            return (
              <div
                key={product.id}
                className="ecom-card p-2.5 sm:p-3.5 flex flex-col justify-between"
              >
                <div onClick={() => onSelectProduct?.(product)} className="cursor-pointer group space-y-2">
                  <div className="h-28 sm:h-36 flex items-center justify-center bg-white border border-[#efeff4] rounded-[6px] p-2">
                    <SmartImage
                      src={resolveProductImage(product)}
                      fallbackSrc={product.imageSource}
                      alt={product.title}
                      className="ecom-card-img max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#6f6f6f]">
                    <span className="font-semibold text-[#3c3c3c]">{product.make}</span>
                    <span className="font-mono font-semibold text-[#3c3c3c]">#{product.partNo}</span>
                  </div>
                  <h3 className="text-[12.5px] sm:text-[13px] font-medium text-[#3c3c3c] group-hover:text-[#086ac9] line-clamp-2 min-h-[34px]">
                    {product.title}
                  </h3>
                  <div>
                    {por ? (
                      <span className="text-[13px] font-bold text-[#3c3c3c]">Price on Request</span>
                    ) : (
                      <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className="text-[15px] font-bold text-[#3c3c3c] tabular-nums">{formatINR(net)}</span>
                        <span className="text-[10.5px] text-[#6f6f6f]">/{product.uom || 'M'}</span>
                        {product.discount > 0 && (
                          <span className="text-[10.5px] font-bold text-[#0a7205]">{product.discount}% OFF</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-[#efeff4] flex gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => onAddToCart?.(product, product.moq || 1)}
                    className="flex-1 py-2 px-2 sm:px-2.5 border border-[#d9232d] text-[#d9232d] hover:bg-[#d9232d] hover:text-white text-[11px] font-bold uppercase rounded-[4px] flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
                  >
                    <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                    <span className="sm:hidden">Quote</span>
                    <span className="hidden sm:inline">Add to Quote</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleWishlist?.(product)}
                    className="p-2 border border-[#e3e3e3] hover:border-[#d9232d] text-[#6f6f6f] hover:text-[#d9232d] rounded-[4px] cursor-pointer"
                    aria-label="Remove from wishlist"
                    title="Remove from Wishlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
