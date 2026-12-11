import React, { useState, useMemo } from 'react';
import {
  Search,
  Package,
  Truck,
  CheckCircle2,
  Clock,
  ArrowLeft,
  FileText,
} from 'lucide-react';
import { AppView, OrderRecord } from '../types/catalog';
import { formatINR } from '../data/products';

interface TrackOrderPageProps {
  orders: OrderRecord[];
  initialQuery?: string;
  onNavigate: (view: AppView) => void;
}

export const TrackOrderPage: React.FC<TrackOrderPageProps> = ({
  orders,
  initialQuery = '',
  onNavigate,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [selectedOrderNo, setSelectedOrderNo] = useState<string>(
    initialQuery
      ? orders.find(
          (o) =>
            o.orderNo.toLowerCase() === initialQuery.toLowerCase() ||
            o.quotationRef.toLowerCase() === initialQuery.toLowerCase()
        )?.orderNo || orders[0]?.orderNo || ''
      : orders[0]?.orderNo || ''
  );

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.orderNo.toLowerCase().includes(q) ||
        o.quotationRef.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        (o.trackingNo && o.trackingNo.toLowerCase().includes(q))
    );
  }, [orders, query]);

  const activeOrder =
    filteredOrders.find((o) => o.orderNo === selectedOrderNo) || filteredOrders[0] || null;

  return (
    <div className="w-full bg-[#FAF8F5] min-h-screen py-8 px-4 sm:px-6 md:px-8">
      <div className="max-w-[1400px] mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E0D8] pb-5">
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
              Track Orders &amp; Quotation Dispatches
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Check real-time Bengaluru hub dispatch status, LR/waybill tracking numbers, and submitted enquiries.
            </p>
          </div>

          <div className="w-full sm:w-80 flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Order No, Quote Ref, or Waybill..."
              className="flex-1 px-3 py-2 text-xs focus:outline-hidden"
            />
            <div className="px-3 text-slate-400">
              <Search className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Order List Left */}
          <div className="lg:col-span-4 space-y-2.5">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Orders &amp; Enquiries ({filteredOrders.length})
            </p>
            {filteredOrders.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-xs text-slate-500">
                No matching order or quotation found for &ldquo;{query}&rdquo;.
              </div>
            ) : (
              filteredOrders.map((order) => {
                const selected = activeOrder?.orderNo === order.orderNo;
                return (
                  <button
                    key={order.orderNo}
                    type="button"
                    onClick={() => setSelectedOrderNo(order.orderNo)}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                      selected
                        ? 'bg-white border-[#1E3A8A] ring-1 ring-[#1E3A8A]/20 shadow-xs'
                        : 'bg-white border-[#E5E0D8] hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-extrabold text-[#1E3A8A]">
                        {order.orderNo}
                      </span>
                      <span
                        className={`text-[11px] font-bold ${
                          order.status === 'Delivered'
                            ? 'text-emerald-700'
                            : order.status === 'In Transit'
                            ? 'text-blue-700'
                            : 'text-amber-700'
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 mt-1">{order.customerName}</p>
                    <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 font-mono tabular-nums">
                      <span>{order.date} · {order.itemCount} items</span>
                      <span className="font-bold text-slate-800">₹{formatINR(order.grandTotal)}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Order Detail & Timeline Right */}
          <div className="lg:col-span-8">
            {activeOrder ? (
              <div className="bg-white border border-[#E5E0D8] rounded-xl overflow-hidden">
                <div className="bg-[#102A43] text-white p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] text-blue-200 font-mono">
                      Quote Ref: {activeOrder.quotationRef}
                    </p>
                    <h2 className="text-lg font-extrabold font-mono mt-0.5">{activeOrder.orderNo}</h2>
                    <p className="text-xs text-slate-300 mt-0.5">{activeOrder.customerName}</p>
                  </div>
                  <div className="text-left sm:text-right">
                    <p className="text-[11px] text-blue-200">Grand Total (Incl. GST)</p>
                    <p className="text-xl font-extrabold font-mono tabular-nums">
                      ₹{formatINR(activeOrder.grandTotal)}
                    </p>
                    <p className="text-xs text-emerald-300 font-semibold mt-0.5">
                      {activeOrder.status} · ETA {activeOrder.expectedDelivery}
                    </p>
                  </div>
                </div>

                {/* Logistics Strip */}
                {activeOrder.courier && (
                  <div className="px-5 py-3 bg-[#FAF3EB] border-b border-[#EFE5D9] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <span className="flex items-center gap-2 font-semibold text-slate-800">
                      <Truck className="w-4 h-4 text-[#C9252C]" />
                      Carrier: <strong>{activeOrder.courier}</strong>
                    </span>
                    <span className="font-mono text-slate-700">
                      Waybill / LR: <strong>{activeOrder.trackingNo}</strong>
                    </span>
                  </div>
                )}

                <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-6">
                  {/* Milestone Timeline */}
                  <div className="md:col-span-6 space-y-4">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                      <Package className="w-4 h-4 text-[#1E3A8A]" />
                      <span>Fulfilment Milestones</span>
                    </h3>
                    <ol className="space-y-4">
                      {activeOrder.timeline.map((step, i) => (
                        <li key={i} className="flex items-start gap-3">
                          <div className="mt-0.5 shrink-0">
                            {step.completed ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <Clock className="w-4 h-4 text-amber-500" />
                            )}
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-900">{step.step}</p>
                            <p className="text-[11px] font-mono text-slate-500">{step.date}</p>
                            <p className="text-xs text-slate-600 mt-0.5 leading-snug">{step.detail}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>

                  {/* Line Items */}
                  <div className="md:col-span-6 space-y-3">
                    <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-[#C9252C]" />
                      <span>Dispatched / Quoted Items</span>
                    </h3>
                    <div className="border border-slate-200 rounded-lg divide-y divide-slate-100">
                      {activeOrder.items.map((item) => (
                        <div key={item.partNo} className="p-3 flex items-start justify-between gap-3 text-xs">
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => onNavigate({ page: 'product', partNo: item.partNo })}
                              className="font-mono font-bold text-[#C9252C] hover:underline cursor-pointer"
                            >
                              {item.partNo}
                            </button>
                            <p className="text-slate-800 font-medium truncate">{item.description}</p>
                            <p className="text-[11px] text-slate-500 font-mono">
                              Qty: {item.qty} {item.unit}
                            </p>
                          </div>
                          <span className="font-mono font-bold text-slate-900 tabular-nums shrink-0">
                            ₹{formatINR(item.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
};
