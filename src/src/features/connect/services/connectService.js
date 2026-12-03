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
    try {
      const modRoot = require('../../../../../lib/supabase');
      supabase = modRoot?.supabase || modRoot?.default || null;
    } catch (e3) {
      supabase = null;
    }
  }
}

export const DELIVERY_STATUS = {
  PENDING: 'pending',
  SENT: 'sent',
  SEEN: 'seen',
  FAILED: 'failed',
  SCHEDULED: 'scheduled',
};

function formatTimeLabel(isoOrDate) {
  try {
    const d = isoOrDate ? new Date(isoOrDate) : new Date();
    if (Number.isNaN(d.getTime())) return 'Now';
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return 'Now';
  }
}

function normalizeConversationRow(row) {
  if (!row) return null;
  return {
    id: String(row.id),
    name: row.name || row.partner_name || 'Trade Partner',
    roleTag: row.role_tag || row.roleTag || '',
    category: row.category || 'buyers_sellers',
    dealTag: row.deal_tag || row.dealTag || 'Active Desk Thread',
    lastMessage: row.last_message || row.lastMessage || '',
    timeLabel: row.updated_at ? formatTimeLabel(row.updated_at) : row.timeLabel || '',
    unreadCount: Number(row.unread_count ?? row.unreadCount ?? 0),
    pinned: Boolean(row.pinned),
    online: Boolean(row.online),
  };
}

function normalizeMessageRow(row, currentUserId = null) {
  if (!row) return null;
  const isMe =
    row.sender === 'me' ||
    (currentUserId && row.sender_id && String(row.sender_id) === String(currentUserId));

  return {
    id: String(row.id),
    sender: isMe ? 'me' : 'them',
    text: row.body || row.text || '',
    translatedText: row.translated_text || row.translatedText || '',
    timeLabel: row.created_at ? formatTimeLabel(row.created_at) : row.timeLabel || 'Now',
    status: row.status || DELIVERY_STATUS.SENT,
    messageType: row.message_type || 'text',
  };
}

export async function fetchConversationsSafe() {
  try {
    if (!supabase) {
      return {
        conversations: [],
        source: 'beta_local',
      };
    }

    const { data, error } = await supabase
      .from('connect_conversations')
      .select('*')
      .order('updated_at', { ascending: false })
      .limit(50);

    if (error) {
      return {
        conversations: [],
        source: 'beta_local',
        errorMessage: error.message,
      };
    }

    const cleanList = Array.isArray(data)
      ? data.map(normalizeConversationRow).filter(Boolean)
      : [];

    return {
      conversations: cleanList,
      source: 'supabase',
    };
  } catch (e) {
    return {
      conversations: [],
      source: 'beta_local',
    };
  }
}

export async function createOrGetConversationSafe({
  partnerId,
  partnerName,
  roleTag = '',
  category = 'buyers_sellers',
  dealTag = 'Active Desk Thread',
  welcomeText = '',
}) {
  const fallbackId = `conv-${partnerId || Date.now()}`;
  const fallbackConv = {
    id: fallbackId,
    name: partnerName || 'Trade Partner',
    roleTag,
    category,
    dealTag,
    lastMessage: welcomeText || 'Connected on Setu Desk.',
    timeLabel: 'Now',
    unreadCount: 0,
    pinned: false,
    online: false,
  };

  if (!supabase) {
    return { ok: true, conversation: fallbackConv, synced: false };
  }

  try {
    const { data, error } = await supabase
      .from('connect_conversations')
      .insert([
        {
          partner_id: partnerId || null,
          partner_name: partnerName || 'Trade Partner',
          role_tag: roleTag,
          category,
          deal_tag: dealTag,
          last_message: welcomeText || 'Connected on Setu Desk.',
          unread_count: 0,
          pinned: false,
        },
      ])
      .select()
      .single();

    if (error || !data) {
      return { ok: true, conversation: fallbackConv, synced: false };
    }

    return {
      ok: true,
      conversation: normalizeConversationRow(data),
      synced: true,
    };
  } catch (e) {
    return { ok: true, conversation: fallbackConv, synced: false };
  }
}

