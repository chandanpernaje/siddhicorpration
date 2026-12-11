import React, { useState, useEffect, useMemo } from 'react';
import { CheckCircle2 } from 'lucide-react';
import {
  AppView,
  CustomerAccount,
  OrderRecord,
  Product,
  QuotationLineItem,
  QuotationMeta,
  QuotationRevisionSnapshot,
} from './types/catalog';
import { CUSTOMER_ACCOUNTS, INITIAL_ORDERS } from './data/customers';
import {
  INITIAL_QUOTATION_ITEMS,
  INITIAL_QUOTATION_META,
  INITIAL_SAVED_PART_NOS,
  calcLineAmount,
  calcQuotationSummary,
} from './data/initialQuotation';
import { getProductByPartNo } from './data/products';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { BrandCatalogPage } from './pages/BrandCatalogPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { QuotationPage } from './pages/QuotationPage';
import { SavedItemsPage } from './pages/SavedItemsPage';
import { TrackOrderPage } from './pages/TrackOrderPage';
import { AboutPage } from './pages/AboutPage';
import { HelpCenterPage } from './pages/HelpCenterPage';
import { SearchResultsPage } from './pages/SearchResultsPage';

const STORAGE_KEYS = {
  items: 'skc_quotation_items_v1',
  meta: 'skc_quotation_meta_v1',
  revisions: 'skc_quotation_revisions_v1',
  saved: 'skc_saved_parts_v1',
  orders: 'skc_orders_v1',
  customerId: 'skc_customer_id_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [view, setView] = useState<AppView>({ page: 'home' });

  const [activeCustomerId, setActiveCustomerId] = useState<string>(() =>
    loadFromStorage(STORAGE_KEYS.customerId, CUSTOMER_ACCOUNTS[0].id)
  );
  const [quotationMeta, setQuotationMeta] = useState<QuotationMeta>(() =>
    loadFromStorage(STORAGE_KEYS.meta, INITIAL_QUOTATION_META)
  );
  const [quotationItems, setQuotationItems] = useState<QuotationLineItem[]>(() =>
    loadFromStorage(STORAGE_KEYS.items, INITIAL_QUOTATION_ITEMS)
  );
  const [revisions, setRevisions] = useState<QuotationRevisionSnapshot[]>(() =>
    loadFromStorage(STORAGE_KEYS.revisions, [])
  );
  const [savedPartNos, setSavedPartNos] = useState<string[]>(() =>
    loadFromStorage(STORAGE_KEYS.saved, INITIAL_SAVED_PART_NOS)
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    loadFromStorage(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [toast, setToast] = useState<string | null>(null);

  const activeCustomer = useMemo(
    () => CUSTOMER_ACCOUNTS.find((c) => c.id === activeCustomerId) || CUSTOMER_ACCOUNTS[0],
    [activeCustomerId]
  );

  // Sync changes to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.customerId, JSON.stringify(activeCustomerId));
      window.localStorage.setItem(STORAGE_KEYS.meta, JSON.stringify(quotationMeta));
      window.localStorage.setItem(STORAGE_KEYS.items, JSON.stringify(quotationItems));
      window.localStorage.setItem(STORAGE_KEYS.revisions, JSON.stringify(revisions));
      window.localStorage.setItem(STORAGE_KEYS.saved, JSON.stringify(savedPartNos));
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [activeCustomerId, quotationMeta, quotationItems, revisions, savedPartNos, orders]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const navigate = (nextView: AppView) => {
    setView(nextView);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchCustomer = (customer: CustomerAccount) => {
    setActiveCustomerId(customer.id);
    setQuotationMeta((prev) => ({
      ...prev,
      customerId: customer.id,
      customerName: customer.name,
      customerAddress: customer.address,
      contactName: customer.contactName,
      contactNo: customer.contactPhone,
      paymentTerms: customer.defaultPaymentTerms,
    }));
    showToast(`Switched account to ${customer.name} (${customer.code})`);
  };

  const handleToggleSave = (partNo: string) => {
    setSavedPartNos((prev) => {
      if (prev.includes(partNo)) {
        showToast(`Removed ${partNo} from Saved Items`);
        return prev.filter((p) => p !== partNo);
      }
      showToast(`Saved ${partNo} for quick quotation access`);
      return [partNo, ...prev];
    });
  };

  const handleAddToQuotation = (product: Product, qty?: number, airEnabled = false) => {
    const addQty = Math.max(1, qty ?? product.moq);
    setQuotationItems((prev) => {
      const existing = prev.find((i) => i.partNo === product.partNo);
      if (existing) {
        return prev.map((i) =>
          i.partNo === product.partNo
            ? {
                ...i,
                reqQty: i.reqQty + addQty,
                airEnabled: airEnabled ? true : i.airEnabled,
              }
            : i
        );
      }
      const newLine: QuotationLineItem = {
        productId: product.id,
        partNo: product.partNo,
        description: product.name,
        brand: product.brand,
        moq: product.moq,
        reqQty: addQty,
        listPrice: product.listPrice,
        discountPercent: product.defaultDiscount,
        stockStatus: product.stockStatus,
        airEnabled: airEnabled && product.airPerUnit > 0,
        airPerUnit: product.airPerUnit,
        airLeadTime: product.airLeadTime,
        unit: product.unit,
      };
      return [...prev, newLine];
    });
    showToast(`Added ${addQty} ${product.unit} of ${product.partNo} to Quotation`);
  };

  const handleUpdateQuotationItem = (partNo: string, patch: Partial<QuotationLineItem>) => {
    setQuotationItems((prev) =>
      prev.map((item) => (item.partNo === partNo ? { ...item, ...patch } : item))
    );
  };

  const handleDeleteQuotationItem = (partNo: string) => {
    setQuotationItems((prev) => prev.filter((item) => item.partNo !== partNo));
    showToast(`Removed ${partNo} from Quotation`);
  };

  const handleCreateRevision = () => {
    const summary = calcQuotationSummary(quotationItems);
    const now = new Date();
    const savedAt = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    const snapshot: QuotationRevisionSnapshot = {
      revision: quotationMeta.revision,
      quotationNo: quotationMeta.quotationNo,
      savedAt: `${quotationMeta.quotationDate} · ${savedAt}`,
      itemCount: quotationItems.length,
      grandTotal: summary.grandTotal,
      meta: { ...quotationMeta },
      items: quotationItems.map((i) => ({ ...i })),
    };
    setRevisions((prev) => [snapshot, ...prev]);
    const nextRev = quotationMeta.revision + 1;
    setQuotationMeta((prev) => ({
      ...prev,
      revision: nextRev,
      status: 'Revised',
    }));
    showToast(`Saved Rev ${snapshot.revision} and created Rev ${nextRev}`);
  };

  const handleRestoreRevision = (snapshot: QuotationRevisionSnapshot) => {
    setQuotationMeta({ ...snapshot.meta });
    setQuotationItems(snapshot.items.map((i) => ({ ...i })));
    showToast(`Restored Revision ${snapshot.revision}`);
  };

  const handleRecheckPrices = (): number => {
    let changed = 0;
    setQuotationItems((prev) =>
      prev.map((item) => {
        const latest = getProductByPartNo(item.partNo);
        if (!latest) return item;
        if (latest.listPrice !== item.listPrice || latest.stockStatus !== item.stockStatus) {
          changed += 1;
        }
        return {
          ...item,
          listPrice: latest.listPrice,
          stockStatus: latest.stockStatus,
        };
      })
    );
    return changed;
  };

  const handleSubmitEnquiry = (remarks: string): string => {
    const summary = calcQuotationSummary(quotationItems);
    const refId = `SKC/ENQ/2026-${Math.floor(1200 + Math.random() * 8000)}`;
    const today = new Date().toLocaleDateString('en-GB').replace(/\//g, '-');

    const newOrder: OrderRecord = {
      orderNo: refId,
      quotationRef:
        quotationMeta.revision > 0
          ? `${quotationMeta.quotationNo}/R${quotationMeta.revision}`
          : quotationMeta.quotationNo,
      date: today,
      customerName: quotationMeta.customerName,
      status: 'Enquiry Received',
      itemCount: quotationItems.length,
      grandTotal: summary.grandTotal,
      expectedDelivery: 'Pending Sales Confirmation (2–4 hrs)',
      timeline: [
        {
          step: 'Quotation Enquiry Submitted',
          date: `${today} · Just Now`,
          detail: remarks
            ? `Submitted by ${quotationMeta.contactName} (${quotationMeta.contactNo}). Remarks: "${remarks}"`
            : `Submitted by ${quotationMeta.contactName} (${quotationMeta.contactNo}) for ${quotationItems.length} line items.`,
          completed: true,
        },
        {
          step: 'Commercial Review & Formal Proforma',
          date: 'In Progress',
          detail: 'Bengaluru sales desk verifying batch stock & dispatch schedule.',
          completed: false,
        },
        {
          step: 'Material Picking & Cut-Length QC',
          date: 'Pending PO',
          detail: 'Cut-to-length verification and OEM test certificate pack.',
          completed: false,
        },
      ],
      items: quotationItems.map((i) => ({
        partNo: i.partNo,
        description: i.description,
        qty: i.reqQty,
        unit: i.unit,
        amount: calcLineAmount(i),
      })),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setQuotationMeta((prev) => ({ ...prev, status: 'Submitted' }));
    return refId;
  };

  const handleQuickEnquiry = (contact: string, requirement: string) => {
    const refId = `SKC/QENQ/2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const today = new Date().toLocaleDateString('en-GB').replace(/\//g, '-');
    const quickRecord: OrderRecord = {
      orderNo: refId,
      quotationRef: 'DIRECT-WEB-ENQ',
      date: today,
      customerName: `${activeCustomer.name} (${contact})`,
      status: 'Enquiry Received',
      itemCount: 1,
      grandTotal: 0,
      expectedDelivery: 'Quote Within 2 Working Hours',
      timeline: [
        {
          step: 'Quick Enquiry Logged',
          date: `${today} · Just Now`,
          detail: `Requirement: "${requirement}" — Contact: ${contact}`,
          completed: true,
        },
        {
          step: 'Sales Engineer Follow-up',
          date: 'Pending',
          detail: 'Assigned to Siddhi Kabel Banashankari Desk.',
          completed: false,
        },
      ],
      items: [
        {
          partNo: 'CUSTOM-REQ',
          description: requirement,
          qty: 1,
          unit: 'Lot',
          amount: 0,
        },
      ],
    };
    setOrders((prev) => [quickRecord, ...prev]);
    showToast(`Quick Enquiry ${refId} sent to Siddhi Kabel Sales Desk`);
  };

  const quotationSummary = useMemo(
    () => calcQuotationSummary(quotationItems),
    [quotationItems]
  );

  // Header shows Subtotal + 18% GST (matches ₹60,695.74 on the 12 default items)
  const headerQuotationTotal = quotationSummary.subtotalAmount * 1.18;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5]">
      <Header
        currentView={view}
        onNavigate={navigate}
        activeCustomer={activeCustomer}
        customers={CUSTOMER_ACCOUNTS}
        onSwitchCustomer={handleSwitchCustomer}
        savedCount={savedPartNos.length}
        quotationCount={quotationItems.length}
        quotationSubtotal={headerQuotationTotal}
      />

      <main className="flex-1">
        {view.page === 'home' && (
          <HomePage
            onNavigate={navigate}
            savedPartNos={savedPartNos}
            quotationItems={quotationItems}
            quotationNo={quotationMeta.quotationNo}
            onAddToQuotation={handleAddToQuotation}
            onToggleSave={handleToggleSave}
          />
        )}

        {view.page === 'brand' && (
          <BrandCatalogPage
            brandId={view.brandId}
            initialSubCategory={view.subCategory}
            savedPartNos={savedPartNos}
            quotationItems={quotationItems}
            onNavigate={navigate}
            onAddToQuotation={handleAddToQuotation}
            onToggleSave={handleToggleSave}
          />
        )}

        {view.page === 'product' && (
          <ProductDetailPage
            partNo={view.partNo}
            savedPartNos={savedPartNos}
            quotationItems={quotationItems}
            onNavigate={navigate}
            onAddToQuotation={handleAddToQuotation}
            onToggleSave={handleToggleSave}
          />
        )}

        {view.page === 'quotation' && (
          <QuotationPage
            meta={quotationMeta}
            items={quotationItems}
            revisions={revisions}
            customers={CUSTOMER_ACCOUNTS}
            onNavigate={navigate}
            onUpdateMeta={(patch) => setQuotationMeta((prev) => ({ ...prev, ...patch }))}
            onSelectCustomer={handleSwitchCustomer}
            onUpdateItem={handleUpdateQuotationItem}
            onDeleteItem={handleDeleteQuotationItem}
            onAddProduct={handleAddToQuotation}
            onCreateRevision={handleCreateRevision}
            onRestoreRevision={handleRestoreRevision}
            onRecheckPrices={handleRecheckPrices}
            onSubmitEnquiry={handleSubmitEnquiry}
          />
        )}

        {view.page === 'saved' && (
          <SavedItemsPage
            savedPartNos={savedPartNos}
            quotationItems={quotationItems}
            onNavigate={navigate}
            onAddToQuotation={handleAddToQuotation}
            onToggleSave={handleToggleSave}
          />
        )}

        {view.page === 'track-order' && (
          <TrackOrderPage
            orders={orders}
            initialQuery={view.initialQuery}
            onNavigate={navigate}
          />
        )}

        {view.page === 'about' && <AboutPage onNavigate={navigate} />}

        {view.page === 'help' && <HelpCenterPage onNavigate={navigate} />}

        {view.page === 'search' && (
          <SearchResultsPage
            initialQuery={view.query}
            initialCategory={view.category}
            savedPartNos={savedPartNos}
            quotationItems={quotationItems}
            onNavigate={navigate}
            onAddToQuotation={handleAddToQuotation}
            onToggleSave={handleToggleSave}
          />
        )}
      </main>

      <Footer onNavigate={navigate} onQuickEnquiry={handleQuickEnquiry} />

      {/* Subtle Feedback Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-50 bg-[#102A43] text-white text-xs font-semibold px-4 py-3 rounded-lg shadow-xl border border-slate-700 flex items-center gap-2 max-w-sm no-print"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
