// src/screens/SetuAiCopilotV2Screen.js

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Animated,
  PanResponder,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

export { SetuAiFloatingTrigger } from './SetuAiFloatingTrigger';

function getCopilotPalette(isDark) {
  if (isDark) {
    return {
      isDark: true,
      bg: '#0C141D',
      surface: '#121C27',
      card: '#162230',
      pill: '#1B2A3B',
      border: '#26384C',
      text: '#E7EDF2',
      sub: '#9AA8B6',
      teal: '#20BFAE',
      tealSoft: 'rgba(32, 191, 174, 0.16)',
      amber: '#F59E0B',
      amberSoft: 'rgba(245, 158, 11, 0.16)',
      backdrop: 'rgba(4, 9, 15, 0.72)',
    };
  }
  return {
    isDark: false,
    bg: '#E8EEF3',
    surface: '#F4F7FA',
    card: '#FFFFFF',
    pill: '#E1E8F0',
    border: '#C6D1DC',
    text: '#16202A',
    sub: '#52606D',
    teal: '#0F8A80',
    tealSoft: 'rgba(15, 138, 128, 0.14)',
    amber: '#D97706',
    amberSoft: 'rgba(217, 119, 6, 0.14)',
    backdrop: 'rgba(15, 23, 42, 0.45)',
  };
}

const QUICK_PROMPTS = [
  {
    id: 'quote',
    label: 'FOB / CIF Quote Draft',
    prompt:
      'Draft a crisp export quotation message with FOB/CIF terms, packing, inspection, and payment options.',
  },
  {
    id: 'buyer_reply',
    label: 'Buyer Enquiry Reply',
    prompt:
      'Write a polite, professional reply to a buyer asking for specs, lab report, MOQ, and port dispatch schedule.',
  },
  {
    id: 'freight',
    label: 'Freight & Port Check',
    prompt:
      'Summarize key port logistics, container stuffing, and transit checklist for agricultural cargo.',
  },
  {
    id: 'hindi_summary',
    label: 'Hinglish Brief',
    prompt:
      'Explain the current screen context in simple Hinglish with actionable next steps.',
  },
];

function buildSmartCoPilotReply(userText, ctx, styleName) {
  const cleanQ = String(userText || '').trim();
  const title = String(ctx?.title || 'Trade SETUU').trim();
  const summary = String(ctx?.summary || '').trim();
  const lower = cleanQ.toLowerCase();

  if (
    lower.includes('quote') ||
    lower.includes('fob') ||
    lower.includes('cif') ||
    lower.includes('rate') ||
    lower.includes('price')
  ) {
    return (
      `Export Quotation Draft (${styleName}):\n` +
      `• Context: ${title}\n` +
      `• Terms: FOB / CIF as per destination port\n` +
      `• Quality & Docs: Pre-shipment inspection, phytosanitary & certificate of origin available\n` +
      `• Next Step: Confirm target port, quantity in MT, and preferred LC / payment terms.`
    );
  }

  if (
    lower.includes('reply') ||
    lower.includes('buyer') ||
    lower.includes('enquiry') ||
    lower.includes('spec')
  ) {
    return (
      `Buyer Response Draft (${styleName}):\n` +
      `Thank you for your enquiry regarding ${title}. We can share detailed specifications, latest moisture/lab parameters, bag packing options, and current dispatch lead time.\n` +
      `Please share your destination port and required volume so we can send our best offer.`
    );
  }

  if (
    lower.includes('port') ||
    lower.includes('freight') ||
    lower.includes('logistics') ||
    lower.includes('truck') ||
    lower.includes('container')
  ) {
    return (
      `Logistics & Dispatch Checklist:\n` +
      `• Screen Context: ${title}\n` +
      `• Check port cut-off dates, container slot availability, and covered fleet / rake movement\n` +
      `• Keep E-Way bill, invoice, packing list, and inspection documents aligned before dispatch.`
    );
  }

  return (
    `SETU AI Co-Pilot (${styleName}):\n` +
    `• Active Context: ${title}\n` +
    (summary ? `• Details: ${summary}\n` : '') +
    `• Your Note: "${cleanQ}"\n` +
    `• Suggested Action: Specify commodity, quantity, port/route, or target format (WhatsApp pitch, buyer reply, or checklist) and I will refine it.`
  );
}

