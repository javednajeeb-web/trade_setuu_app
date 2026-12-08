/**
 * Trade SETUU — Business Dashboard Aggregation Service (v2.0)
 * File: src/features/businessDashboard/services/businessDashboardService.js
 *
 * Aggregates read-only summaries from source modules without duplicating
 * underlying data or inventing production numbers.
 */

function toSafeNumber(val, fallback = null) {
  if (val === null || val === undefined || val === '') return fallback;
  if (typeof val === 'number') return Number.isFinite(val) ? val : fallback;
  const cleaned = String(val).replace(/[^0-9.-]/g, '');
  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function toCount(val, fallback = 0) {
  const n = toSafeNumber(val, null);
  return n === null ? fallback : Math.max(0, Math.round(n));
}

export function getRolePipelineStages(roleText = '', appLanguage = 'English') {
  const isHi = appLanguage === 'हिन्दी';
  const r = String(roleText || '').toLowerCase();

  if (r.includes('transport') || r.includes('logistics') || r.includes('fleet')) {
    return isHi
      ? ['बुकिंग्स', 'पिकअप', 'ट्रांज़िट', 'डिलीवर्ड']
      : ['Bookings', 'Pickup', 'In Transit', 'Delivered'];
  }

  return isHi
    ? ['लीड्स', 'नेगोशिएशन', 'कन्फ़र्म', 'पूर्ण']
    : ['Leads', 'Negotiation', 'Confirmed', 'Completed'];
}

export function buildDashboardSummary(rawSources = {}, options = {}) {
  const src = rawSources && typeof rawSources === 'object' ? rawSources : {};
  const profile = src.profile && typeof src.profile === 'object' ? src.profile : {};
  const business = profile.business && typeof profile.business === 'object' ? profile.business : {};
  const personal = profile.personal && typeof profile.personal === 'object' ? profile.personal : {};
  const roleLabel = business.businessType || personal.designation || options.role || '';

  const docsList = Array.isArray(src.documents) ? src.documents : [];
  const docStats = src.documentCounts || {};

  let quotationsCount = toCount(docStats.quotations, 0);
  let piCount = toCount(docStats.pi, 0);
  let poCount = toCount(docStats.po, 0);
  let othersCount = toCount(docStats.others, 0);

  if (docsList.length > 0 && quotationsCount === 0 && piCount === 0 && poCount === 0 && othersCount === 0) {
    for (const d of docsList) {
      const t = String(d?.docType || d?.type || '').toUpperCase();
      if (t === 'QUOTE' || t === 'QUOTATION') quotationsCount += 1;
      else if (t === 'PI' || t === 'PROFORMA_INVOICE') piCount += 1;
      else if (t === 'PO' || t === 'PURCHASE_ORDER') poCount += 1;
      else othersCount += 1;
    }
  }

  const recentDocs = Array.isArray(src.recentDocuments)
    ? src.recentDocuments.slice(0, 5)
    : docsList.slice(0, 5).map((d, idx) => ({
        id: d?.id || `doc_${idx}`,
        docNumber: d?.docNumber || d?.docRef || d?.number || '',
        title: d?.title || d?.commodity || '',
        docType: d?.docType || d?.type || '',
        counterparty: d?.buyerName || d?.counterparty || '',
        amount: d?.amount || '',
        date: d?.date || d?.updatedAt || '',
        status: d?.status || '',
        module: 'docforge',
      }));

  const shipmentsList = Array.isArray(src.shipments) ? src.shipments : [];
  const shipStats = src.logistics || {};

  let readyCount = toCount(shipStats.ready, 0);
  let inTransitCount = toCount(shipStats.inTransit, 0);
  let arrivingSoonCount = toCount(shipStats.arrivingSoon, 0);
  let delayedCount = toCount(shipStats.delayed, 0);

  if (shipmentsList.length > 0 && readyCount === 0 && inTransitCount === 0 && arrivingSoonCount === 0 && delayedCount === 0) {
    for (const s of shipmentsList) {
      const st = String(s?.status || '').toLowerCase();
      if (st.includes('delay')) delayedCount += 1;
      else if (st.includes('arriv')) arrivingSoonCount += 1;
      else if (st.includes('transit')) inTransitCount += 1;
      else readyCount += 1;
    }
  }

  const leadsCount = toCount(src.pipeline?.leads, 0);
  const negotiationCount = toCount(src.pipeline?.negotiation, 0);
  const confirmedCount = toCount(src.pipeline?.confirmed, 0);
  const completedCount = toCount(src.pipeline?.completed, 0);

  const enquiriesKpi = toSafeNumber(src.kpis?.enquiries, null);
  const activeDealsKpi = toSafeNumber(
    src.kpis?.activeDeals,
    leadsCount + negotiationCount > 0 ? leadsCount + negotiationCount : null
  );
  const confirmedOrdersKpi = toSafeNumber(
    src.kpis?.confirmedOrders,
    confirmedCount > 0 ? confirmedCount : null
  );
  const activeShipmentsKpi = toSafeNumber(
    src.kpis?.activeShipments,
    inTransitCount + readyCount > 0 ? inTransitCount + readyCount : null
  );

  const rawActions = Array.isArray(src.actionItems) ? src.actionItems : [];
  const seenActionIds = new Set();
  const dedupedActions = rawActions.filter((item, idx) => {
    const key = String(item?.id || item?.recordId || item?.title || `act_${idx}`);
    if (seenActionIds.has(key)) return false;
    seenActionIds.add(key);
    return true;
  });

  const rawCommodities = Array.isArray(src.commodities)
    ? src.commodities
    : Array.isArray(profile.products)
    ? profile.products
    : [];

  const commodities = rawCommodities.map((c, idx) => ({
    id: c?.id || `comm_${idx}`,
    name: c?.productName || c?.name || c?.commodity || '',
    meta:
      c?.meta ||
      [c?.category, c?.variety, c?.grade].filter(Boolean).join(' · ') ||
      '',
    module: 'catalogue',
  })).filter((c) => c.name);

  const recentActivities = Array.isArray(src.recentActivities)
    ? src.recentActivities.slice(0, 8).map((ev, idx) => ({
        id: ev?.id || `ev_${idx}`,
        title: ev?.title || ev?.summary || '',
        detail: ev?.detail || ev?.counterparty || '',
        timeLabel: ev?.timeLabel || ev?.time || '',
        module: ev?.module || 'business_dashboard',
        recordId: ev?.recordId || ev?.id,
      })).filter((ev) => ev.title)
    : [];

  const financial = src.financial && typeof src.financial === 'object' ? src.financial : {};

  return {
    roleLabel,
    pipelineStages: getRolePipelineStages(roleLabel, options.appLanguage),
    kpis: {
      enquiries: enquiriesKpi,
      activeDeals: activeDealsKpi,
      confirmedOrders: confirmedOrdersKpi,
      activeShipments: activeShipmentsKpi,
    },
    actionItems: dedupedActions,
    pipeline: {
      leads: leadsCount,
      negotiation: negotiationCount,
      confirmed: confirmedCount,
      completed: completedCount,
      totalDeals:
        toSafeNumber(src.pipeline?.totalDeals, null) ??
        leadsCount + negotiationCount + confirmedCount + completedCount,
    },
    performanceSeries: Array.isArray(src.performanceSeries) ? src.performanceSeries : [],
    documents: {
      quotations: quotationsCount,
      pi: piCount,
      po: poCount,
      others: othersCount,
      recent: recentDocs,
    },
    logistics: {
      ready: readyCount,
      inTransit: inTransitCount,
      arrivingSoon: arrivingSoonCount,
      delayed: delayedCount,
    },
    financial: {
      currency: financial.currency || '',
      receivables: toSafeNumber(financial.receivables, null),
      payables: toSafeNumber(financial.payables, null),
      walletEscrow: toSafeNumber(financial.walletEscrow, null),
    },
    commodities,
    recentActivities,
  };
}

export default {
  getRolePipelineStages,
  buildDashboardSummary,
};
