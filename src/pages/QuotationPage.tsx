import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Printer,
  Send,
  RotateCw,
  Search,
  Trash2,
  Plus,
  History,
  CheckCircle2,
  X,
  Building2,
} from 'lucide-react';
import {
  AppView,
  CustomerAccount,
  Product,
  QuotationLineItem,
  QuotationMeta,
  QuotationRevisionSnapshot,
} from '../types/catalog';
import {
  calcLineAirFreight,
  calcLineAmount,
  calcLineUnitPrice,
  calcQuotationSummary,
} from '../data/initialQuotation';
import { PRODUCTS, formatINR, getProductByPartNo } from '../data/products';
import { ProductTechnicalVisual } from '../components/ProductTechnicalVisual';
import { SiddhiLogo } from '../components/BrandLogos';

interface QuotationPageProps {
  meta: QuotationMeta;
  items: QuotationLineItem[];
  revisions: QuotationRevisionSnapshot[];
  customers: CustomerAccount[];
  onNavigate: (view: AppView) => void;
  onUpdateMeta: (patch: Partial<QuotationMeta>) => void;
  onSelectCustomer: (customer: CustomerAccount) => void;
  onUpdateItem: (partNo: string, patch: Partial<QuotationLineItem>) => void;
  onDeleteItem: (partNo: string) => void;
  onAddProduct: (product: Product, qty?: number) => void;
  onCreateRevision: () => void;
  onRestoreRevision: (snapshot: QuotationRevisionSnapshot) => void;
  onRecheckPrices: () => number;
  onSubmitEnquiry: (remarks: string) => string;
}

