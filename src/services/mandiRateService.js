// src/services/mandiRatesService.js

export const DATA_GOV_API_KEY =
  '579b464db66ec23bdd00000126e3ad53d0e049c374bb6bbccfee0b03';

export const AGMARKNET_RESOURCE_ID =
  '9ef84268-d588-465a-a308-a864a43d0070';

function normalizeCategory(commodity = '', groupName = '') {
  const hay = `${commodity} ${groupName}`.toLowerCase();
  if (
    hay.includes('rice') ||
    hay.includes('paddy') ||
    hay.includes('maize') ||
    hay.includes('wheat') ||
    hay.includes('jowar') ||
    hay.includes('bajra') ||
    hay.includes('grain')
  ) {
    return 'Grains';
  }
  if (
    hay.includes('chana') ||
    hay.includes('gram') ||
    hay.includes('tur') ||
    hay.includes('arhar') ||
    hay.includes('moong') ||
    hay.includes('urad') ||
    hay.includes('masoor') ||
    hay.includes('lentil') ||
    hay.includes('pulse')
  ) {
    return 'Pulses';
  }
  if (
    hay.includes('soyabean') ||
    hay.includes('soybean') ||
    hay.includes('mustard') ||
    hay.includes('groundnut') ||
    hay.includes('sesame') ||
    hay.includes('castor') ||
    hay.includes('oilseed')
  ) {
    return 'Oilseeds';
  }
  if (
    hay.includes('pepper') ||
    hay.includes('turmeric') ||
    hay.includes('chilli') ||
    hay.includes('jeera') ||
    hay.includes('cumin') ||
    hay.includes('coriander') ||
    hay.includes('cardamom') ||
    hay.includes('nutmeg') ||
    hay.includes('spice')
  ) {
    return 'Spices';
  }
  if (
    hay.includes('banana') ||
    hay.includes('mango') ||
    hay.includes('apple') ||
    hay.includes('orange') ||
    hay.includes('grape') ||
    hay.includes('pomegranate') ||
    hay.includes('fruit')
  ) {
    return 'Fruits';
  }
  if (
    hay.includes('cabbage') ||
    hay.includes('onion') ||
    hay.includes('potato') ||
    hay.includes('tomato') ||
    hay.includes('cauliflower') ||
    hay.includes('vegetable')
  ) {
    return 'Vegetables';
  }
  return 'Grains';
}

function parsePriceNumber(val) {
  const cleaned = String(val ?? '').replace(/[^0-9.]/g, '');
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export async function fetchAgmarknetMandis({
  apiKey = DATA_GOV_API_KEY,
  resourceId = AGMARKNET_RESOURCE_ID,
  limit = 60,
  commodityFilter = '',
} = {}) {
  const keyToUse = String(apiKey || '').trim();
  const resIdToUse = String(resourceId || '').trim();

  if (!keyToUse || !resIdToUse) {
    return {
      records: [],
      isLiveApi: false,
      reason: !keyToUse ? 'NO_API_KEY' : 'NO_RESOURCE_ID',
    };
  }

  const params = new URLSearchParams({
    'api-key': keyToUse,
    format: 'json',
    limit: String(limit),
  });

  if (commodityFilter && commodityFilter.trim()) {
    params.append('filters[commodity]', commodityFilter.trim());
  }

  const url = `https://api.data.gov.in/resource/${resIdToUse}?${params.toString()}`;
  const controller =
    typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), 9000) : null;

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller ? controller.signal : undefined,
    });

    if (timeoutId) clearTimeout(timeoutId);
    if (!response.ok) {
      return {
        records: [],
        isLiveApi: false,
        reason: `HTTP_${response.status}`,
      };
    }

    const json = await response.json();
    const rawList = Array.isArray(json?.records) ? json.records : [];

    const mapped = rawList
      .map((rec, idx) => {
        const commodity = String(
          rec.commodity || rec.Commodity || rec.commodity_name || ''
        ).trim();
        const market = String(
          rec.market || rec.Market || rec.mandi || ''
        ).trim();
        const state = String(rec.state || rec.State || '').trim();
        const variety = String(rec.variety || rec.Variety || '').trim();
        const arrivalDate = String(
          rec.arrival_date || rec.Arrival_Date || rec.arrivalDate || ''
        ).trim();

        const modalRaw =
          rec.modal_price ?? rec.Modal_Price ?? rec.max_price ?? rec.min_price;
        const modalPrice = parsePriceNumber(modalRaw);
        if (!commodity || !modalPrice) return null;

        const ratePerQtl = Math.round(modalPrice);
        const minNum = parsePriceNumber(rec.min_price ?? rec.Min_Price);
        const maxNum = parsePriceNumber(rec.max_price ?? rec.Max_Price);
        const minRate = minNum ? Math.round(minNum) : Math.round(ratePerQtl * 0.97);
        const maxRate = maxNum ? Math.round(maxNum) : Math.round(ratePerQtl * 1.02);
        const avgRate = Math.round((minRate + maxRate) / 2);

        const baseForDelta = minNum ? Math.round(minNum) : ratePerQtl;
        const delta = ratePerQtl - baseForDelta;
        const pct =
          baseForDelta > 0
            ? Number(((delta / baseForDelta) * 100).toFixed(2))
            : 0;

        const category = normalizeCategory(commodity, variety);
        const displayName = variety ? `${commodity} (${variety})` : commodity;
        const marketLabel =
          [market, state].filter(Boolean).join(', ') || 'APMC Mandi';

        return {
          id: `agm-${idx}-${commodity}-${market}`.replace(/\s+/g, '_'),
          name: displayName,
          market: `${marketLabel} • Local Mandi`,
          scope: 'local',
          category,
          unit: '₹ / Qtl',
          currentRate: ratePerQtl,
          minRate,
          maxRate,
          avgRate,
          arrivalDate,
          delta,
          pct,
          mode: 'Live',
          statusTag: 'Live',
          sourceNote: arrivalDate
            ? `Agmarknet • ${arrivalDate}`
            : 'Agmarknet (data.gov.in)',
          sessionLabel: 'Mandi Feed',
        };
      })
      .filter(Boolean);

    return {
      records: mapped,
      isLiveApi: mapped.length > 0,
      reason: mapped.length > 0 ? 'OK' : 'EMPTY_RECORDS',
    };
  } catch (err) {
    if (timeoutId) clearTimeout(timeoutId);
    return {
      records: [],
      isLiveApi: false,
      reason: 'NETWORK_OR_TIMEOUT',
    };
  }
}
