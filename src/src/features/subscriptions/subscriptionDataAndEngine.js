/**
 * Trade SETUU — Master Subscription, Pricing & Entitlement Engine (v2.0)
 * File: src/src/features/subscriptions/subscriptionDataAndEngine.js
 *
 * Rules:
 * - Single source of truth for v2.0 pricing & feature entitlements (UI renders, never hardcodes)
 * - Minor currency units (paise / cents) for exact financial math
 * - Free plan activates without payment; paid checkout locked in Beta
 * - Buyer/Supplier are transactional roles, not separate paid categories
 * - Revenue streams stay separated from Subscription billing
 */

export const SUBSCRIPTION_POLICY_VERSION = '2.0';

export const SUBSCRIPTION_BETA_CONFIG = {
  paymentGatewayMode: 'BETA_LOCKED', // 'DISABLED' | 'SANDBOX' | 'PRODUCTION'
  realMoneyCollectionEnabled: false,
  bannerTitleEn: 'Beta Preview – Paid Checkout Locked',
  bannerTitleHi: 'Beta Preview – पेड चेकआउट लॉक है',
  bannerBodyEn:
    'Free plans activate without payment. Paid subscription checkout remains backend-locked during Beta until production & Play Store billing approval.',
  bannerBodyHi:
    'फ्री प्लान बिना पेमेंट सक्रिय होते हैं। प्रोडक्शन और Play Store बिलिंग स्वीकृति तक Beta में पेड चेकआउट लॉक रहेगा।',
};

export const BILLING_PERIODS = [
  { id: 'monthly', labelEn: 'Monthly', labelHi: 'मासिक' },
  { id: 'quarterly', labelEn: 'Quarterly', labelHi: 'त्रैमासिक' },
  { id: 'yearly', labelEn: 'Yearly', labelHi: 'वार्षिक' },
];

export const PAYMENT_STATES = [
  'CREATED',
  'PENDING',
  'AUTHORIZED',
  'CAPTURED',
  'FAILED',
  'CANCELLED',
  'REFUND_PENDING',
  'PARTIALLY_REFUNDED',
  'REFUNDED',
  'DISPUTED',
  'RECONCILIATION_REQUIRED',
];

export const SUBSCRIPTION_STATUSES = [
  'FREE_ACTIVE',
  'ACTIVE',
  'PENDING',
  'PAST_DUE',
  'GRACE_PERIOD',
  'PAUSED',
  'CANCELLED',
  'EXPIRED',
  'REFUNDED',
  'REVOKED',
];

export const GLOBAL_LOCAL_CURRENCIES = [
  { country: 'India', code: 'IN', currency: 'INR', symbol: '₹', anchor: 'IN' },
  { country: 'USA', code: 'US', currency: 'USD', symbol: '$', anchor: 'INTL' },
  { country: 'UAE', code: 'AE', currency: 'AED', symbol: 'AED ', anchor: 'INTL' },
  { country: 'UK', code: 'GB', currency: 'GBP', symbol: '£', anchor: 'INTL' },
  { country: 'Europe', code: 'EU', currency: 'EUR', symbol: '€', anchor: 'INTL' },
  { country: 'Saudi Arabia', code: 'SA', currency: 'SAR', symbol: 'SAR ', anchor: 'INTL' },
  { country: 'Singapore', code: 'SG', currency: 'SGD', symbol: 'SGD ', anchor: 'INTL' },
  { country: 'Australia', code: 'AU', currency: 'AUD', symbol: 'AUD ', anchor: 'INTL' },
  { country: 'Bangladesh', code: 'BD', currency: 'BDT', symbol: 'BDT ', anchor: 'INTL' },
  { country: 'Nepal', code: 'NP', currency: 'NPR', symbol: 'NPR ', anchor: 'INTL' },
  { country: 'China', code: 'CN', currency: 'CNY', symbol: 'CNY ', anchor: 'INTL' },
  { country: 'Kenya', code: 'KE', currency: 'KES', symbol: 'KES ', anchor: 'INTL' },
];

