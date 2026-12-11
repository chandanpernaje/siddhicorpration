import React, { useState } from 'react';
import { ChevronDown, Phone, Mail, MessageCircle, ArrowLeft } from 'lucide-react';
import { AppView } from '../types/catalog';

interface HelpCenterPageProps {
  onNavigate: (view: AppView) => void;
}

const FAQS = [
  {
    q: 'How does MOQ and ± 5% Length Variation work for cables?',
    a: 'Multi-core and single-core industrial cables from LAPP and Allied are dispatched in standard coils (100 m U100 boxes) or custom-cut drum lengths. Standard industrial cutting tolerance is ± 5% on drum orders; final tax invoice quantity reflects actual dispatched length.',
  },
  {
    q: 'What is the difference between Ex-Stock and Air Freight lead times?',
    a: 'Items marked Ex-Stock are available in our Banashankari, Bengaluru warehouse for dispatch within 24–48 working hours. Specialized German-import LAPP, Mennekes, or Partex SKUs can be expedited via Priority Air Freight (typically 2–4 weeks) by checking the Air Freight column directly in your Quotation Sheet.',
  },
  {
    q: 'How are List Prices (LP), B2B Discounts, and GST calculated?',
    a: 'Every product displays the official OEM List Price (LP) alongside your standard corporate discount percentage. All electrical cables, switchgears, plugs, and marking accessories attract 18% GST (IGST for inter-state or 9% CGST + 9% SGST for Karnataka), automatically calculated and rounded to the nearest rupee in the Quotation Sheet.',
  },
  {
    q: 'Can we create quotation revisions for internal PO approvals?',
    a: 'Yes. Inside the Quotation Sheet, click "+ Rev 1" (or subsequent revision numbers) to archive the current snapshot and edit quantities, discounts, or air freight options cleanly. You can restore any prior revision at any time.',
  },
  {
    q: 'Do supplies include OEM Test Certificates and Guarantee Certificates?',
    a: 'All LAPP, EATON, PARTEX, and MENNEKES orders are 100% genuine factory-origin supplies. Routine test reports, VDE/UL conformity declarations, and batch conformance certificates are furnished upon request against confirmed Purchase Orders.',
  },
];

export const HelpCenterPage: React.FC<HelpCenterPageProps> = ({ onNavigate }) => {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <div className="w-full bg-[#FAF8F5] min-h-screen py-8 px-4 sm:px-6 md:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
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
            B2B Procurement Help Center &amp; Commercial Terms
          </h1>
          <p className="text-xs text-slate-600 mt-1">
            Answers on pricing, GST invoicing, cut-length tolerance, air freight imports, and OEM documentation.
          </p>
        </div>

        <div className="bg-white border border-[#E5E0D8] rounded-xl divide-y divide-slate-200 overflow-hidden">
          {FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={faq.q}>
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left hover:bg-slate-50 cursor-pointer"
                >
                  <span className="text-sm font-bold text-slate-900">{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs text-slate-600 leading-relaxed">{faq.a}</div>
                )}
              </div>
            );
          })}
        </div>

        <div className="bg-[#102A43] text-white rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-base font-extrabold">Need Engineering Selection Assistance?</h2>
            <p className="text-xs text-slate-300">
              Mon–Fri: 9:30 am to 6:30 pm · Sat: 9:30 am to 5:00 pm (IST)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
            <a
              href="tel:+919886058511"
              className="inline-flex items-center gap-1.5 bg-white text-slate-900 px-3.5 py-2 rounded-lg"
            >
              <Phone className="w-3.5 h-3.5 text-[#C9252C]" />
              <span>+91 9886058511</span>
            </a>
            <a
              href="mailto:sales@siddhikabel.com"
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 px-3.5 py-2 rounded-lg"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>sales@siddhikabel.com</span>
            </a>
            <a
              href="https://wa.me/919886058511"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-lg"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
