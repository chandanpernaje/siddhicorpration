export type BrandId = 'lapp' | 'eaton' | 'partex' | 'mennekes' | 'allied';

export type StockStatus =
  | 'Ex-Stock'
  | '8-10 days'
  | '2-3 weeks'
  | '3-4 weeks'
  | 'On Order';

export type ProductUnit = 'Mtr' | 'Nos' | 'Pkt' | 'Roll' | 'Set' | 'Length';

export type VisualKind =
  | 'cable-multicore'
  | 'cable-single'
  | 'cable-shielded'
  | 'cable-ethernet'
  | 'cable-armoured'
  | 'cable-gland'
  | 'switchgear-mcb'
  | 'switchgear-mccb'
  | 'switchgear-contactor'
  | 'switchgear-fuse'
  | 'switchgear-ups'
  | 'switchgear-spd'
  | 'partex-markers'
  | 'partex-printer'
  | 'partex-ties'
  | 'partex-metal-tag'
  | 'mennekes-plug'
  | 'mennekes-socket'
  | 'mennekes-amaxx'
  | 'allied-earthing'
  | 'allied-tray'
  | 'allied-tool'
  | 'allied-lug'
  | 'allied-fan'
  | 'allied-dinrail';

export interface ProductVisualParams {
  kind: VisualKind;
  primaryColor: string;
  secondaryColor?: string;
  accentColor?: string;
  cores?: number;
  poles?: number;
  label?: string;
  voltageBadge?: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  partNo: string;
  name: string;
  brand: BrandId;
  subCategory: string;
  series: string;
  shortDesc: string;
  longDesc: string;
  unit: ProductUnit;
  moq: number;
  listPrice: number;
  defaultDiscount: number;
  stockStatus: StockStatus;
  airPerUnit: number;
  airLeadTime: string;
  hsnCode: string;
  gstRate: number;
  featured?: boolean;
  visual: ProductVisualParams;
  specs: ProductSpec[];
  applications: string[];
  highlights: string[];
  relatedPartNos: string[];
}

export interface BrandInfo {
  id: BrandId;
  name: string;
  shortTagline: string;
  fullTitle: string;
  description: string;
  origin: string;
  partnershipNote: string;
  certifications: string[];
  subCategories: string[];
  accentColor: string;
  surfaceTint: string;
}

export interface QuotationLineItem {
  productId: string;
  partNo: string;
  description: string;
  brand: BrandId;
  moq: number;
  reqQty: number;
  listPrice: number;
  discountPercent: number;
  stockStatus: StockStatus;
  airEnabled: boolean;
  airPerUnit: number;
  /** Optional proportional divisor when airPerUnit is quoted per standard reel/kg unit */
  airQtyUnitDivisor?: number;
  airLeadTime: string;
  unit: ProductUnit;
}

export interface CustomerAccount {
  id: string;
  code: string;
  name: string;
  contactName: string;
  contactPhone: string;
  email: string;
  gstin: string;
  address: string;
  defaultPaymentTerms: string;
}

export interface QuotationMeta {
  quotationNo: string;
  revision: number;
  quotationDate: string;
  enquiryDate: string;
  customerId: string;
  customerName: string;
  customerAddress: string;
  contactName: string;
  contactNo: string;
  productsBrand: string;
  otherTerms: string;
  paymentTerms: string;
  status: 'Open' | 'Submitted' | 'Revised' | 'Approved';
}

export interface QuotationRevisionSnapshot {
  revision: number;
  quotationNo: string;
  savedAt: string;
  itemCount: number;
  grandTotal: number;
  meta: QuotationMeta;
  items: QuotationLineItem[];
}

export interface OrderRecord {
  orderNo: string;
  quotationRef: string;
  date: string;
  customerName: string;
  status: 'Enquiry Received' | 'Quotation Approved' | 'Under Dispatch' | 'In Transit' | 'Delivered';
  itemCount: number;
  grandTotal: number;
  courier?: string;
  trackingNo?: string;
  expectedDelivery: string;
  timeline: {
    step: string;
    date: string;
    detail: string;
    completed: boolean;
  }[];
  items: {
    partNo: string;
    description: string;
    qty: number;
    unit: string;
    amount: number;
  }[];
}

export type AppView =
  | { page: 'home' }
  | { page: 'brand'; brandId: BrandId; subCategory?: string }
  | { page: 'product'; partNo: string }
  | { page: 'quotation' }
  | { page: 'saved' }
  | { page: 'about' }
  | { page: 'track-order'; initialQuery?: string }
  | { page: 'help' }
  | { page: 'search'; query: string; category: string };
