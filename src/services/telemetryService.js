import { Platform } from 'react-native';

const COHORT_CODE = 'BETA_WAVE_1';
const APP_VERSION = '1.0.0-beta';

const PII_KEY_PATTERN =
  /(email|phone|mobile|address|aadhaar|pan|gst|iec|name|token|secret|password|auth)/i;

export function sanitizeTelemetryMeta(rawMeta = {}) {
  if (!rawMeta || typeof rawMeta !== 'object') return {};
  const clean = {};
  for (const [key, value] of Object.entries(rawMeta)) {
    if (PII_KEY_PATTERN.test(key)) continue;
    if (
      typeof value === 'string' ||
      typeof value === 'number' ||
      typeof value === 'boolean'
    ) {
      clean[key] = typeof value === 'string' ? value.slice(0, 120) : value;
    }
  }
  return clean;
}

export function buildAnonActorHash(seed = 'anon') {
  const input = `${COHORT_CODE}:${String(seed || 'anon')}`;
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `actor_${(hash >>> 0).toString(16)}`;
}

export async function recordTelemetryEvent({
  actorSeed = 'beta_user',
  categoryId = null,
  billingMarket = 'IN',
  eventName,
  outcome = 'OK',
  meta = {},
}) {
  if (!eventName) return { ok: false, skipped: true };

  const payload = {
    cohort_code: COHORT_CODE,
    anon_actor_hash: buildAnonActorHash(actorSeed),
    category_id: categoryId || null,
    billing_market: billingMarket === 'INTL' ? 'INTL' : 'IN',
    event_name: String(eventName),
    outcome: String(outcome || 'OK'),
    app_version: APP_VERSION,
    platform: Platform.OS || 'android',
    meta: sanitizeTelemetryMeta(meta),
  };

  const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !anonKey) {
    return { ok: false, queuedLocally: true, payload };
  }

  try {
    // Client-side direct insert is blocked by RLS; route via Edge Function/RPC when enabled
    await fetch(`${supabaseUrl}/functions/v1/telemetry-ingest`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
      },
      body: JSON.stringify(payload),
    });
    return { ok: true };
  } catch (_e) {
    return { ok: false, queuedLocally: true };
  }
}
