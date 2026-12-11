import React, { useState, useMemo } from 'react';
import {
  ArrowRight,
  FileSpreadsheet,
  ShieldCheck,
  Truck,
  Layers,
  Search,
  CheckCircle2,
} from 'lucide-react';
import { AppView, BrandId, Product, QuotationLineItem } from '../types/catalog';
import { BRANDS, BRAND_ORDER } from '../data/brands';
import { PRODUCTS, getProductsByBrand } from '../data/products';
import { BrandLogoMark } from '../components/BrandLogos';
import { ProductCard } from '../components/ProductCard';

interface HomePageProps {
  onNavigate: (view: AppView) => void;
  savedPartNos: string[];
  quotationItems: QuotationLineItem[];
  quotationNo: string;
  onAddToQuotation: (product: Product, qty?: number) => void;
  onToggleSave: (partNo: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  savedPartNos,
  quotationItems,
  quotationNo,
  onAddToQuotation,
  onToggleSave,
}) => {
  const [selectedBrandTab, setSelectedBrandTab] = useState<'all' | BrandId>('all');
  const [stockOnly, setStockOnly] = useState(false);
  const [quickPartInput, setQuickPartInput] = useState('');
  const [quickFeedback, setQuickFeedback] = useState<string | null>(null);

  const quotationMap = useMemo(() => {
    const map = new Map<string, number>();
    quotationItems.forEach((i) => map.set(i.partNo, i.reqQty));
    return map;
  }, [quotationItems]);

  const displayedProducts = useMemo(() => {
    return PRODUCTS.filter((p) => {
      if (selectedBrandTab !== 'all' && p.brand !== selectedBrandTab) return false;
      if (stockOnly && p.stockStatus !== 'Ex-Stock') return false;
      return true;
    }).slice(0, selectedBrandTab === 'all' ? 12 : 18);
  }, [selectedBrandTab, stockOnly]);

  const handleQuickPartAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const code = quickPartInput.trim().toLowerCase();
    if (!code) return;
    const match = PRODUCTS.find(
      (p) => p.partNo.toLowerCase() === code || p.partNo.toLowerCase().includes(code)
    );
    if (match) {
      onAddToQuotation(match, match.moq);
      setQuickFeedback(`Added ${match.partNo} (${match.name}) — MOQ ${match.moq} ${match.unit}`);
      setQuickPartInput('');
      setTimeout(() => setQuickFeedback(null), 4000);
    } else {
      setQuickFeedback(`Part "${quickPartInput}" not found. Try 38007076, 2170955, 278850, or 13514.`);
      setTimeout(() => setQuickFeedback(null), 4500);
    }
  };

  return (
    <div className="w-full bg-[#FAF8F5]">
      {/* Section 1: Industrial B2B Hero */}
      <section className="w-full bg-[#102A43] text-white border-b border-slate-800">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-8 py-10 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Hero Main Focal Left */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <p className="text-xs font-semibold text-amber-300 tracking-wide">
                  Authorised OEM Stockist · Bengaluru Distribution Hub · ISO 9001:2015
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.12] text-white text-balance max-w-2xl">
                  Industrial Cables, Switchgear &amp; Power Connectivity — Ready Ex-Stock.
                </h1>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                  Direct factory-certified inventory across LAPP, EATON, PARTEX, MENNEKES, and
                  Allied electrical infrastructure. Compare net B2B pricing, inspect full technical
                  specifications, and generate GST quotations in minutes.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'quotation' })}
                  className="inline-flex items-center gap-2 bg-[#C9252C] hover:bg-[#A31B21] text-white font-bold text-sm px-5 py-3 rounded-lg transition-colors cursor-pointer shadow-sm"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Open Quotation Sheet ({quotationItems.length} Items)</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'brand', brandId: 'lapp' })}
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 text-white border border-white/20 font-semibold text-sm px-5 py-3 rounded-lg transition-colors cursor-pointer"
                >
                  <span>Explore LAPP Cables</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Clean unboxed proof metrics row */}
              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/15 text-xs">
                <div>
                  <p className="text-xl font-extrabold font-mono tabular-nums text-white">33+ Yrs</p>
                  <p className="text-slate-300 mt-0.5">Industrial Supply Heritage</p>
                </div>
                <div>
                  <p className="text-xl font-extrabold font-mono tabular-nums text-white">
                    {PRODUCTS.length} SKUs
                  </p>
                  <p className="text-slate-300 mt-0.5">Full Technical Catalogue</p>
                </div>
                <div>
                  <p className="text-xl font-extrabold font-mono tabular-nums text-white">24 Hr</p>
                  <p className="text-slate-300 mt-0.5">Ex-Stock Bengaluru Dispatch</p>
                </div>
              </div>
            </div>

            {/* Hero Right: Quick Part-No BOM Lookup & Active Quotation Summary */}
            <div className="lg:col-span-5 bg-white text-slate-900 rounded-xl p-6 flex flex-col justify-between shadow-lg border border-slate-200">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <p className="text-xs font-bold text-[#1E3A8A]">Quick Part-Number Add</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Add directly to active quote <span className="font-mono font-bold text-slate-700">{quotationNo}</span>
                    </p>
                  </div>
                  <Layers className="w-5 h-5 text-[#C9252C]" />
                </div>

                <form onSubmit={handleQuickPartAdd} className="space-y-2.5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={quickPartInput}
                      onChange={(e) => setQuickPartInput(e.target.value)}
                      placeholder="Enter Part No (e.g. 38007076, 278850, 13514)"
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono text-slate-900 focus:outline-hidden focus:border-[#C9252C]"
                    />
                    <button
                      type="submit"
                      className="bg-[#1E3A8A] hover:bg-blue-900 text-white text-xs font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Add Part
                    </button>
                  </div>

                  {quickFeedback && (
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-md px-2.5 py-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{quickFeedback}</span>
                    </div>
                  )}
                </form>

                {/* Popular quick-lookup part chips as interactive buttons */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold text-slate-500">
                    Fast-Moving Part Numbers:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {['38007076', '2170955', '53111020', '278850', '170M3815', 'PA-1/3', '13514', 'AL-EAR-172'].map(
                      (pn) => (
                        <button
                          key={pn}
                          type="button"
                          onClick={() => onNavigate({ page: 'product', partNo: pn })}
                          className="font-mono text-[11px] font-semibold px-2.5 py-1 rounded border border-slate-200 bg-slate-50 hover:border-[#C9252C] hover:text-[#C9252C] transition-colors cursor-pointer"
                        >
                          {pn}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200 grid grid-cols-2 gap-3 text-xs">
                <div className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-900">100% Genuine OEM</p>
                    <p className="text-[11px] text-slate-500">Batch test certs included</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Truck className="w-4 h-4 text-[#1E3A8A] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-900">Pan-India Logistics</p>
                    <p className="text-[11px] text-slate-500">Surface &amp; Air Freight</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Authorised Brand Directory (5 Cards) */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-bold text-[#C9252C]">Authorised OEM Portfolio</p>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
              Browse by Brand &amp; Product Line
            </h2>
          </div>
          <p className="text-xs text-slate-600 max-w-md">
            Select any brand below to inspect complete series catalogues, sub-category filters,
            net B2B discounts, and full datasheets.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {BRAND_ORDER.map((brandId) => {
            const brand = BRANDS[brandId];
            const count = getProductsByBrand(brandId).length;
            return (
              <button
                key={brandId}
                type="button"
                onClick={() => onNavigate({ page: 'brand', brandId })}
                className="group bg-white border border-[#E5E0D8] hover:border-[#C9252C] rounded-xl p-4 text-left flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="h-9 flex items-center">
                    <BrandLogoMark brand={brandId} className="h-6 w-auto" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-900">{brand.shortTagline}</p>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-3 leading-relaxed">
                      {brand.description}
                    </p>
                  </div>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold">
                  <span className="font-mono text-slate-600 tabular-nums">{count} Products</span>
                  <span className="text-[#C9252C] inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    View <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 3: Interactive Featured & Complete Industrial Catalogue */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-8 pb-14">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#E5E0D8] mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              Industrial Product Catalogue
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Click any item for complete engineering specifications, conductor ratings, HSN code, and compatible accessories.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Segmented Brand Filter */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E5E0D8] rounded-lg">
              <button
                type="button"
                onClick={() => setSelectedBrandTab('all')}
                className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors cursor-pointer ${
                  selectedBrandTab === 'all'
                    ? 'bg-[#C9252C] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                All ({PRODUCTS.length})
              </button>
              {BRAND_ORDER.map((bid) => (
                <button
                  key={bid}
                  type="button"
                  onClick={() => setSelectedBrandTab(bid)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-md transition-colors cursor-pointer ${
                    selectedBrandTab === bid
                      ? 'bg-[#102A43] text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {BRANDS[bid].name}
                </button>
              ))}
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 bg-white border border-[#E5E0D8] px-3 py-2 rounded-lg cursor-pointer">
              <input
                type="checkbox"
                checked={stockOnly}
                onChange={(e) => setStockOnly(e.target.checked)}
                className="w-3.5 h-3.5 accent-[#C9252C] rounded cursor-pointer"
              />
              <span>Ex-Stock Only</span>
            </label>
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {displayedProducts.map((product) => (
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

        {/* View All CTA when on All tab */}
        {selectedBrandTab === 'all' && (
          <div className="mt-8 bg-white border border-[#E5E0D8] rounded-xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Search className="w-5 h-5 text-[#C9252C] shrink-0" />
              <div>
                <p className="text-sm font-bold text-slate-900">
                  Looking for all {PRODUCTS.length} stocked SKUs across LAPP, EATON, PARTEX, MENNEKES &amp; ALLIED?
                </p>
                <p className="text-xs text-slate-600">
                  Open full searchable catalogue view or jump directly into your live B2B Quotation Sheet.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'search', query: '', category: 'all' })}
                className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer"
              >
                Browse All {PRODUCTS.length} Products
              </button>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'quotation' })}
                className="px-4 py-2.5 rounded-lg bg-[#C9252C] hover:bg-[#A31B21] text-white text-xs font-bold cursor-pointer"
              >
                Go to Quotation Sheet →
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
