import { QuotationLineItem, QuotationMeta } from '../types/catalog';
import { CUSTOMER_ACCOUNTS } from './customers';

const defaultCustomer = CUSTOMER_ACCOUNTS[0];

export const INITIAL_QUOTATION_META: QuotationMeta = {
  quotationNo: 'SKC/QTN/4411-2026-27',
  revision: 0,
  quotationDate: '28-11-2026',
  enquiryDate: '28-11-2026',
  customerId: defaultCustomer.id,
  customerName: defaultCustomer.name,
  customerAddress: defaultCustomer.address,
  contactName: defaultCustomer.contactName,
  contactNo: defaultCustomer.contactPhone,
  productsBrand: 'Lapp',
  otherTerms: '± 5% Length Variation',
  paymentTerms: defaultCustomer.defaultPaymentTerms,
  status: 'Open',
};

/**
 * Exact 12 line items from the Siddhi Kabel Corporation reference quotation sheet,
 * preserving exact Part Nos, MOQs, REQ quantities, List Prices, Discounts, Stock Status,
 * and Air Freight rates so calculations match ₹51,437.06 + ₹2,160.00 + GST = ₹63,245.00 live.
 */
export const INITIAL_QUOTATION_ITEMS: QuotationLineItem[] = [
  {
    productId: 'lapp-2170955',
    partNo: '2170955',
    description: 'ETHERLINE® LAN Cat.6 U/UTP 4x2xAWG24 LSZH',
    brand: 'lapp',
    moq: 200,
    reqQty: 200,
    listPrice: 221.93,
    discountPercent: 46,
    stockStatus: 'Ex-Stock',
    airEnabled: true,
    airPerUnit: 60.0,
    // 200 m reel weighs 36 kg -> 36 * 60.00 = ₹2,160.00 (scales proportionally with REQ)
    airQtyUnitDivisor: 200 / 36,
    airLeadTime: 'By air 3-4 week',
    unit: 'Mtr',
  },
  {
    productId: 'lapp-4510041U100',
    partNo: '4510041U100',
    description: 'ÖLFLEX® UNIPLUS 1X0.5 RD',
    brand: 'lapp',
    moq: 200,
    reqQty: 150,
    listPrice: 17.03,
    discountPercent: 46,
    stockStatus: 'Ex-Stock',
    airEnabled: false,
    airPerUnit: 0,
    airLeadTime: 'By air 3-4 week',
    unit: 'Mtr',
  },
  {
    productId: 'lapp-4520121U100',
    partNo: '4520121U100',
    description: 'ÖLFLEX® UNIPLUS 1X1.5 GN',
    brand: 'lapp',
    moq: 100,
    reqQty: 10,
    listPrice: 44.68,
    discountPercent: 46,
    stockStatus: 'Ex-Stock',
    airEnabled: false,
    airPerUnit: 0,
    airLeadTime: 'By air 3-4 week',
    unit: 'Mtr',
  },
  {
    productId: 'lapp-38007054',
    partNo: '38007054',
    description: 'ÖLFLEX® 100 I 3 G 1.00',
    brand: 'lapp',
    moq: 100,
    reqQty: 100,
    listPrice: 108.11,
    discountPercent: 40,
    stockStatus: 'Ex-Stock',
    airEnabled: false,
    airPerUnit: 0,
    airLeadTime: 'By air 3-4 week',
    unit: 'Mtr',
  },
  {
    productId: 'lapp-4510043U100',
    partNo: '4510043U100',
    description: 'ÖLFLEX® UNIPLUS 1X1 RD',
    brand: 'lapp',
    moq: 100,
    reqQty: 10,
    listPrice: 31.72,
    discountPercent: 46,
    stockStatus: '2-3 weeks',
    airEnabled: false,
    airPerUnit: 0,
    airLeadTime: 'By air 3-4 week',
    unit: 'Mtr',
  },
  {
    productId: 'lapp-4520122U100',
    partNo: '4520122U100',
    description: 'ÖLFLEX® UNIPLUS 1X2.5 GN',
    brand: 'lapp',
    moq: 200,
    reqQty: 200,
    listPrice: 74.37,
    discountPercent: 46,
    stockStatus: '8-10 days',
    airEnabled: false,
    airPerUnit: 0,
    airLeadTime: 'By air 3-4 week',
    unit: 'Mtr',
  },
  {
    productId: 'lapp-4510121U100',
    partNo: '4510121U100',
    description: 'ÖLFLEX® UNIPLUS 1X0.5 GN',
    brand: 'lapp',
    moq: 100,
    reqQty: 10,
    listPrice: 17.03,
    discountPercent: 46,
    stockStatus: 'Ex-Stock',
    airEnabled: false,
    airPerUnit: 0,
    airLeadTime: 'By air 3-4 week',
    unit: 'Mtr',
  },
  {
    productId: 'lapp-38007034',
    partNo: '38007034',
    description: 'ÖLFLEX® 100 I 2 x 0.50',
    brand: 'lapp',
    moq: 150,
    reqQty: 150,
    listPrice: 50.46,
    discountPercent: 40,
    stockStatus: 'Ex-Stock',
    airEnabled: false,
    airPerUnit: 0,
    airLeadTime: 'By air 3-4 week',
    unit: 'Mtr',
  },
  {
    productId: 'lapp-4520041U100',
    partNo: '4520041U100',
    description: 'ÖLFLEX® UNIPLUS 1X1.5 RD',
    brand: 'lapp',
    moq: 100,
    reqQty: 100,
    listPrice: 44.68,
    discountPercent: 46,
    stockStatus: 'Ex-Stock',
    airEnabled: false,
    airPerUnit: 0,
    airLeadTime: 'By air 3-4 week',
    unit: 'Mtr',
  },
  {
    productId: 'lapp-0034802',
    partNo: '0034802',
    description: 'UNITRONIC® LiYCY 2X1',
    brand: 'lapp',
    moq: 20,
    reqQty: 20,
    listPrice: 244.83,
    discountPercent: 46,
    stockStatus: 'Ex-Stock',
    airEnabled: false,
    airPerUnit: 12.96,
    airLeadTime: 'By air 3-4 week',
    unit: 'Mtr',
  },
  {
    productId: 'lapp-0034405',
    partNo: '0034405',
    description: 'UNITRONIC® LiYCY 5X0,25',
    brand: 'lapp',
    moq: 10,
    reqQty: 10,
    listPrice: 186.67,
    discountPercent: 46,
    stockStatus: 'Ex-Stock',
    airEnabled: false,
    airPerUnit: 0,
    airLeadTime: 'By air 3-4 week',
    unit: 'Mtr',
  },
  {
    productId: 'lapp-4510011U100',
    partNo: '4510011U100',
    description: 'ÖLFLEX® UNIPLUS 1X0.5 BK',
    brand: 'lapp',
    moq: 100,
    reqQty: 50,
    listPrice: 17.03,
    discountPercent: 46,
    stockStatus: 'Ex-Stock',
    airEnabled: false,
    airPerUnit: 0,
    airLeadTime: 'By air 3-4 week',
    unit: 'Mtr',
  },
];

