import { resolveColorImage } from '../data/lappTechnicalData';
import { normalizeSearchStr, tokenMatch } from './formatters';

export const BRAND_META = {
  lapp: {
    id: 'lapp',
    makeName: 'Lapp',
    title: 'LAPP INDIA',
    shortName: 'LAPP',
    logoImg: '/assets/logos/lapp_clean.png',
    originalLogoImg: '/assets/logos/lapp_original.png',
    primaryColor: '#FF5900',
    accentBg: 'bg-[#FF5900]',
    accentText: 'text-[#FF5900]',
    accentLight: 'bg-orange-50/80',
    accentBorder: 'border-orange-200',
    cardBorderHover: 'hover:border-[#FF5900]/70',
    tagline: 'Cables, Glands, Conduits & Connectivity Systems',
    catalogPdfName: 'LAPP Comprehensive Price List & Technical Catalog 2026-27'
  },
  eaton: {
    id: 'eaton',
    makeName: 'Eaton',
    title: 'EATON CORPORATION',
    shortName: 'EATON',
    logoImg: '/assets/logos/eaton_clean.png',
    originalLogoImg: '/assets/logos/eaton_clean.png',
    primaryColor: '#0065B3',
    accentBg: 'bg-[#0065B3]',
    accentText: 'text-[#0065B3]',
    accentLight: 'bg-blue-50/80',
    accentBorder: 'border-blue-200',
    cardBorderHover: 'hover:border-[#0065B3]/70',
    tagline: 'Switchgear, Contactors, Bussmann® Fuses & UPS',
    catalogPdfName: 'EATON Power Distribution & Switchgear Master Catalog 2026-27'
  },
  partex: {
    id: 'partex',
    makeName: 'Partex',
    title: 'PARTEX MARKING SYSTEMS',
    shortName: 'PARTEX',
    logoImg: '/assets/logos/partex_clean.png',
    originalLogoImg: '/assets/logos/partex_clean.png',
    primaryColor: '#334155',
    accentBg: 'bg-slate-700',
    accentText: 'text-slate-800',
    accentLight: 'bg-slate-100',
    accentBorder: 'border-slate-300',
    cardBorderHover: 'hover:border-slate-500',
    tagline: 'Wire & Cable Markers, Printers, Ties & Heat Shrink',
    catalogPdfName: 'PARTEX Industrial Wire & Cable Marking Systems Technical Guide'
  },
  mennekes: {
    id: 'mennekes',
    makeName: 'Mennekes',
    title: 'MENNEKES ELEKTROTECHNIK',
    shortName: 'MENNEKES',
    logoImg: '/assets/logos/mennekes_clean.png',
    originalLogoImg: '/assets/logos/mennekes_clean.png',
    primaryColor: '#D71920',
    accentBg: 'bg-[#D71920]',
    accentText: 'text-[#D71920]',
    accentLight: 'bg-rose-50/80',
    accentBorder: 'border-rose-200',
    cardBorderHover: 'hover:border-[#D71920]/70',
    tagline: 'CEE Industrial Plugs, Sockets & AMAXX® Boards',
    catalogPdfName: 'MENNEKES CEE Plugs, Receptacles & AMAXX Catalog 2026-27'
  },
  allied: {
    id: 'allied',
    makeName: 'Allied Products',
    title: 'SIDDHI ALLIED PRODUCTS & SERVICES',
    shortName: 'ALLIED',
    logoImg: '/assets/logos/allied_clean.png',
    originalLogoImg: '/assets/logos/allied_clean.png',
    primaryColor: '#7E22CE',
    accentBg: 'bg-[#7E22CE]',
    accentText: 'text-[#7E22CE]',
    accentLight: 'bg-purple-50/80',
    accentBorder: 'border-purple-200',
    cardBorderHover: 'hover:border-[#7E22CE]/70',
    tagline: 'LT/HT Armoured Cables, Earthing, VDE Tools & LEDs',
    catalogPdfName: 'Siddhi Kabel Allied Products & Infrastructure Specifications'
  }
};

