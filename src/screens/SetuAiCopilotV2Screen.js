// src/screens/SetuAiCopilotV2Screen.js

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  SafeAreaView,
  Image,
  Animated,
  Easing,
  Keyboard,
  PanResponder,
  Dimensions,
  Alert,
  BackHandler,
  StyleSheet,
  Platform,
} from 'react-native';

let memoryModule = null;
try {
  memoryModule = require('../features/ai_memory/services/setuMemoryEngine');
} catch (e) {
  memoryModule = null;
}

function safeRequireImage(loader) {
  try {
    return loader();
  } catch (e) {
    return null;
  }
}

const COPILOT_CAPSULE_ASSET = safeRequireImage(() =>
  require('../../IMG_20261128_171321.png')
);
const COPILOT_SQUARE_ASSET = safeRequireImage(() =>
  require('../../IMG_20261128_171240.png')
);
const COPILOT_MINI_ASSET = safeRequireImage(() =>
  require('../../IMG_20261128_171404.png')
);

function getThemePalette(isDark) {
  if (isDark) {
    return {
      isDark: true,
      bg: '#0C141D',
      card: '#151F29',
      cardAlt: '#1B2836',
      border: '#233343',
      text: '#E7EDF2',
      sub: '#93A3B3',
      teal: '#20BFAE',
      tealSoft: 'rgba(32, 191, 174, 0.14)',
      amber: '#F59E0B',
      amberSoft: 'rgba(245, 158, 11, 0.14)',
      markBg: '#0B151E',
      onAccent: '#061318',
    };
  }
  return {
    isDark: false,
    bg: '#F1F4F5',
    card: '#FFFFFF',
    cardAlt: '#E6ECEE',
    border: '#D9E1E5',
    text: '#25313A',
    sub: '#5E6F7B',
    teal: '#168F88',
    tealSoft: 'rgba(22, 143, 136, 0.12)',
    amber: '#D97706',
    amberSoft: 'rgba(217, 119, 6, 0.12)',
    markBg: '#E7F3F2',
    onAccent: '#FFFFFF',
  };
}

function SetuBrandMark({ palette, label = 'SETU AI', compact = false }) {
  return (
    <View
      style={[
        styles.brandMarkBox,
        compact && styles.brandMarkCompact,
        {
          backgroundColor: palette.markBg,
          borderColor: palette.teal,
        },
      ]}
    >
      <View style={styles.brandMarkRow}>
        <View style={[styles.amberSpark, { backgroundColor: palette.amber }]} />
        <Text
          style={[
            styles.brandMarkLabel,
            compact && styles.brandMarkLabelCompact,
            { color: palette.teal },
          ]}
          numberOfLines={1}
        >
          {label}
        </Text>
      </View>
    </View>
  );
}

const QUICK_PROMPTS = [
  {
    id: 'draft_offer',
    label: 'Draft Trade Offer',
    prompt:
      'Create a clean B2B export/supply offer draft with quantity, port, and terms placeholders.',
  },
  {
    id: 'buyer_check',
    label: 'Buyer & Deal Check',
    prompt:
      'Analyze this buyer/deal message for missing details, red flags, and verification checklist.',
  },
  {
    id: 'summarize',
    label: 'Summarize Context',
    prompt:
      'Summarize the attached screen/item clearly in short points for quick trade decision.',
  },
  {
    id: 'quick_reply',
    label: 'Quick Reply',
    prompt:
      'Draft a polite, clear commercial reply asking for specs, target rate, and payment/shipment terms.',
  },
];

function getContextKey(ctx) {
  if (!ctx) return null;
  return (
    ctx.entityKey ||
    ctx.conversationId ||
    ctx.id ||
    `${ctx.screenName || 'screen'}:${ctx.title || 'default'}`
  );
}

