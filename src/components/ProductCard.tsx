import React from 'react';
import { Heart, Plus, Check, ArrowUpRight } from 'lucide-react';
import { Product } from '../types/catalog';
import { BRANDS } from '../data/brands';
import { formatINR, getNetUnitPrice } from '../data/products';
import { ProductTechnicalVisual } from './ProductTechnicalVisual';

interface ProductCardProps {
  product: Product;
  isSaved: boolean;
  inQuotationQty?: number;
  onViewProduct: (partNo: string) => void;
  onAddToQuotation: (product: Product, qty?: number) => void;
  onToggleSave: (partNo: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isSaved,
  inQuotationQty,
  onViewProduct,
  onAddToQuotation,
  onToggleSave,
}) => {
  const brand = BRANDS[product.brand];
  const netPrice = getNetUnitPrice(product.listPrice, product.defaultDiscount);
  const isExStock = product.stockStatus === 'Ex-Stock';

  return (
    <article className="group bg-white border border-[#E5E0D8] rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-slate-300">
      {/* Visual Area (Uniform 4:3 Ratio) */}
      <div className="relative aspect-4/3 bg-[#F4F6F9] border-b border-slate-100 overflow-hidden">
        <button
          type="button"
          onClick={() => onViewProduct(product.partNo)}
          className="w-full h-full block cursor-pointer focus:outline-hidden"
          aria-label={`Inspect technical specifications for ${product.name}`}
        >
          <ProductTechnicalVisual
            visual={product.visual}
            partNo={product.partNo}
            size="card"
          />
        </button>

        {/* Save Button */}
        <button
          type="button"
          onClick={() => onToggleSave(product.partNo)}
          aria-label={isSaved ? 'Remove from saved items' : 'Save item'}
          className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition-colors cursor-pointer border ${
            isSaved
              ? 'bg-[#C9252C] text-white border-[#C9252C]'
              : 'bg-white/90 text-slate-600 border-slate-200 hover:text-[#C9252C] hover:border-red-300'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-white' : ''}`} />
        </button>
      </div>

      {/* Content Area */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          {/* Quiet unboxed metadata line */}
          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
            <span className="font-bold tracking-wide text-slate-700 truncate">
              {brand.name} · <span className="font-mono text-[#C9252C]">{product.partNo}</span>
            </span>
            <span
              className={`font-semibold shrink-0 ${
                isExStock ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {product.stockStatus}
            </span>
          </div>

          {/* Product Title */}
          <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2 min-h-[2.5rem]">
            <button
              type="button"
              onClick={() => onViewProduct(product.partNo)}
              className="text-left hover:text-[#C9252C] transition-colors cursor-pointer"
            >
              {product.name}
            </button>
          </h3>

          {/* Technical Summary */}
          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
            {product.shortDesc}
          </p>
        </div>

        {/* Pricing & Action Footer */}
        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-base font-extrabold text-slate-900 font-mono tabular-nums">
                  ₹{formatINR(netPrice)}
                </span>
                <span className="text-[11px] text-slate-500">/ {product.unit}</span>
              </div>
              <div className="text-[11px] text-slate-500 font-mono tabular-nums flex items-center gap-1.5">
                <span className="line-through text-slate-400">LP ₹{formatINR(product.listPrice)}</span>
                <span className="text-[#C9252C] font-bold">-{product.defaultDiscount}%</span>
                <span className="text-slate-300">·</span>
                <span className="font-sans">MOQ {product.moq}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onViewProduct(product.partNo)}
              className="text-[11px] font-bold text-[#1E3A8A] hover:text-[#C9252C] inline-flex items-center gap-0.5 whitespace-nowrap cursor-pointer"
            >
              <span>Specs</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onAddToQuotation(product, product.moq)}
            className={`w-full py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              inQuotationQty
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                : 'bg-[#102A43] hover:bg-[#C9252C] text-white'
            }`}
          >
            {inQuotationQty ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>In Quotation ({inQuotationQty} {product.unit}) · Add More</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Add to Quotation (MOQ {product.moq})</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};
