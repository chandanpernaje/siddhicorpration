import { BrandId, BrandInfo } from '../types/catalog';

export const BRANDS: Record<BrandId, BrandInfo> = {
  lapp: {
    id: 'lapp',
    name: 'LAPP',
    shortTagline: 'Cables & Accessories',
    fullTitle: 'LAPP Industrial Cables, Data Systems & Cable Glands',
    description:
      'German-engineered ÖLFLEX® power & control cables, UNITRONIC® shielded data cables, ETHERLINE® industrial Ethernet systems, and SKINTOP® IP68 cable glands stocked in Bengaluru for immediate cut-to-length dispatch.',
    origin: 'Stuttgart, Germany · LAPP India Manufacturing',
    partnershipNote: 'Authorised Stockist & Channel Partner — Direct OEM Supply',
    certifications: ['VDE Certified', 'UL / CSA Listed', 'CE & RoHS', 'IS 694 / IEC 60332-1'],
    subCategories: [
      'ÖLFLEX® Control & Power Cables',
      'ÖLFLEX® UNIPLUS Single Cores',
      'UNITRONIC® Data & Shielded Cables',
      'ETHERLINE® Industrial Ethernet',
      'SKINTOP® Cable Glands',
    ],
    accentColor: '#E86C00',
    surfaceTint: '#FFF7ED',
  },
  eaton: {
    id: 'eaton',
    name: 'EATON',
    shortTagline: 'Switchgears, Fuses & UPS',
    fullTitle: 'EATON Industrial Switchgear, Bussmann Fuses & Power Quality',
    description:
      'High-reliability electrical circuit protection, xPole DIN-rail MCBs, NZM moulded case circuit breakers, DILM motor control contactors, Bussmann high-speed HRC fuses, surge protection, and online industrial UPS systems.',
    origin: 'Dublin, Ireland · Global Power Management',
    partnershipNote: 'Authorised Industrial Switchgear & Bussmann Distributor',
    certifications: ['IEC 60898-1', 'IEC 60947-2', 'IEC 60269', 'CE & KEMA-KEUR'],
    subCategories: [
      'MCBs & Circuit Protection',
      'MCCBs & Power Distribution',
      'Contactors & Overload Relays',
      'Bussmann Industrial Fuses',
      'Online UPS & Surge Protection',
    ],
    accentColor: '#005EB8',
    surfaceTint: '#EFF6FF',
  },
  partex: {
    id: 'partex',
    name: 'PARTEX',
    shortTagline: 'Marking Systems & Ties',
    fullTitle: 'PARTEX Industrial Wire Marking, Printers & Identification',
    description:
      'Precision Swedish identification systems for control panels, wire harnesses, and heavy process plants. Closed-ring PA markers, halogen-free clip-on profiles, AISI 316 stainless steel cable tags, thermal sleeve printers, and UV cable ties.',
    origin: 'Gullspång, Sweden',
    partnershipNote: 'Authorised Identification Systems Partner',
    certifications: ['UL 94 V-0 Self-Extinguishing', 'Zero Halogen', 'AISI 316 Marine Grade', 'ISO 9001'],
    subCategories: [
      'Wire & Cable Markers',
      'Thermal Marking Sleeves',
      'Stainless Steel Tags',
      'Industrial Marking Printers',
      'Cable Ties & Accessories',
    ],
    accentColor: '#B45309',
    surfaceTint: '#FEFCE8',
  },
  mennekes: {
    id: 'mennekes',
    name: 'MENNEKES',
    shortTagline: 'Plugs, Sockets & AMAXX',
    fullTitle: 'MENNEKES CEE Industrial Plugs, Sockets & AMAXX® Combinations',
    description:
      'Made-in-Germany heavy-duty PowerTOP® Xtra industrial plugs, couplers, TwinCONTACT wall sockets, phase inverters, and modular AMAXX® receptacle combination enclosures engineered for IP44 and IP67/IP69 environments.',
    origin: 'Kirchhundem, Germany',
    partnershipNote: 'Authorised Stockist — CEE Plugs & AMAXX® Assemblies',
    certifications: ['IEC 60309-1 / 2', 'IP67 / IP69 Rated', 'VDE Tested', 'X-CONTACT® Technology'],
    subCategories: [
      'PowerTOP® Xtra Industrial Plugs',
      'Wall Sockets & Couplers',
      'AMAXX® Combination Units',
      'Phase Inverters & Special Plugs',
    ],
    accentColor: '#0F4C81',
    surfaceTint: '#F0F9FF',
  },
  allied: {
    id: 'allied',
    name: 'ALLIED SERVICES',
    shortTagline: 'Earthing, Tools & Armoured',
    fullTitle: 'Allied Electrical Infrastructure, Earthing & Panel Accessories',
    description:
      'Complete turnkey project supplies complementing our OEM lines: UL-compliant copper-bonded chemical earthing electrodes, hot-dip galvanised cable trays, XLPE armoured power cables, hydraulic crimping tools, copper lugs, and panel thermal management.',
    origin: 'Verified Indian & European OEM Partners',
    partnershipNote: 'Project Bulk Supply & Custom Panel Kit Consolidation',
    certifications: ['IS 7098 Part-1', 'UL 467 Compliant', 'IS 2629 Hot-Dip GI', 'RoHS Compliant'],
    subCategories: [
      'Chemical Earthing & Lightning',
      'Cable Trays & Support Systems',
      'XLPE Armoured Power Cables',
      'Crimping Tools & Copper Lugs',
      'Panel Cooling & DIN Rails',
    ],
    accentColor: '#7E22CE',
    surfaceTint: '#FAF5FF',
  },
};

export const BRAND_ORDER: BrandId[] = ['lapp', 'eaton', 'partex', 'mennekes', 'allied'];
