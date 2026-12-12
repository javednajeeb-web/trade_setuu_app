/**
 * Trade SETUU — Wallet, Rewards & Platform Credits Configuration (v2.0)
 * File: src/src/features/wallet/config/walletConfig.js
 *
 * Module: Account & Benefits
 * Rules:
 * - Complete integrated Wallet architecture (no phased split)
 * - Promotional platform credits are NOT cash / not withdrawable
 * - Escrow & third-party trade settlement funds remain strictly separate
 * - Real-money payment gateway remains LOCKED during Beta (PAYMENT_GATEWAY_MODE)
 */

export const PAYMENT_GATEWAY_MODES = {
  DISABLED: 'DISABLED',
  SANDBOX: 'SANDBOX',
  PRODUCTION: 'PRODUCTION',
};

// Beta default: real payment collection disabled; sandbox allowed for controlled testing only
export const DEFAULT_GATEWAY_CONFIG = {
  mode: PAYMENT_GATEWAY_MODES.SANDBOX,
  realPaymentsEnabledInBeta: false,
  productionUnlockedByAdmin: false,
  sandboxLabel: 'TEST / SANDBOX',
  betaLockedNoticeEn:
    'Payment Services will be available after the official Trade SETUU launch. During Beta Testing, real payments and wallet recharges are disabled.',
  betaLockedNoticeHi:
    'आधिकारिक Trade SETUU लॉन्च के बाद पेमेंट सेवाएँ उपलब्ध होंगी। Beta Testing के दौरान वास्तविक पेमेंट और वॉलेट रिचार्ज बंद हैं।',
};

export const REWARD_CONFIG_BY_REGION = {
  IN: {
    countryNameEn: 'India',
    countryNameHi: 'भारत',
    isoCode: 'IN',
    currency: 'INR',
    symbol: '₹',
    generalBusiness: {
      amount: 500,
      validityDays: 30,
      roles: ['Importer', 'Exporter', 'Broker', 'Trader', 'Manufacturer', 'Buyer', 'Supplier'],
    },
    logisticsProvider: {
      amount: 1500,
      validityDays: 60,
      roles: ['Transporter', 'Logistics Provider', 'Freight Transport Operator'],
      ratePerCompletedMt: 25,
    },
    partnerIncentive: {
      proposedAmount: 5000,
      requiresApproval: true,
      roles: ['Shipping Line', 'Shipping Company', 'Approved Sponsored Partner'],
    },
    creditPackages: [
      { id: 'pkg_starter', name: 'Starter', credits: 500, equivalentMt: 20 },
      { id: 'pkg_growth', name: 'Growth', credits: 1000, equivalentMt: 40 },
      { id: 'pkg_business', name: 'Business', credits: 2000, equivalentMt: 80 },
    ],
  },
  INTL: {
    countryNameEn: 'International',
    countryNameHi: 'अंतरराष्ट्रीय',
    isoCode: 'INTL',
    currency: 'USD',
    symbol: '$',
    generalBusiness: {
      amount: 10,
      validityDays: 30,
      roles: ['Importer', 'Exporter', 'Broker', 'Trader', 'Manufacturer', 'Buyer', 'Supplier'],
    },
    logisticsProvider: {
      amount: 25,
      validityDays: 60,
      roles: ['Transporter', 'Logistics Provider', 'Freight Forwarder'],
      ratePerCompletedMt: null,
    },
    partnerIncentive: {
      proposedAmount: 50,
      requiresApproval: true,
      roles: ['Shipping Line', 'Shipping Company', 'Approved Sponsored Partner'],
    },
    creditPackages: [],
  },
};

export const LEDGER_TRANSACTION_TYPES = [
  'Welcome Reward Issued',
  'Welcome Reward Claimed',
  'Promotional Credit Added',
  'Promotional Credit Used',
  'Promotional Credit Expired',
  'PPC Charge',
  'Sponsored Ad Charge',
  'Logistics Usage Fee',
  'Subscription Charge',
  'Service Fee',
  'Payment Received',
  'Payment Failed',
  'Refund',
  'Credit Adjustment',
  'Partner Incentive',
  'Reversal',
];

export const WALLET_FILTERS = [
  { id: 'all', labelEn: 'All', labelHi: 'सभी' },
  { id: 'rewards', labelEn: 'Rewards', labelHi: 'रिवॉर्ड्स' },
  { id: 'advertising', labelEn: 'Advertising', labelHi: 'विज्ञापन (PPC)' },
  { id: 'logistics', labelEn: 'Logistics', labelHi: 'लॉजिस्टिक्स' },
  { id: 'subscription', labelEn: 'Subscription', labelHi: 'सब्सक्रिप्शन' },
  { id: 'service', labelEn: 'Service Charges', labelHi: 'सर्विस शुल्क' },
  { id: 'refunds', labelEn: 'Refunds', labelHi: 'रिफ़ंड' },
  { id: 'adjustments', labelEn: 'Adjustments', labelHi: 'एडजस्टमेंट' },
];

export function resolveRegionConfig(countryCode = 'IN') {
  const code = String(countryCode || 'IN').toUpperCase();
  if (code === 'IN' || code === 'INDIA') return REWARD_CONFIG_BY_REGION.IN;
  return REWARD_CONFIG_BY_REGION.INTL;
}