export function resolveBrandId(makeName = '') {
  const lower = String(makeName || '').toLowerCase();
  if (lower.includes('lapp')) return 'lapp';
  if (lower.includes('eaton')) return 'eaton';
  if (lower.includes('partex')) return 'partex';
  if (lower.includes('mennekes')) return 'mennekes';
  if (lower.includes('allied') || lower.includes('siddhi')) return 'allied';
  return 'lapp';
}

export function resolveProductImage(item, selectedColour) {
  if (!item) return '/assets/products/lapp_1.png';
  const colorImg = resolveColorImage(item, selectedColour);
  if (colorImg) return colorImg;

  const upperDesc = `${item.productGroup || ''} ${item.title || ''}`.toUpperCase();
  const upperColour = String(selectedColour || item.colour || '').toUpperCase();
  const noSpace = upperDesc.replace(/\s+/g, '');

  if (noSpace.includes('100I')) return '/assets/products/100I.webp';
  if (noSpace.includes('CLASSIC110SY')) return '/assets/products/lapp_classic_110_sy_reference.png';
  if (noSpace.includes('CLASSIC110CY')) return '/assets/products/lapp_classic_110_cy_reference.png';
  if (upperDesc.includes('LIYCY') && upperDesc.includes('TP')) return '/assets/products/unitronic_liycy_tp_reference.png';
  if (upperDesc.includes('LIYY') && upperDesc.includes('TP')) return '/assets/products/unitronic_liyy_tp_reference.png';
  if (upperDesc.includes('LIYCY')) return '/assets/products/unitronic_liycy_reference.png';
  if (upperDesc.includes('LIYY')) return '/assets/products/unitronic_liyy_reference.png';
  if (upperDesc.includes('SILVYN') && (upperColour === 'GY' || upperColour === 'GR' || upperColour === 'LGY' || upperColour.includes('GREY'))) {
    return '/assets/products/silvyn_rill_gy.png';
  }
  if (upperDesc.includes('SILVYN')) return '/assets/products/silvyn_rill_bk.png';

  const img = item.image || (Array.isArray(item.images) && item.images[0]) || '';
  if (img && !img.includes('unsplash.com')) return img;
  return '/assets/products/lapp_1.png';
}

export function isPriceOnRequest(item) {
  return Boolean(item?.priceOnRequest) || Number(item?.listPrice || 0) <= 0;
}

export function getNetPrice(item) {
  const lp = Number(item?.listPrice || 0);
  const disc = Number(item?.discount || 0);
  return lp * (1 - disc / 100);
}

export function extractCoreOption(item) {
  const raw = `${item?.core || ''} ${item?.title || ''}`;
  const pairMatch = raw.match(/(?:^|\s)(\d+\s*[Xx]\s*2)(?:\s|$)/);
  if ((item?.makeGroup || '').toLowerCase().includes('data') && pairMatch) {
    return `${pairMatch[1].replace(/\s+/g, '').toUpperCase()} Pair`;
  }
  const m = raw.match(/\b(\d+)\s*(?:G|x|Core|Pole)\b/i);
  if (m) {
    if (/pole/i.test(m[0])) return `${m[1]} Pole`;
    return `${parseInt(m[1], 10)} Core`;
  }
  return null;
}

export function extractCrossSectionOption(item) {
  const cs = String(item?.crossSection || '').trim();
  if (cs && cs.length <= 22) {
    if (/^\d+(?:[.,]\d+)?$/.test(cs)) return `${cs.replace(',', '.')} Sqmm`;
    return cs;
  }
  const m = String(item?.title || '').match(/\b\d+\s*[GX]\s*(\d+(?:[.,]\d+)?)/i);
  if (m) return `${m[1].replace(',', '.')} Sqmm`;
  return null;
}