export default function SetuAiCopilotV2Screen({
  isDark = true,
  floatingWindow = true,
  currentContext = null,
  writingStyle = 'Professional Trade',
  onClose,
  onToggleExpand,
  onApplyDraftToScreen,
}) {
  const { width: winW, height: winH } = Dimensions.get('window');
  const palette = getCopilotPalette(isDark);

  const initialMsg = useMemo(() => {
    const ctxTitle = currentContext?.title || 'Trade SETUU Workspace';
    return {
      id: 'welcome-1',
      role: 'assistant',
      text:
        `SETU AI Co-Pilot ready for ${ctxTitle}.\n` +
        `Ask for a quotation draft, buyer reply, port/freight checklist, or Hinglish summary.`,
    };
  }, [currentContext?.title]);

  const [messages, setMessages] = useState([initialMsg]);
  const [inputText, setInputText] = useState('');
  const [activeStyle, setActiveStyle] = useState(writingStyle || 'Professional Trade');

  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0]?.id === 'welcome-1') {
        return [initialMsg];
      }
      return prev;
    });
  }, [initialMsg]);

  useEffect(() => {
    if (writingStyle) {
      setActiveStyle(writingStyle);
    }
  }, [writingStyle]);

  const winWSize = Math.min(Math.max(290, winW - 24), 380);
  const winHSize = Math.min(Math.max(360, Math.round(winH * 0.64)), 540);

  const startX = Math.max(12, Math.round((winW - winWSize) / 2));
  const startY = Math.max(64, Math.round((winH - winHSize) * 0.35));

  const winPan = useRef(new Animated.ValueXY({ x: startX, y: startY })).current;
  const winOffsetRef = useRef({ x: startX, y: startY });

  useEffect(() => {
    const clampedX = Math.min(
      Math.max(8, winOffsetRef.current.x),
      Math.max(8, winW - winWSize - 8)
    );
    const clampedY = Math.min(
      Math.max(52, winOffsetRef.current.y),
      Math.max(52, winH - winHSize - 56)
    );
    winOffsetRef.current = { x: clampedX, y: clampedY };
    winPan.setValue({ x: clampedX, y: clampedY });
  }, [winW, winH, winWSize, winHSize, winPan]);

  const dragResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 4 || Math.abs(g.dy) > 4,
      onPanResponderGrant: () => {
        winPan.setOffset({ x: winOffsetRef.current.x, y: winOffsetRef.current.y });
        winPan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: (_, g) => {
        winPan.setValue({ x: g.dx, y: g.dy });
      },
      onPanResponderRelease: (_, g) => {
        winPan.flattenOffset();
        const maxX = Math.max(8, winW - winWSize - 8);
        const maxY = Math.max(52, winH - winHSize - 56);
        const nextX = Math.min(Math.max(8, winOffsetRef.current.x + g.dx), maxX);
        const nextY = Math.min(Math.max(52, winOffsetRef.current.y + g.dy), maxY);
        winOffsetRef.current = { x: nextX, y: nextY };
        winPan.setValue({ x: nextX, y: nextY });
      },
    })
  ).current;

  const triggerClose = () => {
    if (typeof onClose === 'function') {
      try {
        onClose();
      } catch (e) {}
    }
  };

  const handleSendPrompt = (rawPrompt) => {
    const trimmed = String(rawPrompt || inputText || '').trim();
    if (!trimmed) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    const replyText = buildSmartCoPilotReply(trimmed, currentContext, activeStyle);
    const aiMsg = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: replyText,
    };

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    setInputText('');
  };

  const latestAssistantDraft = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i]?.role === 'assistant' && messages[i]?.id !== 'welcome-1') {
        return messages[i].text;
      }
    }
    return '';
  }, [messages]);

  const renderPanelContent = () => (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={[
        styles.panelCard,
        !floatingWindow && styles.panelFull,
        {
          backgroundColor: palette.surface,
          borderColor: palette.teal,
        },
      ]}
    >
      {/* Draggable / Header Bar */}
      <View
        {...(floatingWindow ? dragResponder.panHandlers : {})}
        style={[
          styles.headerBar,
          { backgroundColor: palette.card, borderBottomColor: palette.border },
        ]}
      >
        <View style={styles.headerLeft}>
          <View style={[styles.statusDot, { backgroundColor: palette.amber }]} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.headerTitle, { color: palette.text }]} numberOfLines={1}>
              SETU AI Co-Pilot
            </Text>
            <Text style={[styles.headerSub, { color: palette.teal }]} numberOfLines={1}>
              {currentContext?.title || 'Active Trade Context'}
            </Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          {typeof onToggleExpand === 'function' ? (
            <TouchableOpacity
              activeOpacity={0.75}
              onPress={onToggleExpand}
              style={[styles.smallBtn, { backgroundColor: palette.pill, borderColor: palette.border }]}
            >
              <Text style={[styles.smallBtnTxt, { color: palette.text }]}>
                {floatingWindow ? 'Full' : 'Float'}
              </Text>
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            onPress={triggerClose}
            style={[styles.closeBtn, { backgroundColor: palette.pill, borderColor: palette.border }]}
          >
            <Text style={[styles.closeBtnTxt, { color: palette.text }]}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Style & Quick Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsScroll}
        contentContainerStyle={styles.chipsRow}
      >
        {['Professional Trade', 'Hinglish Quick', 'Direct Buyer'].map((st) => {
          const active = activeStyle === st;
          return (
            <TouchableOpacity
              key={st}
              onPress={() => setActiveStyle(st)}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? palette.tealSoft : palette.pill,
                  borderColor: active ? palette.teal : palette.border,
                },
              ]}
            >
              <Text style={[styles.chipTxt, { color: active ? palette.teal : palette.sub }]}>
                {st}
              </Text>
            </TouchableOpacity>
          );
        })}

        {QUICK_PROMPTS.map((qp) => (
          <TouchableOpacity
            key={qp.id}
            onPress={() => handleSendPrompt(qp.prompt)}
            style={[
              styles.chip,
              { backgroundColor: palette.amberSoft, borderColor: palette.amber },
            ]}
          >
            <Text style={[styles.chipTxt, { color: palette.amber }]}>{qp.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Messages List */}
      <ScrollView
        style={styles.msgList}
        contentContainerStyle={styles.msgListContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((m) => {
          const isUser = m.role === 'user';
          return (
            <View
              key={m.id}
              style={[
                styles.bubble,
                isUser ? styles.userBubble : styles.aiBubble,
                {
                  backgroundColor: isUser ? palette.tealSoft : palette.card,
                  borderColor: isUser ? palette.teal : palette.border,
                },
              ]}
            >
              <Text style={[styles.bubbleTxt, { color: palette.text }]}>{m.text}</Text>
            </View>
          );
        })}
      </ScrollView>

      {/* Apply Draft Action if available */}
      {latestAssistantDraft && typeof onApplyDraftToScreen === 'function' ? (
        <TouchableOpacity
          onPress={() => onApplyDraftToScreen({ draftText: latestAssistantDraft })}
          style={[
            styles.applyBar,
            { backgroundColor: palette.tealSoft, borderTopColor: palette.border },
          ]}
        >
          <Text style={[styles.applyTxt, { color: palette.teal }]}>
            Use Latest Draft on Screen →
          </Text>
        </TouchableOpacity>
      ) : null}

      {/* Input Row */}
      <View
        style={[
          styles.inputRow,
          { backgroundColor: palette.card, borderTopColor: palette.border },
        ]}
      >
        <TextInput
          style={[
            styles.inputBox,
            {
              backgroundColor: palette.pill,
              color: palette.text,
              borderColor: palette.border,
            },
          ]}
          placeholder="Ask about quote, buyer reply, port..."
          placeholderTextColor={palette.sub}
          value={inputText}
          onChangeText={setInputText}
          onSubmitEditing={() => handleSendPrompt(inputText)}
          returnKeyType="send"
        />
        <TouchableOpacity
          onPress={() => handleSendPrompt(inputText)}
          style={[styles.sendBtn, { backgroundColor: palette.teal }]}
        >
          <Text style={styles.sendBtnTxt}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );

  if (!floatingWindow) {
    return (
      <View style={[styles.fullScreenWrap, { backgroundColor: palette.backdrop }]}>
        {renderPanelContent()}
      </View>
    );
  }

  return (
    <View pointerEvents="box-none" style={styles.floatingLayer}>
      <Animated.View
        style={[
          styles.floatingBox,
          {
            width: winWSize,
            height: winHSize,
            transform: [{ translateX: winPan.x }, { translateY: winPan.y }],
          },
        ]}
      >
        {renderPanelContent()}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  fullScreenWrap: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 80,
    elevation: 20,
    padding: 12,
    justifyContent: 'center',
  },
  floatingLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 80,
    elevation: 20,
  },
  floatingBox: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  panelCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1.4,
    overflow: 'hidden',
    elevation: 20,
  },
  panelFull: {
    maxHeight: '92%',
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
    marginRight: 8,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
  },
  headerTitle: {
    fontSize: 14,
    fontWeight: '900',
  },
  headerSub: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  smallBtn: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  smallBtnTxt: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnTxt: {
    fontSize: 12,
    fontWeight: '900',
  },
  chipsScroll: {
    maxHeight: 40,
  },
  chipsRow: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    alignItems: 'center',
    gap: 6,
  },
  chip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  chipTxt: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  msgList: {
    flex: 1,
  },
  msgListContent: {
    padding: 10,
    gap: 8,
  },
  bubble: {
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    maxWidth: '92%',
  },
  userBubble: {
    alignSelf: 'flex-end',
  },
  aiBubble: {
    alignSelf: 'flex-start',
  },
  bubbleTxt: {
    fontSize: 12.5,
    lineHeight: 18.5,
    fontWeight: '500',
  },
  applyBar: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    alignItems: 'center',
  },
  applyTxt: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 8,
    gap: 8,
    borderTopWidth: 1,
  },
  inputBox: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 12.5,
  },
  sendBtn: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 10,
  },
  sendBtnTxt: {
    color: '#E7EDF2',
    fontSize: 12,
    fontWeight: '900',
  },
});