export const REVENUE_STREAM_OWNERS = [
  { stream: 'Subscription', owner: 'Subscription & Plans' },
  { stream: 'Logistics ₹25/MT Usage Fee', owner: 'Global Logistics Hub / Wallet Ledger' },
  { stream: 'Broker Per-Deal Commission', owner: 'Broker Deal / Blind Deal Room' },
  { stream: 'Shipping Company Commission', owner: 'Shipping / Shipment Workflow' },
  { stream: 'PPC / Ads Revenue', owner: 'Ads & Campaign Manager' },
  { stream: 'Sponsored Visibility', owner: 'Ads & Campaign Manager' },
  { stream: 'Escrow / Settlement Fees', owner: 'Escrow & Settlements' },
  { stream: 'Promotional Credits', owner: 'Wallet' },
  { stream: 'Custom Partnerships', owner: 'Admin Commercial Agreements' },
];

export const COMMON_FREE_BENEFITS = [
  'Trade Feed (limited posts)',
  'Trade Network (basic connections)',
  'Business Profile & Buyer/Supplier roles',
  'Trade Calendar, Quick Tools & Global Clock',
  'Market Pulse (basic), Trade Radar (limited) & Setu Desk (limited)',
  'Global Logistics Hub (basic), DocForge (watermarked export) & SETU Calc Pro',
  'Business Dashboard (basic), Notifications, Wallet & Standard Support',
];

export const SUBSCRIPTION_CATEGORIES = [
  {
    id: 'importer_exporter',
    nameEn: 'Importer / Exporter',
    nameHi: 'इम्पोर्टर / एक्सपोर्टर',
    icon: '🌐',
    billingType: 'subscription',
    supportsInternational: true,
    noteEn: 'Buyer & Supplier roles included without duplicate subscriptions.',
    noteHi: 'बिना डुप्लीकेट सब्सक्रिप्शन के Buyer व Supplier रोल शामिल।',
  },
  {
    id: 'broker',
    nameEn: 'Broker',
    nameHi: 'ब्रोकर',
    icon: '🤝',
    billingType: 'subscription_plus_commission',
    supportsInternational: true,
    noteEn: 'Free uses per-deal commission; Annual Premium adds AI & broker tools. No Monthly/Quarterly.',
    noteHi: 'Free पर per-deal कमीशन; Annual Premium में AI व ब्रोकर टूल्स। मासिक/तिमाही नहीं।',
  },
  {
    id: 'trader',
    nameEn: 'Trader',
    nameHi: 'ट्रेडर',
    icon: '🏪',
    billingType: 'subscription',
    supportsInternational: true,
    noteEn: 'India: Pro ₹499/mo, Business ₹999/mo (₹8,999/yr). Intl: Pro $7/mo, Business $14/mo.',
    noteHi: 'भारत: Pro ₹499/माह, Business ₹999/माह (₹8,999/वर्ष)। Intl: Pro $7/माह, Business $14/माह।',
  },
  {
    id: 'manufacturer',
    nameEn: 'Manufacturer',
    nameHi: 'मैन्युफैक्चरर',
    icon: '🏭',
    billingType: 'subscription',
    supportsInternational: true,
    noteEn: 'Factory catalogue, bulk enquiries, multi-branch & Enterprise custom tiers.',
    noteHi: 'फ़ैक्ट्री कैटलॉग, बल्क इंक्वायरी, मल्टी-ब्रांच व Enterprise कस्टम टियर।',
  },
  {
    id: 'trade_customs_service',
    nameEn: 'Trade & Customs Service Provider',
    nameHi: 'ट्रेड व कस्टम्स प्रोवाइडर',
    icon: '📦',
    billingType: 'subscription',
    supportsInternational: true,
    noteEn: 'Combined Freight Forwarder + CHA plan; one subscription covers both.',
    noteHi: 'Freight Forwarder + CHA संयुक्त प्लान; दोनों के लिए एक ही सब्सक्रिप्शन।',
  },
  {
    id: 'shipping_line',
    nameEn: 'Shipping Company / Line',
    nameHi: 'शिपिंग कंपनी / लाइन',
    icon: '🚢',
    billingType: 'annual_subscription',
    supportsInternational: true,
    noteEn: 'Annual only: Basic Free, Business ₹49,999/$699, Premium ₹99,999/$1,499, Enterprise ₹1,99,999+/$2,999+.',
    noteHi: 'केवल वार्षिक: Basic Free, Business ₹49,999/$699, Premium ₹99,999/$1,499, Enterprise ₹1,99,999+/$2,999+।',
  },
  {
    id: 'logistics_fleet',
    nameEn: 'Logistics / Fleet Owner',
    nameHi: 'लॉजिस्टिक्स / फ़्लीट ओनर',
    icon: '🚚',
    billingType: 'usage_based',
    supportsInternational: true,
    noteEn: 'Free subscription model. India: ₹25 per completed billable MT; Intl: country-configured rate.',
    noteHi: 'फ़्री सब्सक्रिप्शन मॉडल। भारत: ₹25/पूर्ण MT; Intl: देश-अनुसार दर।',
  },
  {
    id: 'other_services',
    nameEn: 'Other Service Providers',
    nameHi: 'अन्य सर्विस प्रोवाइडर्स',
    icon: '💠',
    billingType: 'free_plus_addons',
    supportsInternational: true,
    noteEn: 'Free for Warehouse, CFS/ICD, Inspection, Certification & Insurance; optional PPC/ads.',
    noteHi: 'Warehouse, CFS/ICD, Inspection, Certification व Insurance के लिए फ़्री; वैकल्पिक PPC/Ads।',
  },
];

