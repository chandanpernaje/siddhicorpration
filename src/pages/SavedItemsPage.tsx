import React, { useMemo } from 'react';
import { Heart, ArrowLeft, ShoppingCart } from 'lucide-react';
import { AppView, Product, QuotationLineItem } from '../types/catalog';
import { getProductByPartNo } from '../data/products';
import { ProductCard } from '../components/ProductCard';

interface SavedItemsPageProps {
  savedPartNos: string[];
  quotationItems: QuotationLineItem[];
  onNavigate: (view: AppView) => void;
  onAddToQuotation: (product: Product, qty?: number) => void;
  onToggleSave: (partNo: string) => void;
}

export const SavedItemsPage: React.FC<SavedItemsPageProps> = ({
  savedPartNos,
  quotationItems,
  onNavigate,
  onAddToQuotation,
  onToggleSave,
}) => {
  const savedProducts = useMemo(
    () =>
      savedPartNos
        .map((pn) => getProductByPartNo(pn))
        .filter((p): p is Product => Boolean(p)),
    [savedPartNos]
  );

  const quotationMap = useMemo(() => {
    const map = new Map<string, number>();
    quotationItems.forEach((i) => map.set(i.partNo, i.reqQty));
    return map;
  }, [quotationItems]);

  const handleAddAllSaved = () => {
    savedProducts.forEach((p) => onAddToQuotation(p, p.moq));
    onNavigate({ page: 'quotation' });
  };

  return (
    <div className="w-full bg-[#FAF8F5] min-h-screen py-8 px-4 sm:px-6 md:px-8">
      <div className="max-w-[1400px] mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E0D8] pb-5">
          <div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#C9252C] mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Catalogue
            </button>
            <h1 className="text-2xl font-extrabold text-slate-900">
              Saved Products ({savedProducts.length})
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Frequently ordered cables, switchgears, and hardware bookmarked for rapid quotation building.
            </p>
          </div>

          {savedProducts.length > 0 && (
            <button
              type="button"
              onClick={handleAddAllSaved}
              className="inline-flex items-center gap-2 bg-[#C9252C] hover:bg-[#A31B21] text-white text-xs font-bold px-4 py-2.5 rounded-lg cursor-pointer self-start sm:self-auto"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Add All {savedProducts.length} Items to Quotation</span>
            </button>
          )}
        </div>

        {savedProducts.length === 0 ? (
          <div className="bg-white border border-[#E5E0D8] rounded-xl p-12 text-center space-y-3">
            <Heart className="w-8 h-8 text-slate-300 mx-auto" />
            <h2 className="text-base font-bold text-slate-800">No saved items yet</h2>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Click the heart icon on any product card or specification page to keep your standard BOM components ready.
            </p>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="bg-[#102A43] hover:bg-[#C9252C] text-white text-xs font-bold px-4 py-2.5 rounded-lg cursor-pointer"
            >
              Browse Product Catalogue
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {savedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isSaved={true}
                inQuotationQty={quotationMap.get(product.partNo)}
                onViewProduct={(partNo) => onNavigate({ page: 'product', partNo })}
                onAddToQuotation={onAddToQuotation}
                onToggleSave={onToggleSave}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
