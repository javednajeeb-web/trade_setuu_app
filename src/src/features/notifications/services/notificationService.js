// src/features/notifications/services/notificationService.js

import * as FileSystem from 'expo-file-system';

let supabase = null;
try {
  const sbMod = require('../../../lib/supabase');
  supabase = sbMod?.supabase || null;
} catch (_e) {
  try {
    const sbModAlt = require('../../../../lib/supabase');
    supabase = sbModAlt?.supabase || null;
  } catch (_e2) {
    supabase = null;
  }
}

export const NOTIFICATION_TYPES = {
  MESSAGES: 'messages',
  TRADE_UPDATES: 'trade_updates',
  MARKET_ALERTS: 'market_alerts',
  NETWORK: 'network',
};

export const DEFAULT_NOTIFICATION_PREFS = {
  [NOTIFICATION_TYPES.MESSAGES]: true,
  [NOTIFICATION_TYPES.TRADE_UPDATES]: true,
  [NOTIFICATION_TYPES.MARKET_ALERTS]: true,
  [NOTIFICATION_TYPES.NETWORK]: true,
  sirenAlerts: true,
  radarOnly: false,
  watchHsnText: '1006, 100590, 0908',
  watchCountriesText: 'UAE, Senegal, Gambia, China',
  pushEnabled: false,
};

export const DEMO_NOTIFICATIONS = [
  {
    id: 'notif-siren-1',
    isDemo: true,
    type: NOTIFICATION_TYPES.TRADE_UPDATES,
    isSiren: true,
    priority: 'urgent',
    hsn: '1006',
    country: 'India',
    title: 'DGFT / EXIM Policy Update • Rice Export & Port Advisory (HSN 1006)',
    body: 'Check latest documentation and vessel/port slot advisories before locking new bulk shipments.',
    timeLabel: '5m ago',
    read: false,
    target: { module: 'exim_news' },
  },
  {
    id: 'notif-1',
    isDemo: true,
    type: NOTIFICATION_TYPES.TRADE_UPDATES,
    hsn: '100590',
    country: 'UAE',
    title: 'New CIF Enquiry • Yellow Maize (500 MT)',
    body: 'Buyer from UAE requested latest rate & loading timeline from JNPT.',
    timeLabel: '12m ago',
    read: false,
    target: { module: 'connect', conversationId: 'demo-conv-1' },
  },
  {
    id: 'notif-2',
    isDemo: true,
    type: NOTIFICATION_TYPES.MESSAGES,
    hsn: '0908',
    country: 'UAE',
    title: 'Al Noor Agro Dubai sent a message',
    body: 'Please share latest lab/COA report & FOB quote.',
    timeLabel: '48m ago',
    read: false,
    target: { module: 'connect', conversationId: 'demo-conv-3' },
  },
  {
    id: 'notif-3',
    isDemo: true,
    type: NOTIFICATION_TYPES.MARKET_ALERTS,
    hsn: '1006',
    country: 'Senegal',
    title: 'Market Pulse • Mandi & Export Price Shift',
    body: 'Check updated commodity benchmarks before sending fresh quotes.',
    timeLabel: '2h ago',
    read: false,
    target: { module: 'market_pulse' },
  },
  {
    id: 'notif-4',
    isDemo: true,
    type: NOTIFICATION_TYPES.NETWORK,
    hsn: '1006',
    country: 'Senegal',
    title: 'New Connect Request • Dakar Grain Trading',
    body: 'Rice & Maize buyer from Senegal wants to connect.',
    timeLabel: 'Yesterday',
    read: true,
    target: { module: 'connect', openDrawer: true },
  },
];

const PREFS_FILE_NAME = 'tradesetuu_notification_prefs_v1.json';
let memoryPrefsFallback = { ...DEFAULT_NOTIFICATION_PREFS };

function getPrefsUri() {
  if (!FileSystem?.documentDirectory) return null;
  return `${FileSystem.documentDirectory}${PREFS_FILE_NAME}`;
}

export function sanitizeNotificationPrefs(raw = {}) {
  const base = { ...DEFAULT_NOTIFICATION_PREFS };
  if (!raw || typeof raw !== 'object') return base;

  for (const key of Object.keys(base)) {
    if (!(key in raw)) continue;
    const expectedType = typeof base[key];
    const incoming = raw[key];

    if (expectedType === 'boolean' && typeof incoming === 'boolean') {
      base[key] = incoming;
    } else if (expectedType === 'string' && typeof incoming === 'string') {
      base[key] = incoming;
    }
  }
  return base;
}

export async function loadNotificationPrefsSafe() {
  const uri = getPrefsUri();
  if (!uri || typeof FileSystem?.getInfoAsync !== 'function') {
    return { ok: true, prefs: { ...memoryPrefsFallback } };
  }

  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (!info?.exists) {
      return { ok: true, prefs: { ...memoryPrefsFallback } };
    }
    const rawText = await FileSystem.readAsStringAsync(uri);
    if (!rawText) {
      return { ok: true, prefs: { ...memoryPrefsFallback } };
    }
    const parsed = JSON.parse(rawText);
    const clean = sanitizeNotificationPrefs(parsed?.prefs || parsed);
    memoryPrefsFallback = clean;
    return { ok: true, prefs: clean };
  } catch (_e) {
    return { ok: true, prefs: { ...memoryPrefsFallback } };
  }
}

export async function saveNotificationPrefsSafe(nextPrefs = {}) {
  const clean = sanitizeNotificationPrefs(nextPrefs);
  memoryPrefsFallback = clean;

  const uri = getPrefsUri();
  if (!uri || typeof FileSystem?.writeAsStringAsync !== 'function') {
    return { ok: true, prefs: clean };
  }

  try {
    await FileSystem.writeAsStringAsync(
      uri,
      JSON.stringify({ updatedAt: Date.now(), prefs: clean })
    );
    return { ok: true, prefs: clean };
  } catch (_e) {
    return { ok: false, prefs: clean };
  }
}

function normalizeNotificationItem(row, idx = 0) {
  const validTypes = new Set(Object.values(NOTIFICATION_TYPES));
  const type = validTypes.has(row?.type)
    ? row.type
    : NOTIFICATION_TYPES.TRADE_UPDATES;

  return {
    id: String(row?.id || `notif-row-${idx}`),
    isDemo: Boolean(row?.isDemo),
    type,
    isSiren: Boolean(row?.isSiren || row?.is_siren || row?.priority === 'urgent'),
    priority: row?.priority || 'normal',
    hsn: row?.hsn || row?.hsn_code || '',
    country: row?.country || row?.target_country || '',
    title: row?.title || 'Trade Alert',
    body: row?.body || row?.message || '',
    timeLabel: row?.timeLabel || row?.time_label || 'Just now',
    read: Boolean(row?.read ?? row?.is_read ?? false),
    target: row?.target || null,
  };
}

export async function fetchNotificationsSafe() {
  const loadedPrefs = await loadNotificationPrefsSafe();
  const prefs = loadedPrefs?.prefs || { ...DEFAULT_NOTIFICATION_PREFS };

  try {
    if (!supabase || typeof supabase.from !== 'function') {
      return { items: DEMO_NOTIFICATIONS, prefs, source: 'demo' };
    }

    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error || !Array.isArray(data) || data.length === 0) {
      return { items: DEMO_NOTIFICATIONS, prefs, source: 'demo' };
    }

    return {
      items: data.map((row, i) => normalizeNotificationItem(row, i)),
      prefs,
      source: 'supabase',
    };
  } catch (_e) {
    return { items: DEMO_NOTIFICATIONS, prefs, source: 'demo' };
  }
}
