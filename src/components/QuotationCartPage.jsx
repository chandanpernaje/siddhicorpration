import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  Printer,
  Send,
  RefreshCw,
  Search,
  Trash2,
  X,
  MessageCircle,
  Mail,
  Plus,
  History,
  FileText,
  RotateCcw,
  AlertCircle,
  Building2,
  CheckCircle2,
  Minus
} from 'lucide-react';
import { companyInfo as defaultCompanyInfo } from '../data/brandCategories';
import { formatINR } from '../utils/formatters';
import {
  resolveProductImage,
  matchesEnhancedQuery,
  scoreProductSearch
} from '../utils/productHelpers';
import SmartImage from './SmartImage';

export default function QuotationCartPage({
  quotationData,
  products = [],
  onUpdateQuotation,
  onBackToShopping,
  onSelectProduct,
  currentUser,
  onOpenAuth,
  onNotify,
  companyInfo = defaultCompanyInfo
}) {
  const [quote, setQuote] = useState(quotationData);
  const [rechecking, setRechecking] = useState(false);
  const [showEnquiryModal, setShowEnquiryModal] = useState(false);
  const [showRevisionsModal, setShowRevisionsModal] = useState(false);
  const [bannerMsg, setBannerMsg] = useState('');
  const [quickAddQuery, setQuickAddQuery] = useState('');
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  useEffect(() => {
    setQuote(quotationData);
  }, [quotationData]);

  const productByPartNo = useMemo(() => {
    const map = new Map();
    for (const p of products) {
      if (p.partNo) map.set(String(p.partNo).trim().toLowerCase(), p);
    }
    return map;
  }, [products]);

  const quickAddMatches = useMemo(() => {
    const q = quickAddQuery.trim();
    if (q.length < 2) return [];
    return products
      .filter((p) => matchesEnhancedQuery(p, q))
      .sort((a, b) => scoreProductSearch(b, q) - scoreProductSearch(a, q))
      .slice(0, 6);
  }, [quickAddQuery, products]);

  const commitUpdate = (updated) => {
    setQuote(updated);
    if (onUpdateQuotation) onUpdateQuotation(updated);
  };

  const resolveLineImage = (item) => {
    const prod = item?.partNo ? productByPartNo.get(String(item.partNo).trim().toLowerCase()) : null;
    if (prod) return resolveProductImage(prod);
    if (item?.image && !String(item.image).includes('unsplash.com')) return item.image;
    return '/assets/products/lapp_1.png';
  };

  const handleQtyChange = (idx, rawVal) => {
    const items = quote.items.map((item, i) => {
      if (i !== idx) return item;
      const req = Math.max(0, parseInt(rawVal, 10) || 0);
      return {
        ...item,
        req,
        airFreightAmt: item.isAir ? (item.airPerUnit || 0) * req : item.airFreightAmt
      };
    });
    commitUpdate({ ...quote, items });
  };

  const handleDiscountChange = (idx, rawVal) => {
    const discountPct = Math.min(99, Math.max(0, parseFloat(rawVal) || 0));
    const items = quote.items.map((item, i) => (i === idx ? { ...item, discountPct } : item));
    commitUpdate({ ...quote, items });
  };

  const handleToggleAir = (idx) => {
    const items = quote.items.map((item, i) => {
      if (i !== idx) return item;
      const isAir = !item.isAir;
      const airPerUnit = isAir && !item.airPerUnit ? 25 : item.airPerUnit || 0;
      return {
        ...item,
        isAir,
        airPerUnit,
        airFreightAmt: isAir ? airPerUnit * item.req : 0
      };
    });
    commitUpdate({ ...quote, items });
  };

  const handleDeleteLine = (idx) => {
    const removed = quote.items[idx];
    const items = quote.items.filter((_, i) => i !== idx);
    commitUpdate({ ...quote, items });
    if (removed) onNotify?.(`Removed ${removed.partNo} from quotation`, 'info');
  };

  const handleQuickAddItem = (prod) => {
    const existingIdx = quote.items.findIndex((x) => x.partNo === prod.partNo);
    const addQty = prod.moq || 1;
    const nextItems = [...quote.items];
    if (existingIdx >= 0) {
      nextItems[existingIdx] = {
        ...nextItems[existingIdx],
        req: (nextItems[existingIdx].req || 0) + addQty
      };
    } else {
      nextItems.push({
        slNo: nextItems.length + 1,
        partNo: prod.partNo,
        image: resolveProductImage(prod),
        description: prod.title,
        moq: prod.moq || 1,
        req: addQty,
        price: Number(prod.listPrice || 0),
        discountPct: prod.discount ?? 0,
        stockStatus: prod.stockStatus || 'Ex-Stock',
        isAir: false,
        airPerUnit: 0,
        airFreightAmt: 0,
        airLeadTime: 'By air 3-4 week'
      });
    }
    commitUpdate({ ...quote, items: nextItems });
    setQuickAddQuery('');
    setQuickAddOpen(false);
    onNotify?.(`Added ${prod.partNo} to quotation`, 'success');
  };

  const handleRecheckPrices = () => {
    setRechecking(true);
    setTimeout(() => {
      let updatedCount = 0;
      const refreshedItems = quote.items.map((item) => {
        const master = item.partNo ? productByPartNo.get(String(item.partNo).trim().toLowerCase()) : null;
        if (!master) return item;
        const nextPrice = Number(master.listPrice || item.price);
        const nextStock = master.stockStatus || item.stockStatus;
        if (nextPrice !== item.price || nextStock !== item.stockStatus) {
          updatedCount += 1;
        }
        return {
          ...item,
          price: nextPrice,
          stockStatus: nextStock
        };
      });
      if (updatedCount > 0) {
        commitUpdate({ ...quote, items: refreshedItems });
      }
      setRechecking(false);
      const msg =
        updatedCount > 0
          ? `Pricebook sync complete: updated ${updatedCount} item${updatedCount === 1 ? '' : 's'} with latest master rates & stock status.`
          : 'Prices verified against Siddhi Kabel master pricebook. All rates and stock statuses are up to date.';
      setBannerMsg(msg);
      onNotify?.(msg, 'success');
    }, 450);
  };

  let totalMoq = 0;
  let totalReq = 0;
  let netAmount = 0;
  let totalAirFreight = 0;

  quote.items.forEach((item) => {
    totalMoq += item.moq || 0;
    totalReq += item.req || 0;
    netAmount += item.price * (1 - item.discountPct / 100) * item.req;
    if (item.isAir) {
      totalAirFreight += item.airFreightAmt || (item.airPerUnit || 0) * item.req || 0;
    }
  });

  const taxableBase = netAmount + totalAirFreight;
  const gstAmount = taxableBase * 0.18;
  const rawTotal = taxableBase + gstAmount;
  const grandTotal = Math.round(rawTotal);
  const roundOff = grandTotal - rawTotal;

  const companyName = currentUser?.companyName || quote.customer?.companyName || 'Not provided';
  const contactName = currentUser?.contactPerson || quote.customer?.contactName || 'Not provided';
  const contactPhone = currentUser?.contactNumber || quote.customer?.contactNo || 'Not provided';
  const customerAddress = currentUser
    ? `${currentUser.address}, ${currentUser.city}, ${currentUser.state} - ${currentUser.pincode}`
    : quote.customer?.address || '';
  const customerGst = currentUser?.gstNo || quote.customer?.gstNo || '';

  const enquiryLines = quote.items.map(
    (item, idx) => `${idx + 1}. ${item.partNo} — ${item.description}\n   Quantity: ${item.req} (MOQ: ${item.moq})`
  );
  const enquiryText = [
    'Hello Siddhi Kabel Sales Team,',
    `Please provide a quotation for these ${quote.items.length} ${quote.items.length === 1 ? 'product' : 'products'}:`,
    `Reference: ${quote.quotationNo} (Rev ${quote.revision || 1})`,
    `Brand: ${quote.productsBrand}`,
    `Company: ${companyName}`,
    customerGst ? `GSTIN: ${customerGst}` : '',
    `Contact: ${contactName}`,
    `Phone: ${contactPhone}`,
    '',
    ...enquiryLines,
    '',
    `Estimated Grand Total (incl. 18% GST): ${formatINR(grandTotal)}`,
    'Please confirm availability and delivery lead time. Thank you.'
  ]
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
    .join('\n');

  const digitsPhone = String(companyInfo?.phones?.[0] || '9886058511').replace(/\D/g, '');
  const whatsappUrl = `https://wa.me/${digitsPhone.startsWith('91') ? digitsPhone : `91${digitsPhone}`}?text=${encodeURIComponent(
    enquiryText
  )}`;
  const mailtoUrl = `mailto:${companyInfo?.emails?.[1] || 'enquiry@siddhikabel.com'}?subject=${encodeURIComponent(
    `Quotation enquiry ${quote.quotationNo} (Rev ${quote.revision || 1})`
  )}&body=${encodeURIComponent(enquiryText)}`;

  const handleSaveRevision = () => {
    const rev = quote.revision || 1;
    const nextRev = rev + 1;
    const now = new Date();
    const formattedDate = `${String(now.getDate()).padStart(2, '0')}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${now.getFullYear()}`;
    const snapshot = {
      revision: rev,
      savedAt: now.toISOString(),
      quotationDate: quote.quotationDate,
      items: quote.items.map((item) => ({ ...item })),
      netAmount,
      grossTotal: grandTotal,
      otherTerms: quote.otherTerms,
      payment: quote.payment,
      productsBrand: quote.productsBrand
    };
    const updated = {
      ...quote,
      revision: nextRev,
      quotationDate: formattedDate,
      revisions: [...(quote.revisions || []), snapshot]
    };
    commitUpdate(updated);
    const msg = `Saved Rev ${rev} snapshot. Active quotation updated to Rev ${nextRev}.`;
    setBannerMsg(msg);
    onNotify?.(msg, 'success');
  };

  const handleRestoreRevision = (revSnapshot) => {
    commitUpdate({
      ...quote,
      items: revSnapshot.items.map((it) => ({ ...it })),
      otherTerms: revSnapshot.otherTerms ?? quote.otherTerms,
      payment: revSnapshot.payment ?? quote.payment,
      productsBrand: revSnapshot.productsBrand ?? quote.productsBrand
    });
    setShowRevisionsModal(false);
    const msg = `Loaded items from saved Rev ${revSnapshot.revision} into active quotation.`;
    setBannerMsg(msg);
    onNotify?.(msg, 'info');
  };

  const savedRevisions = quote.revisions || [];

  return (
    <div className="w-full bg-[#efeff4] min-h-screen py-5 px-3 md:px-5 print:bg-white print:min-h-0 print:py-0 print:px-0">
      <div className="max-w-[1440px] mx-auto space-y-4">
        {/* Printable Formal Quotation Header (only visible on Print) */}
        <div className="hidden print:block border-b-2 border-slate-900 pb-4 mb-4">
          <div className="flex items-start justify-between gap-4">
            <div>
              <img src="/assets/siddhi_logo.png" alt="Siddhi Kabel" className="h-12 w-auto object-contain mb-2" />
              <div className="text-xs text-slate-700 leading-snug max-w-md">
                <strong>{companyInfo?.name || 'Siddhi Kabel Corporation Pvt Ltd'}</strong>
                <br />
                {typeof companyInfo?.address === 'object' ? companyInfo.address?.full : companyInfo?.address}
                <br />
                GSTIN: {companyInfo?.gstin || '29AAKCS4821B1Z4'} · Ph: +91 {companyInfo?.phones?.[0] || '9886058511'}
              </div>
            </div>
            <div className="text-right text-xs">
              <div className="text-lg font-black text-slate-950 uppercase tracking-wide">QUOTATION</div>
              <div>
                No: <strong>{quote.quotationNo}</strong> (Rev {quote.revision || 1})
              </div>
              <div>Date: {quote.quotationDate}</div>
              <div>Enquiry Date: {quote.enquiryDate}</div>
            </div>
          </div>
        </div>

        {/* Top Navigation & Actions Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 no-print">
          <button
            type="button"
            onClick={onBackToShopping}
            className="flex items-center gap-2 text-xs font-bold text-slate-700 bg-white px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Continue Browsing Catalogue</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {savedRevisions.length > 0 && (
              <button
                type="button"
                onClick={() => setShowRevisionsModal(true)}
                className="flex items-center gap-1.5 text-xs font-bold bg-white text-slate-800 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 shadow-2xs cursor-pointer"
              >
                <History className="w-3.5 h-3.5 text-blue-600" />
                <span>Revisions ({savedRevisions.length})</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleRecheckPrices}
              className="flex items-center gap-1.5 text-xs font-bold bg-white text-slate-800 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 shadow-2xs cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-blue-600 ${rechecking ? 'animate-spin' : ''}`} />
              <span>Recheck Prices</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 text-xs font-bold bg-white text-slate-800 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 shadow-2xs cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-slate-600" />
              <span>Print Quotation</span>
            </button>

            <button
              type="button"
              onClick={() => setShowEnquiryModal(true)}
              disabled={quote.items.length === 0}
              className="btn-shine flex items-center gap-1.5 text-[12px] font-bold bg-[#d9232d] text-white px-4 py-2 rounded-[4px] hover:bg-[#be1d26] hover:shadow-md active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer uppercase"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Enquiry</span>
            </button>
          </div>
        </div>

        {bannerMsg && (
          <div className="bg-slate-900 text-white px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between gap-3 shadow-md no-print animate-fadeIn">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{bannerMsg}</span>
            </span>
            <button
              type="button"
              onClick={() => setBannerMsg('')}
              className="text-slate-300 hover:text-white text-xs font-bold cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Quotation Reference & Customer Details Card */}
        <div className="bg-white border border-slate-200/90 rounded-xl p-4 sm:p-5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="w-8 h-8 rounded-lg bg-red-50 text-[#C9252C] flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <h1 className="text-base font-black text-slate-950 tracking-tight">
                  Industrial Quotation Workspace
                </h1>
                <p className="text-[11px] text-slate-500">
                  Manage requested quantities, MOQ, discounts, air freight, and revision snapshots
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-full font-extrabold text-[11px] uppercase tracking-wider">
                Status: {quote.status}
              </span>
              <button
                type="button"
                onClick={handleSaveRevision}
                title="Save current revision and create next revision"
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-3 py-1.5 rounded-lg cursor-pointer transition-colors no-print"
              >
                + Save Rev {quote.revision || 1}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="space-y-1">
              <label className="font-bold text-slate-500 uppercase text-[10px] tracking-wider block">
                Quotation Number
              </label>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  readOnly
                  value={`${quote.quotationNo} (Rev ${quote.revision || 1})`}
                  className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-mono font-bold text-slate-900 w-full text-xs"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-500 uppercase text-[10px] tracking-wider block">
                Quotation &amp; Enquiry Date
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={quote.quotationDate}
                  readOnly
                  className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-mono text-slate-800 w-full text-xs"
                  title="Quotation Date"
                />
                <input
                  type="text"
                  value={quote.enquiryDate}
                  readOnly
                  className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-mono text-slate-800 w-full text-xs"
                  title="Enquiry Date"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-500 uppercase text-[10px] tracking-wider block">
                Products Brand
              </label>
              <select
                value={quote.productsBrand}
                onChange={(e) => commitUpdate({ ...quote, productsBrand: e.target.value })}
                className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold text-slate-900 w-full text-xs focus:border-[#C9252C] focus:outline-hidden"
              >
                <option value="Lapp">Lapp</option>
                <option value="Eaton">Eaton</option>
                <option value="Partex">Partex</option>
                <option value="Mennekes">Mennekes</option>
                <option value="Allied">Allied Products</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-500 uppercase text-[10px] tracking-wider block">
                Other Terms
              </label>
              <input
                type="text"
                value={quote.otherTerms}
                onChange={(e) => commitUpdate({ ...quote, otherTerms: e.target.value })}
                className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 w-full text-xs font-medium focus:border-[#C9252C] focus:outline-hidden"
              />
            </div>

            <div className="md:col-span-2 space-y-1">
              <label className="font-bold text-slate-500 uppercase text-[10px] tracking-wider block">
                Customer Account &amp; Delivery Address
              </label>
              <div className="flex items-center gap-1.5">
                <div className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 flex items-center gap-2 min-w-0">
                  <Building2 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="font-bold text-slate-900 truncate">{companyName}</span>
                  {customerGst && (
                    <span className="text-[10px] font-mono bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-600 shrink-0 hidden sm:inline">
                      GST: {customerGst}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onOpenAuth?.('register')}
                  className="bg-slate-900 hover:bg-slate-800 text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer no-print"
                >
                  <Search className="w-3 h-3" />
                  <span>Switch / Register</span>
                </button>
              </div>
              {customerAddress && (
                <p className="text-[11px] text-slate-500 truncate px-1">{customerAddress}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-500 uppercase text-[10px] tracking-wider block">
                Contact Person &amp; Phone
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={currentUser ? currentUser.contactPerson : quote.customer.contactName}
                  onChange={(e) =>
                    commitUpdate({ ...quote, customer: { ...quote.customer, contactName: e.target.value } })
                  }
                  placeholder="Contact Name"
                  className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-semibold text-slate-800 w-full text-xs focus:border-[#C9252C] focus:outline-hidden"
                />
                <input
                  type="text"
                  value={currentUser ? currentUser.contactNumber : quote.customer.contactNo}
                  onChange={(e) =>
                    commitUpdate({ ...quote, customer: { ...quote.customer, contactNo: e.target.value } })
                  }
                  placeholder="Phone"
                  className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 font-mono text-slate-800 w-full text-xs focus:border-[#C9252C] focus:outline-hidden"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="font-bold text-slate-500 uppercase text-[10px] tracking-wider block">
                Payment Terms
              </label>
              <input
                type="text"
                value={quote.payment}
                onChange={(e) => commitUpdate({ ...quote, payment: e.target.value })}
                className="bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 w-full text-xs focus:border-[#C9252C] focus:outline-hidden"
              />
            </div>
          </div>
        </div>

        {/* Quick Add Product Bar */}
        {products.length > 0 && (
          <div className="bg-white border border-slate-200/90 rounded-xl p-3.5 shadow-2xs relative no-print">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <span className="text-xs font-extrabold text-slate-800 shrink-0 flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-[#C9252C]" />
                <span>Quick Add SKU to Quotation:</span>
              </span>
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={quickAddQuery}
                  onFocus={() => setQuickAddOpen(true)}
                  onBlur={() => setTimeout(() => setQuickAddOpen(false), 200)}
                  onChange={(e) => {
                    setQuickAddQuery(e.target.value);
                    setQuickAddOpen(true);
                  }}
                  placeholder="Type Part No or product name (e.g. 1119404, DILM32, 38007054)..."
                  className="w-full h-9 pl-8 pr-8 text-xs bg-slate-50 focus:bg-white border border-slate-300 focus:border-[#C9252C] rounded-lg focus:outline-hidden"
                />
                {quickAddQuery && (
                  <button
                    type="button"
                    onClick={() => setQuickAddQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}

                {quickAddOpen && quickAddQuery.trim().length >= 2 && (
                  <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-2xl z-40 divide-y divide-slate-100 max-h-72 overflow-y-auto">
                    {quickAddMatches.length > 0 ? (
                      quickAddMatches.map((prod) => (
                        <button
                          key={prod.id}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            handleQuickAddItem(prod);
                          }}
                          className="w-full text-left px-3 py-2.5 hover:bg-slate-50 flex items-center justify-between gap-3 cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <SmartImage
                              src={resolveProductImage(prod)}
                              alt={prod.title}
                              className="w-8 h-8 object-contain rounded border border-slate-100 bg-white shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 text-[11px]">
                                <span className="font-bold text-slate-700">{prod.make}</span>
                                <span className="font-mono font-bold text-slate-900">#{prod.partNo}</span>
                              </div>
                              <p className="text-xs font-semibold text-slate-800 truncate">{prod.title}</p>
                            </div>
                          </div>
                          <span className="px-2.5 py-1 rounded-lg bg-[#C9252C] text-white text-[11px] font-bold shrink-0">
                            + Add (MOQ {prod.moq || 1})
                          </span>
                        </button>
                      ))
                    ) : (
                      <div className="px-3 py-3 text-xs text-slate-500">
                        No catalogue products found for &quot;{quickAddQuery}&quot;.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Line Items Section */}
        {quote.items.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-3 shadow-2xs">
            <FileText className="w-12 h-12 text-slate-300 mx-auto" />
            <h2 className="text-base font-extrabold text-slate-900">Your Quotation Cart is Empty</h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Add electrical cables, switchgear, connectors, or wire markers from our catalogue or use the Quick Add
              search above.
            </p>
            <button
              type="button"
              onClick={onBackToShopping}
              className="px-5 py-2.5 bg-[#C9252C] hover:bg-[#A31B21] text-white text-xs font-bold rounded-xl cursor-pointer"
            >
              Browse Product Catalogue
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            {/* Desktop Table + Mobile Cards */}
            <div className="xl:col-span-9 space-y-3">
              {/* Desktop Table */}
              <div className="hidden md:block bg-white border border-slate-200/90 rounded-xl shadow-2xs overflow-x-auto">
                <table className="w-full min-w-[820px] text-left border-collapse text-xs">
                  <thead className="bg-slate-900 text-white text-[10.5px] uppercase tracking-wider font-extrabold">
                    <tr>
                      <th className="py-2.5 px-2.5 text-center w-10">#</th>
                      <th className="py-2.5 px-3 min-w-[240px]">Product &amp; Part No</th>
                      <th className="py-2.5 px-2 text-center w-16">MOQ</th>
                      <th className="py-2.5 px-2 text-center w-24">REQ Qty</th>
                      <th className="py-2.5 px-2.5 text-right w-24">List Price</th>
                      <th className="py-2.5 px-2 text-center w-18">Disc %</th>
                      <th className="py-2.5 px-2.5 text-right w-24">Unit Net</th>
                      <th className="py-2.5 px-3 text-right w-28">Line Total</th>
                      <th className="py-2.5 px-2 text-center w-24">Stock</th>
                      <th className="py-2.5 px-2 text-center w-28">Air Freight</th>
                      <th className="py-2.5 px-2 text-center w-12">Del</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {quote.items.map((item, idx) => {
                      const unitPrice = item.price * (1 - item.discountPct / 100);
                      const lineAmt = unitPrice * item.req;
                      const matchedProd = item.partNo
                        ? productByPartNo.get(String(item.partNo).trim().toLowerCase())
                        : null;
                      const belowMoq = item.req > 0 && item.moq > 0 && item.req < item.moq;

                      return (
                        <tr
                          key={`${item.partNo}-${idx}`}
                          className="hover:bg-slate-50/80 transition-colors"
                        >
                          <td className="py-2.5 px-2.5 text-center font-bold text-slate-500">{idx + 1}</td>
                          <td className="py-2.5 px-3">
                            <div className="flex items-center gap-2.5">
                              <SmartImage
                                src={resolveLineImage(item)}
                                alt={item.description}
                                className="w-9 h-9 object-contain rounded-lg bg-white border border-slate-200 p-0.5 shrink-0"
                              />
                              <div className="min-w-0">
                                <button
                                  type="button"
                                  onClick={() => matchedProd && onSelectProduct?.(matchedProd)}
                                  className={`font-mono font-extrabold text-xs block text-left ${
                                    matchedProd
                                      ? 'text-[#C9252C] hover:underline cursor-pointer'
                                      : 'text-slate-900 cursor-default'
                                  }`}
                                >
                                  {item.partNo}
                                </button>
                                <span className="text-[11px] font-medium text-slate-700 line-clamp-1">
                                  {item.description}
                                </span>
                                {belowMoq && (
                                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 mt-0.5">
                                    <AlertCircle className="w-3 h-3" /> Below MOQ ({item.moq})
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-2.5 px-2 text-center font-bold text-slate-600">{item.moq}</td>
                          <td className="py-2.5 px-2 text-center">
                            <input
                              type="number"
                              min="1"
                              value={item.req}
                              onChange={(e) => handleQtyChange(idx, e.target.value)}
                              aria-label={`Requested quantity for ${item.partNo}`}
                              className="w-20 px-2 py-1 border border-slate-300 focus:border-[#C9252C] rounded-lg font-bold text-center bg-white text-slate-900 focus:outline-hidden"
                            />
                          </td>
                          <td className="py-2.5 px-2.5 text-right font-mono text-slate-700">
                            {item.price.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-2 text-center">
                            <input
                              type="number"
                              min="0"
                              max="90"
                              value={item.discountPct}
                              onChange={(e) => handleDiscountChange(idx, e.target.value)}
                              aria-label={`Discount percentage for ${item.partNo}`}
                              className="w-12 px-1 py-1 bg-red-50 text-[#C9252C] border border-red-200 font-extrabold rounded-lg text-center text-xs"
                            />
                          </td>
                          <td className="py-2.5 px-2.5 text-right font-mono font-semibold text-slate-900">
                            {unitPrice.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-black text-slate-950">
                            {lineAmt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td className="py-2.5 px-2 text-center">
                            <span
                              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                                item.stockStatus === 'Ex-Stock'
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-800 border border-amber-200'
                              }`}
                            >
                              {item.stockStatus}
                            </span>
                          </td>
                          <td className="py-2.5 px-2 text-center">
                            <label className="inline-flex items-center gap-1 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(item.isAir)}
                                onChange={() => handleToggleAir(idx)}
                                className="w-3.5 h-3.5 accent-[#C9252C] rounded cursor-pointer"
                              />
                              <span className="font-mono text-[10.5px] text-slate-700">
                                {item.isAir ? formatINR(item.airFreightAmt || 0) : 'Sea/Std'}
                              </span>
                            </label>
                          </td>
                          <td className="py-2.5 px-2 text-center">
                            <button
                              type="button"
                              onClick={() => handleDeleteLine(idx)}
                              className="text-slate-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-colors cursor-pointer no-print"
                              title="Remove line"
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
              </div>

              {/* Mobile Stacked Cards */}
              <div className="md:hidden space-y-3">
                {quote.items.map((item, idx) => {
                  const unitPrice = item.price * (1 - item.discountPct / 100);
                  const lineAmt = unitPrice * item.req;
                  const matchedProd = item.partNo
                    ? productByPartNo.get(String(item.partNo).trim().toLowerCase())
                    : null;
                  const belowMoq = item.req > 0 && item.moq > 0 && item.req < item.moq;

                  return (
                    <div
                      key={`${item.partNo}-mob-${idx}`}
                      className="bg-white border border-slate-200 rounded-xl p-3.5 space-y-3 shadow-2xs"
                    >
                      <div className="flex items-start gap-3">
                        <SmartImage
                          src={resolveLineImage(item)}
                          alt={item.description}
                          className="w-14 h-14 object-contain rounded-lg border border-slate-200 bg-white p-1 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => matchedProd && onSelectProduct?.(matchedProd)}
                              className="font-mono font-black text-xs text-[#C9252C] text-left truncate"
                            >
                              #{item.partNo}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteLine(idx)}
                              className="text-slate-400 hover:text-red-600 p-1 cursor-pointer shrink-0"
                              aria-label={`Remove ${item.partNo}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-xs font-bold text-slate-900 mt-0.5 line-clamp-2">{item.description}</p>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-[11px] text-slate-500">
                            <span>MOQ: {item.moq}</span>
                            <span>•</span>
                            <span className="font-semibold text-emerald-700">{item.stockStatus}</span>
                            <span>•</span>
                            <span className="font-mono text-slate-700">Unit: {formatINR(unitPrice)}</span>
                          </div>
                          {belowMoq && (
                            <div className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-700 mt-1">
                              <AlertCircle className="w-3 h-3 shrink-0" /> Below MOQ ({item.moq})
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-2.5 border-t border-slate-100 text-xs">
                        <div>
                          <label className="text-[10px] font-bold text-slate-500 block mb-1">REQ Qty</label>
                          <div className="inline-flex items-center border border-slate-300 rounded-lg overflow-hidden">
                            <button
                              type="button"
                              onClick={() => handleQtyChange(idx, Math.max(1, item.req - 1))}
                              aria-label={`Decrease quantity for ${item.partNo}`}
                              className="w-7 h-8 bg-slate-50 flex items-center justify-center cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <input
                              type="number"
                              min="1"
                              value={item.req}
                              onChange={(e) => handleQtyChange(idx, e.target.value)}
                              aria-label={`Requested quantity for ${item.partNo}`}
                              className="w-12 h-8 text-center font-bold text-slate-900 focus:outline-hidden"
                            />
                            <button
                              type="button"
                              onClick={() => handleQtyChange(idx, item.req + 1)}
                              aria-label={`Increase quantity for ${item.partNo}`}
                              className="w-7 h-8 bg-slate-50 flex items-center justify-center cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                        <div className="flex items-end justify-between gap-2">
                          <div>
                            <label className="text-[10px] font-bold text-slate-500 block mb-1">Disc %</label>
                            <input
                              type="number"
                              min="0"
                              max="90"
                              value={item.discountPct}
                              onChange={(e) => handleDiscountChange(idx, e.target.value)}
                              aria-label={`Discount percentage for ${item.partNo}`}
                              className="w-14 h-8 px-1.5 border border-red-200 bg-red-50 text-[#C9252C] font-bold rounded-lg text-center"
                            />
                          </div>
                          <div className="text-right">
                            <span className="text-[10px] font-bold text-slate-500 block mb-1">Line Total</span>
                            <span className="text-sm font-black text-slate-950 font-mono">
                              {formatINR(lineAmt)}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                        <label className="inline-flex items-center gap-1.5 cursor-pointer text-slate-700 font-medium">
                          <input
                            type="checkbox"
                            checked={Boolean(item.isAir)}
                            onChange={() => handleToggleAir(idx)}
                            className="w-3.5 h-3.5 accent-[#C9252C] rounded cursor-pointer"
                          />
                          <span>Air Freight: {item.isAir ? formatINR(item.airFreightAmt || 0) : 'Sea / Std'}</span>
                        </label>
                        <span className="font-mono text-slate-500">List: {formatINR(item.price)}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sticky Totals & Enquiry Summary Sidebar */}
            <div className="xl:col-span-3 space-y-4 xl:sticky xl:top-[78px]">
              <div className="bg-white border border-[#e3e3e3] border-t-4 border-t-[#d9232d] rounded-[8px] p-5 shadow-[0_1px_4px_rgba(0,0,0,0.05)] space-y-3">
                <h2 className="text-sm font-black text-slate-950 uppercase tracking-wider pb-2.5 border-b border-slate-100">
                  Quotation Summary
                </h2>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Total Line Items</span>
                    <strong className="text-slate-900">{quote.items.length}</strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Total MOQ / Total REQ</span>
                    <strong className="text-slate-900 font-mono">
                      {totalMoq} / {totalReq}
                    </strong>
                  </div>
                  <div className="flex justify-between text-slate-600 pt-1 border-t border-slate-100">
                    <span>Net Taxable Amount</span>
                    <strong className="text-slate-900 font-mono">{formatINR(netAmount)}</strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Air Freight Charges</span>
                    <strong className="text-slate-900 font-mono">{formatINR(totalAirFreight)}</strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>GST (18%)</span>
                    <strong className="text-slate-900 font-mono">{formatINR(gstAmount)}</strong>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Round Off</span>
                    <span className="font-mono">{roundOff.toFixed(2)}</span>
                  </div>
                  <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-sm font-black text-slate-950">Grand Total</span>
                    <span className="text-lg font-black text-[#C9252C] font-mono">{formatINR(grandTotal)}</span>
                  </div>
                </div>

                <div className="space-y-2 pt-2 no-print">
                  <button
                    type="button"
                    onClick={() => setShowEnquiryModal(true)}
                    className="btn-shine w-full py-3 px-4 bg-[#d9232d] hover:bg-[#be1d26] text-white text-[12.5px] font-bold rounded-[4px] uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm hover:shadow-md active:scale-[0.98] cursor-pointer transition-all duration-200"
                  >
                    <Send className="w-4 h-4" />
                    <span>Review &amp; Send Enquiry</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleSaveRevision}
                      className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold rounded-lg cursor-pointer transition-colors"
                    >
                      Save Rev {quote.revision || 1}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Saved Revisions History Modal */}
      {showRevisionsModal && (
        <div
          className="fixed inset-0 z-[80] bg-slate-950/60 p-3 flex items-center justify-center no-print"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowRevisionsModal(false);
          }}
        >
          <section className="w-full max-w-lg max-h-[85vh] overflow-y-auto bg-white rounded-2xl shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-blue-600" />
                <h2 className="text-base font-black text-slate-900">Saved Quotation Revisions</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowRevisionsModal(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-2.5">
              {savedRevisions.map((rev, rIdx) => (
                <div
                  key={`${rev.revision}-${rIdx}`}
                  className="p-3.5 border border-slate-200 rounded-xl bg-slate-50 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-xs font-extrabold text-slate-900">
                      Revision {rev.revision} · {rev.quotationDate}
                    </div>
                    <div className="text-[11px] text-slate-600 mt-0.5">
                      {rev.items?.length || 0} items · Grand Total: <strong>{formatINR(rev.grossTotal || 0)}</strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRestoreRevision(rev)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Load</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Enquiry Modal (WhatsApp & Email) */}
      {showEnquiryModal && (
        <div
          className="fixed inset-0 z-[80] bg-slate-950/60 p-3 flex items-center justify-center no-print"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowEnquiryModal(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="send-enquiry-title"
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 p-5 border-b border-slate-100">
              <div>
                <h2 id="send-enquiry-title" className="text-lg font-black text-slate-900">
                  Review your quotation enquiry
                </h2>
                <p className="text-xs text-slate-600 mt-1">
                  Your product list and quantities are ready. Choose how you’d like to send this to Siddhi Kabel.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowEnquiryModal(false)}
                aria-label="Close enquiry dialog"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 border border-slate-100 rounded-lg p-3">
                  <span className="block text-slate-500">Company</span>
                  <strong className="block text-slate-900 mt-1 break-words">{companyName}</strong>
                </div>
                <div className="bg-slate-50 border border-slate-100 rounded-lg p-3">
                  <span className="block text-slate-500">Contact</span>
                  <strong className="block text-slate-900 mt-1 break-words">{contactName}</strong>
                  <span className="block text-slate-600 mt-0.5 break-words">{contactPhone}</span>
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg divide-y divide-slate-100 max-h-52 overflow-y-auto">
                {quote.items.map((item, idx) => (
                  <div key={`${item.partNo}-${idx}`} className="p-3 flex items-start justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <strong className="block font-mono text-slate-900 break-all">{item.partNo}</strong>
                      <span className="block text-slate-600 mt-0.5">{item.description}</span>
                    </div>
                    <span className="shrink-0 font-semibold text-slate-700">Qty {item.req}</span>
                  </div>
                ))}
              </div>

              <p className="text-[11px] leading-relaxed text-slate-500">
                WhatsApp or email will open with this quotation enquiry filled in. Review the message and press Send in
                that app to submit it.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setShowEnquiryModal(false)}
                  className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold px-4 py-3 rounded-xl"
                >
                  <MessageCircle className="w-4 h-4" />
                  Continue in WhatsApp
                </a>
                <a
                  href={mailtoUrl}
                  onClick={() => setShowEnquiryModal(false)}
                  className="inline-flex items-center justify-center gap-2 border border-slate-300 hover:bg-slate-50 text-slate-800 text-sm font-bold px-4 py-3 rounded-xl"
                >
                  <Mail className="w-4 h-4" />
                  Send by Email
                </a>
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