export const INITIAL_SAVED_PART_NOS: string[] = ['38007076', '13514'];

export function calcLineUnitPrice(item: QuotationLineItem): number {
  return item.listPrice * (1 - item.discountPercent / 100);
}

export function calcLineAmount(item: QuotationLineItem): number {
  return calcLineUnitPrice(item) * item.reqQty;
}

export function calcLineAirFreight(item: QuotationLineItem): number {
  if (!item.airEnabled || item.airPerUnit <= 0) return 0;
  if (item.airQtyUnitDivisor && item.airQtyUnitDivisor > 0) {
    return (item.reqQty / item.airQtyUnitDivisor) * item.airPerUnit;
  }
  return item.reqQty * item.airPerUnit;
}

export function calcQuotationSummary(items: QuotationLineItem[]) {
  const totalMoq = items.reduce((sum, i) => sum + i.moq, 0);
  const totalReq = items.reduce((sum, i) => sum + i.reqQty, 0);
  const subtotalAmount = items.reduce((sum, i) => sum + calcLineAmount(i), 0);
  const airFreightTotal = items.reduce((sum, i) => sum + calcLineAirFreight(i), 0);
  const taxableValue = subtotalAmount + airFreightTotal;
  const gstAmount = taxableValue * 0.18;
  const exactTotal = taxableValue + gstAmount;
  const grandTotal = Math.round(exactTotal);
  const roundOff = grandTotal - exactTotal;
  return {
    totalMoq,
    totalReq,
    subtotalAmount,
    airFreightTotal,
    taxableValue,
    gstAmount,
    roundOff,
    grandTotal,
  };
}