export async function fetchMessagesSafe(conversationId, currentUserId = null) {
  if (!conversationId || !supabase) {
    return { messages: [], source: 'beta_local' };
  }

  try {
    const { data, error } = await supabase
      .from('connect_messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })
      .limit(100);

    if (error || !Array.isArray(data)) {
      return { messages: [], source: 'beta_local' };
    }

    return {
      messages: data.map((row) => normalizeMessageRow(row, currentUserId)).filter(Boolean),
      source: 'supabase',
    };
  } catch (e) {
    return { messages: [], source: 'beta_local' };
  }
}

export async function sendMessageSafe({
  conversationId,
  text,
  senderId = null,
  messageType = 'text',
}) {
  const cleanText = String(text || '').trim();
  if (!cleanText || !conversationId) {
    return { ok: false, status: DELIVERY_STATUS.FAILED };
  }

  const localMsg = {
    id: `msg-${Date.now()}`,
    sender: 'me',
    text: cleanText,
    timeLabel: formatTimeLabel(),
    status: DELIVERY_STATUS.SENT,
    messageType,
  };

  if (!supabase) {
    return {
      ok: true,
      status: DELIVERY_STATUS.SENT,
      synced: false,
      message: localMsg,
    };
  }

  try {
    const payload = {
      conversation_id: conversationId,
      body: cleanText,
      status: DELIVERY_STATUS.SENT,
      message_type: messageType,
    };
    if (senderId) payload.sender_id = senderId;

    const { data, error } = await supabase
      .from('connect_messages')
      .insert([payload])
      .select()
      .single();

    if (error) {
      return {
        ok: false,
        status: DELIVERY_STATUS.FAILED,
        errorMessage: error.message || 'SEND_FAILED',
      };
    }

    // Keep conversation preview & timestamp updated
    await supabase
      .from('connect_conversations')
      .update({
        last_message: cleanText,
        updated_at: new Date().toISOString(),
      })
      .eq('id', conversationId);

    return {
      ok: true,
      status: DELIVERY_STATUS.SENT,
      synced: true,
      message: data ? normalizeMessageRow(data, senderId) : localMsg,
    };
  } catch (e) {
    return {
      ok: false,
      status: DELIVERY_STATUS.FAILED,
      errorMessage: 'NETWORK_ERROR',
    };
  }
}

export async function sendAutoWelcomeMessage({
  conversationId,
  partnerName = '',
  customTemplate = '',
  senderId = null,
}) {
  const welcomeBody =
    String(customTemplate || '').trim() ||
    `Welcome${partnerName ? ` ${partnerName}` : ''} to Setu Desk! Let’s discuss commodity specs, quantity, and port/logistics terms.`;

  return sendMessageSafe({
    conversationId,
    text: welcomeBody,
    senderId,
    messageType: 'auto_welcome',
  });
}

export async function scheduleFollowupMessage({
  conversationId,
  text,
  scheduledForIso,
  senderId = null,
}) {
  const cleanText = String(text || '').trim();
  if (!cleanText || !conversationId || !scheduledForIso) {
    return { ok: false, errorMessage: 'MISSING_SCHEDULE_FIELDS' };
  }

  const localScheduled = {
    id: `sched-${Date.now()}`,
    conversationId,
    text: cleanText,
    scheduledFor: scheduledForIso,
    status: DELIVERY_STATUS.SCHEDULED,
  };

  if (!supabase) {
    return { ok: true, synced: false, scheduled: localScheduled };
  }

  try {
    const payload = {
      conversation_id: conversationId,
      body: cleanText,
      scheduled_for: scheduledForIso,
      status: 'pending',
    };
    if (senderId) payload.sender_id = senderId;

    const { data, error } = await supabase
      .from('connect_scheduled_messages')
      .insert([payload])
      .select()
      .single();

    if (error) {
      return { ok: true, synced: false, scheduled: localScheduled };
    }

    return { ok: true, synced: true, scheduled: data || localScheduled };
  } catch (e) {
    return { ok: true, synced: false, scheduled: localScheduled };
  }
}
