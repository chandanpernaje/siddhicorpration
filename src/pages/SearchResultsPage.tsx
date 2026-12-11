import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { AppView, BrandId, Product, QuotationLineItem } from '../types/catalog';
import { BRANDS, BRAND_ORDER } from '../data/brands';
import { PRODUCTS } from '../data/products';
import { ProductCard } from '../components/ProductCard';

interface SearchResultsPageProps {
  initialQuery: string;
  initialCategory: string;
  savedPartNos: string[];
  quotationItems: QuotationLineItem[];
  onNavigate: (view: AppView) => void;
  onAddToQuotation: (product: Product, qty?: number) => void;
  onToggleSave: (partNo: string) => void;
}

export const SearchResultsPage: React.FC<SearchResultsPageProps> = ({
  initialQuery,
  initialCategory,
  savedPartNos,
  quotationItems,
  onNavigate,
  onAddToQuotation,
  onToggleSave,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [brandFilter, setBrandFilter] = useState<string>(initialCategory || 'all');

  React.useEffect(() => {
    setQuery(initialQuery);
    setBrandFilter(initialCategory || 'all');
  }, [initialQuery, initialCategory]);

  const quotationMap = useMemo(() => {
    const map = new Map<string, number>();
    quotationItems.forEach((i) => map.set(i.partNo, i.reqQty));
    return map;
  }, [quotationItems]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (brandFilter !== 'all' && p.brand !== brandFilter) return false;
      if (!q) return true;
      const specText = p.specs.map((s) => `${s.label} ${s.value}`).join(' ').toLowerCase();
      return (
        p.partNo.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.series.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q) ||
        p.shortDesc.toLowerCase().includes(q) ||
        specText.includes(q)
      );
    });
  }, [query, brandFilter]);

  return (
    <div className="w-full bg-[#FAF8F5] min-h-screen py-8 px-4 sm:px-6 md:px-8">
      <div className="max-w-[1400px] mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E5E0D8] pb-5">
          <div>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#C9252C] mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Home
            </button>
            <h1 className="text-2xl font-extrabold text-slate-900">
              {query.trim() ? `Search Results for "${query.trim()}"` : 'Complete Industrial Catalogue'}
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Showing {results.length} product{results.length === 1 ? '' : 's'} matching your query and brand selection.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-white border border-slate-300 rounded-lg px-3 py-1.5">
              <Search className="w-4 h-4 text-slate-400 mr-2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Refine part no, specs, voltage..."
                className="text-xs focus:outline-hidden w-52"
              />
            </div>

            <select
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <option value="all">All Brands ({PRODUCTS.length})</option>
              {BRAND_ORDER.map((bid: BrandId) => (
                <option key={bid} value={bid}>
                  {BRANDS[bid].name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {results.length === 0 ? (
          <div className="bg-white border border-[#E5E0D8] rounded-xl p-12 text-center space-y-3">
            <p className="text-base font-bold text-slate-800">No matching parts found</p>
            <p className="text-xs text-slate-500">
              Try searching for terms like <span className="font-mono font-bold">4G2.5</span>,{' '}
              <span className="font-mono font-bold">LiYCY</span>,{' '}
              <span className="font-mono font-bold">MCB</span>,{' '}
              <span className="font-mono font-bold">IP67</span>, or{' '}
              <span className="font-mono font-bold">Partex</span>.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setBrandFilter('all');
              }}
              className="bg-[#C9252C] text-white text-xs font-bold px-4 py-2 rounded-lg cursor-pointer"
            >
              Show All {PRODUCTS.length} Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {results.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isSaved={savedPartNos.includes(product.partNo)}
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
