import { CustomerAccount, OrderRecord } from '../types/catalog';

export const CUSTOMER_ACCOUNTS: CustomerAccount[] = [
  {
    id: 'cust-0001',
    code: 'SKPL-CUST 0001',
    name: 'Aaviza Electronics Pvt. Ltd',
    contactName: 'Mariappan.M',
    contactPhone: '+919035454279',
    email: 'purchase@aavizaelectronics.in',
    gstin: '33AABCA8912K1Z8',
    address:
      'No 24, Erangattu thottam Goldwins Civil Aerodrom Post, Coimbatore, Tamil Nadu - 641033',
    defaultPaymentTerms: '50% Advance balance against Proforma Invoice',
  },
  {
    id: 'cust-0002',
    code: 'SKPL-CUST 0048',
    name: 'Bharat Automation Systems Pvt Ltd',
    contactName: 'Raghavendra Kulkarni',
    contactPhone: '+919845022194',
    email: 'procurement@bharatautomation.co.in',
    gstin: '29AAACB4190F1Z2',
    address:
      'Plot 42-B, Peenya Industrial Area Phase II, Tumkur Road, Bengaluru, Karnataka - 560058',
    defaultPaymentTerms: '30 Days Credit against Confirmed PO',
  },
  {
    id: 'cust-0003',
    code: 'SKPL-CUST 0112',
    name: 'Deccan Panel Boards & Controls',
    contactName: 'Srinivas Reddy',
    contactPhone: '+919900187634',
    email: 'srinivas@deccanpanels.com',
    gstin: '36AABCD6621M1Z5',
    address:
      'Survey No 118, IDA Jeedimetla, Phase III, Medchal, Hyderabad, Telangana - 500055',
    defaultPaymentTerms: '100% Against Proforma Invoice prior to dispatch',
  },
  {
    id: 'cust-0004',
    code: 'SKPL-CUST 0189',
    name: 'Kaveri Precision Robotics LLP',
    contactName: 'Ananya Deshmukh',
    contactPhone: '+919740119082',
    email: 'scm@kaverirobotics.in',
    gstin: '29AAKFK3098P1Z1',
    address:
      'No 14, Bommasandra Industrial Area, Hosur Road, Bengaluru, Karnataka - 560099',
    defaultPaymentTerms: '50% Advance, 50% on Material Readiness',
  },
];

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    orderNo: 'SKC/ORD/2026-1184',
    quotationRef: 'SKC/QTN/4398-2026-27',
    date: '22-11-2026',
    customerName: 'Aaviza Electronics Pvt. Ltd',
    status: 'In Transit',
    itemCount: 4,
    grandTotal: 42860.0,
    courier: 'BlueDart Surface Cargo',
    trackingNo: 'BD789044192IN',
    expectedDelivery: '30-11-2026',
    timeline: [
      {
        step: 'Purchase Order Verified',
        date: '22-11-2026 · 11:15 AM',
        detail: 'PO #AEPL/26-27/0892 confirmed by Siddhi Kabel Sales Desk.',
        completed: true,
      },
      {
        step: 'Material Picked & Length Tested',
        date: '23-11-2026 · 03:40 PM',
        detail: 'Cut-to-length ÖLFLEX® drums & SKINTOP® glands QC verified at Banashankari Hub.',
        completed: true,
      },
      {
        step: 'Tax Invoice & E-Way Bill Generated',
        date: '24-11-2026 · 10:05 AM',
        detail: 'GST Tax Invoice #SKC/INV/26-27/2941 issued with OEM test certificates.',
        completed: true,
      },
      {
        step: 'Dispatched from Bengaluru Hub',
        date: '24-11-2026 · 05:30 PM',
        detail: 'Handed over to BlueDart Surface Cargo — LR #BD789044192IN.',
        completed: true,
      },
      {
        step: 'Delivery at Coimbatore Facility',
        date: 'Expected 30-11-2026',
        detail: 'Scheduled delivery at Goldwins Civil Aerodrome Post, Coimbatore.',
        completed: false,
      },
    ],
    items: [
      {
        partNo: '38007076',
        description: 'ÖLFLEX® 100 I 4 G 2.50',
        qty: 100,
        unit: 'Mtr',
        amount: 21450.0,
      },
      {
        partNo: '53111020',
        description: 'SKINTOP® ST-M M20x1.5 Polyamide Cable Gland',
        qty: 100,
        unit: 'Nos',
        amount: 5820.0,
      },
      {
        partNo: '278850',
        description: 'Eaton xPole PXL-C16/3 3-Pole 16A MCB',
        qty: 8,
        unit: 'Nos',
        amount: 9052.0,
      },
    ],
  },
  {
    orderNo: 'SKC/ORD/2026-1142',
    quotationRef: 'SKC/QTN/4320-2026-27',
    date: '09-11-2026',
    customerName: 'Aaviza Electronics Pvt. Ltd',
    status: 'Delivered',
    itemCount: 3,
    grandTotal: 28940.0,
    courier: 'VRL Logistics Express',
    trackingNo: 'VRL552018944',
    expectedDelivery: '13-11-2026',
    timeline: [
      {
        step: 'Purchase Order Verified',
        date: '09-11-2026 · 10:20 AM',
        detail: 'PO #AEPL/26-27/0841 verified for Ex-Stock dispatch.',
        completed: true,
      },
      {
        step: 'Material Picked & QC Certified',
        date: '09-11-2026 · 04:10 PM',
        detail: 'Partex sleeves & Mennekes IP67 plugs packed with OEM conformance certificate.',
        completed: true,
      },
      {
        step: 'Dispatched from Bengaluru Hub',
        date: '10-11-2026 · 11:45 AM',
        detail: 'Dispatched via VRL Logistics Express — Waybill #VRL552018944.',
        completed: true,
      },
      {
        step: 'Delivered & POD Signed',
        date: '13-11-2026 · 02:18 PM',
        detail: 'Received at Aaviza Electronics Stores, Coimbatore (Signed by Mariappan.M).',
        completed: true,
      },
    ],
    items: [
      {
        partNo: '13514',
        description: 'Mennekes PowerTOP® Xtra 32A 5P 400V IP67 Plug',
        qty: 6,
        unit: 'Nos',
        amount: 11880.0,
      },
      {
        partNo: 'PA-1/3',
        description: 'Partex PA1 Closed-Ring PVC Cable Markers',
        qty: 10,
        unit: 'Roll',
        amount: 8420.0,
      },
      {
        partNo: 'KS-200B',
        description: 'Partex UV-Resistant Polyamide Cable Ties 200x4.8mm',
        qty: 20,
        unit: 'Pkt',
        amount: 4225.42,
      },
    ],
  },
];
