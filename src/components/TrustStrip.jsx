import React from 'react';
import { ShieldCheck, Award, Zap, CheckCircle2 } from 'lucide-react';
import useReveal from '../hooks/useReveal';

export default function TrustStrip() {
  const [revealRef, revealed] = useReveal();
  const items = [
    {
      icon: ShieldCheck,
      title: '33+ Years Engineering Expertise',
      desc: 'End-to-end industrial electrical, automation & switchgear solutions.'
    },
    {
      icon: Award,
      title: 'Authorized Multi-Brand Stockist',
      desc: 'Direct OEM distributor for Lapp, Eaton, Partex & Mennekes.'
    },
    {
      icon: Zap,
      title: 'Ex-Stock & Fast Dispatch',
      desc: 'Extensive Bengaluru inventory with pan-India dispatch.'
    },
    {
      icon: CheckCircle2,
      title: '100% Genuine & GST Invoiced',
      desc: 'Authentic OEM products with full business GST tax credit.'
    }
  ];

  return (
    <div
      ref={revealRef}
      className={`max-w-[1440px] mx-auto w-full px-3 md:px-5 pt-2 reveal-section ${revealed ? 'is-revealed' : ''}`}
    >
      <div className="ecom-section relative overflow-hidden">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#efeff4]">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="card-sheen flex items-center gap-3 px-4 py-3 hover:bg-[#fff8f8] transition-all duration-200 group cursor-default"
              >
                <div className="w-10 h-10 rounded-full bg-[#f9f9fb] border border-[#e3e3e3] flex items-center justify-center shrink-0 text-[#d9232d] group-hover:bg-[#d9232d] group-hover:text-white group-hover:border-[#d9232d] group-hover:scale-110 group-hover:-rotate-6 group-hover:ring-4 group-hover:ring-[#d9232d]/15 group-hover:shadow-sm transition-all duration-200">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[12.5px] font-bold text-[#3c3c3c] group-hover:text-[#d9232d] transition-colors truncate">
                    {item.title}
                  </h3>
                  <p className="text-[11px] text-[#6f6f6f] leading-snug mt-0.5 line-clamp-2">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
