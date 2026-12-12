import React from 'react';
import { User, FileText, Heart, ClipboardList, ArrowRight, Building2, Mail, Phone, MapPin } from 'lucide-react';
import { formatINR } from '../utils/formatters';

export default function CustomerAccountPage({
  currentUser,
  quotations = [],
  rfqs = [],
  wishlistCount = 0,
  onOpenAuth,
  onOpenQuotation,
  onSelectQuotation,
  onOpenWishlist,
  onOpenRfq
}) {
  if (!currentUser) {
    return (
      <main className="max-w-3xl mx-auto px-4 py-12">
        <div className="ecom-section p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#fae0e1]/60 text-[#d9232d] mx-auto flex items-center justify-center">
            <User className="w-7 h-7" />
          </div>
          <h1 className="text-[18px] font-bold text-[#3c3c3c]">Sign in to Your B2B Account</h1>
          <p className="text-[12.5px] text-[#6f6f6f] max-w-md mx-auto">
            Register or log in with your company credentials to view quotation history, saved items, and bulk enquiries.
          </p>
          <button
            type="button"
            onClick={() => onOpenAuth?.('login')}
            className="px-6 py-2.5 bg-[#d9232d] hover:bg-[#be1d26] text-white text-[12px] font-bold uppercase rounded-[4px] cursor-pointer"
          >
            Login / Register Company
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-[1320px] mx-auto px-3 sm:px-6 md:px-8 py-5 space-y-5">
      <div className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-xl bg-red-50 text-[#C9252C] font-black text-lg flex items-center justify-center border border-red-200 shrink-0">
            {currentUser.companyName?.charAt(0) || 'C'}
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-lg font-black text-slate-950">{currentUser.companyName}</h1>
              <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                {currentUser.id}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span className="flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-slate-400" />
                {currentUser.contactPerson}
              </span>
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                {currentUser.contactNumber}
              </span>
              <span className="flex items-center gap-1 min-w-0 break-all">
                <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                {currentUser.email}
              </span>
              {currentUser.gstNo && (
                <span className="flex items-center gap-1 font-mono">
                  <Building2 className="w-3.5 h-3.5 text-slate-400" />
                  GSTIN: {currentUser.gstNo}
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>
                {currentUser.address}, {currentUser.city}, {currentUser.state} - {currentUser.pincode}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onOpenQuotation?.()}
            className="px-4 py-2 rounded-[4px] bg-[#d9232d] hover:bg-[#be1d26] text-white text-[12px] font-bold uppercase flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Open Active Quotation</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenWishlist?.()}
            className="px-4 py-2 rounded-[4px] border border-[#e3e3e3] bg-[#f9f9fb] hover:bg-white hover:border-[#d9232d] text-[#3c3c3c] text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Heart className="w-3.5 h-3.5 text-[#d9232d]" />
            <span>Wishlist ({wishlistCount})</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-8 bg-white border border-slate-200/90 rounded-xl p-5 shadow-2xs space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#C9252C]" />
              <span>Quotations &amp; Revisions ({quotations.length})</span>
            </h2>
          </div>

          <div className="space-y-2.5">
            {quotations.map((q) => {
              const total = (q.items || []).reduce(
                (acc, it) => acc + it.price * (1 - (it.discountPct || 0) / 100) * it.req,
                0
              ) * 1.18;
              return (
                <div
                  key={q.quotationNo}
                  className="p-4 border border-slate-200 rounded-xl bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-xs bg-white px-2.5 py-0.5 rounded border border-slate-200 text-slate-900">
                        {q.quotationNo}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                        Rev {q.revision || 1}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {q.status || 'Open'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      Date: {q.quotationDate} · Brand: <strong>{q.productsBrand}</strong> · {q.items?.length || 0} line
                      items
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-500 block">Incl. GST</span>
                      <span className="text-sm font-black text-slate-950 font-mono">{formatINR(Math.round(total))}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectQuotation?.(q)}
                      className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <span>Open</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="lg:col-span-4 bg-white border border-slate-200/90 rounded-xl p-5 shadow-2xs space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h2 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-[#C9252C]" />
              <span>Bulk RFQs ({rfqs.length})</span>
            </h2>
            <button
              type="button"
              onClick={() => onOpenRfq?.()}
              className="text-xs font-bold text-[#C9252C] hover:underline cursor-pointer"
            >
              + New RFQ
            </button>
          </div>

          {rfqs.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">No bulk enquiries submitted yet.</p>
          ) : (
            <div className="space-y-2.5">
              {rfqs.map((r) => (
                <div key={r.id} className="p-3 border border-slate-200 rounded-xl bg-slate-50/70 text-xs space-y-1">
                  <div className="font-bold text-slate-900">{r.productType}</div>
                  <div className="text-[11px] text-slate-600">
                    {r.id} · Qty {r.quantity} · {r.brand}
                  </div>
                  <div className="text-[10px] text-slate-400">{r.createdAt}</div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
