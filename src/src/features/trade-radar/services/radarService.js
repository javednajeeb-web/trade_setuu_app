/**
 * Trade SETUU — Trade Radar Service (Screen 03)
 * File: src/src/features/trade-radar/services/radarService.js
 *
 * Handles opportunity filtering, Personal/Global radar scope,
 * saved reference management, and common notification event payloads.
 * Does not implement AI Auto-Matching (Screen 04).
 */

import { DEFAULT_RADAR_PREFERENCES } from '../config/radarConfig';

export function normalizeRadarPreferences(rawPrefs = {}, profile = null) {
  const p = rawPrefs && typeof rawPrefs === 'object' ? rawPrefs : {};
  const fallbackCommodities = Array.isArray(profile?.products)
    ? profile.products
        .map((item) => item?.productName || item?.name || item?.commodity || '')
        .filter(Boolean)
    : [];

  return {
    ...DEFAULT_RADAR_PREFERENCES,
    ...p,
    hsnCodes: Array.isArray(p.hsnCodes) ? p.hsnCodes : [],
    countries: Array.isArray(p.countries) ? p.countries : [],
    commodities:
      Array.isArray(p.commodities) && p.commodities.length > 0
        ? p.commodities
        : fallbackCommodities,
    industries: Array.isArray(p.industries) ? p.industries : [],
    tradeType: p.tradeType || 'both',
  };
}

export function isOpportunityActive(item) {
  if (!item || typeof item !== 'object') return false;
  const status = String(item.status || 'active').toLowerCase();
  if (status === 'expired' || status === 'closed' || status === 'removed') {
    return false;
  }
  if (item.expiresAt) {
    const expTime = Date.parse(item.expiresAt);
    if (!Number.isNaN(expTime) && expTime < Date.now()) {
      return false;
    }
  }
  return true;
}

export function matchesPersonalRadar(item, preferences, profile) {
  const prefHsn = (preferences?.hsnCodes || []).map((x) => String(x).toLowerCase());
  const prefCountries = (preferences?.countries || []).map((x) => String(x).toLowerCase());
  const prefCommodities = (preferences?.commodities || []).map((x) =>
    String(x).toLowerCase()
  );
  const prefIndustries = (preferences?.industries || []).map((x) =>
    String(x).toLowerCase()
  );

  const bizRole = String(
    profile?.business?.businessType || profile?.personal?.designation || ''
  ).toLowerCase();

  const hasAnyPreference =
    prefHsn.length > 0 ||
    prefCountries.length > 0 ||
    prefCommodities.length > 0 ||
    prefIndustries.length > 0 ||
    Boolean(bizRole);

  if (!hasAnyPreference) return true;

  const itemHsn = String(item?.hsnCode || '').toLowerCase();
  const itemCountry = `${item?.country || ''} ${item?.destination || ''} ${
    item?.originCountry || ''
  }`.toLowerCase();
  const itemCommodity = `${item?.commodity || ''} ${item?.product || ''} ${
    item?.title || ''
  }`.toLowerCase();
  const itemIndustry = String(item?.industry || '').toLowerCase();

  return (
    (prefHsn.length > 0 && prefHsn.some((h) => itemHsn.includes(h))) ||
    (prefCountries.length > 0 && prefCountries.some((c) => itemCountry.includes(c))) ||
    (prefCommodities.length > 0 && prefCommodities.some((m) => itemCommodity.includes(m))) ||
    (prefIndustries.length > 0 && prefIndustries.some((ind) => itemIndustry.includes(ind))) ||
    (bizRole && itemIndustry && itemIndustry.includes(bizRole))
  );
}

export function filterRadarOpportunities(opportunities = [], filters = {}, context = {}) {
  const list = Array.isArray(opportunities) ? opportunities : [];
  const radarMode = filters.radarMode || 'personal';
  const category = filters.category || 'all';
  const tradeType = filters.tradeType || 'all';
  const onlySaved = Boolean(filters.onlySaved);
  const savedSet = context.savedSet || new Set();
  const preferences = normalizeRadarPreferences(context.preferences, context.profile);

  const q = String(filters.searchText || '').trim().toLowerCase();
  const hsnQ = String(filters.hsnFilter || '').trim().toLowerCase();
  const countryQ = String(filters.countryFilter || '').trim().toLowerCase();
  const commQ = String(filters.commodityFilter || '').trim().toLowerCase();

  return list.filter((item) => {
    if (!isOpportunityActive(item)) return false;

    if (onlySaved && !savedSet.has(item.id)) return false;

    if (category !== 'all') {
      const cat = String(item.category || item.type || '').toLowerCase();
      if (!cat.includes(category)) return false;
    }

    if (tradeType !== 'all') {
      const tt = String(item.tradeType || '').toLowerCase();
      if (tt && tt !== tradeType && tt !== 'both') return false;
    }

    if (radarMode === 'personal' && !matchesPersonalRadar(item, preferences, context.profile)) {
      return false;
    }

    if (hsnQ && !String(item.hsnCode || '').toLowerCase().includes(hsnQ)) return false;

    if (
      countryQ &&
      !`${item.country || ''} ${item.destination || ''} ${item.originCountry || ''} ${
        item.location || ''
      }`
        .toLowerCase()
        .includes(countryQ)
    ) {
      return false;
    }

    if (
      commQ &&
      !`${item.commodity || ''} ${item.product || ''} ${item.title || ''}`
        .toLowerCase()
        .includes(commQ)
    ) {
      return false;
    }

    if (q) {
      const haystack = [
        item.title,
        item.commodity,
        item.product,
        item.hsnCode,
        item.country,
        item.destination,
        item.originCountry,
        item.location,
        item.source,
        item.industry,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

export function buildRadarNotificationEvents(opportunities = [], preferences = {}, seenIds = new Set()) {
  const prefs = normalizeRadarPreferences(preferences);
  if (prefs.notificationsEnabled === false) return [];

  const events = [];
  for (const item of Array.isArray(opportunities) ? opportunities : []) {
    if (!isOpportunityActive(item) || !item?.id) continue;
    const dedupeKey = `radar_${item.id}`;
    if (seenIds.has(dedupeKey)) continue;

    const matches = matchesPersonalRadar(item, prefs, null);
    if (!matches) continue;

    events.push({
      id: dedupeKey,
      source: 'trade_radar',
      opportunityId: item.id,
      originalRecordId: item.originalRecordId || item.id,
      title: item.title || 'New Matching Trade Opportunity',
      body: [
        item.commodity || item.product,
        item.quantity ? `${item.quantity}${item.unit ? ` ${item.unit}` : ''}` : '',
        item.country || item.destination,
      ]
        .filter(Boolean)
        .join(' • '),
      target: {
        module: 'trade_radar',
        opportunityId: item.id,
        opportunity: item,
      },
      createdAt: new Date().toISOString(),
    });
  }
  return events;
}

export default {
  normalizeRadarPreferences,
  isOpportunityActive,
  matchesPersonalRadar,
  filterRadarOpportunities,
  buildRadarNotificationEvents,
};
