/**
 * Trade SETUU — Rewards & Partner Benefits Service (v3.0)
 * File: src/src/features/rewards/services/rewardsService.js
 *
 * Owns:
 * - Reading digital_membership_cards, append-only reward_ledger (SP), and reward_offers
 * - Invoking rewards-engine Edge Function for card issuance and idempotent activity claims
 *
 * Does NOT duplicate Wallet monetary/promotional credit ledgers.
 */

const EMPTY_BALANCE = {
  available: 0,
  earned: 0,
  redeemed: 0,
  pending: 0,
};

function buildHeaders({ anonKey, accessToken }) {
  return {
    apikey: anonKey,
    Authorization: `Bearer ${accessToken || anonKey}`,
    'Content-Type': 'application/json',
  };
}

export function computeRewardsBalance(ledgerRows = []) {
  let available = 0;
  let earned = 0;
  let redeemed = 0;
  let pending = 0;

  for (const row of Array.isArray(ledgerRows) ? ledgerRows : []) {
    const delta = Number(row?.points_delta || 0);
    if (!Number.isFinite(delta)) continue;

    if (row?.status === 'PENDING_REVIEW') {
      pending += Math.max(0, delta);
    } else if (row?.status === 'POSTED') {
      if (delta > 0) earned += delta;
      if (delta < 0 && String(row?.entry_type || '').startsWith('REDEEM_')) {
        redeemed += Math.abs(delta);
      }
      available += delta;
    }
  }

  return {
    available: Math.max(0, available),
    earned,
    redeemed,
    pending,
  };
}

export async function fetchRewardsSummary({
  supabaseUrl,
  anonKey,
  accessToken,
  userId,
}) {
  if (!supabaseUrl || !anonKey || !userId) {
    return {
      ok: false,
      card: null,
      balance: { ...EMPTY_BALANCE },
      offers: [],
      ledgerHistory: [],
    };
  }

  const headers = buildHeaders({ anonKey, accessToken });
  const encodedUser = encodeURIComponent(userId);

  try {
    const [cardRes, ledgerRes, offersRes] = await Promise.all([
      fetch(
        `${supabaseUrl}/rest/v1/digital_membership_cards?user_id=eq.${encodedUser}&select=id,card_number,status,created_at&limit=1`,
        { headers }
      ),
      fetch(
        `${supabaseUrl}/rest/v1/reward_ledger?user_id=eq.${encodedUser}&select=id,points_delta,entry_type,source_module,status,created_at&order=created_at.desc&limit=50`,
        { headers }
      ),
      fetch(
        `${supabaseUrl}/rest/v1/reward_offers?is_active=eq.true&select=id,title,benefit_label,source_type,points_cost,country_code,min_plan_tier,is_demo,external_url&order=created_at.desc`,
        { headers }
      ),
    ]);

    const cards = cardRes.ok ? await cardRes.json() : [];
    const ledgerRows = ledgerRes.ok ? await ledgerRes.json() : [];
    const offers = offersRes.ok ? await offersRes.json() : [];

    const safeLedger = Array.isArray(ledgerRows) ? ledgerRows : [];

    return {
      ok: cardRes.ok || ledgerRes.ok || offersRes.ok,
      card: Array.isArray(cards) && cards[0] ? cards[0] : null,
      balance: computeRewardsBalance(safeLedger),
      offers: Array.isArray(offers) ? offers : [],
      ledgerHistory: safeLedger,
    };
  } catch (err) {
    return {
      ok: false,
      card: null,
      balance: { ...EMPTY_BALANCE },
      offers: [],
      ledgerHistory: [],
      error: String(err?.message || err || 'Failed to load rewards summary'),
    };
  }
}

export async function invokeRewardsEngine({
  supabaseUrl,
  anonKey,
  accessToken,
  payload = {},
}) {
  if (!supabaseUrl || !anonKey || !accessToken) {
    return { ok: false, error: 'Missing Supabase session or config' };
  }

  try {
    const res = await fetch(`${supabaseUrl}/functions/v1/rewards-engine`, {
      method: 'POST',
      headers: buildHeaders({ anonKey, accessToken }),
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        error: data?.error || `rewards-engine failed (${res.status})`,
      };
    }

    return { ok: true, data };
  } catch (err) {
    return {
      ok: false,
      error: String(err?.message || err || 'Network error calling rewards-engine'),
    };
  }
}

export function ensureMembershipCard({ supabaseUrl, anonKey, accessToken, organizationId = null }) {
  return invokeRewardsEngine({
    supabaseUrl,
    anonKey,
    accessToken,
    payload: {
      action: 'ensure_card',
      organization_id: organizationId,
    },
  });
}

export function claimActivityReward({
  supabaseUrl,
  anonKey,
  accessToken,
  organizationId = null,
  sourceEventId,
  sourceModule = 'rewards_home',
  points,
  meta = {},
}) {
  return invokeRewardsEngine({
    supabaseUrl,
    anonKey,
    accessToken,
    payload: {
      action: 'claim_activity',
      organization_id: organizationId,
      source_event_id: sourceEventId,
      source_module: sourceModule,
      points,
      meta,
    },
  });
}
