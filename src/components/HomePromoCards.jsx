import React from 'react';
import { ArrowRight } from 'lucide-react';
import SmartImage from './SmartImage';

export default function HomePromoCards({ onExplore, onBuyNow, onOpenDashboard }) {
  const cards = [
    {
      id: 'industry-solutions',
      eyebrow: 'BUSINESS SEGMENT',
      eyebrowClass: 'uppercase tracking-[0.12em] text-blue-100/90',
      title: 'Solutions for Industry',
      description: 'Explore reliable electrical products for diverse business.',
      cta: 'EXPLORE',
      gradient: 'from-[#091529] via-[#10264a] to-[#1d4685]',
      overlay: 'bg-gradient-to-r from-[#091529]/95 via-[#0f2447]/80 to-[#1d4685]/45',
      ctaHover: 'group-hover:bg-white group-hover:text-[#0f2447]',
      img: '/assets/products/eaton_hero.png',
      imgClass: 'opacity-30 mix-blend-luminosity',
      onClick: onExplore
    },
    {
      id: 'wide-range',
      eyebrow: 'Products on Sale',
      eyebrowClass: 'text-emerald-100',
      title: 'Choose from wide range',
      description: 'Find your products and send RFQ with just few clicks.',
      cta: 'BUY NOW',
      gradient: 'from-[#0e4a23] via-[#167338] to-[#22a04f]',
      overlay: 'bg-gradient-to-r from-[#0c3f1e]/92 via-[#156d35]/78 to-[#22a04f]/45',
      ctaHover: 'group-hover:bg-white group-hover:text-[#146532]',
      img: '/assets/products/mennekes_hero.png',
      imgClass: 'opacity-30 mix-blend-luminosity',
      onClick: onBuyNow
    },
    {
      id: 'manage-account',
      eyebrow: 'DASHBOARD & REPORTS',
      eyebrowClass: 'uppercase tracking-[0.12em] text-blue-100',
      title: 'Manage Your Account',
      description: 'Access orders, account information and business reports.',
      cta: 'GO TO DASHBOARD',
      gradient: 'from-[#1d4ed8] via-[#2563eb] to-[#1e40af]',
      overlay: 'bg-gradient-to-r from-[#1e3a8a]/92 via-[#2563eb]/78 to-[#1d4ed8]/45',
      ctaHover: 'group-hover:bg-white group-hover:text-[#1d4ed8]',
      img: '/assets/products/lapp_hero.png',
      imgClass: 'opacity-28 mix-blend-luminosity',
      onClick: onOpenDashboard
    }
  ];

  return (
    <section className="max-w-[1440px] mx-auto w-full px-3 md:px-5 pt-2">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={card.onClick}
            className={`relative rounded-2xl overflow-hidden bg-gradient-to-br ${card.gradient} p-5 sm:p-6 min-h-[168px] sm:min-h-[180px] flex flex-col justify-between text-left text-white shadow-[0_10px_28px_-12px_rgba(15,23,42,0.35)] hover:shadow-[0_16px_36px_-12px_rgba(15,23,42,0.45)] hover:-translate-y-0.5 transition-all duration-300 group cursor-pointer`}
          >
            {/* Subtle Local Product Backdrop */}
            <div className="pointer-events-none absolute -right-4 top-2 bottom-2 w-[58%] flex items-center justify-end overflow-hidden">
              <SmartImage
                src={card.img}
                alt=""
                loading="lazy"
                className={`h-full w-full object-contain object-right transition-transform duration-500 group-hover:scale-105 ${card.imgClass}`}
              />
            </div>

            {/* Smooth Directional Contrast Overlay */}
            <div className={`pointer-events-none absolute inset-0 ${card.overlay}`} />

            <div className="relative z-10 space-y-1.5 min-w-0 w-full">
              <div className={`text-[10.5px] sm:text-[11px] font-bold ${card.eyebrowClass}`}>
                {card.eyebrow}
              </div>
              <h2 className="text-[20px] md:text-[18px] lg:text-[21px] xl:text-[24px] font-extrabold leading-[1.18] tracking-tight text-white whitespace-nowrap truncate">
                {card.title}
              </h2>
              <p className="text-[12.5px] text-white/85 leading-snug max-w-[290px]">
                {card.description}
              </p>
            </div>

            <div className="relative z-10 pt-4">
              <span
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/50 bg-white/5 text-[11px] font-bold uppercase tracking-wider text-white transition-all duration-200 ${card.ctaHover}`}
              >
                <span>{card.cta}</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
