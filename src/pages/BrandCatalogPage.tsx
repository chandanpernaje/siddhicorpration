import React, { useState, useMemo } from 'react';
import {
  ChevronRight,
  LayoutGrid,
  Table as TableIcon,
  ShieldCheck,
  Plus,
  Check,
  Heart,
  SlidersHorizontal,
} from 'lucide-react';
import { AppView, BrandId, Product, QuotationLineItem } from '../types/catalog';
import { BRANDS } from '../data/brands';
import { getProductsByBrand, formatINR, getNetUnitPrice } from '../data/products';
import { BrandLogoMark } from '../components/BrandLogos';
import { ProductCard } from '../components/ProductCard';
import { ProductTechnicalVisual } from '../components/ProductTechnicalVisual';

interface BrandCatalogPageProps {
  brandId: BrandId;
  initialSubCategory?: string;
  savedPartNos: string[];
  quotationItems: QuotationLineItem[];
  onNavigate: (view: AppView) => void;
  onAddToQuotation: (product: Product, qty?: number) => void;
  onToggleSave: (partNo: string) => void;
}

export const BrandCatalogPage: React.FC<BrandCatalogPageProps> = ({
  brandId,
  initialSubCategory,
  savedPartNos,
  quotationItems,
  onNavigate,
  onAddToQuotation,
  onToggleSave,
}) => {
  const brand = BRANDS[brandId];
  const allBrandProducts = useMemo(() => getProductsByBrand(brandId), [brandId]);

  const [selectedSubCat, setSelectedSubCat] = useState<string>(initialSubCategory || 'all');
  const [stockFilter, setStockFilter] = useState<'all' | 'Ex-Stock'>('all');
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc' | 'partno'>('default');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Reset sub-category when brand changes
  React.useEffect(() => {
    setSelectedSubCat(initialSubCategory || 'all');
  }, [brandId, initialSubCategory]);

  const quotationMap = useMemo(() => {
    const map = new Map<string, number>();
    quotationItems.forEach((i) => map.set(i.partNo, i.reqQty));
    return map;
  }, [quotationItems]);

  const filteredProducts = useMemo(() => {
    const list = allBrandProducts.filter((p) => {
      if (selectedSubCat !== 'all' && p.subCategory !== selectedSubCat) return false;
      if (stockFilter === 'Ex-Stock' && p.stockStatus !== 'Ex-Stock') return false;
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort(
        (a, b) =>
          getNetUnitPrice(a.listPrice, a.defaultDiscount) -
          getNetUnitPrice(b.listPrice, b.defaultDiscount)
      );
    }
    if (sortBy === 'price-desc') {
      return [...list].sort(
        (a, b) =>
          getNetUnitPrice(b.listPrice, b.defaultDiscount) -
          getNetUnitPrice(a.listPrice, a.defaultDiscount)
      );
    }
    if (sortBy === 'partno') {
      return [...list].sort((a, b) => a.partNo.localeCompare(b.partNo));
    }
    return list;
  }, [allBrandProducts, selectedSubCat, stockFilter, sortBy]);

  return (
    <div className="w-full bg-[#FAF8F5] min-h-screen pb-14">
      {/* Brand Header Banner */}
      <div className="bg-white border-b border-[#E5E0D8]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-8 py-6">
          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-4">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="hover:text-[#C9252C] cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-semibold text-slate-800">{brand.name}</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex items-center gap-4 flex-wrap">
                <BrandLogoMark brand={brandId} className="h-7 sm:h-8 w-auto" />
                <span className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  {brand.partnershipNote}
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {brand.fullTitle}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">{brand.description}</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 pt-1">
                <span className="font-semibold text-slate-700">{brand.origin}</span>
                {brand.certifications.map((cert) => (
                  <React.Fragment key={cert}>
                    <span aria-hidden="true">·</span>
                    <span>{cert}</span>
                  </React.Fragment>
                ))}
              </div>
            </div>

            <div className="bg-[#FAF3EB] border border-[#E8DAC8] rounded-xl p-4 lg:w-72 shrink-0 space-y-2">
              <p className="text-xs font-bold text-[#8C4A1A]">Catalogue Summary</p>
              <div className="grid grid-cols-2 gap-3 text-xs pt-1">
                <div>
                  <p className="text-xl font-extrabold font-mono text-slate-900 tabular-nums">
                    {allBrandProducts.length}
                  </p>
                  <p className="text-slate-600">Listed SKUs</p>
                </div>
                <div>
                  <p className="text-xl font-extrabold font-mono text-emerald-700 tabular-nums">
                    {allBrandProducts.filter((p) => p.stockStatus === 'Ex-Stock').length}
                  </p>
                  <p className="text-slate-600">Ex-Stock Now</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'quotation' })}
                className="w-full mt-2 bg-[#1E3A8A] hover:bg-blue-900 text-white text-xs font-bold py-2 px-3 rounded-lg transition-colors cursor-pointer"
              >
                View Quotation Sheet ({quotationItems.length})
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-category Filter & Toolbar */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-8 pt-6">
        <div className="bg-white border border-[#E5E0D8] rounded-xl p-3.5 mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Sub-category interactive tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0">
            <button
              type="button"
              onClick={() => setSelectedSubCat('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                selectedSubCat === 'all'
                  ? 'bg-[#C9252C] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Series ({allBrandProducts.length})
            </button>
            {brand.subCategories.map((sub) => {
              const count = allBrandProducts.filter((p) => p.subCategory === sub).length;
              return (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setSelectedSubCat(sub)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    selectedSubCat === sub
                      ? 'bg-[#102A43] text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {sub} ({count})
                </button>
              );
            })}
          </div>

          {/* Right Filters: Stock, Sort, Grid/Table Toggle */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={stockFilter}
                onChange={(e) => setStockFilter(e.target.value as 'all' | 'Ex-Stock')}
                aria-label="Filter by stock status"
                className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold bg-white text-slate-700 cursor-pointer"
              >
                <option value="all">All Stock Status</option>
                <option value="Ex-Stock">Ex-Stock Only</option>
              </select>
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort products"
              className="border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold bg-white text-slate-700 cursor-pointer"
            >
              <option value="default">Sort: Featured</option>
              <option value="partno">Sort: Part Number</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

            {/* Grid vs Technical Table View Toggle */}
            <div className="flex items-center border border-slate-200 rounded-lg p-0.5 bg-slate-50">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md cursor-pointer transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white text-[#C9252C] shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Grid view"
                aria-label="Grid view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-md cursor-pointer transition-colors ${
                  viewMode === 'table'
                    ? 'bg-white text-[#C9252C] shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                title="Technical table view"
                aria-label="Technical table view"
              >
                <TableIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Empty State */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
            <p className="text-sm font-bold text-slate-800">No products match the selected filter.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedSubCat('all');
                setStockFilter('all');
              }}
              className="text-xs font-bold text-[#C9252C] hover:underline cursor-pointer"
            >
              Reset all filters
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.map((product) => (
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
        ) : (
          /* Technical Table View for Engineers */
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto shadow-2xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#102A43] text-white text-[11px] uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-3">Part No</th>
                  <th className="py-3 px-3 min-w-[240px]">Product Description &amp; Series</th>
                  <th className="py-3 px-3">HSN</th>
                  <th className="py-3 px-3 text-center">MOQ</th>
                  <th className="py-3 px-3 text-right">List Price</th>
                  <th className="py-3 px-3 text-center">Std Disc</th>
                  <th className="py-3 px-3 text-right">Net Price</th>
                  <th className="py-3 px-3 text-center">Stock</th>
                  <th className="py-3 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredProducts.map((p, idx) => {
                  const net = getNetUnitPrice(p.listPrice, p.defaultDiscount);
                  const inQuote = quotationMap.get(p.partNo);
                  const saved = savedPartNos.includes(p.partNo);
                  return (
                    <tr
                      key={p.id}
                      className={`${idx % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'} hover:bg-blue-50/40 transition-colors`}
                    >
                      <td className="py-2.5 px-3 font-mono font-bold text-[#C9252C]">
                        <button
                          type="button"
                          onClick={() => onNavigate({ page: 'product', partNo: p.partNo })}
                          className="flex items-center gap-2 hover:underline cursor-pointer"
                        >
                          <div className="w-8 h-6 rounded border border-slate-200 overflow-hidden shrink-0">
                            <ProductTechnicalVisual visual={p.visual} partNo={p.partNo} size="thumb" />
                          </div>
                          <span>{p.partNo}</span>
                        </button>
                      </td>
                      <td className="py-2.5 px-3">
                        <button
                          type="button"
                          onClick={() => onNavigate({ page: 'product', partNo: p.partNo })}
                          className="font-bold text-slate-900 hover:text-[#C9252C] text-left cursor-pointer"
                        >
                          {p.name}
                        </button>
                        <p className="text-[11px] text-slate-500 mt-0.5">{p.subCategory}</p>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-slate-600">{p.hsnCode}</td>
                      <td className="py-2.5 px-3 text-center font-mono font-semibold tabular-nums">
                        {p.moq} {p.unit}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-slate-500 tabular-nums">
                        ₹{formatINR(p.listPrice)}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold text-[#C9252C] tabular-nums">
                        {p.defaultDiscount}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900 tabular-nums">
                        ₹{formatINR(net)}
                      </td>
                      <td className="py-2.5 px-3 text-center font-semibold">
                        <span className={p.stockStatus === 'Ex-Stock' ? 'text-emerald-700' : 'text-amber-700'}>
                          {p.stockStatus}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onToggleSave(p.partNo)}
                            className={`p-1.5 rounded border cursor-pointer ${
                              saved
                                ? 'bg-red-50 border-red-200 text-[#C9252C]'
                                : 'border-slate-200 text-slate-400 hover:text-[#C9252C]'
                            }`}
                            title="Save item"
                          >
                            <Heart className={`w-3.5 h-3.5 ${saved ? 'fill-[#C9252C]' : ''}`} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onAddToQuotation(p, p.moq)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded text-[11px] font-bold cursor-pointer ${
                              inQuote
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : 'bg-[#102A43] hover:bg-[#C9252C] text-white'
                            }`}
                          >
                            {inQuote ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                            <span>{inQuote ? `In Quote (${inQuote})` : 'Add'}</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
