/**
 * Trade SETUU — Quick Tools Universal Search, Favourites & Recently Viewed Service
 * File: src/src/features/quick-tools/services/quickToolsService.js
 */

import {
  INCOTERMS_2020_RULES,
  HS_CODE_CANDIDATES,
  COUNTRY_PORT_RECORDS,
  TRADE_DICTIONARY_TERMS,
} from '../config/quickToolsConfig';

export function searchAcrossQuickTools(rawQuery = '') {
  const q = String(rawQuery || '').trim().toLowerCase();
  if (!q) return [];

  const results = [];

  // 1. Incoterms 2020
  INCOTERMS_2020_RULES.forEach((rule) => {
    const hay = [
      rule.code,
      rule.fullName,
      rule.modeLabel,
      rule.shortEn,
      rule.shortHi,
      rule.deliveryPoint,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    if (hay.includes(q)) {
      results.push({
        refId: `incoterm_${rule.code}`,
        toolId: 'incoterms',
        toolLabelEn: 'Incoterms Quick Guide',
        toolLabelHi: 'इन्कोटर्म्स क्विक गाइड',
        title: `${rule.code} — ${rule.fullName}`,
        subtitleEn: rule.shortEn,
        subtitleHi: rule.shortHi,
        badge: rule.modeType === 'sea' ? 'Sea / Waterway' : 'Any Mode',
        payload: rule,
      });
    }
  });

  // 2. HS Code Candidates
  HS_CODE_CANDIDATES.forEach((hs) => {
    const hay = [
      hs.hsCode,
      hs.indiaCode8,
      hs.title,
      hs.chapterHeading,
      hs.category,
      ...(hs.keywords || []),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    if (hay.includes(q)) {
      results.push({
        refId: hs.id,
        toolId: 'hs_code',
        toolLabelEn: 'HS Code Finder',
        toolLabelHi: 'HS कोड फाइंडर',
        title: `HS ${hs.hsCode} — ${hs.title}`,
        subtitleEn: `${hs.chapterHeading} • India ITC(HS): ${hs.indiaCode8}`,
        subtitleHi: `${hs.chapterHeading} • भारत ITC(HS): ${hs.indiaCode8}`,
        badge: 'Candidate Ref',
        payload: hs,
      });
    }
  });

  // 3. Country & Port Directory
  COUNTRY_PORT_RECORDS.forEach((loc) => {
    const hay = [
      loc.locationName,
      loc.city,
      loc.country,
      loc.iso2,
      loc.currency,
      loc.unLocode,
      loc.iataCode,
      loc.region,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    if (hay.includes(q)) {
      results.push({
        refId: loc.id,
        toolId: 'country_port',
        toolLabelEn: 'Country & Port Directory',
        toolLabelHi: 'देश व पोर्ट डायरेक्टरी',
        title: `${loc.locationName} (${loc.country})`,
        subtitleEn: `UN/LOCODE: ${loc.unLocode} • IATA: ${loc.iataCode} • ${loc.currency}`,
        subtitleHi: `UN/LOCODE: ${loc.unLocode} • IATA: ${loc.iataCode} • ${loc.currency}`,
        badge: loc.unLocode,
        payload: loc,
      });
    }
  });

  // 4. Trade Terms Dictionary & Finance Payment Terms
  TRADE_DICTIONARY_TERMS.forEach((t) => {
    const hay = [
      t.term,
      t.fullName,
      t.category,
      t.meaningEn,
      t.meaningHi,
      t.exampleEn,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    if (hay.includes(q)) {
      results.push({
        refId: t.id,
        toolId: 'dictionary',
        toolLabelEn:
          t.category === 'payment_terms'
            ? 'Trade Dictionary • Payment Terms'
            : 'Trade Terms Dictionary',
        toolLabelHi:
          t.category === 'payment_terms'
            ? 'ट्रेड डिक्शनरी • पेमेंट टर्म्स'
            : 'ट्रेड टर्म्स डिक्शनरी',
        title: `${t.term} — ${t.fullName}`,
        subtitleEn: t.meaningEn,
        subtitleHi: t.meaningHi,
        badge: t.category === 'payment_terms' ? 'Payment Term' : 'Dictionary',
        payload: t,
      });
    }
  });

  return results;
}

export function toggleFavouriteRef(currentList = [], refItem) {
  const list = Array.isArray(currentList) ? currentList : [];
  if (!refItem || !refItem.refId) return list;
  const exists = list.some((it) => it.refId === refItem.refId);
  if (exists) {
    return list.filter((it) => it.refId !== refItem.refId);
  }
  return [{ ...refItem, savedAt: new Date().toISOString() }, ...list].slice(0, 30);
}

export function pushRecentlyViewedRef(currentList = [], refItem, maxItems = 8) {
  const list = Array.isArray(currentList) ? currentList : [];
  if (!refItem || !refItem.refId) return list;
  const filtered = list.filter((it) => it.refId !== refItem.refId);
  return [{ ...refItem, viewedAt: new Date().toISOString() }, ...filtered].slice(0, maxItems);
}