function buildSmartBetaReply(
  userText,
  attachedContext,
  writingStyle = 'Professional Trade',
  memoryState = null
) {
  const q = (userText || '').trim();
  const ctxTitle = attachedContext?.title || attachedContext?.screenName || 'Current Screen';
  const ctxSummary = attachedContext?.summary || attachedContext?.text || '';
  const commodities = memoryState?.profile?.commodities?.length
    ? memoryState.profile.commodities.join(', ')
    : null;

  const lower = q.toLowerCase();
  const isRiskOrBuyer =
    lower.includes('buyer') ||
    lower.includes('scam') ||
    lower.includes('risk') ||
    lower.includes('fee') ||
    lower.includes('advance') ||
    lower.includes('check');

  if (isRiskOrBuyer) {
    const hasFeeHint =
      (q + ' ' + ctxSummary).toLowerCase().includes('fee') ||
      (q + ' ' + ctxSummary).toLowerCase().includes('charge') ||
      (q + ' ' + ctxSummary).toLowerCase().includes('usd');

    return {
      text: [
        `Basis: ${
          attachedContext
            ? `Attached context (${ctxTitle}) + prompt`
            : 'Prompt only (preliminary beta check, not a final verdict)'
        }${commodities ? ` · Focus: ${commodities}` : ''}.`,
        '',
        '1. Summary: Commercial trade query / counterparty message reviewed for clarity and key terms.',
        hasFeeHint
          ? '2. Caution / Red Flags: Upfront registration/activation/processing fees or unverified payment requests require extra verification before paying anything.'
          : '2. Missing Details: Confirm exact product grade/spec, quantity, Incoterms (FOB/CIF), payment terms, and buyer company credentials.',
        '3. Suggested Next Steps: Verify official company registration, domain/email, and independent trade references before proceeding.',
      ].join('\n'),
      draft:
        'Hello, thank you for your inquiry. Please share full product specifications, required quantity, target Incoterms (FOB/CIF), destination port, and company details so we can share a formal quotation.',
    };
  }

  const concise = writingStyle === 'Short & Direct';
  const ctxLine = attachedContext
    ? `Context used: ${ctxTitle}${ctxSummary ? ` — ${ctxSummary.slice(0, 140)}` : ''}`
    : 'Context used: None (standalone request)';

  return {
    text: [
      ctxLine,
      commodities ? `Trade Profile Focus: ${commodities}` : null,
      '',
      concise
        ? `Draft ready for "${q || 'Trade Request'}". Review numbers & terms before using.`
        : `Here is a structured ${writingStyle.toLowerCase()} draft based on your request ("${
            q || 'Trade Assistance'
          }"). Please verify exact quantities, rates, and terms before sharing.`,
    ]
      .filter(Boolean)
      .join('\n'),
    draft: concise
      ? `Requirement / Offer: ${ctxTitle}\nSpecs & Qty: [Confirm Grade / MT]\nPort & Terms: [Confirm Port / FOB-CIF]\nNext Step: Share best quote & availability.`
      : `Subject: Trade Inquiry / Offer — ${ctxTitle}\n\nDear Team,\n\nRegarding ${ctxTitle}, kindly confirm:\n1. Product specification & grade\n2. Available / required quantity\n3. Pricing & Incoterms (FOB / CIF)\n4. Dispatch timeline & payment terms\n\nBest regards,`,
  };
}

