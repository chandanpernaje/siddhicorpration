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

      <section className="bg-gradient-to-br from-slate-900 via-[#1E293B] to-[#7F1D1D] text-white rounded-2xl p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-lg">
        <div className="lg:col-span-6 space-y-3.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold text-amber-200">
            <Building2 className="w-3.5 h-3.5" />
            <span>Siddhi Kabel Enterprise &amp; Project Desk</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black leading-tight">
            Request Bulk &amp; Project Electrical Quotations (RFQ)
          </h1>
          <p className="text-sm text-slate-200 leading-relaxed">
            Ordering drum lengths, full panel BOMs, industrial switchgear, or plant MRO requirements? Share your
            bill of materials and receive formal GST-compliant pricing from our Bengaluru technical sales engineers.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 text-xs">
            <div className="bg-white/10 border border-white/10 rounded-xl p-3 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-semibold">100% Genuine OEM Supply</span>
            </div>
            <div className="bg-white/10 border border-white/10 rounded-xl p-3 flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-300 shrink-0" />
              <span className="font-semibold">GST Tax Invoice Ready</span>
            </div>
            <div className="bg-white/10 border border-white/10 rounded-xl p-3 flex items-center gap-2">
              <Clock className="w-4 h-4 text-sky-300 shrink-0" />
              <span className="font-semibold">Same-Day Bengaluru Dispatch</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white text-slate-900 rounded-2xl p-5 sm:p-6 shadow-2xl">
          {submittedRecord ? (
            <div className="py-4 text-center space-y-3.5">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h2 className="text-lg font-black text-slate-900">Bulk RFQ Recorded</h2>
              <p className="text-xs text-slate-600">
                Reference ID: <strong className="font-mono text-slate-950">{submittedRecord.id}</strong>. Send it
                directly via WhatsApp or Email below for immediate processing by our sales desk.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 px-4 rounded-xl"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send via WhatsApp</span>
                </a>
                <a
                  href={mailtoUrl}
                  className="inline-flex items-center justify-center gap-2 border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-bold py-2.5 px-4 rounded-xl"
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
              <h2 className="text-base font-black text-slate-950 flex items-center gap-2 pb-2 border-b border-slate-100">
                <FileText className="w-4 h-4 text-[#C9252C]" />
                <span>Submit Bulk Requirement</span>
              </h2>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Product / Part Number / BOM Requirement *</label>
                <input
                  required
                  value={productType}
                  onChange={(e) => setProductType(e.target.value)}
                  placeholder="e.g., ÖLFLEX CLASSIC 110 4G2.5 or Eaton DILM32"
                  className="w-full h-9 px-3 border border-slate-300 rounded-lg focus:outline-hidden focus:border-[#C9252C]"
                />
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {POPULAR_RFQ_ITEMS.slice(0, 4).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setProductType(cat)}
                      className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 hover:bg-red-50 hover:text-[#C9252C] text-slate-700 cursor-pointer"
                    >
                      + {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Brand</label>
                  <select
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-300 rounded-lg font-semibold bg-white"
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
                  <label className="block font-bold text-slate-700 mb-1">Required Quantity *</label>
                  <input
                    required
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full h-9 px-3 border border-slate-300 rounded-lg font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  required
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Company / Organization Name *"
                  className="h-9 px-3 border border-slate-300 rounded-lg"
                />
                <input
                  required
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Delivery Pincode *"
                  className="h-9 px-3 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Business Email *"
                  className="h-9 px-3 border border-slate-300 rounded-lg"
                />
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Contact Phone *"
                  className="h-9 px-3 border border-slate-300 rounded-lg"
                />
              </div>

              <input
                value={targetPrice}
                onChange={(e) => setTargetPrice(e.target.value)}
                placeholder="Target Price / Drum Length Preference (Optional)"
                className="w-full h-9 px-3 border border-slate-300 rounded-lg"
              />

              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Additional specifications, GSTIN, or delivery schedule..."
                className="w-full p-2.5 border border-slate-300 rounded-lg"
              />

              <button
                type="submit"
                className="w-full h-11 bg-[#d9232d] hover:bg-[#be1d26] text-white font-bold text-[12.5px] uppercase tracking-wider rounded-[4px] transition-colors cursor-pointer"
              >
                Generate Bulk RFQ &amp; Send Options
              </button>
            </form>
          )}
        </div>
      </section>

      {rfqs.length > 0 && (
        <section className="bg-white border border-slate-200/90 rounded-xl p-5 shadow-2xs space-y-3">
          <h2 className="text-sm font-black text-slate-900">Your Recent Bulk Enquiries</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {rfqs.map((r) => (
              <div key={r.id} className="p-3.5 border border-slate-200 rounded-xl bg-slate-50/70 text-xs space-y-1">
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
