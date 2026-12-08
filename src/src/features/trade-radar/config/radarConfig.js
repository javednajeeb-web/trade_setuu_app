/**
 * Trade SETUU — Trade Radar Configuration (Screen 03)
 * File: src/src/features/trade-radar/config/radarConfig.js
 */

export const RADAR_CATEGORIES = [
  { id: 'all', labelEn: 'All', labelHi: 'सभी' },
  { id: 'buyer', labelEn: 'Buyers', labelHi: 'बायर्स' },
  { id: 'supplier', labelEn: 'Suppliers', labelHi: 'सप्लायर्स' },
  { id: 'requirement', labelEn: 'Requirements', labelHi: 'रिक्वायरमेंट्स' },
  { id: 'logistics', labelEn: 'Logistics', labelHi: 'लॉजिस्टिक्स' },
];

export const RADAR_TRADE_TYPES = [
  { id: 'all', labelEn: 'All', labelHi: 'सभी' },
  { id: 'import', labelEn: 'Import', labelHi: 'इम्पोर्ट' },
  { id: 'export', labelEn: 'Export', labelHi: 'एक्सपोर्ट' },
];

export const PREFERENCE_TRADE_TYPES = [
  { id: 'both', labelEn: 'Both', labelHi: 'दोनों' },
  { id: 'export', labelEn: 'Export', labelHi: 'एक्सपोर्ट' },
  { id: 'import', labelEn: 'Import', labelHi: 'इम्पोर्ट' },
];

export const VERIFICATION_STATUS_MAP = {
  verified: { en: 'Verified', hi: 'सत्यापित' },
  unverified: { en: 'Unverified', hi: 'असत्यापित' },
  pending: { en: 'Verification Pending', hi: 'सत्यापन लंबित' },
  unavailable: { en: 'Source Unavailable', hi: 'स्रोत उपलब्ध नहीं' },
};

export const DEFAULT_RADAR_PREFERENCES = {
  hsnCodes: [],
  countries: [],
  commodities: [],
  industries: [],
  tradeType: 'both',
  minQuantity: null,
  maxQuantity: null,
  notificationFrequency: 'instant',
  notificationsEnabled: true,
  updatedAt: null,
};

export default {
  RADAR_CATEGORIES,
  RADAR_TRADE_TYPES,
  PREFERENCE_TRADE_TYPES,
  VERIFICATION_STATUS_MAP,
  DEFAULT_RADAR_PREFERENCES,
};