export function SetuAiFloatingTrigger({
  isDark = true,
  compactSquare = false,
  capsuleSource,
  squareSource,
  onPress,
}) {
  const { width: winW, height: winH } = Dimensions.get('window');
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const btnW = compactSquare ? 46 : 148;
  const btnH = 46;

  // Center-right position so it stays clear of top header and bottom nav
  const defaultX = Math.max(12, winW - btnW - 14);
  const defaultY = Math.max(80, Math.round(winH * 0.42));

  const pan = useRef(new Animated.ValueXY({ x: defaultX, y: defaultY })).current;
  const offsetRef = useRef({ x: defaultX, y: defaultY });
  const movedDistRef = useRef(0);

  const pulseAnim = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    const clampedX = Math.min(Math.max(10, offsetRef.current.x), Math.max(10, winW - btnW - 10));
    const clampedY = Math.min(Math.max(64, offsetRef.current.y), Math.max(64, winH - btnH - 40));
    offsetRef.current = { x: clampedX, y: clampedY };
    pan.setValue({ x: clampedX, y: clampedY });
  }, [winW, winH, btnW, btnH, pan]);

  const triggerPulseAndOpen = () => {
    pulseAnim.setValue(0);
    Animated.parallel([
      Animated.sequence([
        Animated.timing(pressScale, { toValue: 0.94, duration: 85, useNativeDriver: true }),
        Animated.spring(pressScale, { toValue: 1, friction: 5, tension: 180, useNativeDriver: true }),
      ]),
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 400,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();

    if (typeof onPress === 'function') {
      onPress();
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 3 || Math.abs(g.dy) > 3,
      onPanResponderGrant: () => {
        movedDistRef.current = 0;
        pan.setOffset({ x: offsetRef.current.x, y: offsetRef.current.y });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: (_, g) => {
        movedDistRef.current = Math.max(movedDistRef.current, Math.hypot(g.dx, g.dy));
        pan.setValue({ x: g.dx, y: g.dy });
      },
      onPanResponderRelease: (_, g) => {
        pan.flattenOffset();
        const maxX = Math.max(10, winW - btnW - 10);
        const maxY = Math.max(64, winH - btnH - 40);
        const nextX = Math.min(Math.max(10, offsetRef.current.x + g.dx), maxX);
        const nextY = Math.min(Math.max(64, offsetRef.current.y + g.dy), maxY);
        offsetRef.current = { x: nextX, y: nextY };
        pan.setValue({ x: nextX, y: nextY });

        if (movedDistRef.current < 7) {
          triggerPulseAndOpen();
        }
      },
    })
  ).current;

  if (keyboardVisible) return null;

  const palette = getThemePalette(isDark);

  const rippleScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.3],
  });
  const rippleOpacity = pulseAnim.interpolate({
    inputRange: [0, 0.25, 1],
    outputRange: [0, 0.4, 0],
  });

  const activeSource = compactSquare
    ? squareSource || COPILOT_SQUARE_ASSET || COPILOT_MINI_ASSET
    : capsuleSource || COPILOT_CAPSULE_ASSET || COPILOT_SQUARE_ASSET;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.floatingMover,
        {
          transform: [
            { translateX: pan.x },
            { translateY: pan.y },
            { scale: pressScale },
          ],
        },
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.pulseRing,
          compactSquare ? styles.squareFrame : styles.capsuleFrame,
          {
            borderColor: palette.teal,
            opacity: rippleOpacity,
            transform: [{ scale: rippleScale }],
          },
        ]}
      />

      <View
        style={[
          styles.mergedFrame,
          compactSquare ? styles.squareFrame : styles.capsuleFrame,
          {
            backgroundColor: palette.markBg,
            borderColor: palette.teal,
          },
        ]}
      >
        {activeSource ? (
          <Image
            source={activeSource}
            resizeMode="cover"
            style={[
              styles.assetImage,
              compactSquare ? styles.squareImage : styles.capsuleImage,
            ]}
          />
        ) : (
          <SetuBrandMark
            palette={palette}
            label={compactSquare ? 'AI' : 'SETU AI'}
            compact={compactSquare}
          />
        )}
      </View>
    </Animated.View>
  );
}


  
        ]}
      >
        {activeSource ? (
          <Image
            source={activeSource}
            resizeMode="cover"
            style={[
              styles.assetImage,
              compactSquare ? styles.squareImage : styles.capsuleImage,
            ]}
          />
        ) : (
          <SetuBrandMark
            palette={palette}
            label={compactSquare ? 'AI' : 'SETU AI'}
            compact={compactSquare}
          />
        )}
      </View>
    </Animated.View>
  );
}

