// src/features/notifications/services/notificationService.js

let supabase = null;
try {
  const sbMod = require('../../../lib/supabase');
  supabase = sbMod?.supabase || null;
} catch (e) {
  try {
    const sbModAlt = require('../../../../lib/supabase');
    supabase = sbModAlt?.supabase || null;
  } catch (e2) {
    supabase = null;
  }
}

export const NOTIFICATION_TYPES = {
  MESSAGES: 'messages',
  TRADE_UPDATES: 'trade_updates',
  MARKET_ALERTS: 'market_alerts',
  NETWORK: 'network',
};

export const DEMO_NOTIFICATIONS = [
  {
    id: 'notif-1',
    isDemo: true,
    type: NOTIFICATION_TYPES.TRADE_UPDATES,
    title: 'New CIF Enquiry • Yellow Maize (500 MT)',
    body: 'Buyer requested latest rate & loading timeline from JNPT.',
    timeLabel: '12m ago',
    read: false,
    target: { module: 'connect', conversationId: 'demo-conv-1' },
  },
  {
    id: 'notif-2',
    isDemo: true,
    type: NOTIFICATION_TYPES.MESSAGES,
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
    title: 'New Connect Request • Dakar Grain Trading',
    body: 'Rice & Maize buyer from Senegal wants to connect.',
    timeLabel: 'Yesterday',
    read: true,
    target: { module: 'connect', openDrawer: true },
  },
];

export const DEFAULT_NOTIFICATION_PREFS = {
  messages: true,
  trade_updates: true,
  market_alerts: true,
  network: true,
  pushEnabled: false,
};

export async function fetchNotificationsSafe() {
  try {
    if (!supabase || typeof supabase.from !== 'function') {
      return { items: DEMO_NOTIFICATIONS, source: 'demo' };
    }

    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error || !Array.isArray(data) || data.length === 0) {
      return { items: DEMO_NOTIFICATIONS, source: 'demo' };
    }

    return { items: data, source: 'supabase' };
  } catch (e) {
    return { items: DEMO_NOTIFICATIONS, source: 'demo' };
  }
}
