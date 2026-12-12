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
    <main className="max-w-[1440px] mx-auto px-3 sm:px-6 md:px-8 py-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200/90 rounded-xl p-4 shadow-2xs">
        <div>
          <h1 className="text-lg sm:text-xl font-black text-slate-950 tracking-tight">
            Saved Wishlist ({wishlistProducts.length} {wishlistProducts.length === 1 ? 'Item' : 'Items'})
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Quickly revisit shortlisted cables, switchgear, markers, or plugs and add them to your quotation.
          </p>
        </div>
        <button
          type="button"
          onClick={onBrowseCatalog}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C9252C] hover:underline cursor-pointer"
        >
          <span>Continue Browsing Catalogue</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {wishlistProducts.length === 0 ? (
        <div className="bg-white border border-slate-200/90 rounded-xl p-12 text-center shadow-2xs space-y-3">
          <div className="w-16 h-16 rounded-full bg-red-50 text-[#C9252C] mx-auto flex items-center justify-center">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="text-base font-extrabold text-slate-900">Your Wishlist is Empty</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Click the heart icon on any LAPP, Eaton, Partex, Mennekes, or Allied product to save it here for quick
            quoting later.
          </p>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="mt-2 px-5 py-2.5 bg-[#C9252C] hover:bg-[#A31B21] text-white text-xs font-bold rounded-xl cursor-pointer transition-colors"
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
                className="bg-white rounded-xl border border-slate-200/90 p-2.5 sm:p-3.5 flex flex-col justify-between shadow-2xs hover:shadow-md transition-shadow"
              >
                <div onClick={() => onSelectProduct?.(product)} className="cursor-pointer group space-y-2">
                  <div className="h-28 sm:h-36 flex items-center justify-center bg-white border border-slate-100 rounded-lg p-2">
                    <SmartImage
                      src={resolveProductImage(product)}
                      fallbackSrc={product.imageSource}
                      alt={product.title}
                      className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10.5px] text-slate-500">
                    <span className="font-bold text-slate-700">{product.make}</span>
                    <span className="font-mono font-bold text-slate-900">#{product.partNo}</span>
                  </div>
                  <h3 className="text-xs font-bold text-slate-900 group-hover:text-[#C9252C] line-clamp-2 min-h-[32px]">
                    {product.title}
                  </h3>
                  <div>
                    {por ? (
                      <span className="text-xs font-extrabold text-slate-700">Price on Request</span>
                    ) : (
                      <div className="flex items-baseline gap-1.5 flex-wrap">
                        <span className="text-sm font-black text-slate-950 font-mono">{formatINR(net)}</span>
                        <span className="text-[10px] text-slate-500">/{product.uom || 'M'}</span>
                        {product.discount > 0 && (
                          <span className="text-[10px] font-bold text-emerald-700">{product.discount}% OFF</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-3 pt-2.5 border-t border-slate-100 flex gap-1.5 sm:gap-2">
                  <button
                    type="button"
                    onClick={() => onAddToCart?.(product, product.moq || 1)}
                    className="flex-1 py-2 px-2 sm:px-2.5 bg-[#C9252C] hover:bg-[#A31B21] text-white text-[11px] font-bold rounded-lg flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                    <span className="sm:hidden">Quote</span>
                    <span className="hidden sm:inline">Add to Quote</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleWishlist?.(product)}
                    className="p-2 border border-slate-200 hover:border-red-300 text-slate-500 hover:text-[#C9252C] rounded-lg cursor-pointer"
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