// Prices stored in minor currency units (paise for INR, cents for USD)
const PRICING_CATALOGUE = {
  importer_exporter: {
    IN: {
      currency: 'INR',
      plans: [
        {
          id: 'ie_in_free',
          tier: 'Free',
          published: true,
          pricesMinor: { monthly: 0, quarterly: 0, yearly: 0 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: false, teamAccess: false },
          features: ['Common Free Access', 'Basic EXIM Listings & Enquiries'],
        },
        {
          id: 'ie_in_pro',
          tier: 'Pro / Premium',
          badge: 'Confirmed',
          published: true,
          pricesMinor: { monthly: 349900, quarterly: 949900, yearly: 3499900 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: true, teamAccess: true },
          features: [
            'Higher Feed, Listing & Enquiry Limits',
            'DocForge Watermark Removal & Analytics',
            'Higher SETU AI & Advanced Trade Radar',
          ],
        },
      ],
    },
    INTL: {
      currency: 'USD',
      plans: [
        {
          id: 'ie_intl_free',
          tier: 'Free',
          published: true,
          pricesMinor: { monthly: 0, quarterly: 0, yearly: 0 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: false, teamAccess: false },
          features: ['Common Free Access', 'Basic Global Profile'],
        },
        {
          id: 'ie_intl_pro',
          tier: 'Pro / Premium',
          badge: 'USD Anchor',
          published: true,
          pricesMinor: { monthly: 4900, quarterly: 12900, yearly: 49900 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: true, teamAccess: true },
          features: [
            'Higher Feed, Listing & Enquiry Limits',
            'DocForge Watermark Removal & Analytics',
            'Higher SETU AI & Global Radar',
          ],
        },
      ],
    },
  },

  broker: {
    IN: {
      currency: 'INR',
      plans: [
        {
          id: 'brk_in_free',
          tier: 'Free',
          published: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: 0 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: false, teamAccess: false },
          features: ['Basic Broker Profile', 'Per-Deal Commission Model', 'Limited Radar'],
        },
        {
          id: 'brk_in_premium',
          tier: 'Premium Annual',
          badge: 'Annual Only',
          published: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: 1149900 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: true, teamAccess: false },
          features: [
            'Blind Deal Room Tools & Pipeline',
            'SETU AI Premium Broker Assistance',
            'Broker Analytics & Priority Visibility',
          ],
        },
      ],
    },
    INTL: {
      currency: 'USD',
      plans: [
        {
          id: 'brk_intl_free',
          tier: 'Free',
          published: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: 0 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: false, teamAccess: false },
          features: ['Basic Broker Profile', 'Per-Deal Commission Model'],
        },
        {
          id: 'brk_intl_premium',
          tier: 'Premium Annual',
          badge: 'Annual Only',
          published: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: 17900 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: true, teamAccess: false },
          features: ['Blind Deal Room Tools', 'SETU AI Broker Assistance', 'Priority Visibility'],
        },
      ],
    },
  },

  trader: {
    IN: {
      currency: 'INR',
      plans: [
        {
          id: 'trd_in_free',
          tier: 'Free',
          published: true,
          pricesMinor: { monthly: 0, quarterly: 0, yearly: 0 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: false, teamAccess: false },
          features: ['Common Free Access', 'Basic Listings & Feed'],
        },
        {
          id: 'trd_in_pro',
          tier: 'Pro',
          badge: 'Most Popular',
          published: true,
          pricesMinor: { monthly: 49900, quarterly: 129900, yearly: 449900 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: true, teamAccess: false },
          features: ['More Listings & Buyer Enquiries', 'DocForge Basic Premium', 'Limited SETU AI'],
        },
        {
          id: 'trd_in_business',
          tier: 'Business',
          badge: 'Team & Analytics',
          published: true,
          pricesMinor: { monthly: 99900, quarterly: 249900, yearly: 899900 },
          entitlements: { aiAutoMatching: true, watermarkRemoval: true, teamAccess: true },
          features: [
            'Priority Visibility & Bulk Enquiries',
            'Advanced DocForge, Analytics & Team Access',
            'AI Auto-Matching Eligible (When Live)',
          ],
        },
        {
          id: 'trd_in_enterprise',
          tier: 'Enterprise',
          published: true,
          isCustom: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: null },
          entitlements: { aiAutoMatching: true, watermarkRemoval: true, teamAccess: true },
          features: ['Custom Limits, API/ERP & Dedicated Support'],
        },
      ],
    },
    INTL: {
      currency: 'USD',
      plans: [
        {
          id: 'trd_intl_free',
          tier: 'Free',
          published: true,
          pricesMinor: { monthly: 0, quarterly: 0, yearly: 0 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: false, teamAccess: false },
          features: ['Common Free Access', 'Basic Listings'],
        },
        {
          id: 'trd_intl_pro',
          tier: 'Pro',
          published: true,
          pricesMinor: { monthly: 700, quarterly: 1900, yearly: 6500 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: true, teamAccess: false },
          features: ['More Listings & Enquiries', 'DocForge Benefits', 'Limited SETU AI'],
        },
        {
          id: 'trd_intl_business',
          tier: 'Business',
          published: true,
          pricesMinor: { monthly: 1400, quarterly: 3500, yearly: 12900 },
          entitlements: { aiAutoMatching: true, watermarkRemoval: true, teamAccess: true },
          features: ['Priority Visibility', 'Analytics & Team Access', 'AI Auto-Matching Eligible'],
        },
        {
          id: 'trd_intl_enterprise',
          tier: 'Enterprise',
          published: true,
          isCustom: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: null },
          entitlements: { aiAutoMatching: true, watermarkRemoval: true, teamAccess: true },
          features: ['Custom Limits & Dedicated Support'],
        },
      ],
    },
  },

  manufacturer: {
    IN: {
      currency: 'INR',
      plans: [
        {
          id: 'mfg_in_free',
          tier: 'Free',
          published: true,
          pricesMinor: { monthly: 0, quarterly: 0, yearly: 0 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: false, teamAccess: false },
          features: ['Common Free Access', 'Basic Factory Profile'],
        },
        {
          id: 'mfg_in_pro',
          tier: 'Pro',
          published: true,
          pricesMinor: { monthly: 149900, quarterly: 399900, yearly: 1349900 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: true, teamAccess: false },
          features: ['Capacity Catalogue & Specs', 'Higher Buyer Enquiries', 'SETU AI'],
        },
        {
          id: 'mfg_in_business',
          tier: 'Business',
          published: true,
          pricesMinor: { monthly: 249900, quarterly: 699900, yearly: 2399900 },
          entitlements: { aiAutoMatching: true, watermarkRemoval: true, teamAccess: true },
          features: ['Multi-Factory/Branch Profiles', 'Bulk Enquiries, Analytics & Team Access'],
        },
        {
          id: 'mfg_in_enterprise',
          tier: 'Enterprise',
          published: true,
          isCustom: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: null },
          entitlements: { aiAutoMatching: true, watermarkRemoval: true, teamAccess: true },
          features: ['Custom ERP/API, Org Management & Custom AI'],
        },
      ],
    },
    INTL: {
      currency: 'USD',
      plans: [
        {
          id: 'mfg_intl_free',
          tier: 'Free',
          published: true,
          pricesMinor: { monthly: 0, quarterly: 0, yearly: 0 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: false, teamAccess: false },
          features: ['Common Free Access', 'Basic Factory Profile'],
        },
        {
          id: 'mfg_intl_pro',
          tier: 'Pro',
          published: true,
          pricesMinor: { monthly: 2200, quarterly: 5900, yearly: 19900 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: true, teamAccess: false },
          features: ['Capacity Catalogue', 'Higher Buyer Enquiries', 'SETU AI'],
        },
        {
          id: 'mfg_intl_business',
          tier: 'Business',
          published: true,
          pricesMinor: { monthly: 3900, quarterly: 9900, yearly: 34900 },
          entitlements: { aiAutoMatching: true, watermarkRemoval: true, teamAccess: true },
          features: ['Multi-Branch Profiles', 'Bulk Enquiries & Team Access'],
        },
        {
          id: 'mfg_intl_enterprise',
          tier: 'Enterprise',
          published: true,
          isCustom: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: null },
          entitlements: { aiAutoMatching: true, watermarkRemoval: true, teamAccess: true },
          features: ['Custom Limits & Dedicated Support'],
        },
      ],
    },
  },

  trade_customs_service: {
    IN: {
      currency: 'INR',
      plans: [
        {
          id: 'tcs_in_free',
          tier: 'Free',
          published: true,
          pricesMinor: { monthly: 0, quarterly: 0, yearly: 0 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: false, teamAccess: false },
          features: ['Combined FF + CHA Basic Profile', 'Directory Listing'],
        },
        {
          id: 'tcs_in_pro',
          tier: 'Pro',
          badge: 'Combined FF + CHA',
          published: true,
          pricesMinor: { monthly: 99900, quarterly: 269900, yearly: 899900 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: true, teamAccess: false },
          features: ['Quotation & Shipment Coordination', 'Doc Assistance & Basic SETU AI'],
        },
        {
          id: 'tcs_in_business',
          tier: 'Business',
          published: true,
          pricesMinor: { monthly: 199900, quarterly: 449900, yearly: 1499900 },
          entitlements: { aiAutoMatching: true, watermarkRemoval: true, teamAccess: true },
          features: ['Customs Workflow, Analytics & Team Access', 'Priority Port Visibility'],
        },
        {
          id: 'tcs_in_enterprise',
          tier: 'Enterprise',
          published: true,
          isCustom: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: null },
          entitlements: { aiAutoMatching: true, watermarkRemoval: true, teamAccess: true },
          features: ['Multi-Branch, API/ERP & Dedicated Support'],
        },
      ],
    },
    INTL: {
      currency: 'USD',
      plans: [
        {
          id: 'tcs_intl_free',
          tier: 'Free',
          published: true,
          pricesMinor: { monthly: 0, quarterly: 0, yearly: 0 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: false, teamAccess: false },
          features: ['Combined FF + CHA Basic Profile'],
        },
        {
          id: 'tcs_intl_pro',
          tier: 'Pro',
          published: true,
          pricesMinor: { monthly: 1500, quarterly: 3900, yearly: 12900 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: true, teamAccess: false },
          features: ['Quotation & Shipment Tools', 'Doc Assistance'],
        },
        {
          id: 'tcs_intl_business',
          tier: 'Business',
          published: true,
          pricesMinor: { monthly: 2900, quarterly: 6500, yearly: 21900 },
          entitlements: { aiAutoMatching: true, watermarkRemoval: true, teamAccess: true },
          features: ['Customs Workflow, Analytics & Team Access'],
        },
        {
          id: 'tcs_intl_enterprise',
          tier: 'Enterprise',
          published: true,
          isCustom: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: null },
          entitlements: { aiAutoMatching: true, watermarkRemoval: true, teamAccess: true },
          features: ['Multi-Branch & Custom Integrations'],
        },
      ],
    },
  },

  shipping_line: {
    IN: {
      currency: 'INR',
      plans: [
        {
          id: 'shp_in_basic',
          tier: 'Basic',
          published: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: 0 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: false, teamAccess: false },
          features: ['Company Profile, Routes, Ports & Basic Schedules'],
        },
        {
          id: 'shp_in_business',
          tier: 'Business',
          badge: 'Annual Only',
          published: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: 4999900 },
          entitlements: { aiAutoMatching: true, watermarkRemoval: true, teamAccess: true },
          features: ['Enhanced Line Profile & Routes', 'Shipping Workspace & Analytics'],
        },
        {
          id: 'shp_in_premium',
          tier: 'Premium',
          badge: 'Annual Only',
          published: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: 9999900 },
          entitlements: { aiAutoMatching: true, watermarkRemoval: true, teamAccess: true },
          features: ['Priority Visibility & Premium Analytics', 'Direct Booking Visibility'],
        },
        {
          id: 'shp_in_enterprise',
          tier: 'Enterprise',
          badge: '₹1,99,999+ / yr',
          published: true,
          isCustom: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: 19999900 },
          entitlements: { aiAutoMatching: true, watermarkRemoval: true, teamAccess: true },
          features: ['Multi-Office, Custom Integrations & Dedicated Account Support'],
        },
      ],
    },
    INTL: {
      currency: 'USD',
      plans: [
        {
          id: 'shp_intl_basic',
          tier: 'Basic',
          published: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: 0 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: false, teamAccess: false },
          features: ['Basic Line Profile & Schedules'],
        },
        {
          id: 'shp_intl_business',
          tier: 'Business',
          badge: 'Annual Only',
          published: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: 69900 },
          entitlements: { aiAutoMatching: true, watermarkRemoval: true, teamAccess: true },
          features: ['Enhanced Routes & Shipping Workspace'],
        },
        {
          id: 'shp_intl_premium',
          tier: 'Premium',
          badge: 'Annual Only',
          published: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: 149900 },
          entitlements: { aiAutoMatching: true, watermarkRemoval: true, teamAccess: true },
          features: ['Priority Visibility & Premium Analytics'],
        },
        {
          id: 'shp_intl_enterprise',
          tier: 'Enterprise',
          badge: '$2,999+ / yr',
          published: true,
          isCustom: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: 299900 },
          entitlements: { aiAutoMatching: true, watermarkRemoval: true, teamAccess: true },
          features: ['Multi-Office & Custom Entitlements'],
        },
      ],
    },
  },

  logistics_fleet: {
    IN: {
      currency: 'INR',
      plans: [
        {
          id: 'log_in_free',
          tier: 'Free + Usage Model',
          badge: 'No Compulsory Plan',
          published: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: 0 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: false, teamAccess: false },
          features: [
            'Free Registration, Load Board, Bidding & My Trips',
            '₹25 per completed billable MT (zero charge on incomplete/cancelled)',
          ],
        },
      ],
    },
    INTL: {
      currency: 'USD',
      plans: [
        {
          id: 'log_intl_free',
          tier: 'Free + Usage Model',
          badge: 'Country Rate',
          published: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: 0 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: false, teamAccess: false },
          features: [
            'Free Registration & Load Board',
            'Country-configured completed-order usage rate',
          ],
        },
      ],
    },
  },

  other_services: {
    IN: {
      currency: 'INR',
      plans: [
        {
          id: 'oth_in_free',
          tier: 'Free + Optional Ads',
          badge: 'No Compulsory Plan',
          published: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: 0 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: false, teamAccess: false },
          features: [
            'Warehouse, CFS/ICD, Inspection, Certification & Insurance',
            'Optional PPC, Sponsored Visibility & Custom Agreements',
          ],
        },
      ],
    },
    INTL: {
      currency: 'USD',
      plans: [
        {
          id: 'oth_intl_free',
          tier: 'Free + Optional Ads',
          badge: 'No Compulsory Plan',
          published: true,
          pricesMinor: { monthly: null, quarterly: null, yearly: 0 },
          entitlements: { aiAutoMatching: false, watermarkRemoval: false, teamAccess: false },
          features: ['Free Registration & Optional PPC / Sponsored Visibility'],
        },
      ],
    },
  },
};

