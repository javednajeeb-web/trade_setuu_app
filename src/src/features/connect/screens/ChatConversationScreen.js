// src/features/connect/screens/ChatConversationScreen.js

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  BackHandler,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import {
  DELIVERY_STATUS,
  fetchMessagesSafe,
  sendMessageSafe,
  scheduleFollowupMessage,
} from '../services/connectService';

let ExpoSpeechRecognitionModule = null;
let useSpeechRecognitionEvent = () => {};
try {
  const sr = require('expo-speech-recognition');
  ExpoSpeechRecognitionModule = sr.ExpoSpeechRecognitionModule;
  useSpeechRecognitionEvent = sr.useSpeechRecognitionEvent;
} catch (e) {}

const QUICK_TRADE_REPLIES = [
  'Share latest FOB / CIF quote',
  'Send COA & lab specs',
  'Confirm loading & vessel/truck slot',
  'Payment terms: LC / Advance?',
];

export default function ChatConversationScreen({
  conversation,
  messages = [],
  onBack,
  onMessagesChange,
}) {
  const [inputText, setInputText] = useState('');
  const [showTranslated, setShowTranslated] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showAttachBar, setShowAttachBar] = useState(false);
  const [showTradeCardBar, setShowTradeCardBar] = useState(false);
  const [scheduledQueue, setScheduledQueue] = useState([]);
  const listRef = useRef(null);

  useEffect(() => {
    let active = true;
    if (conversation?.id) {
      fetchMessagesSafe?.(conversation.id).then((res) => {
        if (!active || !res || !Array.isArray(res.messages)) return;
        if (res.messages.length > 0) {
          onMessagesChange?.((prev) => {
            if (Array.isArray(prev) && prev.length > 0) return prev;
            return res.messages;
          });
        }
      });
    }
    return () => {
      active = false;
    };
  }, [conversation?.id]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onBack?.();
      return true;
    });
    return () => sub.remove();
  }, [onBack]);

  useSpeechRecognitionEvent('result', (event) => {
    const transcript = event?.results?.[0]?.transcript;
    if (transcript) {
      setInputText(transcript);
    }
  });

  useSpeechRecognitionEvent('end', () => {
    setIsListening(false);
  });

  useSpeechRecognitionEvent('error', () => {
    setIsListening(false);
  });

  if (!conversation) return null;

  const handleToggleMic = async () => {
    if (!ExpoSpeechRecognitionModule) {
      Alert.alert(
        'Voice Input',
        'Speech recognition is unavailable on this device build.'
      );
      return;
    }

    try {
      if (isListening) {
        ExpoSpeechRecognitionModule.stop();
        setIsListening(false);
        return;
      }

      const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      if (!perm?.granted) {
        Alert.alert('Mic Permission', 'Please allow microphone access to dictate messages.');
        return;
      }

      setIsListening(true);
      ExpoSpeechRecognitionModule.start({
        lang: 'hi-IN',
        interimResults: true,
        addsPunctuation: true,
      });
    } catch (e) {
      setIsListening(false);
      Alert.alert('Mic Error', 'Could not start voice input right now.');
    }
  };

  const dispatchMessage = async (msgObj) => {
    const res = await sendMessageSafe({
      conversationId: conversation.id,
      text: msgObj.text,
    });

    const nextStatus = res.ok ? DELIVERY_STATUS.SENT : DELIVERY_STATUS.FAILED;
    onMessagesChange?.((prev) =>
      prev.map((m) => (m.id === msgObj.id ? { ...m, status: nextStatus } : m))
    );
  };

  const handleSend = async (overrideText = null, tradeCard = null, attachment = null) => {
    const raw = overrideText !== null ? overrideText : inputText;
    const clean = String(raw || '').trim();
    if (!clean && !tradeCard && !attachment) return;

    const nowTime = new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newMsg = {
      id: `msg-${Date.now()}`,
      sender: 'me',
      text: clean || (tradeCard ? `Trade Card: ${tradeCard.title}` : attachment?.name || 'Attachment'),
      translatedText: clean,
      timeLabel: nowTime,
      status: DELIVERY_STATUS.PENDING,
      tradeCard,
      attachment,
    };

    if (overrideText === null) setInputText('');
    setShowAttachBar(false);
    setShowTradeCardBar(false);

    onMessagesChange?.((prev) => [...prev, newMsg]);
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 80);

    await dispatchMessage(newMsg);
  };

  const handleScheduleFollowup = async (hoursAhead, label) => {
    const clean = String(inputText || '').trim() || 'Follow-up on quote, specs & dispatch schedule.';
    const targetTime = new Date(Date.now() + hoursAhead * 60 * 60 * 1000).toISOString();

    const res = await scheduleFollowupMessage?.({
      conversationId: conversation.id,
      text: clean,
      scheduledForIso: targetTime,
    });

    if (res?.ok) {
      setInputText('');
      setShowTradeCardBar(false);
      setScheduledQueue((prev) => [
        ...prev,
        {
          id: res.scheduled?.id || `sched-${Date.now()}`,
          label,
          text: clean,
        },
      ]);
      Alert.alert('Follow-up Scheduled', `Scheduled for ${label}.`);
    } else {
      Alert.alert('Schedule Error', 'Could not schedule follow-up right now.');
    }
  };

  const handleRetry = async (msg) => {
    onMessagesChange?.((prev) =>
      prev.map((m) => (m.id === msg.id ? { ...m, status: DELIVERY_STATUS.PENDING } : m))
    );
    await dispatchMessage(msg);
  };

  const handlePickImage = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.75,
      });
      if (!res.canceled && res.assets?.[0]) {
        const asset = res.assets[0];
        await handleSend(asset.fileName || 'Product / Lot Photo', null, {
          type: 'image',
          name: asset.fileName || 'Photo.jpg',
          uri: asset.uri,
        });
      }
    } catch (e) {
      Alert.alert('Media', 'Unable to open gallery right now.');
    }
  };

  const handlePickDocument = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', '*/*'],
        copyToCacheDirectory: true,
      });
      if (!res.canceled && res.assets?.[0]) {
        const doc = res.assets[0];
        await handleSend(doc.name || 'Trade Document', null, {
          type: 'document',
          name: doc.name || 'Document.pdf',
          uri: doc.uri,
        });
      }
    } catch (e) {
      Alert.alert('Document', 'Unable to pick document right now.');
    }
  };

  const renderDeliveryIndicator = (item) => {
    if (item.sender !== 'me') return null;

    if (item.status === DELIVERY_STATUS.PENDING) {
      return <Text style={styles.tickPending}>✓</Text>;
    }
    if (item.status === DELIVERY_STATUS.SENT) {
      return <Text style={styles.tickSent}>✓✓</Text>;
    }
    if (item.status === DELIVERY_STATUS.SEEN) {
      return <Text style={styles.tickSeen}>✓✓</Text>;
    }
    return (
      <TouchableOpacity onPress={() => handleRetry(item)} style={styles.failedRow}>
        <Text style={styles.retryIcon}>↻</Text>
        <Text style={styles.failedTxt}>Failed</Text>
      </TouchableOpacity>
    );
  };

  const renderMessage = ({ item }) => {
    const isMe = item.sender === 'me';
    const displayText =
      showTranslated && item.translatedText ? item.translatedText : item.text;

    return (
      <View style={[styles.msgRow, isMe ? styles.msgRowMe : styles.msgRowThem]}>
        <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
          {item.tradeCard ? (
            <View style={styles.tradeCardBox}>
              <Text style={styles.tradeCardTag}>DEAL / QUOTE CARD</Text>
              <Text style={styles.tradeCardTitle}>{item.tradeCard.title}</Text>
              <Text style={styles.tradeCardMeta}>{item.tradeCard.meta}</Text>
            </View>
          ) : null}

          {item.attachment ? (
            <View style={styles.attachPill}>
              <Text style={styles.attachPillTxt}>
                {item.attachment.type === 'image' ? '🖼️ ' : '📄 '}
                {item.attachment.name}
              </Text>
            </View>
          ) : null}

          <Text style={styles.msgTxt}>{displayText}</Text>

          <View style={styles.metaRow}>
            <Text style={styles.timeTxt}>{item.timeLabel}</Text>
            {renderDeliveryIndicator(item)}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn}>
          <Text style={styles.backTxt}>←</Text>
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.nameTxt} numberOfLines={1}>
              {conversation.name}
            </Text>
          </View>
          <Text style={styles.roleTxt} numberOfLines={1}>
            {conversation.roleTag || 'Setu Desk Thread'}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => setShowTranslated((v) => !v)}
          style={[styles.bridgeBtn, showTranslated && styles.bridgeBtnActive]}
        >
          <Text style={[styles.bridgeBtnTxt, showTranslated && { color: '#061318' }]}>
            {showTranslated ? 'Original' : 'Translate'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Deal Context + Setu Desk Strip */}
      <View style={styles.contextStrip}>
        <View style={styles.dealPill}>
          <Text style={styles.dealPillTxt} numberOfLines={1}>
            {conversation.dealTag || 'Active Desk Thread'}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => {
            setShowAttachBar(false);
            setShowTradeCardBar((v) => !v);
          }}
          style={styles.voiceBridgePill}
        >
          <Text style={styles.voiceBridgeTxt}>
            {scheduledQueue.length > 0
              ? `Follow-ups (${scheduledQueue.length})`
              : 'Schedule Follow-up'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Messages List */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />

        {/* Quick Trade Prompts */}
        <View style={styles.quickRow}>
          <FlatList
            horizontal
            data={QUICK_TRADE_REPLIES}
            keyExtractor={(q) => q}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item: prompt }) => (
              <TouchableOpacity
                onPress={() => handleSend(prompt)}
                style={styles.quickChip}
              >
                <Text style={styles.quickChipTxt}>{prompt}</Text>
              </TouchableOpacity>
            )}
          />
        </View>

        {/* Attachment Drawer */}
        {showAttachBar ? (
          <View style={styles.drawerBar}>
            <TouchableOpacity onPress={handlePickImage} style={styles.drawerAction}>
              <Text style={styles.drawerActionTxt}>🖼️ Photo / Lot</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handlePickDocument} style={styles.drawerAction}>
              <Text style={styles.drawerActionTxt}>📄 PDF / COA</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setShowAttachBar(false);
                setShowTradeCardBar(true);
              }}
              style={[styles.drawerAction, { borderColor: '#F59E0B' }]}
            >
              <Text style={[styles.drawerActionTxt, { color: '#F59E0B' }]}>
                📊 Trade & Schedule
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Trade Cards & Follow-up Scheduler Bar */}
        {showTradeCardBar ? (
          <View style={styles.drawerBar}>
            <TouchableOpacity
              onPress={() => handleScheduleFollowup(1, 'In 1 Hour')}
              style={[styles.drawerAction, { borderColor: '#1AB3A6' }]}
            >
              <Text style={[styles.drawerActionTxt, { color: '#1AB3A6' }]}>
                ⏰ +1h Follow-up
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleScheduleFollowup(24, 'Tomorrow')}
              style={[styles.drawerAction, { borderColor: '#F59E0B' }]}
            >
              <Text style={[styles.drawerActionTxt, { color: '#F59E0B' }]}>
                ⏰ Tomorrow
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() =>
                handleSend('Requesting Official Quotation (RFQ)', {
                  title: 'RFQ • Commodity & Port Terms',
                  meta: 'Please confirm rate, packing & loading schedule',
                })
              }
              style={styles.drawerAction}
            >
              <Text style={styles.drawerActionTxt}>+ RFQ Card</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Composer */}
        <View style={styles.composerRow}>
          <TouchableOpacity
            onPress={() => {
              setShowTradeCardBar(false);
              setShowAttachBar((v) => !v);
            }}
            style={styles.iconBtn}
          >
            <Text style={styles.iconBtnTxt}>+</Text>
          </TouchableOpacity>

          <TextInput
            value={inputText}
            onChangeText={setInputText}
            placeholder={isListening ? 'Listening...' : 'Write trade message or follow-up...'}
            placeholderTextColor="#7D95A6"
            style={styles.input}
            multiline
          />

          <TouchableOpacity
            onPress={handleToggleMic}
            style={[styles.iconBtn, isListening && styles.micActive]}
          >
            <Text style={styles.iconBtnTxt}>{isListening ? '⏹' : '🎤'}</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => handleSend()} style={styles.sendBtn}>
            <Text style={styles.sendBtnTxt}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0C141D' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#111C28',
    borderBottomWidth: 1,
    borderBottomColor: '#1E3246',
    gap: 10,
  },
  backBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#162534',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backTxt: { color: '#EBF3F7', fontSize: 18, fontWeight: '900' },
  headerInfo: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  nameTxt: { color: '#FFFFFF', fontSize: 15, fontWeight: '900', flexShrink: 1 },
  roleTxt: { color: '#8FA8B8', fontSize: 11, fontWeight: '600', marginTop: 1 },
  bridgeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    backgroundColor: '#162534',
    borderWidth: 1,
    borderColor: '#1AB3A6',
  },
  bridgeBtnActive: { backgroundColor: '#1AB3A6' },
  bridgeBtnTxt: { color: '#1AB3A6', fontSize: 11, fontWeight: '800' },

  contextStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: '#0F1924',
    borderBottomWidth: 1,
    borderBottomColor: '#1A2D3F',
    gap: 8,
  },
  dealPill: {
    flex: 1,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.45)',
  },
  dealPillTxt: { color: '#FBBF24', fontSize: 10.5, fontWeight: '800' },
  voiceBridgePill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(26, 179, 166, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(26, 179, 166, 0.4)',
  },
  voiceBridgeTxt: { color: '#1AB3A6', fontSize: 10, fontWeight: '800' },

  listContent: { padding: 12, paddingBottom: 16, gap: 10 },
  msgRow: { flexDirection: 'row' },
  msgRowMe: { justifyContent: 'flex-end' },
  msgRowThem: { justifyContent: 'flex-start' },
  bubble: {
    maxWidth: '82%',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
  },
  bubbleMe: {
    backgroundColor: '#132B33',
    borderColor: '#1E4A52',
  },
  bubbleThem: {
    backgroundColor: '#15202D',
    borderColor: '#223447',
  },
  tradeCardBox: {
    backgroundColor: '#0D1722',
    borderRadius: 10,
    padding: 9,
    marginBottom: 7,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  tradeCardTag: { color: '#F59E0B', fontSize: 9.5, fontWeight: '900' },
  tradeCardTitle: { color: '#FFFFFF', fontSize: 13, fontWeight: '900', marginTop: 2 },
  tradeCardMeta: { color: '#B4C6D4', fontSize: 11, marginTop: 2 },
  attachPill: {
    backgroundColor: '#0D1722',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 5,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#253D52',
  },
  attachPillTxt: { color: '#EBF3F7', fontSize: 11.5, fontWeight: '700' },
  msgTxt: { color: '#F1F6F9', fontSize: 13.5, lineHeight: 19 },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 6,
    marginTop: 5,
  },
  timeTxt: { color: '#839AA8', fontSize: 10, fontWeight: '600' },
  tickPending: { color: '#94A3B8', fontSize: 11, fontWeight: '900' },
  tickSent: { color: '#CBD5E1', fontSize: 11, fontWeight: '900' },
  tickSeen: { color: '#F59E0B', fontSize: 11.5, fontWeight: '900' },
  failedRow: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  retryIcon: { color: '#F59E0B', fontSize: 12, fontWeight: '900' },
  failedTxt: { color: '#F87171', fontSize: 10.5, fontWeight: '800' },

  quickRow: {
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderTopWidth: 1,
    borderTopColor: '#182838',
    backgroundColor: '#0E1722',
  },
  quickChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#152332',
    borderWidth: 1,
    borderColor: '#243B52',
    marginRight: 8,
  },
  quickChipTxt: { color: '#D3E1EB', fontSize: 11, fontWeight: '700' },

  drawerBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#111C28',
    borderTopWidth: 1,
    borderTopColor: '#1E3246',
  },
  drawerAction: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#162534',
    borderWidth: 1,
    borderColor: '#274058',
    alignItems: 'center',
  },
  drawerActionTxt: { color: '#EBF3F7', fontSize: 11.5, fontWeight: '800' },

  composerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: '#111C28',
    borderTopWidth: 1,
    borderTopColor: '#1E3246',
    gap: 7,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#162534',
    borderWidth: 1,
    borderColor: '#253D52',
    alignItems: 'center',
    justifyContent: 'center',
  },
  micActive: { backgroundColor: '#D97706', borderColor: '#F59E0B' },
  iconBtnTxt: { color: '#EBF3F7', fontSize: 16, fontWeight: '900' },
  input: {
    flex: 1,
    minHeight: 38,
    maxHeight: 96,
    borderRadius: 11,
    backgroundColor: '#0C141D',
    borderWidth: 1,
    borderColor: '#22374C',
    paddingHorizontal: 12,
    paddingVertical: 8,
    color: '#FFFFFF',
    fontSize: 13.5,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: '#1AB3A6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnTxt: { color: '#061318', fontSize: 16, fontWeight: '900' },
});