export function extractSizeOptionLabel(item) {
  if (!item) return null;
  const makeLower = String(item.make || '').toLowerCase();
  if (makeLower === 'mennekes') {
    const sp = item.specs || {};
    if (sp.Ampere) return String(sp.Ampere).trim();
  }
  if (item.crossSection && String(item.crossSection).trim().length <= 22) {
    return String(item.crossSection).trim();
  }
  const t = String(item.title || '');
  const pgM = t.match(/\b(PG\s*[\d.,]+|M\s*\d+\s*[x×]\s*[\d.,]+)\b/i);
  if (pgM) return pgM[1].replace(/\s+/g, '').toUpperCase();
  const dimM = t.match(/\b(\d+(?:[.,]\d+)?\s*[x×]\s*\d+(?:[.,]\d+)?\s*mm)\b/i);
  if (dimM) return dimM[1].replace(/\s+/g, ' ');
  return null;
}

const COLOUR_NAME_MAP = {
  BK: 'Black',
  BLACK: 'Black',
  RD: 'Red',
  RED: 'Red',
  BN: 'Brown',
  BROWN: 'Brown',
  BU: 'Blue',
  BLUE: 'Blue',
  DBU: 'Dark Blue',
  GN: 'Green',
  GREEN: 'Green',
  GNYE: 'Yellow/Green',
  YE: 'Yellow',
  YL: 'Yellow',
  YELLOW: 'Yellow',
  OG: 'Orange',
  ORANGE: 'Orange',
  VT: 'Violet',
  VIOLET: 'Violet',
  PK: 'Pink',
  PINK: 'Pink',
  WH: 'White',
  WHITE: 'White',
  GY: 'Grey',
  GR: 'Grey',
  GREY: 'Grey',
  LGY: 'Light Grey',
  SGY: 'Silver Grey',
  TR: 'Transparent'
};

export function normalizeColourDisplay(rawColour = '') {
  const clean = String(rawColour || '').trim();
  if (!clean) return null;
  const upper = clean.toUpperCase();
  return COLOUR_NAME_MAP[upper] || clean;
}

export function getColourSwatchHex(rawColour = '') {
  const upper = String(rawColour || '').trim().toUpperCase();
  const map = {
    BK: '#1e293b',
    BLACK: '#1e293b',
    RD: '#dc2626',
    RED: '#dc2626',
    BN: '#78350f',
    BROWN: '#78350f',
    BU: '#2563eb',
    BLUE: '#2563eb',
    DBU: '#1e3a8a',
    'DARK BLUE': '#1e3a8a',
    GN: '#16a34a',
    GREEN: '#16a34a',
    GNYE: '#22c55e',
    'YELLOW/GREEN': '#22c55e',
    YE: '#eab308',
    YL: '#eab308',
    YELLOW: '#eab308',
    OG: '#f97316',
    ORANGE: '#f97316',
    VT: '#7c3aed',
    VIOLET: '#7c3aed',
    PK: '#ec4899',
    PINK: '#ec4899',
    WH: '#f8fafc',
    WHITE: '#f8fafc',
    GY: '#64748b',
    GR: '#64748b',
    GREY: '#64748b',
    'LIGHT GREY': '#cbd5e1',
    'SILVER GREY': '#94a3b8',
    LGY: '#cbd5e1',
    SGY: '#94a3b8',
    TRANSPARENT: '#e2e8f0',
    TR: '#e2e8f0'
  };
  return map[upper] || '#94a3b8';
}

