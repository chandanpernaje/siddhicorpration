import React, { useState, useMemo } from 'react';
import {
  ChevronRight,
  Copy,
  Check,
  Heart,
  ShoppingCart,
  FileDown,
  ShieldCheck,
  Plane,
  CheckCircle2,
  ArrowLeft,
  Layers,
} from 'lucide-react';
import { AppView, Product, QuotationLineItem } from '../types/catalog';
import { BRANDS } from '../data/brands';
import { getProductByPartNo, formatINR, getNetUnitPrice } from '../data/products';
import { BrandLogoMark } from '../components/BrandLogos';
import { ProductTechnicalVisual } from '../components/ProductTechnicalVisual';
import { ProductCard } from '../components/ProductCard';

interface ProductDetailPageProps {
  partNo: string;
  savedPartNos: string[];
  quotationItems: QuotationLineItem[];
  onNavigate: (view: AppView) => void;
  onAddToQuotation: (product: Product, qty?: number, airEnabled?: boolean) => void;
  onToggleSave: (partNo: string) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  partNo,
  savedPartNos,
  quotationItems,
  onNavigate,
  onAddToQuotation,
  onToggleSave,
}) => {
  const product = getProductByPartNo(partNo);

  const [qty, setQty] = useState<number>(product ? product.moq : 1);
  const [airEnabled, setAirEnabled] = useState<boolean>(false);
  const [visualMode, setVisualMode] = useState<'isometric' | 'cross-section'>('isometric');
  const [copied, setCopied] = useState(false);
  const [addedBanner, setAddedBanner] = useState(false);

  React.useEffect(() => {
    if (product) {
      setQty(product.moq);
      setAirEnabled(false);
      setVisualMode('isometric');
      setAddedBanner(false);
    }
  }, [partNo, product]);

  const quotationMap = useMemo(() => {
    const map = new Map<string, number>();
    quotationItems.forEach((i) => map.set(i.partNo, i.reqQty));
    return map;
  }, [quotationItems]);

  if (!product) {
    return (
      <div className="max-w-[1400px] mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-slate-900">Product Not Found</h1>
        <p className="text-sm text-slate-600">
          Part number <span className="font-mono font-bold">{partNo}</span> was not found in our catalogue.
        </p>
        <button
          type="button"
          onClick={() => onNavigate({ page: 'home' })}
          className="inline-flex items-center gap-2 bg-[#C9252C] text-white text-xs font-bold px-4 py-2.5 rounded-lg cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Catalogue
        </button>
      </div>
    );
  }

  const brand = BRANDS[product.brand];
  const netUnitPrice = getNetUnitPrice(product.listPrice, product.defaultDiscount);
  const estimatedSubtotal = netUnitPrice * qty;
  const estimatedGst = estimatedSubtotal * (product.gstRate / 100);
  const isSaved = savedPartNos.includes(product.partNo);
  const inQuoteQty = quotationMap.get(product.partNo);
  const supportsCrossSection =
    product.visual.kind === 'cable-single' ||
    product.visual.kind === 'cable-multicore' ||
    product.visual.kind === 'cable-shielded' ||
    product.visual.kind === 'cable-armoured';

  const relatedProducts = product.relatedPartNos
    .map((pn) => getProductByPartNo(pn))
    .filter((p): p is Product => Boolean(p));

  const handleCopyPartNo = () => {
    navigator.clipboard?.writeText(product.partNo);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleAdd = () => {
    onAddToQuotation(product, Math.max(1, qty), airEnabled);
    setAddedBanner(true);
    setTimeout(() => setAddedBanner(false), 3500);
  };

  const handleDownloadSpecSheet = () => {
    const lines = [
      'SIDDHI KABEL CORPORATION PVT LTD — TECHNICAL PRODUCT DATASHEET',
      '====================================================================',
      `Brand:            ${brand.name} (${brand.origin})`,
      `Part Number:      ${product.partNo}`,
      `Product Name:     ${product.name}`,
      `Series:           ${product.series}`,
      `Category:         ${product.subCategory}`,
      `HSN Code:         ${product.hsnCode} (GST ${product.gstRate}%)`,
      `Stock Status:     ${product.stockStatus}`,
      `MOQ / Unit:       ${product.moq} ${product.unit}`,
      `List Price (LP):  INR ${formatINR(product.listPrice)} / ${product.unit}`,
      `Standard B2B Net: INR ${formatINR(netUnitPrice)} / ${product.unit} (${product.defaultDiscount}% Off LP)`,
      '',
      'OVERVIEW',
      '--------',
      product.longDesc,
      '',
      'TECHNICAL SPECIFICATIONS',
      '------------------------',
      ...product.specs.map((s) => `${s.label.padEnd(32, ' ')}: ${s.value}`),
      '',
      'TYPICAL INDUSTRIAL APPLICATIONS',
      '-------------------------------',
      ...product.applications.map((a) => `- ${a}`),
      '',
      'ENGINEERING HIGHLIGHTS',
      '----------------------',
      ...product.highlights.map((h) => `* ${h}`),
      '',
      'Supplier: Siddhi Kabel Corporation Pvt Ltd | GSTIN: 29AAKCS4821B1Z4',
      'Banashankari 3rd Stage, Bengaluru 560085 | +91 9886058511 | sales@siddhikabel.com',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SiddhiKabel_${product.brand.toUpperCase()}_${product.partNo}_SpecSheet.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full bg-[#FAF8F5] min-h-screen pb-14">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-8 pt-6 space-y-8">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="hover:text-[#C9252C] cursor-pointer"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5" />
            <button
              type="button"
              onClick={() => onNavigate({ page: 'brand', brandId: product.brand })}
              className="hover:text-[#C9252C] cursor-pointer font-medium"
            >
              {brand.name}
            </button>
            <ChevronRight className="w-3.5 h-3.5" />
            <button
              type="button"
              onClick={() =>
                onNavigate({
                  page: 'brand',
                  brandId: product.brand,
                  subCategory: product.subCategory,
                })
              }
              className="hover:text-[#C9252C] cursor-pointer"
            >
              {product.subCategory}
            </button>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="font-mono font-bold text-slate-900">{product.partNo}</span>
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ page: 'brand', brandId: product.brand })}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:text-[#C9252C] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to {brand.name} Catalogue</span>
          </button>
        </div>

        {/* Main 2-Column Contiguous PDP Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Technical Visual + View Toggle + Compliance Meta */}
          <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-24">
            <div className="bg-white border border-[#E5E0D8] rounded-xl overflow-hidden">
              <div className="aspect-4/3 w-full">
                <ProductTechnicalVisual
                  visual={product.visual}
                  partNo={product.partNo}
                  size="detail"
                  viewMode={visualMode}
                />
              </div>
              {supportsCrossSection && (
                <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-600">Engineering View</span>
                  <div className="flex items-center gap-1 bg-white border border-slate-200 p-0.5 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setVisualMode('isometric')}
                      className={`px-3 py-1 text-xs font-bold rounded-md cursor-pointer transition-colors ${
                        visualMode === 'isometric'
                          ? 'bg-[#102A43] text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Cable Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisualMode('cross-section')}
                      className={`px-3 py-1 text-xs font-bold rounded-md cursor-pointer transition-colors ${
                        visualMode === 'cross-section'
                          ? 'bg-[#102A43] text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Cross-Section
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* OEM Authenticity & Compliance Strip */}
            <div className="bg-white border border-[#E5E0D8] rounded-xl p-4 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <p className="text-slate-500">HSN / SAC Code</p>
                <p className="font-mono font-bold text-slate-900 mt-0.5">{product.hsnCode}</p>
              </div>
              <div>
                <p className="text-slate-500">GST Rate</p>
                <p className="font-mono font-bold text-slate-900 mt-0.5">{product.gstRate}% IGST/CGST+SGST</p>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <p className="text-slate-500">Origin / Authenticity</p>
                <p className="font-bold text-emerald-700 mt-0.5 inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> 100% OEM Genuine
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Contiguous Purchase & Quotation Module */}
          <div className="lg:col-span-6 bg-white border border-[#E5E0D8] rounded-xl p-6 space-y-6">
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <BrandLogoMark brand={product.brand} className="h-5 w-auto" />
                <span
                  className={`text-xs font-bold ${
                    product.stockStatus === 'Ex-Stock' ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {product.stockStatus === 'Ex-Stock'
                    ? 'Ex-Stock · Ready for Immediate Dispatch'
                    : `Standard Lead Time: ${product.stockStatus}`}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {product.name}
              </h1>

              {/* Part Number + Copy + Series Metadata */}
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                <span>Part No:</span>
                <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded">
                  {product.partNo}
                </span>
                <button
                  type="button"
                  onClick={handleCopyPartNo}
                  className="inline-flex items-center gap-1 text-[#1E3A8A] hover:text-[#C9252C] font-semibold cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <span aria-hidden="true">·</span>
                <span>Series: {product.series}</span>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed pt-1">{product.longDesc}</p>
            </div>

            {/* Pricing Breakdown Block */}
            <div className="bg-[#FAF8F5] border border-[#E8DAC8] rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold text-[#8C4A1A] uppercase tracking-wider">
                    Net B2B Quotation Price
                  </p>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-extrabold font-mono text-slate-900 tabular-nums">
                      ₹{formatINR(netUnitPrice)}
                    </span>
                    <span className="text-xs font-semibold text-slate-600">/ {product.unit} (+18% GST)</span>
                  </div>
                </div>
                <div className="text-right font-mono text-xs tabular-nums">
                  <p className="text-slate-500">
                    OEM List Price: <span className="line-through">₹{formatINR(product.listPrice)}</span>
                  </p>
                  <p className="font-bold text-[#C9252C] mt-0.5">
                    Standard B2B Discount: {product.defaultDiscount}% Off LP
                  </p>
                </div>
              </div>

              {/* Quantity & MOQ Controls */}
              <div className="pt-3 border-t border-[#E8DAC8] grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div className="space-y-1.5">
                  <label htmlFor="pdp-qty" className="block text-xs font-bold text-slate-800">
                    Required Quantity ({product.unit}) · MOQ {product.moq}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="pdp-qty"
                      type="number"
                      min={1}
                      value={qty}
                      onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
                      className="w-28 px-3 py-2 border border-slate-300 rounded-lg font-mono font-bold text-sm text-slate-900 bg-white focus:outline-hidden focus:border-[#C9252C]"
                    />
                    <button
                      type="button"
                      onClick={() => setQty(product.moq)}
                      className="px-2.5 py-2 text-xs font-bold border border-slate-300 bg-white hover:bg-slate-50 rounded-lg cursor-pointer"
                    >
                      1x MOQ
                    </button>
                    <button
                      type="button"
                      onClick={() => setQty(product.moq * 2)}
                      className="px-2.5 py-2 text-xs font-bold border border-slate-300 bg-white hover:bg-slate-50 rounded-lg cursor-pointer"
                    >
                      2x MOQ
                    </button>
                  </div>
                </div>

                <div className="text-left sm:text-right font-mono text-xs tabular-nums space-y-0.5">
                  <p className="text-slate-500">
                    Line Amount: <strong className="text-slate-900">₹{formatINR(estimatedSubtotal)}</strong>
                  </p>
                  <p className="text-slate-500">
                    Est. GST (18%): <span className="text-slate-800">₹{formatINR(estimatedGst)}</span>
                  </p>
                </div>
              </div>

              {/* Optional Air Freight Option */}
              {product.airPerUnit > 0 && (
                <label className="flex items-center justify-between gap-3 pt-3 border-t border-[#E8DAC8] text-xs cursor-pointer">
                  <span className="flex items-center gap-2 font-semibold text-slate-800">
                    <input
                      type="checkbox"
                      checked={airEnabled}
                      onChange={(e) => setAirEnabled(e.target.checked)}
                      className="w-4 h-4 accent-[#1E3A8A] rounded cursor-pointer"
                    />
                    <Plane className="w-3.5 h-3.5 text-[#1E3A8A]" />
                    <span>Include Priority Air Freight ({product.airLeadTime})</span>
                  </span>
                  <span className="font-mono font-bold text-slate-700 tabular-nums">
                    +₹{formatINR(product.airPerUnit)} / unit
                  </span>
                </label>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex-1 bg-[#C9252C] hover:bg-[#A31B21] text-white font-bold text-sm py-3 px-5 rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>
                    {inQuoteQty
                      ? `Update Quotation (Currently ${inQuoteQty} ${product.unit})`
                      : `Add ${qty} ${product.unit} to Quotation`}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleSave(product.partNo)}
                  className={`px-4 py-3 rounded-lg border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    isSaved
                      ? 'bg-red-50 border-[#C9252C] text-[#C9252C]'
                      : 'bg-white border-slate-300 text-slate-700 hover:border-[#C9252C] hover:text-[#C9252C]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isSaved ? 'fill-[#C9252C]' : ''}`} />
                  <span>{isSaved ? 'Saved' : 'Save'}</span>
                </button>
              </div>

              {addedBanner && (
                <div className="flex items-center justify-between gap-3 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2.5 text-xs text-emerald-900">
                  <span className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    Added {qty} {product.unit} of {product.partNo} to your quotation.
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate({ page: 'quotation' })}
                    className="font-extrabold text-[#1E3A8A] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    Open Quotation →
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleDownloadSpecSheet}
                className="w-full py-2.5 px-4 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-800 flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <FileDown className="w-4 h-4 text-[#1E3A8A]" />
                <span>Download Technical Specification Sheet ({product.partNo})</span>
              </button>
            </div>

            {/* Key Engineering Highlights */}
            <div className="pt-4 border-t border-slate-200 space-y-2">
              <h2 className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                Engineering Highlights
              </h2>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {product.highlights.map((hl) => (
                  <li key={hl} className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Full Technical Specifications Table & Typical Applications */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-white border border-[#E5E0D8] rounded-xl overflow-hidden">
            <div className="px-5 py-4 bg-[#102A43] text-white flex items-center justify-between">
              <h2 className="text-sm font-extrabold tracking-wide">
                Technical Specifications — {product.partNo}
              </h2>
              <span className="text-[11px] font-mono text-blue-200">{product.series}</span>
            </div>
            <div className="divide-y divide-slate-200">
              {product.specs.map((spec, index) => (
                <div
                  key={spec.label}
                  className={`grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 px-5 py-3 text-xs ${
                    index % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'
                  }`}
                >
                  <div className="sm:col-span-5 font-bold text-slate-700">{spec.label}</div>
                  <div className="sm:col-span-7 text-slate-900 font-medium">{spec.value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-5">
            <div className="bg-white border border-[#E5E0D8] rounded-xl p-5 space-y-3">
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#C9252C]" />
                <span>Typical Industrial Applications</span>
              </h2>
              <ul className="space-y-2.5 text-xs text-slate-700 leading-relaxed">
                {product.applications.map((app) => (
                  <li key={app} className="pb-2.5 border-b border-slate-100 last:border-b-0 last:pb-0">
                    {app}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-[#FAF3EB] border border-[#E8DAC8] rounded-xl p-5 space-y-2.5 text-xs">
              <h3 className="font-extrabold text-slate-900">Need Bulk Cut-Length or Project Discount?</h3>
              <p className="text-slate-600 leading-relaxed">
                For panel builder annual rate contracts (ARC) or drum-lot requirements above 1,000 {product.unit},
                add this part to your Quotation Sheet and adjust required quantity or send an enquiry directly to our Bengaluru desk.
              </p>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'quotation' })}
                className="inline-flex items-center gap-1.5 font-bold text-[#C9252C] hover:underline pt-1 cursor-pointer"
              >
                Open Active Quotation Builder →
              </button>
            </div>
          </div>
        </div>

        {/* Compatible & Related Products */}
        {relatedProducts.length > 0 && (
          <section className="pt-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">
                Compatible Accessories &amp; Related Parts
              </h2>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'brand', brandId: product.brand })}
                className="text-xs font-bold text-[#C9252C] hover:underline cursor-pointer"
              >
                Explore all {brand.name} →
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {relatedProducts.map((rel) => (
                <ProductCard
                  key={rel.id}
                  product={rel}
                  isSaved={savedPartNos.includes(rel.partNo)}
                  inQuotationQty={quotationMap.get(rel.partNo)}
                  onViewProduct={(pn) => onNavigate({ page: 'product', partNo: pn })}
                  onAddToQuotation={onAddToQuotation}
                  onToggleSave={onToggleSave}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
