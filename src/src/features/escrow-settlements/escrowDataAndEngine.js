/**
 * Trade SETUU — Escrow & Settlements Data & Engine (v1.0)
 * File: src/src/features/escrow-settlements/escrowDataAndEngine.js
 *
 * Module: Escrow & Settlements (Buyer + Seller Workflow)
 * Rules:
 * - Real-money transactions remain LOCKED during Beta (Demo workflow only)
 * - LC / D/P / D/A remain distinct trade/documentary terms (not labeled escrow)
 * - Escrow & trade settlement funds remain separate from Promotional Wallet credits
 */

export const ESCROW_BETA_LOCK_CONFIG = {
  realMoneyLocked: true,
  environmentMode: 'BETA_DEMO_ONLY',
  bannerTitleEn: 'Beta Preview – Real Payments Disabled',
  bannerTitleHi: 'Beta Preview – वास्तविक भुगतान बंद',
  bannerBodyEn:
    'Explore trade payment workflows using demo transactions. No real funds will be collected, held or transferred.',
  bannerBodyHi:
    'डेमो ट्रांज़ैक्शन्स के माध्यम से ट्रेड पेमेंट वर्कफ़्लो देखें। कोई वास्तविक फ़ंड इकट्ठा, होल्ड या ट्रांसफ़र नहीं किया जाएगा।',
};

export const ESCROW_SECTIONS = [
  { id: 'overview', labelEn: 'Overview', labelHi: 'ओवरव्यू' },
  { id: 'buyer', labelEn: 'Buyer', labelHi: 'Buyer' },
  { id: 'seller', labelEn: 'Seller', labelHi: 'Seller' },
  { id: 'create', labelEn: 'New Request', labelHi: 'नया अनुरोध' },
  { id: 'disputes', labelEn: 'Dispute Centre', labelHi: 'Dispute Centre' },
];

export const ESCROW_STATUS_FILTERS = [
  { id: 'all', labelEn: 'All', labelHi: 'सभी' },
  { id: 'payment_pending', labelEn: 'Payment Pending', labelHi: 'पेमेंट लंबित' },
  { id: 'funds_secured', labelEn: 'Funds Secured', labelHi: 'फ़ंड सुरक्षित (Demo)' },
  { id: 'shipment_in_progress', labelEn: 'Shipment In Progress', labelHi: 'शिपमेंट जारी' },
  { id: 'release_pending', labelEn: 'Release Pending', labelHi: 'रिलीज़ लंबित' },
  { id: 'settled', labelEn: 'Settled', labelHi: 'सेटल हुआ' },
  { id: 'disputed', labelEn: 'Disputed', labelHi: 'Disputed' },
];

export const PAYMENT_ARRANGEMENTS = [
  { id: 'full_before_shipment', label: 'Full Payment Before Shipment' },
  { id: 'advance_plus_balance', label: 'Advance + Balance Payment' },
  { id: 'milestone_based', label: 'Milestone-Based Payment' },
  { id: 'document_based', label: 'Document-Based Release' },
  { id: 'partial_payment', label: 'Partial Payment' },
  { id: 'direct_settlement', label: 'Direct Settlement Tracking' },
  { id: 'lc_dp_da_ref', label: 'LC / D/P / D/A (Documentary / Trade Finance Ref)' },
];

export const RELEASE_CONDITIONS_LIST = [
  'Buyer confirmation',
  'Shipping document verification',
  'Delivery proof',
  'Inspection certificate',
  'Quantity confirmation',
  'Quality acceptance',
  'Contractual milestones',
];

export const DISPUTE_CATEGORIES = [
  'Non-delivery',
  'Short Quantity',
  'Quality Mismatch',
  'Damaged Cargo',
  'Document Discrepancy',
  'Delayed Shipment',
  'Payment Not Received',
  'Incorrect Payment Amount',
  'Settlement Discrepancy',
  'Refund Discrepancy',
  'Other Contractual Dispute',
];

export const MILESTONE_STEPS_TEMPLATE = [
  'Trade Deal Confirmed',
  'Payment Request Created',
  'Payment Initiated',
  'Funds Verified / Secured',
  'Shipment Started',
  'Documents Submitted',
  'Delivery / Inspection',
  'Release Conditions Verified',
  'Settlement Initiated',
  'Settlement Completed',
];

