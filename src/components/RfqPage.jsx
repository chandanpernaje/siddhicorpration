import React, { useState, useEffect } from 'react';
import {
  Building2,
  CheckCircle2,
  FileText,
  ShieldCheck,
  Clock,
  MessageCircle,
  Mail,
  ArrowLeft
} from 'lucide-react';
import { companyInfo as defaultCompanyInfo } from '../data/brandCategories';

const POPULAR_RFQ_ITEMS = [
  'ÖLFLEX® Power & Control Cables',
  'UNITRONIC® Data & Bus Cables',
  'SKINTOP® Cable Glands & Conduits',
  'Eaton Switchgear / MCCB / Contactors',
  'Partex Wire & Cable Marking Systems',
  'Mennekes CEE Industrial Plugs & Sockets',
  'LT/HT Armoured Power Cables & Earthing'
];

export default function RfqPage({
  prefill = null,
  currentUser = null,
  rfqs = [],
  onSubmitRfq,
  onBackHome,
  companyInfo = defaultCompanyInfo
}) {
  const [productType, setProductType] = useState(prefill?.product || '');
  const [brand, setBrand] = useState(prefill?.brand || 'Lapp');
  const [quantity, setQuantity] = useState(String(prefill?.quantity || 100));
  const [targetPrice, setTargetPrice] = useState('');
  const [companyName, setCompanyName] = useState(currentUser?.companyName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.contactNumber || '');
  const [pincode, setPincode] = useState(currentUser?.pincode || '560085');
  const [notes, setNotes] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState(null);

  useEffect(() => {
    if (prefill?.product) setProductType(prefill.product);
    if (prefill?.brand) setBrand(prefill.brand);
    if (prefill?.quantity) setQuantity(String(prefill.quantity));
  }, [prefill]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!productType.trim() || !companyName.trim() || !email.trim() || !phone.trim()) return;
    const created = onSubmitRfq?.({
      productType: productType.trim(),
      brand,
      quantity: Number(quantity) || 1,
      targetPrice: targetPrice.trim(),
      companyName: companyName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      pincode: pincode.trim(),
      notes: notes.trim()
    });
    setSubmittedRecord(created);
    setNotes('');
    setTargetPrice('');
  };

  const primaryPhone = String(companyInfo?.phones?.[0] || '9886058511').replace(/\D/g, '');
  const rfqSummaryText = submittedRecord
    ? [
        `Hello Siddhi Kabel Sales Desk,`,
        `Bulk RFQ Reference: ${submittedRecord.id}`,
        `Company: ${submittedRecord.companyName}`,
        `Brand: ${submittedRecord.brand}`,
        `Requirement: ${submittedRecord.productType}`,
        `Quantity: ${submittedRecord.quantity}`,
        submittedRecord.targetPrice ? `Target Rate: ${submittedRecord.targetPrice}` : '',
        `Delivery Pincode: ${submittedRecord.pincode}`,
        `Contact: ${submittedRecord.phone} / ${submittedRecord.email}`,
        submittedRecord.notes ? `Notes: ${submittedRecord.notes}` : ''
      ]
        .filter(Boolean)
        .join('\n')
    : '';

  const whatsappUrl = `https://wa.me/${primaryPhone.startsWith('91') ? primaryPhone : `91${primaryPhone}`}?text=${encodeURIComponent(
    rfqSummaryText
  )}`;
  const mailtoUrl = `mailto:${companyInfo?.emails?.[1] || 'enquiry@siddhikabel.com'}?subject=${encodeURIComponent(
    `Bulk RFQ ${submittedRecord?.id || ''} - ${submittedRecord?.companyName || ''}`
  )}&body=${encodeURIComponent(rfqSummaryText)}`;

  return (
    <main className="max-w-[1320px] mx-auto px-3 sm:px-6 md:px-8 py-5 space-y-5">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Storefront</span>
      </button>

      <section className="ecom-section bg-gradient-to-br from-[#dbeafe] via-[#fef3c7]/65 to-[#ffe4e6] border-[#bfdbfe] bg-tech-grid relative overflow-hidden text-[#1e293b] rounded-2xl p-5 sm:p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-[0_16px_40px_-14px_rgba(37,99,235,0.16)]">
        <div className="absolute top-0 left-0 right-0 h-[4px] spectrum-ribbon" />
        <div className="pointer-events-none absolute -top-16 -left-16 w-64 h-64 rounded-full bg-[#60a5fa]/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 right-10 w-72 h-72 rounded-full bg-[#fb7185]/25 blur-3xl" />

        <div className="lg:col-span-6 space-y-3.5 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 border border-[#fecdd3] text-xs font-bold text-[#be123c] shadow-xs">
            <Building2 className="w-3.5 h-3.5" />
            <span>Siddhi Kabel Enterprise &amp; Project Desk</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0f172a] leading-tight">
            Request Bulk &amp; Project{' '}
            <span className="bg-gradient-to-r from-[#d9232d] to-[#ea580c] bg-clip-text text-transparent">
              Electrical Quotations (RFQ)
            </span>
          </h1>
          <p className="text-sm text-[#334155] leading-relaxed">
            Ordering drum lengths, full panel BOMs, industrial switchgear, or plant MRO requirements? Share your
            bill of materials and receive formal GST-compliant pricing from our Bengaluru technical sales engineers.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 text-xs">
            <div className="card-sheen bg-[#dcfce7]/90 border border-[#86efac] rounded-xl p-3 flex items-center gap-2 shadow-xs">
              <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center shrink-0 shadow-2xs">
                <ShieldCheck className="w-4 h-4 text-[#15803d]" />
              </span>
              <span className="font-bold text-[#14532d]">100% Genuine OEM Supply</span>
            </div>
            <div className="card-sheen bg-[#fef3c7]/90 border border-[#fcd34d] rounded-xl p-3 flex items-center gap-2 shadow-xs">
              <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center shrink-0 shadow-2xs">
                <FileText className="w-4 h-4 text-[#b45309]" />
              </span>
              <span className="font-bold text-[#78350f]">GST Tax Invoice Ready</span>
            </div>
            <div className="card-sheen bg-[#dbeafe]/90 border border-[#93c5fd] rounded-xl p-3 flex items-center gap-2 shadow-xs">
              <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center shrink-0 shadow-2xs">
                <Clock className="w-4 h-4 text-[#0369a1]" />
              </span>
              <span className="font-bold text-[#1e3a8a]">Same-Day Bengaluru Dispatch</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 relative z-10 bg-gradient-to-br from-[#fff1f2] via-[#fffdf8] to-[#e0f2fe] backdrop-blur-md border-2 border-white text-[#1e293b] rounded-2xl p-5 sm:p-6 shadow-[0_20px_44px_-12px_rgba(30,64,175,0.2)] overflow-hidden">
          {submittedRecord ? (
            <div className="py-4 text-center space-y-3.5">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h2 className="text-lg font-black text-slate-900">Bulk RFQ Recorded</h2>
              <p className="text-xs text-slate-700">
                Reference ID: <strong className="font-mono text-slate-950">{submittedRecord.id}</strong>. Send it
                directly via WhatsApp or Email below for immediate processing by our sales desk.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 px-4 rounded-xl shadow-xs"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send via WhatsApp</span>
                </a>
                <a
                  href={mailtoUrl}
                  className="inline-flex items-center justify-center gap-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-bold py-2.5 px-4 rounded-xl shadow-2xs"
                >
                  <Mail className="w-4 h-4" />
                  <span>Send via Email</span>
                </a>
              </div>
              <button
                type="button"
                onClick={() => setSubmittedRecord(null)}
                className="text-xs font-bold text-[#C9252C] hover:underline cursor-pointer pt-1"
              >
                Submit another RFQ
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div className="bg-gradient-to-r from-[#ffe4e6]/85 via-[#fef3c7]/75 to-[#dbeafe]/85 -mx-5 sm:-mx-6 -mt-5 sm:-mt-6 px-5 sm:px-6 py-3.5 mb-2 border-b border-[#f1d5db] flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-[8px] bg-white border border-[#fecdd3] text-[#d9232d] flex items-center justify-center shrink-0 shadow-2xs">
                  <FileText className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-base font-extrabold text-[#0f172a] leading-tight">Submit Bulk Requirement</h2>
                  <p className="text-[11px] text-[#475569]">Direct Bengaluru OEM pricing &amp; drum availability</p>
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#1e293b] mb-1">Product / Part Number / BOM Requirement *</label>
                <input
                  required
                  value={productType}
                  onChange={(e) => setProductType(e.target.value)}
                  placeholder="e.g., ÖLFLEX CLASSIC 110 4G2.5 or Eaton DILM32"
                  className="w-full h-9 px-3 bg-white/95 border border-[#cbd5e1] rounded-lg focus:bg-white focus:outline-none focus:border-[#d9232d] focus:ring-2 focus:ring-[#d9232d]/15 transition-all"
                />
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {POPULAR_RFQ_ITEMS.slice(0, 4).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setProductType(cat)}
                      className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white/90 hover:bg-[#ffe4e6] border border-[#bfdbfe] hover:border-[#fda4af] text-[#1e3a8a] hover:text-[#be123c] cursor-pointer transition-colors"
                    >
                      + {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-[#1e293b] mb-1">Brand</label>
                  <select
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full h-9 px-3 bg-white/95 border border-[#cbd5e1] rounded-lg font-semibold focus:bg-white focus:outline-none focus:border-[#d9232d] focus:ring-2 focus:ring-[#d9232d]/15 transition-all"
                  >
                    <option value="Lapp">LAPP</option>
                    <option value="Eaton">Eaton</option>
                    <option value="Partex">Partex</option>
                    <option value="Mennekes">Mennekes</option>
                    <option value="Allied Products">Allied Products</option>
                    <option value="Multi-Brand">Multi-Brand BOM</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-[#1e293b] mb-1">Required Quantity *</label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full h-9 px-3 bg-white/95 border border-[#cbd5e1] rounded-lg font-bold focus:bg-white focus:outline-none focus:border-[#d9232d] focus:ring-2 focus:ring-[#d9232d]/15 transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Company / Organization Name *"
                  className="h-9 px-3 bg-white/95 border border-[#cbd5e1] rounded-lg focus:bg-white focus:outline-none focus:border-[#d9232d] focus:ring-2 focus:ring-[#d9232d]/15 transition-all"
                />
                <input
                  required
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Delivery Pincode *"
                  className="h-9 px-3 bg-white/95 border border-[#cbd5e1] rounded-lg font-mono focus:bg-white focus:outline-none focus:border-[#d9232d] focus:ring-2 focus:ring-[#d9232d]/15 transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Business Email *"
                  className="h-9 px-3 bg-white/95 border border-[#cbd5e1] rounded-lg focus:bg-white focus:outline-none focus:border-[#d9232d] focus:ring-2 focus:ring-[#d9232d]/15 transition-all"
                />
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Contact Phone *"
                  className="h-9 px-3 bg-white/95 border border-[#cbd5e1] rounded-lg focus:bg-white focus:outline-none focus:border-[#d9232d] focus:ring-2 focus:ring-[#d9232d]/15 transition-all"
                />
              </div>

              <input
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                placeholder="Target Price / Drum Length Preference (Optional)"
                className="w-full h-9 px-3 bg-white/95 border border-[#cbd5e1] rounded-lg focus:bg-white focus:outline-none focus:border-[#d9232d] focus:ring-2 focus:ring-[#d9232d]/15 transition-all"
              />

              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Additional specifications, GSTIN, or delivery schedule..."
                className="w-full p-2.5 bg-white/95 border border-[#cbd5e1] rounded-lg focus:bg-white focus:outline-none focus:border-[#d9232d] focus:ring-2 focus:ring-[#d9232d]/15 transition-all"
              />

              <button
                type="submit"
                className="btn-shine w-full h-11 bg-gradient-to-r from-[#d9232d] via-[#ea580c] to-[#d9232d] hover:from-[#be1d26] hover:to-[#b91c1c] text-white font-bold text-[12.5px] uppercase tracking-wider rounded-[8px] shadow-sm transition-all cursor-pointer"
              >
                Generate Bulk RFQ &amp; Send Options
              </button>
            </form>
          )}
        </div>
      </section>

      {rfqs.length > 0 && (
        <section className="ecom-section bg-gradient-to-r from-[#eff6ff] via-[#fff5f6] to-[#fefce8] border-[#cfe0f8] rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-black text-[#1e293b]">Your Recent Bulk Enquiries</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {rfqs.map((r) => (
              <div key={r.id} className="p-3.5 border border-white rounded-xl bg-white/90 text-xs space-y-1 shadow-2xs">
                <div className="font-extrabold text-slate-900">
                  {r.id} · {r.productType}
                </div>
                <div className="text-slate-600">
                  Brand: {r.brand} · Qty: {r.quantity} · PIN: {r.pincode}
                </div>
                <div className="text-[11px] text-slate-400">{r.createdAt}</div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
