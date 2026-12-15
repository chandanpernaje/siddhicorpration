import React from 'react';
import { ArrowRight, Cable, Plug, Shield, Tag, ToggleRight } from 'lucide-react';
import useReveal from '../hooks/useReveal';

const CATEGORY_LINKS = [
  {
    id: 'cables',
    title: 'Cables',
    subtitle: 'ÖLFLEX® Power, Control & Instrumentation',
    icon: Cable,
    iconBoxClass: 'bg-[#fff0e6] text-[#d9480f]',
    brandId: 'lapp'
  },
  {
    id: 'switchgear',
    title: 'Switchgear',
    subtitle: 'MCCB, ACB, VCB & Fuses',
    icon: Shield,
    iconBoxClass: 'bg-[#eaf2ff] text-[#2563eb]',
    brandId: 'eaton'
  },
  {
    id: 'contactors',
    title: 'Contactors',
    subtitle: 'DILM Starters & Relays',
    icon: ToggleRight,
    iconBoxClass: 'bg-[#e8f2ff] text-[#0284c7]',
    brandId: 'eaton',
    categoryId: 'contactors'
  },
  {
    id: 'markers',
    title: 'Markers',
    subtitle: 'Partex Wire & Cable ID',
    icon: Tag,
    iconBoxClass: 'bg-[#ffeef0] text-[#e11d48]',
    brandId: 'partex'
  },
  {
    id: 'plugs',
    title: 'Plugs',
    subtitle: 'Mennekes CEE & AMAXX',
    icon: Plug,
    iconBoxClass: 'bg-[#ffecee] text-[#d9232d]',
    brandId: 'mennekes'
  }
];

export default function ShopByCategory({ onSelectBrand, onSelectCategory }) {
  const [revealRef, revealed] = useReveal();

  return (
    <div
      ref={revealRef}
      className={`max-w-[1440px] mx-auto w-full px-3 md:px-5 pt-2 reveal-section ${revealed ? 'is-revealed' : ''}`}
    >
      <section className="rounded-[12px] bg-white border border-[#e5eaf2] shadow-2xs p-4 sm:p-5 space-y-3.5">
        <div>
          <h2 className="text-[17px] sm:text-[18px] font-bold text-[#0f172a] leading-tight">
            Shop by Category
          </h2>
          <p className="text-[12.5px] sm:text-[13px] text-[#64748b] mt-0.5">
            Jump straight to industrial cables, switchgear, marking &amp; power connectors
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
          {CATEGORY_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                title={`${item.title} — ${item.subtitle}`}
                onClick={() => {
                  if (item.categoryId && onSelectCategory) {
                    onSelectCategory(item.brandId, item.categoryId);
                  } else if (onSelectBrand) {
                    onSelectBrand(item.brandId);
                  }
                }}
                className="group w-full rounded-[10px] bg-[#f8fafc] hover:bg-white border border-[#e9eef5] hover:border-[#f3b4b8] px-3 py-3 flex items-center justify-between gap-2.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_20px_-6px_rgba(15,23,42,0.12)] cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span
                    className={`w-10 h-10 rounded-[8px] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${item.iconBoxClass}`}
                  >
                    <Icon className="w-5 h-5" strokeWidth={1.8} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[13.5px] font-bold text-[#0f172a] group-hover:text-[#b91c1c] leading-snug truncate transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-[11.5px] text-[#64748b] leading-snug truncate mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#94a3b8] group-hover:text-[#b91c1c] group-hover:translate-x-0.5 transition-all duration-200 shrink-0" />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
