// src/src/features/connect/services/connectService.js

let supabase = null;
try {
  const mod = require('../../../../lib/supabase');
  supabase = mod?.supabase || mod?.default || null;
} catch (e) {
  try {
    const modAlt = require('../../../lib/supabase');
    supabase = modAlt?.supabase || modAlt?.default || null;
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
    name: 'UA EXIM Overseas',
    roleTag: 'Exporter • India',
    category: 'buyers_sellers',
    dealTag: 'Maize • 500 MT • CIF',
    lastMessage: 'क्या आप 500 MT मक्का खरीदने में रुचि रखते हैं?',
    translatedPreview: 'Are you interested in buying 500 MT of maize?',
    timeLabel: '10:42 AM',
    unreadCount: 1,
    pinned: true,
    online: true,
  },
  {
    id: 'demo-conv-2',
    isDemo: true,
    name: 'Apex Bulk Freight',
    roleTag: 'Logistics • Raipur → Vizag',
    category: 'logistics',
    dealTag: '22W Fleet • Port Slot',
    lastMessage: 'Dispatch slot ready for tomorrow morning.',
    translatedPreview: 'कल सुबह के लिए डिस्पैच स्लॉट तैयार है।',
    timeLabel: '09:15 AM',
    unreadCount: 0,
    pinned: false,
    online: true,
  },
  {
    id: 'demo-conv-3',
    isDemo: true,
    name: 'Al Noor Agro Dubai',
    roleTag: 'Importer • UAE',
    category: 'buyers_sellers',
    dealTag: '1121 Sella • COA Check',
    lastMessage: 'Please share latest lab/COA report & FOB quote.',
    translatedPreview: 'कृपया ताज़ा लैब/COA रिपोर्ट और FOB रेट साझा करें।',
    timeLabel: 'Yesterday',
    unreadCount: 2,
    pinned: false,
    online: false,
  },
];

export const INITIAL_DEMO_MESSAGES = {
  'demo-conv-1': [
    {
      id: 'm-101',
      sender: 'them',
      text: 'नमस्ते, हमें 500 MT पीला मक्का (Yellow Maize) के ताज़ा ऑफ़र और लोडिंग टाइमलाइन की जानकारी चाहिए।',
      translatedText: 'Hello, we need fresh offer details and loading timeline for 500 MT Yellow Maize.',
      timeLabel: '10:35 AM',
      status: DELIVERY_STATUS.SEEN,
    },
    {
      id: 'm-102',
      sender: 'me',
      text: 'क्या आप 500 MT मक्का खरीदने में रुचि रखते हैं? क्वालिटी और रेट शेयर कर सकते हैं।',
      translatedText: 'Are you interested in buying 500 MT of maize? We can share quality and rate.',
      timeLabel: '10:42 AM',
      status: DELIVERY_STATUS.SEEN,
    },
  ],
  'demo-conv-2': [
    {
      id: 'm-201',
      sender: 'them',
      text: 'Dispatch slot ready for tomorrow morning.',
      translatedText: 'कल सुबह के लिए डिस्पैच स्लॉट तैयार है।',
      timeLabel: '09:15 AM',
      status: DELIVERY_STATUS.SENT,
    },
  ],
  'demo-conv-3': [
    {
      id: 'm-301',
      sender: 'them',
      text: 'Please share latest lab/COA report & FOB quote.',
      translatedText: 'कृपया ताज़ा लैब/COA रिपोर्ट और FOB रेट साझा करें।',
      timeLabel: 'Yesterday',
      status: DELIVERY_STATUS.SENT,
    },
  ],
};

export async function fetchConversationsSafe() {
  try {
    if (!supabase) {
      return {
        conversations: DEMO_CONVERSATIONS,
        source: 'demo',
      };
    }

    const { data, error } = await supabase
      .from('connect_conversations')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(40);

    if (error || !Array.isArray(data) || data.length === 0) {
      return {
        conversations: DEMO_CONVERSATIONS,
        source: 'demo',
      };
    }

    return {
      conversations: data,
      source: 'supabase',
    };
  } catch (e) {
    return {
      conversations: DEMO_CONVERSATIONS,
      source: 'demo',
    };
  }
}

export async function sendMessageSafe({ conversationId, text, isDemo = false }) {
  const cleanText = String(text || '').trim();
  if (!cleanText) {
    return { ok: false, status: DELIVERY_STATUS.FAILED };
  }

  // Demo threads stay local so sample data never pollutes live DB
  if (isDemo || !supabase) {
    return {
      ok: true,
      status: DELIVERY_STATUS.SENT,
      synced: false,
    };
  }

  try {
    const { error } = await supabase.from('connect_messages').insert([
      {
        conversation_id: conversationId,
        body: cleanText,
        status: DELIVERY_STATUS.SENT,
      },
    ]);

    if (error) {
      return {
        ok: false,
        status: DELIVERY_STATUS.FAILED,
        errorMessage: error.message || 'SEND_FAILED',
      };
    }

    return {
      ok: true,
      status: DELIVERY_STATUS.SENT,
      synced: true,
    };
  } catch (e) {
    return {
      ok: false,
      status: DELIVERY_STATUS.FAILED,
      errorMessage: 'NETWORK_ERROR',
    };
  }
}
