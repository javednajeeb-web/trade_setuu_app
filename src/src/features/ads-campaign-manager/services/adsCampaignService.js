/**
 * Trade SETUU — Ads & Campaign Manager Service (v1.0)
 * File: src/src/features/ads-campaign-manager/services/adsCampaignService.js
 *
 * Handles:
 * - Real campaign KPIs & performance metrics calculation (no fabricated metrics)
 * - Campaign validation, submission to approval & lifecycle transitions
 * - Filtering, duplication & budget/spend updates
 */

export function calculateCampaignMetrics(campaign = {}) {
  const impressions = Number(campaign.impressions || 0);
  const clicks = Number(campaign.clicks || 0);
  const enquiries = Number(campaign.enquiries || 0);
  const totalBudget = Number(campaign.total_budget || 0);
  const amountSpent = Number(campaign.amount_spent || 0);

  const ctr = impressions > 0 ? ((clicks / impressions) * 100).toFixed(2) : '0.00';
  const remainingBudget = Math.max(0, totalBudget - amountSpent);
  const costPerEnquiry = enquiries > 0 ? (amountSpent / enquiries).toFixed(2) : null;

  return {
    impressions,
    clicks,
    enquiries,
    ctr,
    totalBudget,
    amountSpent,
    remainingBudget,
    costPerEnquiry,
  };
}

export function buildAdsDashboardSummary(campaigns = []) {
  const list = Array.isArray(campaigns) ? campaigns : [];

  let activeCount = 0;
  let pendingCount = 0;
  let draftCount = 0;
  let totalImpressions = 0;
  let totalClicks = 0;
  let totalEnquiries = 0;
  let totalSpend = 0;
  let totalBudget = 0;

  list.forEach((c) => {
    if (!c) return;
    if (c.status === 'active') activeCount += 1;
    if (c.status === 'pending_approval') pendingCount += 1;
    if (c.status === 'draft') draftCount += 1;

    totalImpressions += Number(c.impressions || 0);
    totalClicks += Number(c.clicks || 0);
    totalEnquiries += Number(c.enquiries || 0);
    totalSpend += Number(c.amount_spent || 0);
    totalBudget += Number(c.total_budget || 0);
  });

  const avgCtr =
    totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(2) : '0.00';

  return {
    totalCampaigns: list.length,
    activeCampaigns: activeCount,
    pendingApproval: pendingCount,
    draftCampaigns: draftCount,
    totalImpressions,
    totalClicks,
    totalEnquiries,
    totalSpend,
    totalBudget,
    avgCtr,
  };
}

export function filterCampaigns(campaigns = [], { status = 'all', query = '' } = {}) {
  const q = String(query || '').trim().toLowerCase();

  return (Array.isArray(campaigns) ? campaigns : []).filter((c) => {
    if (!c) return false;
    if (status && status !== 'all' && c.status !== status) {
      return false;
    }
    if (q) {
      const hay = [
        c.name,
        c.headline,
        c.description,
        c.source_record_id,
        c.format_id,
        c.objective_id,
        ...(c.audience?.countries || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function validateCampaignDraft(draft = {}) {
  const errors = [];
  if (!String(draft.name || '').trim()) {
    errors.push('Campaign name is required.');
  }
  if (!String(draft.headline || '').trim()) {
    errors.push('Campaign headline is required.');
  }
  const daily = Number(draft.daily_budget || 0);
  const total = Number(draft.total_budget || 0);
  if (Number.isNaN(total) || total <= 0) {
    errors.push('Total campaign budget must be greater than 0.');
  }
  if (daily > 0 && total > 0 && daily > total) {
    errors.push('Daily budget cannot exceed total campaign budget.');
  }
  return {
    valid: errors.length === 0,
    errors,
  };
}

export function createCampaignRecord(payload = {}, asDraft = false) {
  const now = Date.now();
  const totalBudget = Math.max(0, Number(payload.total_budget || 0));
  const dailyBudget = Math.max(0, Number(payload.daily_budget || 0));
  const bidAmount = Math.max(0, Number(payload.bid_amount || 0));

  return {
    campaign_id: payload.campaign_id || `cmp_${now}`,
    name: String(payload.name || '').trim(),
    objective_id: payload.objective_id || 'product_promotion',
    format_id: payload.format_id || 'sponsored_listings',
    source_type: payload.source_type || 'product_catalogue',
    source_record_id: String(payload.source_record_id || '').trim(),
    headline: String(payload.headline || '').trim(),
    description: String(payload.description || '').trim(),
    cta: payload.cta || 'View Product',
    placement_id: payload.placement_id || 'product_discovery',
    bidding_model: payload.bidding_model || 'cpc',
    bid_amount: bidAmount,
    daily_budget: dailyBudget,
    total_budget: totalBudget,
    amount_spent: Number(payload.amount_spent || 0),
    currency: payload.currency || 'INR',
    start_date: payload.start_date || '2026-12-12',
    end_date: payload.end_date || '2026-12-31',
    status: asDraft ? 'draft' : 'pending_approval',
    impressions: Number(payload.impressions || 0),
    clicks: Number(payload.clicks || 0),
    enquiries: Number(payload.enquiries || 0),
    ad_label: 'Sponsored',
    audience: {
      countries: Array.isArray(payload.countries) && payload.countries.length > 0
        ? payload.countries
        : ['Global'],
      roles: Array.isArray(payload.roles) && payload.roles.length > 0
        ? payload.roles
        : ['Importer', 'Buyer'],
      industries: Array.isArray(payload.industries) && payload.industries.length > 0
        ? payload.industries
        : ['Agriculture'],
    },
    created_at: payload.created_at || new Date(now).toISOString(),
    updated_at: new Date(now).toISOString(),
  };
}

export function transitionCampaignStatus(campaign, nextStatus) {
  if (!campaign || !nextStatus) return campaign;
  return {
    ...campaign,
    status: nextStatus,
    updated_at: new Date().toISOString(),
  };
}

export function duplicateCampaignRecord(campaign) {
  if (!campaign) return null;
  return {
    ...campaign,
    campaign_id: `cmp_${Date.now()}`,
    name: `${campaign.name} (Copy)`,
    status: 'draft',
    amount_spent: 0,
    impressions: 0,
    clicks: 0,
    enquiries: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}