export function buildInitialEscrowTransactions(companyName = 'UA EXIM Overseas') {
  return [
    {
      id: 'ESW-DEMO-1001',
      dealRef: 'DEAL-RICE-804',
      rolePerspective: 'seller', // 'buyer' | 'seller'
      buyerName: 'Gulf Star Foods LLC (Demo)',
      sellerName: companyName,
      commodity: 'Non-Basmati Parboiled Rice (5% Broken)',
      hsCode: '1006.30',
      quantity: 500,
      unit: 'MT',
      unitPrice: 460,
      currency: 'USD',
      originCountry: 'India',
      destinationCountry: 'UAE',
      arrangement: 'Advance + Balance Payment',
      providerName: 'Regulated Partner Adapter (Demo)',
      status: 'funds_secured',
      providerFee: 180,
      setuuFixedFee: 25,
      setuuPercentRate: 0.5, // 0.5%
      fxCharge: 0,
      taxAmount: 0,
      feeAllocation: 'shared', // 'buyer' | 'seller' | 'shared'
      completedMilestones: 4,
      documents: ['Proforma Invoice', 'Purchase Order', 'Inspection Certificate'],
      updatedAt: '2026-12-12 14:30',
      isDemo: true,
    },
    {
      id: 'ESW-DEMO-1002',
      dealRef: 'DEAL-MAIZE-512',
      rolePerspective: 'buyer',
      buyerName: companyName,
      sellerName: 'Deccan Agro Exports (Demo)',
      commodity: 'Yellow Maize Feed Grade',
      hsCode: '1005.90',
      quantity: 300,
      unit: 'MT',
      unitPrice: 270,
      currency: 'USD',
      originCountry: 'India',
      destinationCountry: 'Malaysia',
      arrangement: 'Document-Based Release',
      providerName: 'Regulated Partner Adapter (Demo)',
      status: 'release_pending',
      providerFee: 95,
      setuuFixedFee: 20,
      setuuPercentRate: 0.5,
      fxCharge: 0,
      taxAmount: 0,
      feeAllocation: 'buyer',
      completedMilestones: 7,
      documents: ['Commercial Invoice', 'Bill of Lading', 'Packing List'],
      updatedAt: '2026-12-13 11:05',
      isDemo: true,
    },
  ];
}

export function calculateEscrowFeesAndSettlement(tx = {}) {
  const qty = Math.max(0, Number(tx.quantity || 0));
  const unitPrice = Math.max(0, Number(tx.unitPrice || 0));
  const totalTradeValue = Number((qty * unitPrice).toFixed(2));

  const providerFee = Math.max(0, Number(tx.providerFee || 0));
  const setuuFixedFee = Math.max(0, Number(tx.setuuFixedFee || 0));
  const setuuPercentRate = Math.max(0, Number(tx.setuuPercentRate || 0));
  const setuuPercentFee = Number(((totalTradeValue * setuuPercentRate) / 100).toFixed(2));
  const setuuTotalFee = Number((setuuFixedFee + setuuPercentFee).toFixed(2));
  const fxCharge = Math.max(0, Number(tx.fxCharge || 0));
  const taxAmount = Math.max(0, Number(tx.taxAmount || 0));

  const combinedPlatformAndProvider = providerFee + setuuTotalFee + fxCharge + taxAmount;
  let buyerCharges = 0;
  let sellerDeductions = 0;

  if (tx.feeAllocation === 'buyer') {
    buyerCharges = combinedPlatformAndProvider;
  } else if (tx.feeAllocation === 'seller') {
    sellerDeductions = combinedPlatformAndProvider;
  } else {
    buyerCharges = Number((combinedPlatformAndProvider * 0.5).toFixed(2));
    sellerDeductions = Number((combinedPlatformAndProvider * 0.5).toFixed(2));
  }

  const expectedSellerSettlement = Math.max(
    0,
    Number((totalTradeValue - sellerDeductions).toFixed(2))
  );

  return {
    totalTradeValue,
    providerFee,
    setuuFixedFee,
    setuuPercentFee,
    setuuTotalFee,
    fxCharge,
    taxAmount,
    buyerCharges,
    sellerDeductions,
    expectedSellerSettlement,
  };
}

export function buildEscrowSummaryCounts(transactions = []) {
  const list = Array.isArray(transactions) ? transactions : [];
  let activeDeals = 0;
  let awaitingPayment = 0;
  let fundsSecured = 0;
  let awaitingRelease = 0;
  let settlementsCompleted = 0;
  let disputedTransactions = 0;

  list.forEach((t) => {
    if (!t) return;
    if (t.status !== 'settled') activeDeals += 1;
    if (t.status === 'payment_pending') awaitingPayment += 1;
    if (t.status === 'funds_secured') fundsSecured += 1;
    if (t.status === 'release_pending' || t.status === 'shipment_in_progress') {
      awaitingRelease += 1;
    }
    if (t.status === 'settled') settlementsCompleted += 1;
    if (t.status === 'disputed') disputedTransactions += 1;
  });

  return {
    activeDeals,
    awaitingPayment,
    fundsSecured,
    awaitingRelease,
    settlementsCompleted,
    disputedTransactions,
  };
}

