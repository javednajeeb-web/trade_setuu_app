// src/features/ai_memory/services/setuMemoryEngine.js

import { supabase } from '../../../lib/supabase';

// Privacy Firewall: block sensitive identifiers/docs from permanent memory
const SENSITIVE_PATTERNS = [
  /\b(ifsc|iban|swift|account\s*no|a\/c\s*no|password|otp|pin|cvv|lc\s*no|dlc)\b/i,
  /\b\d{11,18}\b/, // long bank/account digit sequences
];

export function isSensitiveForMemory(text = '') {
  const clean = String(text || '');
  return SENSITIVE_PATTERNS.some((rx) => rx.test(clean));
}

export const INITIAL_UNIVERSAL_MEMORY = {
  // 1. User Profile Memory (language, tone, trade role, preferences)
  profile: {
    replyStyle: 'Short, sharp English for buyer enquiries; clear Hindi for explanations',
    preferredLanguage: 'hi-en',
    frequentTerms: ['CIF', 'FOB', 'Port Details', 'Payment Terms', 'COA'],
    commodities: ['Rice', 'Maize'],
  },
  // 2. Activity Memory (frequently used modules & workflows)
  activity: {
    topModules: ['Connect', 'Market Pulse', 'Logistics'],
    lastActiveModule: 'Connect',
  },
  // 3. Conversation Memory (approved summaries & pending items per thread/buyer)
  conversations: {},
  // 4. Context Memory (last active context keyed by buyer/chat/post/screen)
  contexts: {},
  // Explicit user consent & privacy controls
  consent: {
    termsAgreed: false,
    contextAccessMode: 'prompt', // 'always' | 'session' | 'denied' | 'prompt'
    learningEnabled: true,
  },
};

export function recordScreenActivity(memory, moduleName) {
  const prevTop = memory?.activity?.topModules || [];
  const nextTop = [moduleName, ...prevTop.filter((m) => m !== moduleName)].slice(0, 6);
  return {
    ...memory,
    activity: {
      topModules: nextTop,
      lastActiveModule: moduleName,
      updatedAt: new Date().toISOString(),
    },
  };
}

// Saves/updates scoped context for a specific buyer, chat, post, or screen
export function saveScopedContext(memory, contextKey, payload = {}) {
  if (!contextKey) return memory;
  const safeNotes = isSensitiveForMemory(payload.summary || '')
    ? memory?.contexts?.[contextKey]?.summary || ''
    : payload.summary || memory?.contexts?.[contextKey]?.summary || '';

  return {
    ...memory,
    contexts: {
      ...(memory.contexts || {}),
      [contextKey]: {
        ...(memory.contexts?.[contextKey] || {}),
        ...payload,
        summary: safeNotes,
        updatedAt: new Date().toISOString(),
      },
    },
  };
}

// Updates approved conversation summary without mixing Buyer A and Buyer B
export function saveApprovedConversationSummary(memory, threadKey, summaryText, pendingAction = '') {
  if (!threadKey) return memory;
  if (isSensitiveForMemory(summaryText) || isSensitiveForMemory(pendingAction)) {
    return memory;
  }
  return {
    ...memory,
    conversations: {
      ...(memory.conversations || {}),
      [threadKey]: {
        summary: summaryText,
        pendingAction,
        approvedAt: new Date().toISOString(),
      },
    },
  };
}

// Contradiction-safe preference update: if new preference conflicts with old, flag confirmation
export function updatePreferenceSafe(memory, key, newValue) {
  if (!memory?.consent?.learningEnabled) {
    return { memory, conflict: null };
  }
  const oldValue = memory?.profile?.[key];
  if (oldValue && oldValue !== newValue) {
    return {
      memory,
      conflict: {
        key,
        oldValue,
        newValue,
        message: `Preference changed from "${oldValue}" to "${newValue}". Confirm to update?`,
      },
    };
  }
  return {
    memory: {
      ...memory,
      profile: { ...(memory.profile || {}), [key]: newValue },
    },
    conflict: null,
  };
}

export function confirmPreferenceUpdate(memory, key, newValue) {
  return {
    ...memory,
    profile: { ...(memory.profile || {}), [key]: newValue },
  };
}

export function deleteMemoryEntry(memory, bucket, entryKey) {
  if (bucket === 'conversations') {
    const next = { ...(memory.conversations || {}) };
    delete next[entryKey];
    return { ...memory, conversations: next };
  }
  if (bucket === 'contexts') {
    const next = { ...(memory.contexts || {}) };
    delete next[entryKey];
    return { ...memory, contexts: next };
  }
  return memory;
}

// Context Retrieval: returns only relevant memory for current screen/buyer without cross-bleed
export function retrieveRelevantContext(memory, { screen = 'Connect', entityKey = null } = {}) {
  const scopedContext = entityKey ? memory?.contexts?.[entityKey] || null : null;
  const scopedConversation = entityKey ? memory?.conversations?.[entityKey] || null : null;

  return {
    screen,
    entityKey,
    userProfile: memory?.profile || INITIAL_UNIVERSAL_MEMORY.profile,
    activitySummary: memory?.activity || INITIAL_UNIVERSAL_MEMORY.activity,
    scopedContext,
    scopedConversation,
    consent: memory?.consent || INITIAL_UNIVERSAL_MEMORY.consent,
  };
}

// Account-level sync to Supabase with safe fallback
export async function syncMemoryToAccountSafe(userId, memory) {
  if (!userId || !supabase) return { ok: false, reason: 'NO_USER_OR_CLIENT' };
  try {
    const { error } = await supabase
      .from('setu_ai_memories')
      .upsert(
        {
          user_id: userId,
          memory_payload: memory,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );
    return { ok: !error, error: error?.message || null };
  } catch (e) {
    return { ok: false, error: 'SYNC_ERROR' };
  }
    }
