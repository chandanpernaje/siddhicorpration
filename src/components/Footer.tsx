import React, { useState } from 'react';
import {
  Award,
  ShieldCheck,
  ArrowRight,
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { AppView, BrandId } from '../types/catalog';
import { BRANDS, BRAND_ORDER } from '../data/brands';
import { SiddhiLogo, BrandLogoMark } from './BrandLogos';

interface FooterProps {
  onNavigate: (view: AppView) => void;
  onQuickEnquiry: (contact: string, requirement: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onQuickEnquiry }) => {
  const [contact, setContact] = useState('');
  const [requirement, setRequirement] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.trim() || !requirement.trim()) return;
    onQuickEnquiry(contact.trim(), requirement.trim());
    setContact('');
    setRequirement('');
    setSent(true);
    setTimeout(() => setSent(false), 4500);
  };

  return (
    <footer className="w-full bg-[#1A202C] text-slate-300 text-xs border-t-4 border-[#C9252C] no-print">
      <div className="w-full px-3 sm:px-6 md:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 items-start">
          {/* Column 1: Company Info */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'home' })}
                className="bg-white p-2 rounded-md shadow-md inline-block cursor-pointer"
              >
                <SiddhiLogo variant="footer" className="h-10 sm:h-11 w-auto" />
              </button>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Siddhi Kabel Corporation Private Limited supplies world-leading electrical cables,
              switchgears, plugs, and safety equipment. Trusted partner for major industrial
              manufacturing, automation, panel builders, and infrastructure projects across India.
            </p>
            <div className="flex items-center gap-3 pt-1 flex-wrap text-[11px] font-semibold">
              <span className="text-amber-300 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-400" />
                33+ Years Engineering Trust
              </span>
              <span className="text-slate-600">·</span>
              <span className="text-emerald-300 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                100% Genuine OEM
              </span>
            </div>
          </div>

          {/* Column 2: Authorised Dealerships */}
          <div className="lg:col-span-3 space-y-2">
            <div className="flex items-center justify-between border-b border-slate-700/80 pb-1.5">
              <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">
                Authorised Dealerships
              </h4>
              <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                Direct OEM Stockist
              </span>
            </div>
            <div className="space-y-1 pt-1">
              {BRAND_ORDER.map((brandId: BrandId) => {
                const brand = BRANDS[brandId];
                return (
                  <button
                    key={brandId}
                    type="button"
                    onClick={() => onNavigate({ page: 'brand', brandId })}
                    className="w-full text-left group cursor-pointer transition-colors duration-150 flex items-center justify-between py-1.5 px-1.5 rounded hover:bg-slate-800/80 border border-transparent hover:border-slate-700/50"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="h-5 flex items-center shrink-0">
                        {brandId === 'allied' ? (
                          <BrandLogoMark brand="allied" variant="footer" className="h-4.5 w-auto" />
                        ) : (
                          <div className="bg-white px-2 py-0.5 rounded flex items-center">
                            <BrandLogoMark brand={brandId} className="h-4 w-auto" />
                          </div>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 group-hover:text-slate-200 transition-colors truncate">
                        — {brand.shortTagline}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all shrink-0 ml-1.5" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Column 3: Registered Office & Hub */}
          <div className="lg:col-span-3 space-y-3">
            <div>
              <h4 className="text-xs font-extrabold text-white uppercase tracking-wider border-b border-slate-700 pb-2 mb-3">
                Registered Office &amp; Hub
              </h4>
              <div className="space-y-2 text-xs text-slate-400">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#C9252C] shrink-0 mt-0.5" />
                  <p className="leading-snug">
                    1st block, Siddhi, No 3, 1st Main Rd, Banashankari 3rd Stage, Bengaluru,
                    Karnataka 560085
                  </p>
                </div>
                <div className="flex items-center gap-2 text-[11px] font-mono text-slate-300 bg-white/5 px-2.5 py-1.5 rounded border border-slate-700/80">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>GSTIN: 29AAKCS4821B1Z4</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div className="space-x-2">
                    <a href="tel:+919886058511" className="hover:text-white font-mono font-semibold">
                      +91 9886058511
                    </a>
                    <span>/</span>
                    <a href="tel:+919620000947" className="hover:text-white font-mono font-semibold">
                      9620000947
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Mail className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                  <div className="flex flex-col text-[11px]">
                    <a href="mailto:sales@siddhikabel.com" className="hover:text-white">
                      sales@siddhikabel.com
                    </a>
                    <a href="mailto:enquiry@siddhikabel.com" className="hover:text-white">
                      enquiry@siddhikabel.com
                    </a>
                  </div>
                </div>
                <a
                  href="https://wa.me/919886058511?text=Hello%20Siddhi%20Kabel%2C%20I%20would%20like%20a%20quotation%20for%20industrial%20electrical%20products."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3.5 py-2 rounded-lg text-xs transition-colors mt-1"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Sales Desk</span>
                </a>
              </div>
            </div>
          </div>

          {/* Column 4: Quick Enquiry */}
          <div className="lg:col-span-2 space-y-2.5">
            <h4 className="text-xs font-extrabold text-white uppercase tracking-wider border-b border-slate-700 pb-2">
              Quick Enquiry
            </h4>
            {sent ? (
              <div className="rounded-lg bg-emerald-950/60 border border-emerald-700/60 p-3 text-emerald-200 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Enquiry Logged</span>
                </div>
                <p className="text-[11px] leading-snug">
                  Our Bengaluru sales desk will respond with pricing and Ex-Stock availability shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-2">
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Phone or Email"
                  className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#C9252C]"
                />
                <textarea
                  rows={2}
                  required
                  value={requirement}
                  onChange={(e) => setRequirement(e.target.value)}
                  placeholder="Part No / Requirement..."
                  className="w-full rounded-lg bg-slate-900 border border-slate-700 px-2.5 py-1.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#C9252C] resize-none"
                />
                <button
                  type="submit"
                  className="w-full bg-[#C9252C] hover:bg-[#A31B21] text-white font-bold py-1.5 px-3 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Enquiry</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="bg-[#12161F] py-3.5 px-3 sm:px-6 md:px-8 border-t border-slate-800 text-[11px] text-slate-500">
        <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <p>
            © 2026 Siddhi Kabel Corporation Pvt Ltd. All rights reserved. Authorised Stockist for
            LAPP, EATON, PARTEX &amp; MENNEKES.
          </p>
          <div className="flex items-center gap-4 text-slate-400 text-[11px]">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'help' })}
              className="hover:underline cursor-pointer"
            >
              Commercial Terms
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'about' })}
              className="hover:underline cursor-pointer"
            >
              ISO 9001:2015 Certified
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => onNavigate({ page: 'track-order' })}
              className="hover:underline cursor-pointer"
            >
              Track Dispatch
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