export function filterEscrowTransactions(
  transactions = [],
  { status = 'all', roleFilter = null, query = '' } = {}
) {
  const q = String(query || '').trim().toLowerCase();

  return (Array.isArray(transactions) ? transactions : []).filter((t) => {
    if (!t) return false;
    if (roleFilter && t.rolePerspective !== roleFilter) return false;
    if (status && status !== 'all' && t.status !== status) return false;

    if (q) {
      const hay = [
        t.id,
        t.dealRef,
        t.buyerName,
        t.sellerName,
        t.commodity,
        t.hsCode,
        t.arrangement,
        t.originCountry,
        t.destinationCountry,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function createDemoEscrowTransaction(payload = {}, companyName = 'UA EXIM Overseas') {
  const now = Date.now();
  return {
    id: `ESW-DEMO-${String(now).slice(-4)}`,
    dealRef: String(payload.dealRef || `DEAL-${String(now).slice(-4)}`).trim(),
    rolePerspective: payload.rolePerspective === 'buyer' ? 'buyer' : 'seller',
    buyerName:
      String(payload.buyerName || '').trim() ||
      (payload.rolePerspective === 'buyer' ? companyName : 'Buyer Partner (Demo)'),
    sellerName:
      String(payload.sellerName || '').trim() ||
      (payload.rolePerspective === 'buyer' ? 'Seller Partner (Demo)' : companyName),
    commodity: String(payload.commodity || '').trim(),
    hsCode: String(payload.hsCode || '').trim(),
    quantity: Math.max(1, Number(payload.quantity || 1)),
    unit: payload.unit || 'MT',
    unitPrice: Math.max(1, Number(payload.unitPrice || 100)),
    currency: payload.currency || 'USD',
    originCountry: payload.originCountry || 'India',
    destinationCountry: payload.destinationCountry || 'UAE',
    arrangement: payload.arrangement || 'Advance + Balance Payment',
    releaseConditions: Array.isArray(payload.releaseConditions)
      ? payload.releaseConditions
      : ['Buyer confirmation'],
    providerName: 'Regulated Partner Adapter (Demo)',
    status: 'payment_pending',
    providerFee: Number(payload.providerFee ?? 50),
    setuuFixedFee: Number(payload.setuuFixedFee ?? 25),
    setuuPercentRate: Number(payload.setuuPercentRate ?? 0.5),
    fxCharge: 0,
    taxAmount: 0,
    feeAllocation: payload.feeAllocation || 'shared',
    completedMilestones: 2,
    documents: ['Proforma Invoice'],
    updatedAt: 'Demo • Just now',
    isDemo: true,
  };
}

export function advanceEscrowTransactionDemo(tx) {
  if (!tx) return tx;
  const nextMilestones = Math.min(MILESTONE_STEPS_TEMPLATE.length, (tx.completedMilestones || 1) + 1);
  let nextStatus = tx.status;

  if (nextMilestones >= MILESTONE_STEPS_TEMPLATE.length) {
    nextStatus = 'settled';
  } else if (nextMilestones >= 7) {
    nextStatus = 'release_pending';
  } else if (nextMilestones >= 5) {
    nextStatus = 'shipment_in_progress';
  } else if (nextMilestones >= 4) {
    nextStatus = 'funds_secured';
  } else {
    nextStatus = 'payment_pending';
  }

  return {
    ...tx,
    completedMilestones: nextMilestones,
    status: nextStatus,
    updatedAt: 'Demo • Updated',
  };
}

export function raiseDemoDisputeRecord({
  transactionId,
  category,
  description,
  evidenceNote = '',
  nowMs = Date.now(),
}) {
  return {
    id: `DSP-DEMO-${String(nowMs).slice(-5)}`,
    transactionId: transactionId || 'ESW-DEMO-1001',
    category: category || 'Other Contractual Dispute',
    description: String(description || '').trim(),
    evidenceNote: String(evidenceNote || '').trim(),
    status: 'Submitted',
    createdAt: 'Demo • Just now',
    isDemo: true,
  };
}
