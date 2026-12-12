import React from 'react';
import SmartImage from './SmartImage';
import useReveal from '../hooks/useReveal';

const CATEGORY_TILES = [
  {
    id: 'cables',
    title: 'Power & Control Cables',
    subtitle: 'ÖLFLEX® Classic, SY & CY',
    img: '/assets/products/hd_lapp_1.png',
    brandId: 'lapp',
    categoryId: 'power-and-control-cables'
  },
  {
    id: 'data',
    title: 'Data & Bus Cables',
    subtitle: 'UNITRONIC® LiYY & LiYCY',
    img: '/assets/products/hd_lapp_2.png',
    brandId: 'lapp',
    categoryId: 'data-communication-systems'
  },
  {
    id: 'glands',
    title: 'Cable Glands & Conduits',
    subtitle: 'SKINTOP® & SILVYN® Systems',
    img: '/assets/products/hd_lapp_3.png',
    brandId: 'lapp',
    categoryId: 'cable-glands-and-nuts'
  },
  {
    id: 'switchgear',
    title: 'Circuit Breakers & UPS',
    subtitle: 'Eaton MCCB, ACB & VCB',
    img: '/assets/products/eaton_2.png',
    brandId: 'eaton',
    categoryId: 'mcb-mpcb-mccb'
  },
  {
    id: 'contactors',
    title: 'Contactors & Fuses',
    subtitle: 'DILM Starters & Bussmann®',
    img: '/assets/products/eaton_1.png',
    brandId: 'eaton',
    categoryId: 'contactors'
  },
  {
    id: 'markers',
    title: 'Wire & Cable Markers',
    subtitle: 'Partex Markers & Printers',
    img: '/assets/products/partex_2.png',
    brandId: 'partex',
    categoryId: 'cable-wire-markers'
  },
  {
    id: 'plugs',
    title: 'CEE Plugs & Sockets',
    subtitle: 'Mennekes IP44 / IP67',
    img: '/assets/products/mennekes_2.png',
    brandId: 'mennekes',
    categoryId: 'cee-plugs'
  },
  {
    id: 'allied',
    title: 'Armoured & Earthing',
    subtitle: 'LT/HT Cables & VDE Tools',
    img: '/assets/products/allied_armoured_cables.png',
    brandId: 'allied',
    categoryId: 'armoured-cables'
  }
];

export default function ShopByCategory({ onSelectBrand, onSelectCategory, onViewAllProducts }) {
  const [revealRef, revealed] = useReveal();

  return (
    <div
      ref={revealRef}
      className={`max-w-[1440px] mx-auto w-full px-3 md:px-5 pt-2 reveal-section ${revealed ? 'is-revealed' : ''}`}
    >
      <section className="ecom-section relative overflow-hidden p-4 md:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#efeff4]">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-1.5 h-6 rounded-full bg-gradient-to-b from-[#d9232d] to-[#f97316] shrink-0" />
            <div>
              <h2 className="text-[16px] sm:text-[18px] font-bold uppercase tracking-wide text-[#3c3c3c]">
                SHOP BY CATEGORY
              </h2>
              <p className="text-[12px] text-[#6f6f6f] mt-0.5">
                Genuine industrial cables, switchgear, wire identification &amp; industrial connectors
              </p>
            </div>
          </div>
          {onViewAllProducts && (
            <button
              type="button"
              onClick={onViewAllProducts}
              className="btn-shine px-4 py-1.5 rounded-[4px] bg-[#fae0e1] hover:bg-[#d9232d] text-[#d9232d] hover:text-white text-[12px] font-bold uppercase transition-colors shrink-0 cursor-pointer"
            >
              VIEW ALL
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2.5 sm:gap-3">
          {CATEGORY_TILES.map((tile) => (
            <button
              key={tile.id}
              type="button"
              onClick={() => {
                if (tile.categoryId && onSelectCategory) {
                  onSelectCategory(tile.brandId, tile.categoryId);
                } else if (onSelectBrand) {
                  onSelectBrand(tile.brandId);
                }
              }}
              className="ecom-card p-3 flex flex-col items-center text-center group cursor-pointer relative overflow-hidden"
            >
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center mb-2 rounded-full bg-[radial-gradient(circle_at_center,#f1f5f9_0%,#ffffff_75%)] group-hover:bg-[radial-gradient(circle_at_center,#fff1f2_0%,#ffffff_75%)] p-2 transition-colors">
                <span className="spin-orbital-hover pointer-events-none absolute inset-0 rounded-full border border-dashed border-slate-300/70 group-hover:border-[#d9232d]/50" />
                <SmartImage
                  src={tile.img}
                  alt={tile.title}
                  loading="lazy"
                  className="relative z-10 max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3"
                />
              </div>
              <h3 className="text-[12px] sm:text-[12.5px] font-semibold text-[#3c3c3c] group-hover:text-[#d9232d] leading-snug line-clamp-2 transition-colors">
                {tile.title}
              </h3>
              <p className="text-[10.5px] text-[#6f6f6f] mt-0.5 line-clamp-1">{tile.subtitle}</p>
              <span className="pointer-events-none absolute left-4 right-4 bottom-0 h-[2px] rounded-full bg-[#d9232d] scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-center" />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