export const QuotationPage: React.FC<QuotationPageProps> = ({
  meta,
  items,
  revisions,
  customers,
  onNavigate,
  onUpdateMeta,
  onSelectCustomer,
  onUpdateItem,
  onDeleteItem,
  onAddProduct,
  onCreateRevision,
  onRestoreRevision,
  onRecheckPrices,
  onSubmitEnquiry,
}) => {
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [enquiryRemarks, setEnquiryRemarks] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [showRevisions, setShowRevisions] = useState(false);
  const [recheckMessage, setRecheckMessage] = useState<string | null>(null);
  const [partSearch, setPartSearch] = useState('');
  const [showPartDropdown, setShowPartDropdown] = useState(false);

  const summary = useMemo(() => calcQuotationSummary(items), [items]);

  const partMatches = useMemo(() => {
    const q = partSearch.trim().toLowerCase();
    if (!q) return [];
    return PRODUCTS.filter(
      (p) =>
        p.partNo.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [partSearch]);

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.contactName.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q)
    );
  }, [customers, customerSearch]);

  const handleRecheck = () => {
    const updatedCount = onRecheckPrices();
    setRecheckMessage(
      updatedCount > 0
        ? `Refreshed OEM list prices & stock for ${updatedCount} item(s).`
        : 'All line items are synced with latest OEM List Prices & stock availability.'
    );
    setTimeout(() => setRecheckMessage(null), 4000);
  };

  const handleConfirmSend = () => {
    const refNo = onSubmitEnquiry(enquiryRemarks);
    setSubmittedRef(refNo);
  };

  const quotationDisplayNo =
    meta.revision > 0 ? `${meta.quotationNo}/R${meta.revision}` : meta.quotationNo;

  return (
    <div className="w-full bg-[#E5ECF6] min-h-screen py-6 px-3 sm:px-6 print-container">
      <div className="max-w-[1400px] mx-auto space-y-4">
        {/* Print-Only Corporate Letterhead */}
        <div className="hidden print-only border-b-2 border-[#C9252C] pb-4 mb-4">
          <div className="flex items-start justify-between">
            <div>
              <SiddhiLogo className="h-11 w-auto" />
              <p className="text-[11px] text-slate-600 mt-1">
                1st block, Siddhi, No 3, 1st Main Rd, Banashankari 3rd Stage, Bengaluru, Karnataka 560085
              </p>
              <p className="text-[11px] font-mono text-slate-700">
                GSTIN: 29AAKCS4821B1Z4 · Phone: +91 9886058511 / 9620000947 · sales@siddhikabel.com
              </p>
            </div>
            <div className="text-right">
              <h1 className="text-lg font-extrabold text-[#1E3A8A] uppercase">
                Commercial Quotation
              </h1>
              <p className="text-xs font-mono font-bold text-slate-900">{quotationDisplayNo}</p>
              <p className="text-xs text-slate-600">Date: {meta.quotationDate}</p>
            </div>
          </div>
        </div>

        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 no-print">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'home' })}
            className="flex items-center gap-2 text-xs font-bold text-slate-700 bg-white px-3 py-1.5 rounded-md border border-gray-300 hover:bg-gray-50 transition-colors shadow-2xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Products Catalogue</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {revisions.length > 0 && (
              <button
                type="button"
                onClick={() => setShowRevisions((s) => !s)}
                className="flex items-center gap-1.5 text-xs font-bold bg-white text-[#1E3A8A] px-3 py-1.5 rounded-md border border-blue-200 hover:bg-blue-50 shadow-2xs cursor-pointer"
              >
                <History className="w-3.5 h-3.5" />
                <span>Revisions ({revisions.length})</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 text-xs font-bold bg-white text-slate-800 px-3 py-1.5 rounded-md border border-gray-300 hover:bg-gray-50 shadow-2xs cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-slate-600" />
              <span>Print Quotation</span>
            </button>
            <button
              type="button"
              disabled={items.length === 0}
              onClick={() => {
                setSubmittedRef(null);
                setReviewModalOpen(true);
              }}
              className="flex items-center gap-1.5 text-xs font-bold bg-[#C9252C] text-white px-4 py-1.5 rounded-md hover:bg-[#A31B21] disabled:opacity-50 disabled:cursor-not-allowed shadow-xs cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Enquiry</span>
            </button>
          </div>
        </div>

        {/* Revision History Panel */}
        {showRevisions && revisions.length > 0 && (
          <div className="bg-white border border-blue-200 rounded-lg p-3.5 shadow-sm no-print">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-extrabold text-[#102A43] uppercase tracking-wider">
                Saved Quotation Revisions
              </p>
              <button
                type="button"
                onClick={() => setShowRevisions(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {revisions.map((rev) => (
                <div
                  key={`${rev.quotationNo}-${rev.revision}-${rev.savedAt}`}
                  className="border border-slate-200 rounded-lg p-2.5 flex items-center justify-between gap-2 text-xs bg-slate-50"
                >
                  <div>
                    <p className="font-mono font-bold text-slate-900">
                      {rev.revision === 0 ? rev.quotationNo : `${rev.quotationNo}/R${rev.revision}`}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {rev.savedAt} · {rev.itemCount} items · ₹{formatINR(rev.grandTotal)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onRestoreRevision(rev);
                      setShowRevisions(false);
                    }}
                    className="px-2.5 py-1 rounded bg-[#1E3A8A] text-white text-[11px] font-bold hover:bg-blue-900 cursor-pointer shrink-0"
                  >
                    Restore
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recheck Prices Feedback */}
        {recheckMessage && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-3.5 py-2 rounded-lg text-xs font-semibold flex items-center gap-2 no-print">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{recheckMessage}</span>
          </div>
        )}

        {/* Quotation Header Metadata Box (Matching Attached HTML) */}
        <div className="bg-[#D9E2EC] border border-[#BCCCDC] rounded-lg p-3 sm:p-4 shadow-sm text-xs">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
            {/* Row 1 */}
            <div className="md:col-span-3 flex items-center gap-1.5">
              <span className="font-extrabold text-[#102A43] uppercase text-[11px] w-28 shrink-0">
                QUOTATION NO
              </span>
              <div className="flex items-center gap-1 w-full">
                <input
                  type="text"
                  readOnly
                  value={quotationDisplayNo}
                  className="bg-white border border-[#9FB3C8] rounded px-2 py-1 font-mono font-bold text-slate-800 w-full text-xs"
                />
                <button
                  type="button"
                  onClick={onCreateRevision}
                  title="Save current revision and create next revision"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] px-2 py-1 rounded shrink-0 cursor-pointer no-print"
                >
                  + Rev {meta.revision + 1}
                </button>
              </div>
            </div>

            <div className="md:col-span-3 flex items-center gap-1.5">
              <span className="font-extrabold text-[#102A43] uppercase text-[11px] w-28 shrink-0">
                CONTACT NAME
              </span>
              <input
                type="text"
                value={meta.contactName}
                onChange={(e) => onUpdateMeta({ contactName: e.target.value })}
                className="bg-white border border-[#9FB3C8] rounded px-2 py-1 font-semibold text-slate-800 w-full text-xs"
              />
            </div>

            <div className="md:col-span-3 flex items-center gap-1.5">
              <span className="font-extrabold text-[#102A43] uppercase text-[11px] w-28 shrink-0">
                PRODUCTS BRAND
              </span>
              <select
                value={meta.productsBrand}
                onChange={(e) => onUpdateMeta({ productsBrand: e.target.value })}
                className="bg-white border border-[#9FB3C8] rounded px-2 py-1 font-bold text-slate-800 w-full text-xs cursor-pointer"
              >
                <option value="Lapp">Lapp</option>
                <option value="Eaton">Eaton</option>
                <option value="Partex">Partex</option>
                <option value="Mennekes">Mennekes</option>
                <option value="Allied">Allied Products</option>
                <option value="Multi-Brand">Multi-Brand BOM</option>
              </select>
            </div>

            <div className="md:col-span-3 flex items-center justify-end no-print">
              <button
                type="button"
                onClick={handleRecheck}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1 rounded flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Recheck Prices</span>
              </button>
            </div>

            {/* Row 2 */}
            <div className="md:col-span-3 flex items-center gap-1.5">
              <span className="font-extrabold text-[#102A43] uppercase text-[11px] w-28 shrink-0">
                QUOTATION DATE
              </span>
              <input
                type="text"
                readOnly
                value={meta.quotationDate}
                className="bg-white border border-[#9FB3C8] rounded px-2 py-1 font-mono text-slate-800 w-full text-xs"
              />
            </div>

            <div className="md:col-span-3 flex items-center gap-1.5">
              <span className="font-extrabold text-[#102A43] uppercase text-[11px] w-28 shrink-0">
                CONTACT NO
              </span>
              <input
                type="text"
                value={meta.contactNo}
                onChange={(e) => onUpdateMeta({ contactNo: e.target.value })}
                className="bg-white border border-[#9FB3C8] rounded px-2 py-1 font-mono text-slate-800 w-full text-xs"
              />
            </div>

            <div className="md:col-span-3 flex items-center gap-1.5">
              <span className="font-extrabold text-[#102A43] uppercase text-[11px] w-28 shrink-0">
                OTHER TERMS
              </span>
              <input
                type="text"
                value={meta.otherTerms}
                onChange={(e) => onUpdateMeta({ otherTerms: e.target.value })}
                className="bg-white border border-[#9FB3C8] rounded px-2 py-1 text-slate-800 w-full text-xs font-medium"
              />
            </div>

            <div className="md:col-span-3 flex items-center gap-1.5">
              <span className="font-extrabold text-[#102A43] uppercase text-[11px] w-20 shrink-0">
                STATUS
              </span>
              <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 px-3 py-1 rounded font-extrabold text-xs uppercase tracking-wider">
                {meta.status}
              </span>
            </div>

            {/* Row 3 */}
            <div className="md:col-span-3 flex items-center gap-1.5">
              <span className="font-extrabold text-[#102A43] uppercase text-[11px] w-28 shrink-0">
                ENQUIRY DATE
              </span>
              <input
                type="text"
                readOnly
                value={meta.enquiryDate}
                className="bg-white border border-[#9FB3C8] rounded px-2 py-1 font-mono text-slate-800 w-full text-xs"
              />
            </div>

            <div className="md:col-span-6 flex items-start gap-1.5">
              <span className="font-extrabold text-[#102A43] uppercase text-[11px] w-28 shrink-0 pt-1">
                CUSTOMER
              </span>
              <div className="w-full space-y-1">
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    readOnly
                    value={meta.customerName}
                    className="bg-white border border-[#9FB3C8] rounded px-2 py-1 font-bold text-slate-900 w-full text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => setCustomerModalOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1 rounded text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer no-print"
                  >
                    <Search className="w-3 h-3" />
                    <span>Search</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-600 bg-white/70 p-1 rounded border border-[#CBD2D9] leading-tight line-clamp-1">
                  {meta.customerAddress}
                </p>
              </div>
            </div>

            <div className="md:col-span-3 flex items-center gap-1.5">
              <span className="font-extrabold text-[#102A43] uppercase text-[11px] w-20 shrink-0">
                PAYMENT
              </span>
              <input
                type="text"
                value={meta.paymentTerms}
                onChange={(e) => onUpdateMeta({ paymentTerms: e.target.value })}
                className="bg-white border border-[#9FB3C8] rounded px-2 py-1 text-slate-800 w-full text-[11px]"
              />
            </div>
          </div>
        </div>

        {/* Inline Quick-Add Product Bar */}
        <div className="bg-white border border-[#BCCCDC] rounded-lg p-2.5 flex flex-col sm:flex-row sm:items-center gap-2.5 shadow-2xs no-print relative">
          <span className="text-xs font-extrabold text-[#102A43] whitespace-nowrap">
            + Add Line Item:
          </span>
          <div className="relative flex-1">
            <input
              type="text"
              value={partSearch}
              onChange={(e) => {
                setPartSearch(e.target.value);
                setShowPartDropdown(true);
              }}
              onFocus={() => setShowPartDropdown(true)}
              placeholder="Type any Part No or Product Name (e.g. 38007076, 278850, PA-1/3, 13514, AL-EAR-172)..."
              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-hidden focus:border-[#1E3A8A]"
            />
            {showPartDropdown && partMatches.length > 0 && (
              <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-lg shadow-xl z-40 divide-y divide-slate-100">
                {partMatches.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onAddProduct(p, p.moq);
                      setPartSearch('');
                      setShowPartDropdown(false);
                    }}
                    className="w-full px-3 py-2 hover:bg-blue-50 flex items-center justify-between gap-3 text-left text-xs cursor-pointer"
                  >
                    <div className="min-w-0">
                      <span className="font-mono font-bold text-[#C9252C] mr-2">{p.partNo}</span>
                      <span className="font-semibold text-slate-800">{p.name}</span>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1E3A8A] shrink-0">
                      <Plus className="w-3.5 h-3.5" /> Add (MOQ {p.moq})
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <span className="text-[11px] text-slate-500 hidden lg:inline">
            Click any Part No in the table below to view full engineering specs.
          </span>
        </div>

        {/* Main Quotation Line-Item Table */}
        <div className="bg-white border-2 border-[#1E3A8A] rounded-md shadow-md overflow-x-auto">
          {items.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm font-bold text-slate-800">Your quotation sheet is empty.</p>
              <p className="text-xs text-slate-500">
                Use the quick-add search bar above or browse our brand catalogues to add items.
              </p>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'home' })}
                className="bg-[#C9252C] text-white text-xs font-bold px-4 py-2 rounded-md cursor-pointer"
              >
                Browse Products Catalogue
              </button>
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-[#1E3A8A] text-white text-[11px] uppercase tracking-wider font-extrabold">
                <tr>
                  <th className="py-2 px-2 text-center border-r border-blue-900 w-12">SL No</th>
                  <th className="py-2 px-2.5 border-r border-blue-900 w-36">Part No</th>
                  <th className="py-2 px-3 border-r border-blue-900 min-w-[230px]">Description</th>
                  <th className="py-2 px-2 text-center border-r border-blue-900 w-16">MOQ</th>
                  <th className="py-2 px-2 text-center border-r border-blue-900 w-20">REQ</th>
                  <th className="py-2 px-2 text-right border-r border-blue-900 w-24">Price</th>
                  <th className="py-2 px-2 text-center border-r border-blue-900 w-20">Discount%</th>
                  <th className="py-2 px-2.5 text-right border-r border-blue-900 w-24">Unit Price</th>
                  <th className="py-2 px-3 text-right border-r border-blue-900 w-28">Amount</th>
                  <th className="py-2 px-2 text-center border-r border-blue-900 w-24">Stock Status</th>
                  <th className="py-2 px-2 text-center border-r border-blue-900 w-24">Air per Unit</th>
                  <th className="py-2 px-2 text-right border-r border-blue-900 w-24">Air Freight Amt</th>
                  <th className="py-2 px-2 text-center border-r border-blue-900 w-28">Air Lead Time</th>
                  <th className="py-2 px-2 text-center w-14 no-print">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 font-sans text-xs">
                {items.map((item, idx) => {
                  const unitPrice = calcLineUnitPrice(item);
                  const lineAmount = calcLineAmount(item);
                  const airFreightAmt = calcLineAirFreight(item);
                  const catalogProd = getProductByPartNo(item.partNo);
                  const isExStock = item.stockStatus === 'Ex-Stock';

                  return (
                    <tr
                      key={item.partNo}
                      className={`${
                        idx % 2 === 1 ? 'bg-[#F8FAFC]' : 'bg-white'
                      } hover:bg-blue-50/50 transition-colors`}
                    >
                      <td className="py-2 px-2 text-center font-bold text-slate-700 border-r border-gray-200 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-2 px-2.5 font-mono font-bold text-slate-900 border-r border-gray-200">
                        <button
                          type="button"
                          onClick={() => onNavigate({ page: 'product', partNo: item.partNo })}
                          className="flex items-center gap-1.5 hover:text-[#C9252C] text-left cursor-pointer w-full"
                          title={`Inspect ${item.partNo} technical specs`}
                        >
                          {catalogProd && (
                            <div className="w-6 h-6 rounded bg-white border border-gray-200 overflow-hidden shrink-0">
                              <ProductTechnicalVisual
                                visual={catalogProd.visual}
                                partNo={catalogProd.partNo}
                                size="thumb"
                              />
                            </div>
                          )}
                          <span className="truncate">{item.partNo}</span>
                        </button>
                      </td>
                      <td className="py-2 px-3 text-slate-800 font-medium border-r border-gray-200">
                        <button
                          type="button"
                          onClick={() => onNavigate({ page: 'product', partNo: item.partNo })}
                          className="line-clamp-1 hover:text-[#1E3A8A] hover:underline text-left cursor-pointer"
                        >
                          {item.description}
                        </button>
                      </td>
                      <td className="py-2 px-2 text-center font-semibold text-slate-600 border-r border-gray-200 font-mono tabular-nums">
                        {item.moq}
                      </td>
                      <td className="py-2 px-2 text-center border-r border-gray-200">
                        <input
                          type="number"
                          min={1}
                          value={item.reqQty}
                          onChange={(e) =>
                            onUpdateItem(item.partNo, {
                              reqQty: Math.max(1, Number(e.target.value) || 1),
                            })
                          }
                          aria-label={`Required quantity for ${item.partNo}`}
                          className="w-16 px-1.5 py-0.5 border border-blue-300 rounded font-bold font-mono text-center bg-white text-slate-900 focus:outline-blue-600 tabular-nums"
                        />
                      </td>
                      <td className="py-2 px-2 text-right font-mono text-slate-700 border-r border-gray-200 tabular-nums">
                        <div className="flex items-center justify-end gap-1">
                          <span>{item.listPrice.toFixed(2)}</span>
                          <span className="text-[10px] text-gray-400 font-sans">LP</span>
                        </div>
                      </td>
                      <td className="py-2 px-2 text-center border-r border-gray-200">
                        <div className="flex items-center justify-center">
                          <input
                            type="number"
                            min={0}
                            max={90}
                            value={item.discountPercent}
                            onChange={(e) =>
                              onUpdateItem(item.partNo, {
                                discountPercent: Math.min(90, Math.max(0, Number(e.target.value) || 0)),
                              })
                            }
                            aria-label={`Discount percentage for ${item.partNo}`}
                            className="w-11 px-1 py-0.5 bg-[#C9252C] text-white font-extrabold font-mono rounded text-center text-xs shadow-2xs tabular-nums"
                          />
                        </div>
                      </td>
                      <td className="py-2 px-2.5 text-right font-mono font-semibold text-slate-900 border-r border-gray-200 tabular-nums">
                        {unitPrice.toFixed(2)}
                      </td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-slate-900 border-r border-gray-200 tabular-nums">
                        {formatINR(lineAmount)}
                      </td>
                      <td className="py-2 px-2 text-center border-r border-gray-200">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold border whitespace-nowrap ${
                            isExStock
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {item.stockStatus}
                        </span>
                      </td>
                      <td className="py-2 px-2 text-center border-r border-gray-200">
                        <div className="flex items-center justify-center gap-1.5">
                          <input
                            type="checkbox"
                            checked={item.airEnabled}
                            disabled={item.airPerUnit <= 0}
                            onChange={(e) =>
                              onUpdateItem(item.partNo, { airEnabled: e.target.checked })
                            }
                            aria-label={`Enable air freight for ${item.partNo}`}
                            className="w-3.5 h-3.5 text-blue-600 rounded cursor-pointer disabled:opacity-40"
                          />
                          <span className="font-mono text-[11px] text-slate-700 tabular-nums">
                            {item.airPerUnit.toFixed(2)}
                          </span>
                        </div>
                      </td>
                      <td className="py-2 px-2 text-right font-mono text-slate-700 border-r border-gray-200 tabular-nums">
                        {airFreightAmt.toFixed(2)}
                      </td>
                      <td className="py-2 px-2 text-center text-[10px] text-slate-500 border-r border-gray-200">
                        {item.airLeadTime}
                      </td>
                      <td className="py-2 px-2 text-center no-print">
                        <button
                          type="button"
                          onClick={() => onDeleteItem(item.partNo)}
                          className="text-gray-400 hover:text-red-600 p-1 transition-colors cursor-pointer"
                          title="Delete line"
                          aria-label={`Remove ${item.partNo}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Navy Totals Summary Bar (Exact Match to Reference HTML) */}
        <div className="bg-[#1E3A8A] text-white rounded-md p-3 shadow-lg">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4 text-xs font-bold">
            <div className="flex items-center gap-6">
              <span className="font-mono uppercase tracking-wider text-blue-100 tabular-nums">
                MOQ: <strong className="text-white text-sm">{summary.totalMoq}</strong>
              </span>
              <span className="font-mono uppercase tracking-wider text-blue-100 tabular-nums">
                Total REQ: <strong className="text-white text-sm">{summary.totalReq}</strong>
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2 font-mono tabular-nums">
              <div>
                <span className="text-blue-200 text-[11px]">Amount: </span>
                <span className="text-white text-xs">₹{formatINR(summary.subtotalAmount)}</span>
              </div>
              <div>
                <span className="text-blue-200 text-[11px]">Air Freight: </span>
                <span className="text-white text-xs">₹{formatINR(summary.airFreightTotal)}</span>
              </div>
              <div>
                <span className="text-blue-200 text-[11px]">GST (18%): </span>
                <span className="text-white text-xs">₹{formatINR(summary.gstAmount)}</span>
              </div>
              <div>
                <span className="text-blue-200 text-[11px]">Round Off: </span>
                <span className="text-white text-xs">{summary.roundOff.toFixed(2)}</span>
              </div>
              <div className="bg-[#C9252C] px-3.5 py-1.5 rounded shadow-md text-white text-sm font-extrabold flex items-center gap-2">
                <span className="text-xs uppercase tracking-wide">Grand Total:</span>
                <span>₹{formatINR(summary.grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Review & Send Enquiry CTA Card */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm no-print">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Ready to request a quotation?</h2>
            <p className="text-xs text-slate-600 mt-1">
              We’ll include {items.length} product{items.length === 1 ? '' : 's'} and the requested
              quantities ({summary.totalReq} total units · Grand Total ₹{formatINR(summary.grandTotal)}).
            </p>
          </div>
          <button
            type="button"
            disabled={items.length === 0}
            onClick={() => {
              setSubmittedRef(null);
              setReviewModalOpen(true);
            }}
            className="inline-flex items-center justify-center gap-2 bg-[#C9252C] hover:bg-[#A31B21] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-bold px-4 py-2.5 rounded-lg shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>Review &amp; Send Enquiry</span>
          </button>
        </div>
      </div>

      {/* Customer Search Modal */}
      {customerModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-5 py-3.5 bg-[#102A43] text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-amber-300" />
                <h3 className="text-sm font-extrabold">Select Registered B2B Customer</h3>
              </div>
              <button
                type="button"
                onClick={() => setCustomerModalOpen(false)}
                className="text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <input
                type="text"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Search customer name, code, city, or contact..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#1E3A8A]"
              />
              <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto border border-slate-200 rounded-lg">
                {filteredCustomers.map((cust) => (
                  <button
                    key={cust.id}
                    type="button"
                    onClick={() => {
                      onSelectCustomer(cust);
                      setCustomerModalOpen(false);
                    }}
                    className="w-full p-3 text-left hover:bg-blue-50/70 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900">{cust.name}</span>
                      <span className="font-mono text-[11px] font-bold text-[#C9252C]">
                        {cust.code}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      {cust.contactName} · {cust.contactPhone} · GSTIN: {cust.gstin}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{cust.address}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Review & Send Enquiry Modal */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xl w-full max-w-xl overflow-hidden">
            <div className="px-5 py-4 bg-[#102A43] text-white flex items-center justify-between">
              <h3 className="text-sm font-extrabold">
                {submittedRef ? 'Quotation Enquiry Submitted' : 'Review & Send Quotation Enquiry'}
              </h3>
              <button
                type="button"
                onClick={() => setReviewModalOpen(false)}
                className="text-slate-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {submittedRef ? (
              <div className="p-6 space-y-4 text-center">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-lg font-extrabold text-slate-900">
                    Enquiry Sent to Siddhi Kabel Sales Desk
                  </h4>
                  <p className="text-xs text-slate-600">
                    Reference ID:{' '}
                    <span className="font-mono font-bold text-[#1E3A8A]">{submittedRef}</span>
                  </p>
                </div>
                <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                  Our Bengaluru desk has logged {items.length} line items totalling{' '}
                  <strong className="font-mono">₹{formatINR(summary.grandTotal)}</strong> for{' '}
                  <strong>{meta.customerName}</strong>. You can track approval &amp; dispatch status immediately.
                </p>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setReviewModalOpen(false);
                      onNavigate({ page: 'track-order', initialQuery: submittedRef });
                    }}
                    className="bg-[#1E3A8A] hover:bg-blue-900 text-white text-xs font-bold px-4 py-2.5 rounded-lg cursor-pointer"
                  >
                    Track Enquiry Status →
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewModalOpen(false)}
                    className="border border-slate-300 bg-white text-slate-700 text-xs font-bold px-4 py-2.5 rounded-lg cursor-pointer"
                  >
                    Back to Quotation
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-5 space-y-4 text-xs">
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-slate-500">Quotation No</p>
                    <p className="font-mono font-bold text-slate-900">{quotationDisplayNo}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Customer</p>
                    <p className="font-bold text-slate-900">{meta.customerName}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Contact Person</p>
                    <p className="font-semibold text-slate-800">
                      {meta.contactName} ({meta.contactNo})
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Payment Terms</p>
                    <p className="font-semibold text-slate-800">{meta.paymentTerms}</p>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-lg p-3.5 space-y-1.5 font-mono tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-600 font-sans">Line Items ({items.length} SKUs · {summary.totalReq} Qty)</span>
                    <span className="font-semibold">₹{formatINR(summary.subtotalAmount)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 font-sans">Air Freight Charges</span>
                    <span>₹{formatINR(summary.airFreightTotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 font-sans">GST (18%)</span>
                    <span>₹{formatINR(summary.gstAmount)}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-extrabold text-[#C9252C]">
                    <span className="font-sans">Grand Total (Incl. GST)</span>
                    <span>₹{formatINR(summary.grandTotal)}</span>
                  </div>
                </div>

                <div>
                  <label htmlFor="enquiry-remarks" className="block font-bold text-slate-700 mb-1">
                    Project Remarks / Delivery Instructions (Optional)
                  </label>
                  <textarea
                    id="enquiry-remarks"
                    rows={2}
                    value={enquiryRemarks}
                    onChange={(e) => setEnquiryRemarks(e.target.value)}
                    placeholder="e.g. Required on single drum length, include OEM test certificate with invoice..."
                    className="w-full border border-slate-300 rounded-lg p-2.5 text-xs focus:outline-hidden focus:border-[#C9252C]"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setReviewModalOpen(false)}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmSend}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-[#C9252C] hover:bg-[#A31B21] text-white font-bold cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Confirm &amp; Send Enquiry</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