export function formatMinorCurrency(amountMinor, currency = 'INR', showPlus = false) {
  if (amountMinor === null || amountMinor === undefined) return 'N/A';
  const major = Number(amountMinor) / 100;
  const meta = GLOBAL_LOCAL_CURRENCIES.find((c) => c.currency === currency);
  const symbol = meta?.symbol || (currency === 'USD' ? '$' : '₹');
  const formatted = major.toLocaleString(currency === 'USD' ? 'en-US' : 'en-IN', {
    maximumFractionDigits: major % 1 === 0 ? 0 : 2,
  });
  return `${symbol}${formatted}${showPlus ? '+' : ''}`;
}

export function getPlansForCategoryAndMarket(categoryId = 'trader', billingMarket = 'IN') {
  const cat = PRICING_CATALOGUE[categoryId] || PRICING_CATALOGUE.trader;
  const market = String(billingMarket || 'IN').toUpperCase() === 'INTL' ? 'INTL' : 'IN';
  const block = cat[market] || cat.IN;
  return {
    categoryId,
    billingMarket: market,
    currency: block.currency,
    plans: Array.isArray(block.plans) ? block.plans.filter((p) => p.published !== false) : [],
  };
}

export function calculateSubscriptionCheckout({
  categoryId,
  billingMarket = 'IN',
  planId,
  billingPeriod = 'yearly',
  gstRatePercent = 18,
}) {
  const catalogue = getPlansForCategoryAndMarket(categoryId, billingMarket);
  const plan = catalogue.plans.find((p) => p.id === planId) || catalogue.plans[0];
  if (!plan) return { valid: false, reason: 'No plan available.' };

  if (plan.isCustom) {
    return {
      valid: true,
      isCustom: true,
      plan,
      currency: catalogue.currency,
      startingFormatted: plan.pricesMinor?.yearly
        ? formatMinorCurrency(plan.pricesMinor.yearly, catalogue.currency, true)
        : null,
    };
  }

  let effectivePeriod = billingPeriod;
  let baseMinor = plan.pricesMinor?.[effectivePeriod];
  if (baseMinor === null || baseMinor === undefined) {
    effectivePeriod = 'yearly';
    baseMinor = plan.pricesMinor?.yearly ?? 0;
  }

  const isFree = baseMinor === 0;
  const taxMinor =
    !isFree && catalogue.currency === 'INR' && gstRatePercent > 0
      ? Math.round((baseMinor * gstRatePercent) / 100)
      : 0;
  const totalMinor = baseMinor + taxMinor;

  return {
    valid: true,
    isFree,
    isCustom: false,
    plan,
    effectivePeriod,
    currency: catalogue.currency,
    baseMinor,
    taxMinor,
    totalMinor,
    baseFormatted: formatMinorCurrency(baseMinor, catalogue.currency),
    taxFormatted: formatMinorCurrency(taxMinor, catalogue.currency),
    totalFormatted: formatMinorCurrency(totalMinor, catalogue.currency),
  };
}
