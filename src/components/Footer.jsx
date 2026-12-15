import React, { useState } from 'react';
import {
  Tag,
  Truck,
  ShieldCheck,
  Award,
  Headphones,
  Mail,
  Phone,
  MapPin,
  MessageCircle,
  CheckCircle2,
  Send
} from 'lucide-react';
import { companyInfo as defaultCompanyInfo } from '../data/brandCategories';
import SmartImage from './SmartImage';

const TRUST_VALUE_PROPS = [
  {
    icon: Tag,
    title: 'Direct B2B Pricing',
    desc: 'Transparent OEM list pricing, trade discounts & GST billing.'
  },
  {
    icon: Truck,
    title: 'Pan-India Dispatch',
    desc: 'Ready stock shipped fast from our Bengaluru central warehouse.'
  },
  {
    icon: ShieldCheck,
    title: '100% Genuine Products',
    desc: 'Authorized stockist for LAPP, Eaton, Partex & Mennekes.'
  },
  {
    icon: Award,
    title: '33+ Years Engineering',
    desc: 'Trusted supplier for panel builders, factories & EPC projects.'
  },
  {
    icon: Headphones,
    title: 'Dedicated Sales Desk',
    desc: 'Quick technical assistance & custom BOM quotation support.'
  }
];

export default function Footer({ onSelectBrand, onSelectCategory, companyInfo = defaultCompanyInfo }) {
  const [enquiry, setEnquiry] = useState({ contact: '', message: '' });
  const [sentRecord, setSentRecord] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const primaryPhone = companyInfo?.phones?.[0] || '9886058511';
  const secondaryPhone = companyInfo?.phones?.[1] || '9620000947';
  const primaryEmail = companyInfo?.emails?.[0] || 'sales@siddhikabel.com';
  const secondaryEmail = companyInfo?.emails?.[1] || 'enquiry@siddhikabel.com';
  const addressStr =
    typeof companyInfo?.address === 'object'
      ? companyInfo.address?.full
      : companyInfo?.address || defaultCompanyInfo.address;

  const digitsPhone = String(primaryPhone).replace(/\D/g, '');
  const waPhone = digitsPhone.startsWith('91') ? digitsPhone : `91${digitsPhone}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const contact = enquiry.contact.trim();
    const message = enquiry.message.trim();
    if (!contact || !message || submitting) return;

    const subject = `Quick Enquiry - ${contact}`;
    const body = [
      'Hello Siddhi Kabel Sales Desk,',
      '',
      'Quick Enquiry from Website Footer:',
      `Phone / Email: ${contact}`,
      'Part No / Requirement:',
      message
    ].join('\n');

    const mailtoUrl = `mailto:${secondaryEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
      body
    )}`;
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      secondaryEmail
    )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    const whatsappUrl = `https://wa.me/${waPhone}?text=${encodeURIComponent(body)}`;

    const endpoint = import.meta.env?.VITE_ENQUIRY_ENDPOINT || '';
    let sentViaEndpoint = false;

    if (endpoint) {
      setSubmitting(true);
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            to: secondaryEmail,
            contact,
            message,
            subject,
            source: 'Footer Quick Enquiry'
          })
        });
        sentViaEndpoint = res.ok;
      } catch {
        sentViaEndpoint = false;
      } finally {
        setSubmitting(false);
      }
    }

    if (!sentViaEndpoint && typeof document !== 'undefined') {
      const link = document.createElement('a');
      link.href = mailtoUrl;
      link.style.display = 'none';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    setSentRecord({ contact, message, targetEmail: secondaryEmail, mailtoUrl, gmailUrl, whatsappUrl, sentViaEndpoint });
    setEnquiry({ contact: '', message: '' });
  };

  return (
    <footer className="bg-[#f3f6fb] border-t border-[#dde4f0] mt-6 no-print">
      {/* 5-Column Trust Value Props Strip (Moglix Style Pastel Band) */}
      <div className="border-b border-[#e2e8f2] bg-gradient-to-r from-[#fff4f5] via-[#f5f8ff] to-[#f1fbf6]">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-5">
          {TRUST_VALUE_PROPS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex flex-col items-center text-center px-2 group">
                <div className="w-11 h-11 rounded-full bg-white border border-[#f5c2c7] ring-4 ring-white/80 flex items-center justify-center text-[#d9232d] mb-2 shadow-xs group-hover:bg-[#d9232d] group-hover:text-white group-hover:border-[#d9232d] group-hover:scale-110 group-hover:-rotate-6 group-hover:ring-[#d9232d]/15 group-hover:shadow-md transition-all duration-200">
                  <Icon className="w-5 h-5" />
                </div>
                <h4 className="text-[13px] font-bold text-[#1e293b] group-hover:text-[#d9232d] transition-colors mb-1">
                  {item.title}
                </h4>
                <p className="text-[11.5px] text-[#526075] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Airy Pastel Footer Grid */}
      <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 lg:gap-7">
          {/* Brand Summary */}
          <div className="space-y-3">
            <SmartImage
              src="/assets/siddhi_logo.png"
              fallbackSrc="/assets/doc_images/image1.png"
              alt="Siddhi Kabel Corporation Pvt Ltd"
              className="h-9 w-auto object-contain"
            />
            <p className="text-[12px] text-[#6f6f6f] leading-relaxed">
              Siddhi Kabel Corporation Pvt Ltd is Bengaluru&apos;s authorized distributor for LAPP, Eaton, Partex,
              and Mennekes industrial electrical products.
            </p>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-[#0a7205] bg-[#f6fff5] border border-[#d6f5d4] px-2.5 py-1 rounded">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>GSTIN: {companyInfo?.gstin || '29AAKCS4821B1Z4'}</span>
            </div>
          </div>

          {/* Authorized Brands */}
          <div>
            <h5 className="text-[13.5px] font-bold text-[#3c3c3c] mb-3">Authorized Brands</h5>
            <ul className="space-y-2 text-[12px] text-[#6f6f6f]">
              {[
                { id: 'lapp', label: 'LAPP Cables & Glands' },
                { id: 'eaton', label: 'Eaton Switchgear & UPS' },
                { id: 'partex', label: 'Partex Marking Systems' },
                { id: 'mennekes', label: 'Mennekes CEE Plugs' },
                { id: 'allied', label: 'Allied Electricals' },
                { id: 'catalogue', label: 'All 6,000+ Products' }
              ].map((b) => (
                <li key={b.id}>
                  <button
                    type="button"
                    onClick={() => onSelectBrand?.(b.id)}
                    className="nav-underline-link hover:text-[#d9232d] cursor-pointer text-left transition-colors"
                  >
                    {b.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Categories & Support */}
          <div>
            <h5 className="text-[13.5px] font-bold text-[#3c3c3c] mb-3">Popular Categories</h5>
            <ul className="space-y-2 text-[12px] text-[#6f6f6f]">
              {[
                { b: 'lapp', c: 'power-and-control-cables', label: 'ÖLFLEX® Control Cables' },
                { b: 'lapp', c: 'data-communication-systems', label: 'UNITRONIC® Data Cables' },
                { b: 'lapp', c: 'cable-glands-and-nuts', label: 'SKINTOP® Cable Glands' },
                { b: 'eaton', c: 'mcb-mpcb-mccb', label: 'MCCB, MCB & Contactors' },
                { b: 'partex', c: 'cable-wire-markers', label: 'Wire & Cable Markers' },
                { b: 'mennekes', c: 'cee-plugs', label: 'CEE Industrial Plugs' }
              ].map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() =>
                      onSelectCategory ? onSelectCategory(item.b, item.c) : onSelectBrand?.(item.b)
                    }
                    className="nav-underline-link hover:text-[#d9232d] cursor-pointer text-left transition-colors"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Registered Office & Direct Sales */}
          <div className="space-y-2.5 text-[12px] text-[#6f6f6f]">
            <h5 className="text-[13.5px] font-bold text-[#3c3c3c] mb-2">Bengaluru Sales &amp; Hub</h5>
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#d9232d] shrink-0 mt-0.5" />
              <span className="leading-snug">{addressStr}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#0a7205] shrink-0" />
              <div>
                <a href={`tel:${primaryPhone}`} className="font-semibold text-[#3c3c3c] hover:text-[#d9232d]">
                  +91 {primaryPhone}
                </a>
                {' / '}
                <a href={`tel:${secondaryPhone}`} className="font-semibold text-[#3c3c3c] hover:text-[#d9232d]">
                  {secondaryPhone}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Mail className="w-4 h-4 text-[#086ac9] shrink-0 mt-0.5" />
              <div className="flex flex-col">
                <a href={`mailto:${primaryEmail}`} className="hover:text-[#d9232d]">
                  {primaryEmail}
                </a>
                <a href={`mailto:${secondaryEmail}`} className="hover:text-[#d9232d]">
                  {secondaryEmail}
                </a>
              </div>
            </div>
            <a
              href={`https://wa.me/91${primaryPhone}?text=${encodeURIComponent(
                'Hello Siddhi Kabel, I would like a quotation for industrial electrical products.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 inline-flex items-center gap-1.5 bg-[#0a7205] hover:bg-[#085c04] text-white font-semibold px-3 py-1.5 rounded-[4px] text-[12px]"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          {/* Quick Enquiry Box */}
          <div className="sm:col-span-2 md:col-span-3 lg:col-span-1 bg-white/90 p-3.5 rounded-[10px] border border-[#dfe6f2] shadow-2xs">
            <h5 className="text-[13.5px] font-bold text-[#1e293b] mb-2.5">Quick Enquiry</h5>
            {sentRecord ? (
              <div className="p-3 rounded-[6px] bg-[#f6fff5] border border-[#d6f5d4] text-[12px] text-[#0a7205] space-y-2">
                <div className="flex items-center gap-1.5 font-bold">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {sentRecord.sentViaEndpoint
                      ? `Sent to ${sentRecord.targetEmail}`
                      : `Email Ready for ${sentRecord.targetEmail}`}
                  </span>
                </div>
                <p className="text-[11px] text-[#1e293b] leading-snug">
                  {sentRecord.sentViaEndpoint
                    ? 'Your enquiry has been submitted to our sales team.'
                    : 'Your email client was opened with the enquiry details. You can also send via:'}
                </p>
                {!sentRecord.sentViaEndpoint && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    <a
                      href={sentRecord.mailtoUrl}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-[#bde8c5] text-[#0a7205] hover:bg-[#ecfdf3] text-[11px] font-semibold"
                    >
                      <Mail className="w-3 h-3" />
                      <span>Mail App</span>
                    </a>
                    <a
                      href={sentRecord.gmailUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-white border border-[#c8dcfb] text-[#086ac9] hover:bg-[#eff6ff] text-[11px] font-semibold"
                    >
                      <Mail className="w-3 h-3" />
                      <span>Gmail</span>
                    </a>
                    <a
                      href={sentRecord.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#0a7205] text-white hover:bg-[#085c04] text-[11px] font-semibold"
                    >
                      <MessageCircle className="w-3 h-3" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => setSentRecord(null)}
                  className="block text-[11px] underline font-semibold cursor-pointer pt-0.5"
                >
                  Send another
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-2">
                <input
                  type="text"
                  required
                  placeholder="Phone or Email"
                  value={enquiry.contact}
                  onChange={(e) => setEnquiry((prev) => ({ ...prev, contact: e.target.value }))}
                  className="w-full h-9 px-2.5 rounded-[4px] bg-[#efeff4] border border-transparent focus:bg-white focus:border-[#d9232d] text-[12px] text-[#3c3c3c] focus:outline-none"
                />
                <textarea
                  rows={2}
                  required
                  placeholder="Part No / Requirement..."
                  value={enquiry.message}
                  onChange={(e) => setEnquiry((prev) => ({ ...prev, message: e.target.value }))}
                  className="w-full p-2 rounded-[4px] bg-[#efeff4] border border-transparent focus:bg-white focus:border-[#d9232d] text-[12px] text-[#3c3c3c] focus:outline-none resize-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-shine w-full h-9 bg-[#d9232d] hover:bg-[#be1d26] disabled:opacity-60 text-white font-semibold rounded-[4px] text-[12px] flex items-center justify-center gap-1.5 shadow-sm hover:shadow-md transition-all active:scale-[0.98] cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Sending...' : 'Send Enquiry'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Legal & Copyright Bar */}
      <div className="border-t border-[#dde4f0] bg-gradient-to-r from-[#eaf0fa] via-[#f0f4fa] to-[#eaf0fa]">
        <div className="max-w-[1440px] mx-auto px-4 md:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11.5px] text-[#6f6f6f]">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={() => onSelectBrand?.('about')} className="hover:text-[#d9232d] cursor-pointer">
              About Siddhi Kabel
            </button>
            <span className="text-[#c4c4c4]">|</span>
            <button type="button" onClick={() => onSelectBrand?.('rfq')} className="hover:text-[#d9232d] cursor-pointer">
              Bulk RFQ
            </button>
            <span className="text-[#c4c4c4]">|</span>
            <span className="font-semibold text-[#3c3c3c]">ISO 9001:2015 Certified</span>
          </div>
          <div className="text-center sm:text-right">
            © {new Date().getFullYear()} Siddhi Kabel Corporation Pvt Ltd. Authorized Stockist: LAPP, EATON, PARTEX &amp;
            MENNEKES.
          </div>
        </div>
      </div>
    </footer>
  );
}