export default function SetuAiCopilotV2Screen({
  isDark = true,
  floatingWindow = false,
  currentContext = null,
  writingStyle = 'Professional Trade',
  onClose,
  onToggleExpand,
  onApplyDraftToScreen,
}) {
  const { width: winW, height: winH } = Dimensions.get('window');

  const initialMemory = useMemo(() => {
    return (
      memoryModule?.INITIAL_UNIVERSAL_MEMORY || {
        profile: {},
        activity: { topModules: [], lastActiveModule: null },
        conversations: {},
        contexts: {},
        consent: { termsAgreed: false, contextAccessMode: 'prompt', learningEnabled: true },
      }
    );
  }, []);

  const [memoryState, setMemoryState] = useState(initialMemory);
  const [attachedContext, setAttachedContext] = useState(null);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome-1',
      role: 'assistant',
      text: 'SETU AI Co-Pilot ready. Context is kept per screen/entity and only attached with your permission.',
      draft: null,
    },
  ]);

  const activeContextKey = useMemo(() => getContextKey(currentContext), [currentContext]);

  const alreadyDecidedForThisContext = useMemo(() => {
    if (!activeContextKey) return true;
    return Boolean(memoryState?.contexts?.[activeContextKey]?.decisionMade);
  }, [activeContextKey, memoryState]);

  useEffect(() => {
    const modName = currentContext?.screenName || 'SetuAiCopilot';
    if (memoryModule?.recordScreenActivity) {
      setMemoryState((prev) => memoryModule.recordScreenActivity(prev, modName));
    }

    if (activeContextKey && memoryState?.contexts?.[activeContextKey]?.attached) {
      setAttachedContext(memoryState.contexts[activeContextKey].data || currentContext);
    } else {
      setAttachedContext(null);
    }
  }, [activeContextKey, currentContext?.screenName]);

  const winBoxW = Math.min(340, winW - 24);
  const winBoxH = Math.min(440, Math.round(winH * 0.56));
  const initX = Math.max(12, Math.round((winW - winBoxW) / 2));
  const initY = Math.max(56, Math.round((winH - winBoxH) / 2) - 24);

  const winPan = useRef(new Animated.ValueXY({ x: initX, y: initY })).current;
  const winOffsetRef = useRef({ x: initX, y: initY });

  const headerPanResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => floatingWindow,
      onMoveShouldSetPanResponder: (_, g) =>
        floatingWindow && (Math.abs(g.dx) > 2 || Math.abs(g.dy) > 2),
      onPanResponderGrant: () => {
        winPan.setOffset({ x: winOffsetRef.current.x, y: winOffsetRef.current.y });
        winPan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: (_, g) => {
        winPan.setValue({ x: g.dx, y: g.dy });
      },
      onPanResponderRelease: (_, g) => {
        winPan.flattenOffset();
        const maxX = Math.max(8, winW - winBoxW - 8);
        const maxY = Math.max(36, winH - winBoxH - 20);
        const nx = Math.min(Math.max(8, winOffsetRef.current.x + g.dx), maxX);
        const ny = Math.min(Math.max(36, winOffsetRef.current.y + g.dy), maxY);
        winOffsetRef.current = { x: nx, y: ny };
        winPan.setValue({ x: nx, y: ny });
      },
    })
  ).current;

  useEffect(() => {
    if (floatingWindow) return;
    const onBack = () => {
      if (typeof onClose === 'function') {
        onClose();
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => sub.remove();
  }, [floatingWindow, onClose]);

  const C = useMemo(() => getThemePalette(isDark), [isDark]);
  const brandBadgeSource = COPILOT_MINI_ASSET || COPILOT_SQUARE_ASSET;

  const handleContextChoice = (allow) => {
    if (!currentContext || !activeContextKey) return;
    setAttachedContext(allow ? currentContext : null);

    if (memoryModule?.saveScopedContext) {
      setMemoryState((prev) =>
        memoryModule.saveScopedContext(prev, activeContextKey, {
          decisionMade: true,
          attached: Boolean(allow),
          title: currentContext.title || currentContext.screenName,
          summary: currentContext.summary || currentContext.text || '',
          data: allow ? currentContext : null,
        })
      );
    } else {
      setMemoryState((prev) => ({
        ...prev,
        contexts: {
          ...(prev.contexts || {}),
          [activeContextKey]: {
            decisionMade: true,
            attached: Boolean(allow),
            data: allow ? currentContext : null,
          },
        },
      }));
    }
  };

  const handleSend = (customPrompt) => {
    const promptVal = (typeof customPrompt === 'string' ? customPrompt : inputText).trim();
    if (!promptVal) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: promptVal,
      draft: null,
    };

    const reply = buildSmartBetaReply(
      promptVal,
      attachedContext,
      writingStyle,
      memoryState
    );
    const aiMsg = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      text: reply.text,
      draft: reply.draft,
    };

    if (activeContextKey && memoryModule?.saveApprovedConversationSummary) {
      setMemoryState((prev) =>
        memoryModule.saveApprovedConversationSummary(
          prev,
          activeContextKey,
          `Q: ${promptVal.slice(0, 90)} | A: ${reply.text.slice(0, 140)}`,
          ''
        )
      );
    }

    setMessages((prev) => [...prev, userMsg, aiMsg]);
    if (typeof customPrompt !== 'string') {
      setInputText('');
    }
  };

  const handleUseDraft = (draftText) => {
    if (!draftText) return;
    if (typeof onApplyDraftToScreen === 'function') {
      onApplyDraftToScreen({
        draftText,
        targetContext: attachedContext || currentContext,
      });
      Alert.alert(
        'Draft Sent to Screen',
        'Draft applied to your active screen. Review and send/publish manually.'
      );
    }
  };

  const showAskContextBanner =
    Boolean(currentContext) && !alreadyDecidedForThisContext && !attachedContext;

  const innerContent = (
    <>
      <View
        {...(floatingWindow ? headerPanResponder.panHandlers : {})}
        style={[styles.topBar, { borderBottomColor: C.border, backgroundColor: C.card }]}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onClose}
          style={[styles.iconCircle, { backgroundColor: C.cardAlt, borderColor: C.border }]}
        >
          <Text style={{ color: C.teal, fontSize: 16, fontWeight: '800' }}>✕</Text>
        </TouchableOpacity>

        <View
          style={[
            styles.headerMarkWrap,
            { backgroundColor: C.markBg, borderColor: C.teal },
          ]}
        >
          {brandBadgeSource ? (
            <Image
              source={brandBadgeSource}
              resizeMode="cover"
              style={styles.headerMarkImg}
            />
          ) : (
            <View style={styles.headerFallbackRow}>
              <View style={[styles.amberSparkSm, { backgroundColor: C.amber }]} />
              <Text style={{ color: C.teal, fontSize: 10.5, fontWeight: '900' }}>AI</Text>
            </View>
          )}
        </View>

        <View style={{ flex: 1, marginHorizontal: 8 }}>
          <Text style={[styles.headerMain, { color: C.text }]} numberOfLines={1}>
            SETU AI Co-Pilot
          </Text>
          <Text style={[styles.headerSub, { color: C.sub }]} numberOfLines={1}>
            {floatingWindow
              ? 'Drag header to move · Scoped memory'
              : attachedContext
              ? `Synced: ${attachedContext.title || attachedContext.screenName}`
              : 'Ask-first context · Manual approval'}
          </Text>
        </View>

        {typeof onToggleExpand === 'function' ? (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onToggleExpand}
            style={[styles.modeBtn, { backgroundColor: C.tealSoft, borderColor: C.teal }]}
          >
            <Text style={{ color: C.teal, fontSize: 11, fontWeight: '800' }}>
              {floatingWindow ? 'Full' : 'Float'}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView
        contentContainerStyle={styles.bodyScroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {showAskContextBanner ? (
          <View
            style={[
              styles.contextCard,
              { backgroundColor: C.cardAlt, borderColor: C.amber },
            ]}
          >
            <Text style={[styles.contextBadge, { color: C.amber }]}>
              ASK FIRST · CONTEXT PERMISSION
            </Text>
            <Text style={[styles.contextTitle, { color: C.text }]}>
              Allow SETU AI to use "{currentContext.title || currentContext.screenName}"?
            </Text>
            <View style={styles.contextBtnRow}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => handleContextChoice(true)}
                style={[styles.primaryPill, { backgroundColor: C.teal }]}
              >
                <Text style={[styles.primaryPillTxt, { color: C.onAccent }]}>Allow</Text>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => handleContextChoice(false)}
                style={[
                  styles.secondaryPill,
                  { backgroundColor: C.card, borderColor: C.border },
                ]}
              >
                <Text style={[styles.secondaryPillTxt, { color: C.text }]}>
                  Don't Allow
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        {attachedContext ? (
          <View
            style={[
              styles.attachedStrip,
              { backgroundColor: C.tealSoft, borderColor: C.teal },
            ]}
          >
            <Text style={[styles.attachedTxt, { color: C.text }]} numberOfLines={1}>
              Active Context: {attachedContext.title || attachedContext.screenName}
            </Text>
            <TouchableOpacity onPress={() => handleContextChoice(false)}>
              <Text style={{ color: C.amber, fontSize: 11.5, fontWeight: '800' }}>
                Detach
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}

        <View style={styles.quickGrid}>
          {QUICK_PROMPTS.map((qp) => (
            <TouchableOpacity
              key={qp.id}
              activeOpacity={0.85}
              onPress={() => handleSend(qp.prompt)}
              style={[styles.quickChip, { backgroundColor: C.card, borderColor: C.border }]}
            >
              <Text style={[styles.quickChipTxt, { color: C.text }]} numberOfLines={1}>
                {qp.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {messages.map((m) => {
          const isUser = m.role === 'user';
          return (
            <View
              key={m.id}
              style={[
                styles.msgCard,
                {
                  backgroundColor: isUser ? C.tealSoft : C.card,
                  borderColor: isUser ? C.teal : C.border,
                },
              ]}
            >
              <Text style={[styles.msgRole, { color: isUser ? C.teal : C.amber }]}>
                {isUser ? 'YOU' : 'SETU AI CO-PILOT'}
              </Text>
              <Text style={[styles.msgText, { color: C.text }]}>{m.text}</Text>

              {m.draft ? (
                <View
                  style={[
                    styles.draftBox,
                    { backgroundColor: C.cardAlt, borderColor: C.border },
                  ]}
                >
                  <Text style={[styles.draftLabel, { color: C.teal }]}>DRAFT PREVIEW</Text>
                  <Text style={[styles.draftBody, { color: C.text }]}>{m.draft}</Text>
                  <View style={styles.draftActions}>
                    <TouchableOpacity
                      activeOpacity={0.85}
                      onPress={() => handleUseDraft(m.draft)}
                      style={[styles.smallBtn, { backgroundColor: C.amber }]}
                    >
                      <Text style={[styles.smallBtnAction, { color: C.onAccent }]}>
                        Use Draft (OK)
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : null}
            </View>
          );
        })}
      </ScrollView>

      <View style={[styles.composerBar, { backgroundColor: C.card, borderTopColor: C.border }]}>
        <TextInput
          value={inputText}
          onChangeText={setInputText}
          placeholder="Ask SETU AI..."
          placeholderTextColor={C.sub}
          multiline
          style={[
            styles.composerInput,
            { backgroundColor: C.cardAlt, borderColor: C.border, color: C.text },
          ]}
        />
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => handleSend()}
          style={[styles.sendBtn, { backgroundColor: C.amber }]}
        >
          <Text style={[styles.sendBtnTxt, { color: C.onAccent }]}>Ask</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  if (floatingWindow) {
    return (
      <Animated.View
        style={[
          styles.floatingWindowBox,
          {
            width: winBoxW,
            height: winBoxH,
            backgroundColor: C.bg,
            borderColor: C.teal,
            transform: [{ translateX: winPan.x }, { translateY: winPan.y }],
          },
        ]}
      >
        {innerContent}
      </Animated.View>
    );
  }

  return (
    <SafeAreaView
      style={[
        styles.screenSafe,
        { backgroundColor: C.bg, paddingTop: Platform.OS === 'android' ? 4 : 0 },
      ]}
    >
      {innerContent}
    </SafeAreaView>
  );
}

  floatingMover: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 50,
    elevation: 14,
  },

  pulseRing: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderWidth: 1.5,
  },
  mergedFrame: {
    overflow: 'hidden',
    borderWidth: 1.2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  capsuleFrame: {
    height: 46,
    width: 148,
    borderRadius: 23,
  },
  squareFrame: {
    width: 46,
    height: 46,
    borderRadius: 14,
  },
  assetImage: {
    width: '100%',
    height: '100%',
  },
  capsuleImage: {
    transform: [{ scale: 1.12 }],
  },
  squareImage: {
    transform: [{ scale: 1.08 }],
  },
  brandMarkBox: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  brandMarkCompact: {
    paddingHorizontal: 4,
  },
  brandMarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  amberSpark: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  amberSparkSm: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  brandMarkLabel: {
    fontSize: 13.5,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  brandMarkLabelCompact: {
    fontSize: 12,
    letterSpacing: 0,
  },
  headerFallbackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  floatingWindowBox: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 60,
    borderRadius: 16,
    borderWidth: 1.4,
    overflow: 'hidden',
    elevation: 10,
  },
  screenSafe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderBottomWidth: 1,
  },
  iconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerMarkWrap: {
    width: 34,
    height: 30,
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
    marginLeft: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerMarkImg: {
    width: '100%',
    height: '100%',
    transform: [{ scale: 1.08 }],
  },
  headerMain: { fontSize: 15, fontWeight: '900' },
  headerSub: { fontSize: 10.5, marginTop: 1 },
  modeBtn: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  bodyScroll: { padding: 10, paddingBottom: 16 },
  contextCard: {
    borderWidth: 1.2,
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
  },
  contextBadge: { fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
  contextTitle: { fontSize: 13, fontWeight: '800', marginTop: 3 },
  contextBtnRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  primaryPill: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  primaryPillTxt: { fontSize: 11.5, fontWeight: '900' },
  secondaryPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  secondaryPillTxt: { fontSize: 11.5, fontWeight: '700' },
  attachedStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
    marginBottom: 10,
  },
  attachedTxt: { flex: 1, fontSize: 11.5, fontWeight: '700', marginRight: 8 },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  quickChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  quickChipTxt: { fontSize: 11.5, fontWeight: '700' },
  msgCard: {
    borderWidth: 1,
    borderRadius: 11,
    padding: 10,
    marginBottom: 8,
  },
  msgRole: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5, marginBottom: 3 },
  msgText: { fontSize: 12.5, lineHeight: 18 },
  draftBox: {
    marginTop: 8,
    padding: 9,
    borderRadius: 9,
    borderWidth: 1,
  },
  draftLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5, marginBottom: 4 },
  draftBody: { fontSize: 11.5, lineHeight: 16 },
  draftActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  smallBtn: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  smallBtnAction: { fontSize: 11, fontWeight: '900' },
  composerBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    gap: 8,
  },
  composerInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 12.5,
    maxHeight: 76,
  },
  sendBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnTxt: { fontSize: 12, fontWeight: '900' },
});
