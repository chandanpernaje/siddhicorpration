import React from 'react';
import {
  Cable,
  ShieldCheck,
  ToggleRight,
  Tag,
  Plug,
  Network,
  Wrench,
  Layers,
  ArrowRight
} from 'lucide-react';

const CATEGORY_TILES = [
  {
    id: 'cables',
    title: 'Power & Control Cables',
    subtitle: 'ÖLFLEX® Classic, SY, CY & 100 I',
    icon: Cable,
    brandId: 'lapp',
    categoryId: 'power-and-control-cables',
    accent: 'text-[#FF5900] bg-orange-50 border-orange-200',
    hoverBorder: 'hover:border-[#FF5900]/50'
  },
  {
    id: 'data',
    title: 'Data & Bus Cables',
    subtitle: 'UNITRONIC® LiYY, LiYCY & TP',
    icon: Network,
    brandId: 'lapp',
    categoryId: 'data-communication-systems',
    accent: 'text-amber-700 bg-amber-50 border-amber-200',
    hoverBorder: 'hover:border-amber-500/50'
  },
  {
    id: 'glands',
    title: 'Cable Glands & Conduits',
    subtitle: 'SKINTOP® & SILVYN® Systems',
    icon: Layers,
    brandId: 'lapp',
    categoryId: 'cable-glands-and-nuts',
    accent: 'text-orange-700 bg-orange-50 border-orange-200',
    hoverBorder: 'hover:border-orange-500/50'
  },
  {
    id: 'switchgear',
    title: 'Switchgear & Breakers',
    subtitle: 'MCCB, MPCB, ACB, VCB & UPS',
    icon: ShieldCheck,
    brandId: 'eaton',
    categoryId: 'mcb-mpcb-mccb',
    accent: 'text-[#0065B3] bg-blue-50 border-blue-200',
    hoverBorder: 'hover:border-[#0065B3]/50'
  },
  {
    id: 'contactors',
    title: 'Contactors & Fuses',
    subtitle: 'DILM Starters & Bussmann®',
    icon: ToggleRight,
    brandId: 'eaton',
    categoryId: 'contactors',
    accent: 'text-sky-700 bg-sky-50 border-sky-200',
    hoverBorder: 'hover:border-sky-600/50'
  },
  {
    id: 'markers',
    title: 'Wire & Cable Markers',
    subtitle: 'Partex Markers, Ties & Printers',
    icon: Tag,
    brandId: 'partex',
    categoryId: 'cable-wire-markers',
    accent: 'text-slate-800 bg-slate-100 border-slate-300',
    hoverBorder: 'hover:border-slate-500/60'
  },
  {
    id: 'plugs',
    title: 'CEE Plugs & Sockets',
    subtitle: 'Mennekes IP44/IP67 & AMAXX®',
    icon: Plug,
    brandId: 'mennekes',
    categoryId: 'cee-plugs',
    accent: 'text-[#D71920] bg-rose-50 border-rose-200',
    hoverBorder: 'hover:border-[#D71920]/50'
  },
  {
    id: 'allied',
    title: 'Armoured & Earthing',
    subtitle: 'LT/HT Cables, Earthing & VDE Tools',
    icon: Wrench,
    brandId: 'allied',
    categoryId: 'armoured-cables',
    accent: 'text-[#7E22CE] bg-purple-50 border-purple-200',
    hoverBorder: 'hover:border-[#7E22CE]/50'
  }
];

export default function ShopByCategory({ onSelectBrand, onSelectCategory, onViewAllProducts }) {
  return (
    <div className="max-w-[1440px] mx-auto w-full px-3 sm:px-6 md:px-8 pt-1.5 pb-1">
      <section className="bg-white rounded-xl border border-slate-200/90 shadow-2xs p-3.5 sm:p-4 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-black text-slate-950 tracking-tight">
              Shop Electricals by Category
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-500">
              Jump directly to industrial cables, switchgear, wire marking, CEE connectors &amp; earthing
            </p>
          </div>
          {onViewAllProducts && (
            <button
              type="button"
              onClick={onViewAllProducts}
              className="text-xs font-bold text-[#C9252C] hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <span>Browse All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {CATEGORY_TILES.map((tile) => {
            const Icon = tile.icon;
            return (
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
                className={`bg-[#FAF9F7] hover:bg-white border border-slate-200/90 ${tile.hoverBorder} rounded-xl p-2.5 sm:p-3 text-left flex items-center justify-between gap-2.5 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer group`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${tile.accent}`}
                  >
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs sm:text-[13px] font-extrabold text-slate-900 group-hover:text-[#C9252C] transition-colors truncate">
                      {tile.title}
                    </h4>
                    <p className="text-[10px] sm:text-[11px] text-slate-500 truncate mt-0.5">{tile.subtitle}</p>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-[#C9252C] group-hover:translate-x-0.5 transition-all shrink-0 hidden sm:block" />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