export function matchesEnhancedQuery(product, query) {
  const norm = normalizeSearchStr(query);
  if (!norm) return true;
  if (product?.partNo && normalizeSearchStr(product.partNo).includes(norm)) return true;

  const tokens = norm.split(/\s+/).filter(Boolean);
  const specsStr = product?.specs
    ? Object.entries(product.specs)
        .map(([k, v]) => `${k} ${Array.isArray(v) ? v.join(' ') : v}`)
        .join(' ')
    : '';
  const featuresStr = Array.isArray(product?.features) ? product.features.join(' ') : '';
  const hay = normalizeSearchStr(
    [
      product?.partNo,
      product?.title,
      product?.subtitle,
      product?.description,
      product?.make,
      product?.makeGroup,
      product?.productGroup,
      product?.core,
      product?.crossSection,
      product?.colour,
      specsStr,
      featuresStr
    ]
      .filter(Boolean)
      .join(' ')
  );

  if (tokens.length <= 1) {
    return (
      [
        product?.title,
        product?.core,
        product?.subtitle,
        product?.productGroup,
        product?.make,
        product?.makeGroup,
        product?.colour,
        specsStr
      ].some((field) => (field ? tokenMatch(normalizeSearchStr(field), norm) : false)) ||
      hay.includes(norm)
    );
  }

  return tokens.every((tok) => tokenMatch(hay, tok) || hay.includes(tok));
}

export function scoreProductSearch(product, query) {
  const norm = normalizeSearchStr(query);
  if (!norm) return 0;
  const partNo = normalizeSearchStr(product?.partNo);
  const title = normalizeSearchStr(product?.title);
  const pg = normalizeSearchStr(product?.productGroup);
  const mg = normalizeSearchStr(product?.makeGroup);
  const make = normalizeSearchStr(product?.make);

  let score = 0;
  if (partNo === norm) score += 200;
  else if (partNo.startsWith(norm)) score += 120;
  else if (partNo.includes(norm)) score += 80;

  if (title.startsWith(norm)) score += 60;
  else if (title.includes(norm)) score += 40;

  if (pg.includes(norm)) score += 25;
  if (mg.includes(norm)) score += 20;
  if (make.includes(norm)) score += 15;

  const tokens = norm.split(/\s+/).filter(Boolean);
  for (const t of tokens) {
    if (partNo.includes(t)) score += 18;
    if (title.includes(t)) score += 12;
    if (pg.includes(t)) score += 8;
    if (mg.includes(t)) score += 6;
  }
  return score;
}

export function doesProductMatchCategory(product, brandId, categoryObj) {
  if (!categoryObj || categoryObj.id === 'all') return true;
  const targetName = (categoryObj.name || '').trim().toLowerCase();
  const targetId = (categoryObj.id || '').trim().toLowerCase();
  const mg = (product?.makeGroup || '').trim().toLowerCase();

  if (mg === targetName) return true;
  if (brandId === 'lapp') {
    if (targetId === 'power-and-control-cables' && mg.includes('power')) return true;
    if (targetId === 'data-communication-systems' && (mg.includes('data') || mg.includes('comm'))) return true;
    if (targetId === 'cable-glands-and-nuts' && (mg.includes('gland') || mg.includes('nut'))) return true;
    if (targetId === 'cable-protective' && (mg.includes('protect') || mg.includes('conduit'))) return true;
    if (targetId === 'cabinet-single-core' && (mg.includes('cabinet') || mg.includes('single'))) return true;
    if (targetId === 'domestic-housing-wire' && (mg.includes('domestic') || mg.includes('housing') || mg.includes('infra'))) {
      return true;
    }
  }
  if (brandId === 'allied') {
    if (targetId === 'repair-tools' && (mg.includes('tool') || mg.includes('crimper'))) return true;
    if (targetId === 'office-lighting' && mg.includes('lighting')) return true;
    if (targetId === 'armoured-cables' && mg.includes('armoured')) return true;
    if (targetId === 'earthing-kits' && mg.includes('earthing')) return true;
  }
  if (brandId === 'mennekes') {
    if (targetId === 'amaxx-boards' && mg.includes('amaxx')) return true;
    if (targetId === 'cee-plugs') return mg === 'cee plugs';
  }
  if (targetName && targetId !== 'cee-plugs' && mg.includes(targetName)) return true;
  return false;
}

const GENERIC_CATEGORY_FALLBACKS = new Set([
  '/assets/products/lapp_1.png',
  '/assets/products/allied_1.png'
]);

