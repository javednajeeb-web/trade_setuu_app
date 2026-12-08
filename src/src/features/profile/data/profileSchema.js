/**
 * Trade SETUU — Profile & Business Schema
 * File: src/src/features/profile/data/profileSchema.js
 *
 * Defines constants, default structures, catalog limits, and normalization
 * helpers for the Profile & Business module.
 */

export const PROFILE_IDENTITY_MODES = Object.freeze({
  BOTH: 'both',
  PERSONAL: 'personal',
  BUSINESS: 'business',
});

export const PROFILE_TABS = Object.freeze([
  { id: 'overview', label: 'Overview' },
  { id: 'storefront', label: 'Storefront' },
  { id: 'products', label: 'Products' },
  { id: 'documents', label: 'Documents' },
  { id: 'activity', label: 'Activity' },
  { id: 'more', label: 'More' },
]);

export const PROFILE_DOCUMENT_CATEGORIES = Object.freeze([
  { id: 'iec', label: 'IEC (Import Export Code)', sensitive: true },
  { id: 'gst', label: 'GST Registration', sensitive: true },
  { id: 'pan', label: 'Business PAN', sensitive: true },
  { id: 'fssai', label: 'FSSAI License', sensitive: false },
  { id: 'apeda', label: 'APEDA / Commodity Board', sensitive: false },
  { id: 'iso', label: 'ISO / Quality Certificate', sensitive: false },
]);

export const CATALOG_LIMITS = Object.freeze({
  RECOMMENDED_MIN_PRODUCTS: 5,
  BETA_UNLIMITED: true,
  LIVE_FREE_MAX_PRODUCTS: 10,
  LIVE_PAID_UNLIMITED: true,
  TWO_PAGE_PROFILE_MAX_PAGES: 2,
});

export const DEFAULT_PROFILE_DATA = Object.freeze({
  identityMode: PROFILE_IDENTITY_MODES.BOTH,
  personal: {
    fullName: '',
    designation: '',
    photoUrl: null,
    showPersonalPhoto: true,
    professionalPhotoStatus: 'active', // 'active' | 'hidden'
  },
  business: {
    companyName: '',
    businessType: '',
    tagline: '',
    description: '',
    establishedYear: '',
    teamSize: '',
    annualTurnover: '',
    address: '',
    city: '',
    state: '',
    country: '',
    website: '',
    businessEmail: '',
    businessPhone: '',
    logoUrl: null,
    coverImageUrl: null,
    iecCode: '',
    iecStatus: '',
    gstNumber: '',
    gstStatus: '',
    exportMarkets: '',
    supplyCapacity: '',
    moqSummary: '',
  },
  visibility: {
    address: 'public', // 'public' | 'private'
    businessEmail: 'private', // 'public' | 'private'
    businessPhone: 'private', // 'public' | 'private'
  },
  storefront: {
    slug: '',
    showProductPrices: false,
    showContactDetails: true,
    selectedThemeId: 'setuu_teal',
  },
  verification: {
    status: 'unverified', // 'unverified' | 'pending' | 'verified'
    level: null, // e.g., 'standard' | 'trade'
    documentsVerified: false,
    earnedTrust: false,
  },
  subscription: {
    plan: 'free', // 'free' | 'pro' | 'enterprise'
    status: 'inactive', // 'active' | 'inactive'
  },
  responsePerformance: {
    responseRate: null,
    averageResponseTime: null,
    highResponse: false,
  },
  activityStats: {
    postsCount: 0,
    productsCount: 0,
    connectionsCount: 0,
    responseRate: null,
    averageResponseTime: null,
  },
  ratingSummary: {
    averageRating: null,
    totalReviews: 0,
  },
  reviews: [],
  documents: [],
  products: [],
});

function asObject(val) {
  return val && typeof val === 'object' && !Array.isArray(val) ? val : {};
}

export function createNormalizedProfile(rawProfile = {}) {
  const src = asObject(rawProfile);
  const mode = Object.values(PROFILE_IDENTITY_MODES).includes(src.identityMode)
    ? src.identityMode
    : DEFAULT_PROFILE_DATA.identityMode;

  return {
    ...DEFAULT_PROFILE_DATA,
    ...src,
    identityMode: mode,
    personal: {
      ...DEFAULT_PROFILE_DATA.personal,
      ...asObject(src.personal),
    },
    business: {
      ...DEFAULT_PROFILE_DATA.business,
      ...asObject(src.business),
    },
    visibility: {
      ...DEFAULT_PROFILE_DATA.visibility,
      ...asObject(src.visibility),
    },
    storefront: {
      ...DEFAULT_PROFILE_DATA.storefront,
      ...asObject(src.storefront),
    },
    verification: {
      ...DEFAULT_PROFILE_DATA.verification,
      ...asObject(src.verification),
    },
    subscription: {
      ...DEFAULT_PROFILE_DATA.subscription,
      ...asObject(src.subscription),
    },
    responsePerformance: {
      ...DEFAULT_PROFILE_DATA.responsePerformance,
      ...asObject(src.responsePerformance),
    },
    activityStats: {
      ...DEFAULT_PROFILE_DATA.activityStats,
      ...asObject(src.activityStats),
    },
    ratingSummary: {
      ...DEFAULT_PROFILE_DATA.ratingSummary,
      ...asObject(src.ratingSummary),
    },
    reviews: Array.isArray(src.reviews) ? src.reviews : [],
    documents: Array.isArray(src.documents) ? src.documents : [],
    products: Array.isArray(src.products) ? src.products : [],
  };
}
