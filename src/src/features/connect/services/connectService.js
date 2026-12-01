// src/features/connect/services/connectService.js

let supabase = null;
try {
  const sbMod = require('../../../../lib/supabase');
  supabase = sbMod?.supabase || null;
} catch (e) {
  try {
    const sbModAlt = require('../../../lib/supabase');
    supabase = sbModAlt?.supabase || null;
  } catch (e2) {
    supabase = null;
  }
}

export const DELIVERY_STATUS = {
  PENDING: 'pending',
  SENT: 'sent',
  SEEN: 'seen',
  FAILED: 'failed',
};

export const DEMO_CONVERSATIONS = [
  {
    id: 'demo-conv-1',
    isDemo: true,
    name: 'Apex Global Commodities',
    roleTag: 'Commodity Importer • Dubai / Port Klang',
    category: 'buyers_sellers',
    dealTag: 'CIF Yellow Maize • 500 MT',
    lastMessage: 'Please share moisture/aflatoxin specs & CIF quote.',
    timeLabel: '12m ago',
    unreadCount: 2,
    pinned: true,
    online: true,
  },
  {
    id: 'demo-conv-2',
    isDemo: true,
    name: 'Mahamaya Bulk Logistics',
    roleTag: 'Heavy Fleet & Port Rake • Raipur -> Vizag',
    category: 'logistics',
    dealTag: '22-Wheeler & Rake • 35–42 MT',
    lastMessage: 'Covered trucks ready for loading tomorrow morning.',
    timeLabel: '45m ago',
    unreadCount: 0,
    pinned: true,
    online: true,
  },
  {
    id: 'demo-conv-3',
    isDemo: true,
    name: 'Al Noor Agro Dubai',
    roleTag: 'Rice & Agro Buyer • UAE',
    category: 'buyers_sellers',
    dealTag: 'FOB Parboiled Rice • 2,500 MT',
    lastMessage: 'Can you share latest lab/COA report and vessel slot?',
    timeLabel: '2h ago',
    unreadCount: 1,
    pinned: false,
    online: false,
  },
];

export const INITIAL_DEMO_MESSAGES = {
  'demo-conv-1': [
    {
      id: 'm-101',
      sender: 'them',
      text: 'Hello, we need 500 MT Yellow Maize (Moisture <14%, Aflatoxin <20ppb) for Port Klang.',
      translatedText: 'Hello, we need 500 MT Yellow Maize (Moisture <14%, Aflatoxin <20ppb) for Port Klang.',
      timeLabel: '10:15 AM',
      status: DELIVERY_STATUS.SEEN,
    },
    {
      id: 'm-102',
      sender: 'them',
      text: 'Please share moisture/aflatoxin specs & CIF quote.',
      translatedText: 'Please share moisture/aflatoxin specs & CIF quote.',
      timeLabel: '10:16 AM',
      status: DELIVERY_STATUS.SEEN,
    },
  ],
  'demo-conv-2': [
    {
      id: 'm-201',
      sender: 'them',
      text: 'Covered trucks ready for loading tomorrow morning.',
      translatedText: 'Covered trucks ready for loading tomorrow morning.',
      timeLabel: '09:40 AM',
      status: DELIVERY_STATUS.SEEN,
    },
  ],
  'demo-conv-3': [
    {
      id: 'm-301',
      sender: 'them',
      text: 'Can you share latest lab/COA report and vessel slot?',
      translatedText: 'Can you share latest lab/COA report and vessel slot?',
      timeLabel: '08:20 AM',
      status: DELIVERY_STATUS.SEEN,
    },
  ],
};

export async function fetchConversationsSafe() {
  try {
    if (!supabase || typeof supabase.from !== 'function') {
      return { conversations: DEMO_CONVERSATIONS, source: 'demo' };
    }

    const { data, error } = await supabase
      .from('conversations')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(50);

    if (error || !Array.isArray(data) || data.length === 0) {
      return { conversations: DEMO_CONVERSATIONS, source: 'demo' };
    }

    return { conversations: data, source: 'supabase' };
  } catch (e) {
    return { conversations: DEMO_CONVERSATIONS, source: 'demo' };
  }
}

export async function sendMessageSafe({ conversationId, text, isDemo = false }) {
  const cleanText = String(text || '').trim();
  if (!conversationId || !cleanText) {
    return { ok: false, error: 'EMPTY_MESSAGE' };
  }

  if (isDemo || !supabase || typeof supabase.from !== 'function') {
    return { ok: true, mode: 'demo_local' };
  }

  try {
    const { error } = await supabase.from('messages').insert({
      conversation_id: conversationId,
      body: cleanText,
      created_at: new Date().toISOString(),
    });
    if (error) {
      return { ok: false, error: error.message || 'INSERT_FAILED' };
    }
    return { ok: true, mode: 'supabase' };
  } catch (e) {
    return { ok: false, error: 'NETWORK_ERROR' };
  }
}