const BRAND_DEFAULT_THUMBNAILS = {
  lapp: { expectedCatId: 'power-and-control-cables', path: '/assets/products/hd_lapp_1.png' },
  eaton: { expectedCatId: 'contactors', path: '/assets/products/eaton_1.png' },
  partex: { expectedCatId: 'marking-machines', path: '/assets/products/partex_1.png' },
  mennekes: { expectedCatId: 'cee-panel-receptacles', path: '/assets/products/mennekes_1.png' },
  allied: { expectedCatId: 'armoured-cables', path: '/assets/products/allied_armoured_cables.png' }
};

export function isStaleCategoryImage(brandId, categoryId, imgUrl) {
  const raw = String(imgUrl || '').trim();
  if (!raw || raw.includes('unsplash.com')) return true;
  if (GENERIC_CATEGORY_FALLBACKS.has(raw)) return true;
  const defaultEntry = BRAND_DEFAULT_THUMBNAILS[brandId];
  if (defaultEntry && raw === defaultEntry.path && categoryId && categoryId !== defaultEntry.expectedCatId) {
    return true;
  }
  return false;
}

export function getCategoryThumbnail(brandId, categoryId) {
  const map = {
    'power-and-control-cables': '/assets/products/hd_lapp_1.png',
    'data-communication-systems': '/assets/products/hd_lapp_2.png',
    'cable-glands-and-nuts': '/assets/products/hd_lapp_3.png',
    'cable-protective': '/assets/products/hd_lapp_4.png',
    'cabinet-single-core': '/assets/products/hd_lapp_5.png',
    'domestic-housing-wire': '/assets/products/hd_lapp_6.png',
    contactors: '/assets/products/eaton_1.png',
    'mcb-mpcb-mccb': '/assets/products/eaton_2.png',
    acb: '/assets/products/eaton_3.png',
    vcb: '/assets/products/eaton_4.png',
    'bussmann-fuse': '/assets/products/eaton_5.png',
    ups: '/assets/products/eaton_6.png',
    'marking-machines': '/assets/products/partex_1.png',
    'cable-wire-markers': '/assets/products/partex_2.png',
    'cable-ties': '/assets/products/partex_5.png',
    accessories: '/assets/products/partex_3.png',
    'customised-labels': '/assets/products/partex_4.png',
    'heat-shrink-tubes': '/assets/products/partex_6.png',
    'cee-panel-receptacles': '/assets/products/mennekes_1.png',
    'cee-plugs': '/assets/products/mennekes_2.png',
    'cee-connectors': '/assets/products/mennekes_3.png',
    'fused-switched-receptacles': '/assets/products/mennekes_4.png',
    'panel-inlets': '/assets/products/mennekes_5.png',
    'amaxx-boards': '/assets/products/mennekes_6.png',
    'armoured-cables': '/assets/products/allied_armoured_cables.png',
    'earthing-kits': '/assets/products/allied_earthing_kits.png',
    'repair-tools': '/assets/products/allied_repair_tools.png',
    'office-lighting': '/assets/products/allied_office_lighting.png'
  };
  if (map[categoryId]) return map[categoryId];
  if (brandId === 'eaton') return '/assets/products/eaton_1.png';
  if (brandId === 'partex') return '/assets/products/partex_1.png';
  if (brandId === 'mennekes') return '/assets/products/mennekes_1.png';
  if (brandId === 'allied') return '/assets/products/allied_armoured_cables.png';
  return '/assets/products/hd_lapp_1.png';
}

export function resolveCategoryImage(brandId, catOrId, explicitImg) {
  const categoryId = typeof catOrId === 'string' ? catOrId : catOrId?.id;
  const raw = typeof catOrId === 'object' && catOrId !== null
    ? (explicitImg !== undefined ? explicitImg : catOrId.image)
    : explicitImg;
  if (raw && !isStaleCategoryImage(brandId, categoryId, raw)) return raw;
  return getCategoryThumbnail(brandId, categoryId);
}
