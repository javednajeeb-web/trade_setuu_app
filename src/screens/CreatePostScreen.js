// src/screens/CreatePostScreen.js

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Modal,
  Image,
  Alert,
  BackHandler,
  StyleSheet,
  Platform,
} from 'react-native';
import { supabase } from '../lib/supabase';

let ImagePicker = null;
try {
  ImagePicker = require('expo-image-picker');
} catch (_e) {
  ImagePicker = null;
}

let DocumentPicker = null;
try {
  DocumentPicker = require('expo-document-picker');
} catch (_e) {
  DocumentPicker = null;
}

let VoiceModule = null;
try {
  VoiceModule = require('@react-native-voice/voice');
  if (VoiceModule?.default) VoiceModule = VoiceModule.default;
} catch (_e) {
  VoiceModule = null;
}

let ExpoSpeechRecognition = null;
try {
  ExpoSpeechRecognition = require('expo-speech-recognition');
} catch (_e) {
  ExpoSpeechRecognition = null;
}

let ThemeMod = null;
try {
  ThemeMod = require('../theme/tradeSetuuTheme');
} catch (_e1) {
  ThemeMod = null;
}

let AnimatedToggle = null;
try {
  const m = require('../features/settings/AnimatedToggle');
  AnimatedToggle = m?.AnimatedToggle || m?.default || null;
} catch (_e1) {
  AnimatedToggle = null;
}

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

const POST_TYPE_OPTIONS = [
  { key: 'Sell Offer', labels: { English: 'Sell Offer', हिन्दी: 'बिक्री ऑफ़र' } },
  {
    key: 'Buy Requirement',
    labels: { English: 'Buy Requirement', हिन्दी: 'खरीद ज़रूरत' },
  },
  { key: 'Logistics', labels: { English: 'Logistics', हिन्दी: 'लॉजिस्टिक्स' } },
];

const STAMP_CONFIG = [
  {
    key: 'verified_trade',
    label: 'Verified Trade Stamp',
    shortTag: 'VERIFIED TRADE',
  },
  {
    key: 'urgent_priority',
    label: 'Urgent / Priority',
    shortTag: 'URGENT PRIORITY',
  },
  {
    key: 'direct_mill_fleet',
    label: 'Direct Mill / Fleet',
    shortTag: 'DIRECT MILL / FLEET',
  },
];

const VOICE_LANGUAGES = [
  { label: 'Hindi / Hinglish', code: 'hi-IN' },
  { label: 'English (IN)', code: 'en-IN' },
  { label: 'English (US)', code: 'en-US' },
  { label: 'Bengali', code: 'bn-IN' },
  { label: 'Arabic', code: 'ar-SA' },
];

const TRANSLATE_TARGETS = [
  { key: 'en', label: 'EN' },
  { key: 'hi', label: 'HI' },
  { key: 'ar', label: 'AR' },
];

const BASE_CREATE_STRINGS = {
  back: '← Back',
  edit: '← Edit',
  createTitle: 'Create Post',
  previewTitle: 'Post Preview',
  previewBtn: 'Preview',
  formBtn: 'Form',
  publishBtn: 'Publish',
  publishingBtn: 'Publishing...',
  uploadingBtn: 'Uploading...',
  confirmPublish: 'Confirm & Publish',
  backToEdit: 'Back to Edit',
  addImage: '+ Image',
  addVideo: '+ Video',
  addPdf: '+ PDF',
  opening: 'Opening...',
  headline: 'Headline',
  headlinePlaceholder: 'Write or speak headline (commodity, route, or requirement)...',
  postDetails: 'Post Details',
  detailsPlaceholder:
    'Bolkar ya likhkar puri jankari dalein—specs, packing, mandi/port, schedule, rate ya #hashtags...',
  speak: '🎙 Speak',
  speakDetails: '🎙 Speak Details',
  listening: '🎙 Listening...',
  translating: '🌐 Translating...',
  specTitle: 'Specification',
  specSub: 'Key quick figures for trade or logistics',
  qtyPlaceholder: 'Quantity / Load (e.g., 1,000 MT or 22-Wheeler Fleet)',
  portPlaceholder: 'Port / Corridor (e.g., FOB JNPT or Raipur -> Vizag)',
  ratePlaceholder: 'Target Rate / Terms (e.g., USD 465/MT or ₹2,150/MT)',
  stampTitle: 'Post Stamp',
  stampSub: 'Attach a stamp tag to your post before publish',
  attachedFiles: 'Attached Files',
  remove: 'Remove',
  qtyLabel: 'QUANTITY',
  portLabel: 'PORT / ROUTE',
  rateLabel: 'RATE / TERMS',
  noDetails: 'No extra details entered.',
  defaultQty: 'As per inquiry',
  defaultPort: 'EXIM / Domestic Route',
  defaultRate: 'Negotiable / Best Quote',
};

const CREATE_LANG_OVERRIDES = {
  हिन्दी: {
    back: '← वापस',
    edit: '← एडिट',
    createTitle: 'पोस्ट बनाएँ',
    previewTitle: 'पोस्ट प्रीव्यू',
    previewBtn: 'प्रीव्यू',
    formBtn: 'फ़ॉर्म',
    publishBtn: 'पब्लिश',
    publishingBtn: 'पब्लिश हो रहा है...',
    uploadingBtn: 'अपलोड हो रहा है...',
    confirmPublish: 'पक्का करें और पब्लिश करें',
    backToEdit: 'एडिट पर जाएँ',
    addImage: '+ फ़ोटो',
    addVideo: '+ वीडियो',
    addPdf: '+ PDF',
    opening: 'खुल रहा है...',
    headline: 'हेडलाइन',
    headlinePlaceholder: 'हेडलाइन लिखें या बोलें (कमोडिटी, रूट या ज़रूरत)...',
    postDetails: 'पोस्ट विवरण',
    detailsPlaceholder:
      'बोलकर या लिखकर पूरी जानकारी दें—स्पेक्स, पैकिंग, मंडी/पोर्ट, शेड्यूल, रेट या #हैशटैग...',
    speak: '🎙 बोलें',
    speakDetails: '🎙 विवरण बोलें',
    listening: '🎙 सुन रहा है...',
    translating: '🌐 अनुवाद हो रहा है...',
    specTitle: 'स्पेसिफिकेशन',
    specSub: 'ट्रेड या लॉजिस्टिक्स के मुख्य आँकड़े',
    qtyPlaceholder: 'मात्रा / लोड (जैसे 1,000 MT या 22-व्हीलर फ्लीट)',
    portPlaceholder: 'पोर्ट / कॉरिडोर (जैसे FOB JNPT या रायपुर -> विज़ाग)',
    ratePlaceholder: 'रेट / शर्तें (जैसे USD 465/MT या ₹2,150/MT)',
    stampTitle: 'पोस्ट स्टैम्प',
    stampSub: 'पब्लिश करने से पहले स्टैम्प टैग लगाएँ',
    attachedFiles: 'अटैच्ड फ़ाइलें',
    remove: 'हटाएँ',
    qtyLabel: 'मात्रा',
    portLabel: 'पोर्ट / रूट',
    rateLabel: 'रेट / शर्तें',
    noDetails: 'कोई अतिरिक्त विवरण नहीं लिखा गया है।',
    defaultQty: 'पूछताछ के अनुसार',
    defaultPort: 'एक्सिम / घरेलू रूट',
    defaultRate: 'बातचीत से तय / बेस्ट कोट',
  },
};

function getCreateStrings(appLanguage) {
  const ov = CREATE_LANG_OVERRIDES[appLanguage];
  return ov ? { ...BASE_CREATE_STRINGS, ...ov } : BASE_CREATE_STRINGS;
}

const FALLBACK_DARK = {
  bg: '#09111E',
  surface: '#111C2D',
  card: '#111C2D',
  pill: '#19283E',
  border: '#263852',
  text: '#F1F5F9',
  subtext: '#A3B3C6',
  muted: '#72859C',
  accent: '#17A99B',
  accentSoft: 'rgba(23, 169, 155, 0.16)',
  amber: '#E6B65C',
  danger: '#F87171',
};

const FALLBACK_LIGHT = {
  bg: '#F6F3EB',
  surface: '#EFEAE0',
  card: '#FFFDF8',
  pill: '#EFEAE0',
  border: '#DDD4C2',
  text: '#122628',
  subtext: '#566A6C',
  muted: '#738587',
  accent: '#0F766E',
  accentSoft: 'rgba(15, 118, 110, 0.12)',
  amber: '#C98A1A',
  danger: '#DC2626',
};

function resolveTheme(isDark) {
  const base = isDark ? FALLBACK_DARK : FALLBACK_LIGHT;
  const raw =
    typeof ThemeMod?.getTradeSetuuTheme === 'function'
      ? ThemeMod.getTradeSetuuTheme(isDark ? 'Dark' : 'Light', isDark ? 'dark' : 'light')
      : isDark
      ? ThemeMod?.DARK_THEME || ThemeMod?.darkTheme
      : ThemeMod?.LIGHT_THEME || ThemeMod?.lightTheme;

  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    ...raw,
    bg: raw.bg || base.bg,
    surface: raw.surface || raw.card || base.surface,
    card: raw.card || raw.surface || base.card,
    pill: raw.pill || raw.pillBg || base.pill,
    border: raw.border || base.border,
    text: raw.text || base.text,
    subtext: raw.subtext || raw.sub || base.subtext,
    muted: raw.muted || raw.subtext || base.muted,
    accent: raw.accent || base.accent,
    accentSoft: raw.accentSoft || base.accentSoft,
    amber: raw.amber || base.amber,
    danger: raw.danger || base.danger,
  };
}

function formatBytes(bytes) {
  const num = Number(bytes || 0);
  if (!Number.isFinite(num) || num <= 0) return '';
  if (num < 1024 * 1024) return `${Math.max(1, Math.round(num / 1024))} KB`;
  return `${(num / (1024 * 1024)).toFixed(1)} MB`;
}

function mergeSpokenText(existing, spoken) {
  const cleanSpoken = String(spoken || '').trim();
  if (!cleanSpoken) return existing;
  const base = String(existing || '').trim();
  return base ? `${base} ${cleanSpoken}` : cleanSpoken;
}

async function translateSpokenText(text, sourceLangCode, targetLang) {
  const clean = String(text || '').trim();
  if (!clean) return '';
  const sourceLang = String(sourceLangCode || 'auto').split('-')[0];
  if (!targetLang || sourceLang === targetLang) return clean;

  if (supabase?.functions?.invoke) {
    try {
      const { data, error } = await supabase.functions.invoke('translate-text', {
        body: { text: clean, sourceLang, targetLang },
      });
      if (!error && data?.translatedText) {
        return String(data.translatedText).trim();
      }
    } catch (_e) {}
  }

  if (!SUPABASE_URL) return clean;

  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/translate-text`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(SUPABASE_ANON_KEY ? { apikey: SUPABASE_ANON_KEY } : {}),
      },
      body: JSON.stringify({
        text: clean,
        sourceLang,
        targetLang,
      }),
    });
    if (!res.ok) return clean;
    const data = await res.json();
    return data?.translatedText ? String(data.translatedText).trim() : clean;
  } catch (_e) {
    return clean;
  }
}

export default function CreatePostScreen({
  theme = 'dark',
  isDark: isDarkProp,
  appLanguage = 'English',
  fontScale = 1,
  onClose,
  onPublishPost,
}) {
  const isDark = typeof isDarkProp === 'boolean' ? isDarkProp : theme !== 'light';
  const T = resolveTheme(isDark);

  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);

  const strings = useMemo(() => getCreateStrings(appLanguage), [appLanguage]);

  const [postType, setPostType] = useState('Sell Offer');
  const [headline, setHeadline] = useState('');
  const [details, setDetails] = useState('');
  const [specQty, setSpecQty] = useState('');
  const [specRouteOrPort, setSpecRouteOrPort] = useState('');
  const [specRateOrTerms, setSpecRateOrTerms] = useState('');

  const [enableStamp, setEnableStamp] = useState(true);
  const [selectedStampKey, setSelectedStampKey] = useState(STAMP_CONFIG[0].key);
  const [attachedMedia, setAttachedMedia] = useState([]);
  const [showMediaPicker, setShowMediaPicker] = useState(false);
  const [pickingMedia, setPickingMedia] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [publishing, setPublishing] = useState(false);

  const [voiceLang, setVoiceLang] = useState(VOICE_LANGUAGES[0].code);
  const [translateMicOutput, setTranslateMicOutput] = useState(true);
  const [targetTranslateLang, setTargetTranslateLang] = useState('en');
  const [translatingMic, setTranslatingMic] = useState(false);
  const [listeningField, setListeningField] = useState(null);

  const [voiceModal, setVoiceModal] = useState({
    visible: false,
    field: null,
    draftText: '',
    translatedPreview: '',
  });

  const activeVoiceFieldRef = useRef(null);
  const lastAppliedTranscriptRef = useRef('');
  const uploadTimersRef = useRef({});
  const webRecognitionRef = useRef(null);

  const activeStampObj =
    STAMP_CONFIG.find((s) => s.key === selectedStampKey) || STAMP_CONFIG[0];

  const hasUploadingMedia = useMemo(
    () => attachedMedia.some((m) => m.uploadStatus === 'uploading'),
    [attachedMedia]
  );

  const startLiquidUploadSimulation = useCallback((mediaId) => {
    if (uploadTimersRef.current[mediaId]) {
      clearInterval(uploadTimersRef.current[mediaId]);
    }
    let current = 0.08;
    uploadTimersRef.current[mediaId] = setInterval(() => {
      current = Math.min(1, current + 0.14);
      const finished = current >= 1;
      setAttachedMedia((prev) =>
        prev.map((item) =>
          item.id === mediaId
            ? {
                ...item,
                uploadProgress: current,
                uploadStatus: finished ? 'done' : 'uploading',
              }
            : item
        )
      );
      if (finished) {
        clearInterval(uploadTimersRef.current[mediaId]);
        delete uploadTimersRef.current[mediaId];
      }
    }, 180);
  }, []);

  useEffect(() => {
    return () => {
      Object.values(uploadTimersRef.current).forEach((timerId) => clearInterval(timerId));
      uploadTimersRef.current = {};
      if (webRecognitionRef.current && typeof webRecognitionRef.current.stop === 'function') {
        try {
          webRecognitionRef.current.stop();
        } catch (_e) {}
      }
    };
  }, []);

  const applyTranscriptToField = useCallback(
    async (field, transcript) => {
      const text = Array.isArray(transcript) ? transcript[0] : transcript;
      const clean = String(text || '').trim();
      if (!clean || !field) return;
      if (lastAppliedTranscriptRef.current === clean) return;
      lastAppliedTranscriptRef.current = clean;

      let finalText = clean;
      if (translateMicOutput) {
        setTranslatingMic(true);
        try {
          finalText = await translateSpokenText(clean, voiceLang, targetTranslateLang);
        } catch (_e) {
          finalText = clean;
        } finally {
          setTranslatingMic(false);
        }
      }

      if (field === 'headline') {
        setHeadline((prev) => mergeSpokenText(prev, finalText));
      } else if (field === 'details') {
        setDetails((prev) => mergeSpokenText(prev, finalText));
      }
    },
    [translateMicOutput, voiceLang, targetTranslateLang]
  );

  useEffect(() => {
    const srMod =
      ExpoSpeechRecognition?.ExpoSpeechRecognitionModule ||
      ExpoSpeechRecognition;

    const subscriptions = [];
    if (srMod && typeof srMod.addListener === 'function') {
      try {
        subscriptions.push(
          srMod.addListener('result', (event) => {
            const transcript =
              event?.results?.[0]?.transcript ||
              event?.transcript ||
              (Array.isArray(event?.value) ? event.value[0] : '');
            if (transcript && activeVoiceFieldRef.current) {
              applyTranscriptToField(activeVoiceFieldRef.current, transcript);
            }
          })
        );
        subscriptions.push(
          srMod.addListener('end', () => {
            setListeningField(null);
            activeVoiceFieldRef.current = null;
          })
        );
        subscriptions.push(
          srMod.addListener('error', () => {
            setListeningField(null);
            activeVoiceFieldRef.current = null;
          })
        );
      } catch (_e) {}
    }

    if (VoiceModule && typeof VoiceModule === 'object') {
      VoiceModule.onSpeechResults = (e) => {
        const words = e?.value?.[0];
        if (words && activeVoiceFieldRef.current) {
          applyTranscriptToField(activeVoiceFieldRef.current, words);
        }
      };
      VoiceModule.onSpeechEnd = () => {
        setListeningField(null);
        activeVoiceFieldRef.current = null;
      };
      VoiceModule.onSpeechError = () => {
        setListeningField(null);
        activeVoiceFieldRef.current = null;
      };
    }

    return () => {
      subscriptions.forEach((sub) => {
        if (sub && typeof sub.remove === 'function') {
          sub.remove();
        }
      });
      if (VoiceModule && typeof VoiceModule.destroy === 'function') {
        VoiceModule.destroy().catch(() => {});
      }
    };
  }, [applyTranscriptToField]);

  useEffect(() => {
    const onBack = () => {
      if (voiceModal.visible) {
        setVoiceModal({ visible: false, field: null, draftText: '', translatedPreview: '' });
        return true;
      }
      if (previewMode) {
        setPreviewMode(false);
        return true;
      }
      if (typeof onClose === 'function') {
        onClose();
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => sub.remove();
  }, [onClose, previewMode, voiceModal.visible]);

  const stopVoiceInput = async () => {
    try {
      const srMod =
        ExpoSpeechRecognition?.ExpoSpeechRecognitionModule ||
        ExpoSpeechRecognition;
      if (srMod && typeof srMod.stop === 'function') {
        srMod.stop();
      }
      if (VoiceModule && typeof VoiceModule.stop === 'function') {
        await VoiceModule.stop();
      }
      if (webRecognitionRef.current && typeof webRecognitionRef.current.stop === 'function') {
        webRecognitionRef.current.stop();
      }
    } catch (_e) {
    } finally {
      setListeningField(null);
      activeVoiceFieldRef.current = null;
    }
  };

  const handleToggleMic = async (field) => {
    if (listeningField === field) {
      await stopVoiceInput();
      return;
    }

    if (listeningField) {
      await stopVoiceInput();
    }

    lastAppliedTranscriptRef.current = '';

    try {
      const srMod =
        ExpoSpeechRecognition?.ExpoSpeechRecognitionModule ||
        ExpoSpeechRecognition;

      if (
        srMod &&
        typeof srMod.requestPermissionsAsync === 'function' &&
        typeof srMod.start === 'function'
      ) {
        const perm = await srMod.requestPermissionsAsync();
        if (perm?.granted === false) {
          Alert.alert(
            'Microphone Permission',
            'Please allow microphone access to speak your post.'
          );
          return;
        }
        activeVoiceFieldRef.current = field;
        setListeningField(field);
        srMod.start({
          lang: voiceLang,
          interimResults: false,
          continuous: false,
        });
        return;
      }

      if (VoiceModule && typeof VoiceModule.start === 'function') {
        activeVoiceFieldRef.current = field;
        setListeningField(field);
        await VoiceModule.start(voiceLang);
        return;
      }

      const SpeechRecognitionWeb =
        typeof window !== 'undefined'
          ? window.SpeechRecognition || window.webkitSpeechRecognition
          : null;

      if (SpeechRecognitionWeb) {
        const rec = new SpeechRecognitionWeb();
        rec.lang = voiceLang;
        rec.interimResults = false;
        webRecognitionRef.current = rec;
        activeVoiceFieldRef.current = field;
        setListeningField(field);
        rec.onresult = (ev) => {
          const t = ev?.results?.[0]?.transcript;
          if (t) applyTranscriptToField(field, t);
        };
        rec.onerror = () => {
          setListeningField(null);
          activeVoiceFieldRef.current = null;
        };
        rec.onend = () => {
          setListeningField(null);
          activeVoiceFieldRef.current = null;
        };
        rec.start();
        return;
      }

      setVoiceModal({
        visible: true,
        field,
        draftText: '',
        translatedPreview: '',
      });
    } catch (_err) {
      setListeningField(null);
      activeVoiceFieldRef.current = null;
      setVoiceModal({
        visible: true,
        field,
        draftText: '',
        translatedPreview: '',
      });
    }
  };

  const handleModalTranslatePreview = async () => {
    const clean = String(voiceModal.draftText || '').trim();
    if (!clean) return;
    setTranslatingMic(true);
    try {
      const translated = await translateSpokenText(clean, voiceLang, targetTranslateLang);
      setVoiceModal((prev) => ({ ...prev, translatedPreview: translated }));
    } finally {
      setTranslatingMic(false);
    }
  };

  const handleModalInsert = async () => {
    const clean = String(voiceModal.draftText || '').trim();
    if (!clean || !voiceModal.field) return;

    let finalText = voiceModal.translatedPreview || clean;
    if (translateMicOutput && !voiceModal.translatedPreview) {
      setTranslatingMic(true);
      try {
        finalText = await translateSpokenText(clean, voiceLang, targetTranslateLang);
      } finally {
        setTranslatingMic(false);
      }
    }

    if (voiceModal.field === 'headline') {
      setHeadline((prev) => mergeSpokenText(prev, finalText));
    } else if (voiceModal.field === 'details') {
      setDetails((prev) => mergeSpokenText(prev, finalText));
    }

    setVoiceModal({ visible: false, field: null, draftText: '', translatedPreview: '' });
  };

  const handleAttach = async (kind) => {
    if (pickingMedia) return;
    setPickingMedia(true);

    try {
      if (kind === 'image' || kind === 'video') {
        if (!ImagePicker?.launchImageLibraryAsync) {
          Alert.alert('Picker Error', 'ImagePicker module not found.');
          return;
        }

        const mediaTypeVal =
          kind === 'image'
            ? ImagePicker.MediaType?.Images || ImagePicker.MediaTypeOptions?.Images
            : ImagePicker.MediaType?.Videos || ImagePicker.MediaTypeOptions?.Videos;

        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: mediaTypeVal,
          allowsEditing: false,
          quality: 0.85,
        });

        if (result?.canceled || !result?.assets?.length) return;
        const asset = result.assets[0];
        if (!asset?.uri) return;

        const fileName =
          asset.fileName ||
          asset.uri.split('/').pop() ||
          (kind === 'image' ? 'trade_image.jpg' : 'trade_video.mp4');
        const sizeLabel = formatBytes(asset.fileSize);
        const id = `${kind}-${Date.now()}`;

        const nextItem =
          kind === 'image'
            ? {
                id,
                type: 'image',
                uri: asset.uri,
                url: asset.uri,
                fileName,
                fileSize: sizeLabel,
                uploadProgress: 0.08,
                uploadStatus: 'uploading',
                label: `Image: ${fileName}${sizeLabel ? ` (${sizeLabel})` : ''}`,
              }
            : {
                id,
                type: 'video',
                uri: asset.uri,
                thumbnail: asset.uri,
                fileName,
                fileSize: sizeLabel,
                uploadProgress: 0.08,
                uploadStatus: 'uploading',
                duration: asset.duration
                  ? `${Math.max(1, Math.round(asset.duration / 1000))}s`
                  : 'Clip',
                label: `Video: ${fileName}${sizeLabel ? ` (${sizeLabel})` : ''}`,
              };

        setAttachedMedia((prev) => [...prev.filter((m) => m.type !== kind), nextItem]);
        setShowMediaPicker(false);
        startLiquidUploadSimulation(id);
        return;
      }

      if (kind === 'pdf') {
        if (!DocumentPicker?.getDocumentAsync) {
          Alert.alert('Picker Error', 'DocumentPicker module not found.');
          return;
        }

        const res = await DocumentPicker.getDocumentAsync({
          type: ['application/pdf'],
          copyToCacheDirectory: true,
          multiple: false,
        });

        if (res?.canceled || !res?.assets?.length) return;
        const doc = res.assets[0];
        if (!doc?.uri) return;

        const fileName = doc.name || doc.uri.split('/').pop() || 'Trade_Document.pdf';
        const sizeLabel = formatBytes(doc.size) || 'PDF';
        const id = `pdf-${Date.now()}`;

        const nextPdf = {
          id,
          type: 'pdf',
          uri: doc.uri,
          fileName,
          fileSize: sizeLabel,
          uploadProgress: 0.08,
          uploadStatus: 'uploading',
          label: `PDF: ${fileName} (${sizeLabel})`,
        };

        setAttachedMedia((prev) => [...prev.filter((m) => m.type !== 'pdf'), nextPdf]);
        setShowMediaPicker(false);
        startLiquidUploadSimulation(id);
      }
    } catch (err) {
      Alert.alert('Upload Failed', err?.message || 'Unable to select file.');
    } finally {
      setPickingMedia(false);
    }
  };

  const handleOpenPreview = () => {
    const cleanTitle = headline.trim();
    const cleanDetails = details.trim();
    if (!cleanTitle && !cleanDetails) {
      Alert.alert('Missing Details', 'Please enter a headline or post details before preview.');
      return;
    }
    setPreviewMode(true);
  };

  const handlePublish = async () => {
    if (publishing) return;

    if (hasUploadingMedia) {
      Alert.alert('Upload in Progress', 'Please wait for attached files to finish uploading.');
      return;
    }

    const cleanTitle = headline.trim();
    const cleanDetails = details.trim();

    if (!cleanTitle && !cleanDetails) {
      Alert.alert('Missing Details', 'Please enter a headline or post details.');
      return;
    }

    setPublishing(true);
    try {
      const stampLabel = enableStamp ? activeStampObj.label : '';
      const stampTag = enableStamp ? `\n\n[Stamp: ${stampLabel}]` : '';
      const finalDesc = `${cleanDetails}${stampTag}`.trim();
      const media = attachedMedia[0] || null;
      const sourceLang = voiceLang.split('-')[0];
      const translatedTo = translateMicOutput ? targetTranslateLang : null;

      let userId = null;
      if (supabase?.auth?.getUser) {
        try {
          const { data } = await supabase.auth.getUser();
          userId = data?.user?.id ?? null;
        } catch (_e) {
          userId = null;
        }
      }

      const dbPayload = {
        user_id: userId,
        post_type: postType,
        title: cleanTitle || `${postType} Update`,
        description: finalDesc,
        qty: specQty.trim() || strings.defaultQty,
        port: specRouteOrPort.trim() || strings.defaultPort,
        price: specRateOrTerms.trim() || strings.defaultRate,
        stamp: stampLabel || null,
        stamp_key: enableStamp ? activeStampObj.key : null,
        media_url: media?.url || media?.uri || null,
        media_type: media?.type || null,
        source_lang: sourceLang,
        translated_to: translatedTo,
      };

      let savedRow = null;
      if (supabase?.from) {
        const { data, error } = await supabase
          .from('posts')
          .insert(dbPayload)
          .select()
          .single();

        if (error) {
          Alert.alert(
            'Publish Failed',
            error.code === '42501'
              ? 'Please sign in first (RLS requires authenticated user).'
              : error.message || 'Could not save post to Supabase.'
          );
          return;
        }
        savedRow = data;
      }

      const newPost = {
        id: savedRow?.id ?? undefined,
        user_id: savedRow?.user_id ?? userId,
        post_type: postType,
        title: cleanTitle || `${postType} Update`,
        desc: finalDesc,
        qty: dbPayload.qty,
        port: dbPayload.port,
        price: dbPayload.price,
        stamp: stampLabel,
        stampKey: enableStamp ? activeStampObj.key : '',
        media,
        source_lang: sourceLang,
        translated_to: translatedTo,
        created_at: savedRow?.created_at || new Date().toISOString(),
      };

      if (typeof onPublishPost === 'function') {
        onPublishPost(newPost);
      }
      if (typeof onClose === 'function') {
        onClose();
      }
    } finally {
      setPublishing(false);
    }
  };

  const removeMediaItem = (mediaId) => {
    if (uploadTimersRef.current[mediaId]) {
      clearInterval(uploadTimersRef.current[mediaId]);
      delete uploadTimersRef.current[mediaId];
    }
    setAttachedMedia((prev) => prev.filter((item) => item.id !== mediaId));
  };

  const renderMediaItem = (m) => {
    const isImage = m.type === 'image' && Boolean(m.uri || m.url);
    const status = m.uploadStatus || 'done';
    const progress = typeof m.uploadProgress === 'number' ? m.uploadProgress : 1;

    return (
      <View
        key={m.id}
        style={[styles.attachedRow, { backgroundColor: T.accentSoft, borderColor: T.accent }]}
      >
        <View style={styles.mediaLeftRow}>
          {isImage ? (
            <Image
              source={{ uri: m.uri || m.url }}
              style={styles.inlineThumb}
              resizeMode="cover"
            />
          ) : (
            <View style={[styles.inlineFileTag, { backgroundColor: T.pill, borderColor: T.accent }]}>
              <Text style={[styles.inlineFileTagTxt, { color: T.accent, fontSize: fs(10) }]}>
                {m.type === 'video' ? 'VID' : 'PDF'}
              </Text>
            </View>
          )}
          <Text style={[styles.attachedTxt, { color: T.text, fontSize: fs(12) }]} numberOfLines={1}>
            {m.label}
          </Text>
        </View>

        <View style={styles.mediaActionGroup}>
          {AnimatedToggle ? (
            <AnimatedToggle
              variant="liquid"
              isDark={isDark}
              accentColor={T.accent}
              progress={progress}
              status={status}
              idleLabel="Upload"
              doneLabel="Ready"
              errorLabel="Retry"
              onPressUpload={() => startLiquidUploadSimulation(m.id)}
            />
          ) : (
            <Text style={{ color: T.accent, fontSize: fs(11.5), fontWeight: '800' }}>
              {status === 'done' ? 'Ready' : `${Math.round(progress * 100)}%`}
            </Text>
          )}

          <TouchableOpacity onPress={() => removeMediaItem(m.id)}>
            <Text style={{ color: T.danger, fontSize: fs(12), fontWeight: '800' }}>
              {strings.remove}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const headlineListening = listeningField === 'headline';
  const detailsListening = listeningField === 'details';
  const publishDisabled = hasUploadingMedia || publishing;

  return (
    <SafeAreaView
      style={[
        styles.safe,
        { backgroundColor: T.bg, paddingTop: Platform.OS === 'android' ? 6 : 0 },
      ]}
    >
      <View style={[styles.header, { backgroundColor: T.card, borderBottomColor: T.border }]}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            if (previewMode) setPreviewMode(false);
            else if (typeof onClose === 'function') onClose();
          }}
          style={[styles.hdrBtn, { backgroundColor: T.pill, borderColor: T.border }]}
        >
          <Text style={[styles.hdrBtnTxt, { color: T.text, fontSize: fs(12) }]}>
            {previewMode ? strings.edit : strings.back}
          </Text>
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: T.text, fontSize: fs(15) }]} numberOfLines={1}>
          {previewMode ? strings.previewTitle : strings.createTitle}
        </Text>

        <View style={styles.hdrRightGroup}>
          {!previewMode ? (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setShowMediaPicker((v) => !v)}
              style={[
                styles.plusHdrBtn,
                {
                  backgroundColor: showMediaPicker ? T.accentSoft : T.pill,
                  borderColor: showMediaPicker ? T.accent : T.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.plusHdrTxt,
                  { color: showMediaPicker ? T.accent : T.text, fontSize: fs(18) },
                ]}
              >
                +
              </Text>
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => (previewMode ? setPreviewMode(false) : handleOpenPreview())}
            style={[
              styles.previewHdrBtn,
              {
                backgroundColor: previewMode ? T.accentSoft : T.pill,
                borderColor: previewMode ? T.accent : T.border,
              },
            ]}
          >
            <Text
              style={[
                styles.previewHdrTxt,
                { color: previewMode ? T.accent : T.text, fontSize: fs(11.5) },
              ]}
            >
              {previewMode ? strings.formBtn : strings.previewBtn}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            disabled={publishDisabled}
            onPress={handlePublish}
            style={[
              styles.publishBtn,
              { backgroundColor: T.accent, opacity: publishDisabled ? 0.55 : 1 },
            ]}
          >
            <Text style={[styles.publishBtnTxt, { fontSize: fs(12) }]}>
              {hasUploadingMedia
                ? strings.uploadingBtn
                : publishing
                  ? strings.publishingBtn
                  : strings.publishBtn}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {!previewMode && showMediaPicker ? (
        <View style={[styles.topPickerBar, { backgroundColor: T.surface, borderBottomColor: T.border }]}>
          <TouchableOpacity
            activeOpacity={0.85}
            disabled={pickingMedia}
            onPress={() => handleAttach('image')}
            style={[styles.miniPickBtn, { backgroundColor: T.card, borderColor: T.border }]}
          >
            <Text style={[styles.miniPickTxt, { color: T.text, fontSize: fs(12) }]}>
              {pickingMedia ? strings.opening : strings.addImage}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            disabled={pickingMedia}
            onPress={() => handleAttach('video')}
            style={[styles.miniPickBtn, { backgroundColor: T.card, borderColor: T.border }]}
          >
            <Text style={[styles.miniPickTxt, { color: T.text, fontSize: fs(12) }]}>
              {pickingMedia ? strings.opening : strings.addVideo}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            disabled={pickingMedia}
            onPress={() => handleAttach('pdf')}
            style={[styles.miniPickBtn, { backgroundColor: T.card, borderColor: T.border }]}
          >
            <Text style={[styles.miniPickTxt, { color: T.text, fontSize: fs(12) }]}>
              {pickingMedia ? strings.opening : strings.addPdf}
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {previewMode ? (
          <View style={[styles.card, { backgroundColor: T.card, borderColor: T.border }]}>
            <View style={styles.previewTopMeta}>
              <Text
                style={[
                  styles.previewTypePill,
                  { color: T.accent, backgroundColor: T.accentSoft, fontSize: fs(11.5) },
                ]}
              >
                {postType}
              </Text>
              {enableStamp ? (
                <View style={[styles.stampBadge, { backgroundColor: T.pill, borderColor: T.accent }]}>
                  <Text style={[styles.stampBadgeTxt, { color: T.accent, fontSize: fs(11) }]}>
                    ✓ {activeStampObj.label}
                  </Text>
                </View>
              ) : null}
            </View>

            <Text
              style={[
                styles.previewHeadline,
                { color: T.text, fontSize: fs(17), lineHeight: Math.round(fs(17) * 1.35) },
              ]}
            >
              {headline.trim() || `${postType} Update`}
            </Text>

            <Text
              style={[
                styles.previewBody,
                { color: T.subtext, fontSize: fs(13.5), lineHeight: Math.round(fs(13.5) * 1.48) },
              ]}
            >
              {details.trim() || strings.noDetails}
            </Text>

            <View style={[styles.previewSpecBox, { backgroundColor: T.surface, borderColor: T.border }]}>
              <View style={styles.previewSpecRow}>
                <Text style={[styles.previewSpecKey, { color: T.muted, fontSize: fs(11) }]}>
                  {strings.qtyLabel}
                </Text>
                <Text style={[styles.previewSpecVal, { color: T.text, fontSize: fs(12.5) }]}>
                  {specQty.trim() || strings.defaultQty}
                </Text>
              </View>
              <View style={styles.previewSpecRow}>
                <Text style={[styles.previewSpecKey, { color: T.muted, fontSize: fs(11) }]}>
                  {strings.portLabel}
                </Text>
                <Text style={[styles.previewSpecVal, { color: T.text, fontSize: fs(12.5) }]}>
                  {specRouteOrPort.trim() || strings.defaultPort}
                </Text>
              </View>
              <View style={styles.previewSpecRow}>
                <Text style={[styles.previewSpecKey, { color: T.muted, fontSize: fs(11) }]}>
                  {strings.rateLabel}
                </Text>
                <Text style={[styles.previewSpecVal, { color: T.accent, fontSize: fs(12.5) }]}>
                  {specRateOrTerms.trim() || strings.defaultRate}
                </Text>
              </View>
            </View>

            {attachedMedia.length > 0 ? (
              <View style={styles.mediaListWrap}>
                {attachedMedia.map(renderMediaItem)}
              </View>
            ) : null}

            <View style={styles.previewActionBar}>
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setPreviewMode(false)}
                style={[styles.secondaryActionBtn, { backgroundColor: T.pill, borderColor: T.border }]}
              >
                <Text style={[styles.secondaryActionTxt, { color: T.text, fontSize: fs(12.5) }]}>
                  {strings.backToEdit}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.85}
                disabled={publishDisabled}
                onPress={handlePublish}
                style={[
                  styles.primaryActionBtn,
                  { backgroundColor: T.accent, opacity: publishDisabled ? 0.55 : 1 },
                ]}
              >
                <Text style={[styles.publishBtnTxt, { fontSize: fs(12) }]}>
                  {hasUploadingMedia
                    ? strings.uploadingBtn
                    : publishing
                      ? strings.publishingBtn
                      : strings.confirmPublish}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <>
            <View style={styles.typeRow}>
              {POST_TYPE_OPTIONS.map((tp) => {
                const active = postType === tp.key;
                const displayTxt = tp.labels[appLanguage] || tp.labels.English;
                return (
                  <TouchableOpacity
                    key={tp.key}
                    activeOpacity={0.85}
                    onPress={() => setPostType(tp.key)}
                    style={[
                      styles.typeChip,
                      { backgroundColor: T.card, borderColor: T.border },
                      active && { backgroundColor: T.accentSoft, borderColor: T.accent },
                    ]}
                  >
                    <Text
                      style={[
                        styles.typeChipTxt,
                        { color: T.text, fontSize: fs(12) },
                        active && { color: T.accent, fontWeight: '800' },
                      ]}
                    >
                      {displayTxt}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.langRow}
            >
              {VOICE_LANGUAGES.map((lng) => {
                const active = voiceLang === lng.code;
                return (
                  <TouchableOpacity
                    key={lng.code}
                    activeOpacity={0.85}
                    onPress={() => setVoiceLang(lng.code)}
                    style={[
                      styles.langChip,
                      { backgroundColor: T.card, borderColor: T.border },
                      active && { backgroundColor: T.accentSoft, borderColor: T.accent },
                    ]}
                  >
                    <Text
                      style={[
                        styles.langChipTxt,
                        { color: active ? T.accent : T.subtext, fontSize: fs(11.5) },
                        active && { fontWeight: '800' },
                      ]}
                    >
                      Mic: {lng.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setTranslateMicOutput((v) => !v)}
                style={[
                  styles.langChip,
                  {
                    backgroundColor: translateMicOutput ? T.accentSoft : T.card,
                    borderColor: translateMicOutput ? T.accent : T.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.langChipTxt,
                    { color: translateMicOutput ? T.accent : T.subtext, fontSize: fs(11.5) },
                  ]}
                >
                  {translatingMic
                    ? strings.translating
                    : translateMicOutput
                      ? `🌐 Auto → ${targetTranslateLang.toUpperCase()}`
                      : '🌐 Raw Voice'}
                </Text>
              </TouchableOpacity>

              {translateMicOutput
                ? TRANSLATE_TARGETS.map((tgt) => {
                    const active = targetTranslateLang === tgt.key;
                    return (
                      <TouchableOpacity
                        key={tgt.key}
                        activeOpacity={0.85}
                        onPress={() => setTargetTranslateLang(tgt.key)}
                        style={[
                          styles.langChip,
                          {
                            backgroundColor: active ? T.accentSoft : T.card,
                            borderColor: active ? T.amber : T.border,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.langChipTxt,
                            { color: active ? T.amber : T.subtext, fontSize: fs(11.5) },
                          ]}
                        >
                          {tgt.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })
                : null}
            </ScrollView>

            <View style={[styles.card, { backgroundColor: T.card, borderColor: T.border }]}>
              <View style={styles.fieldHeaderRow}>
                <Text style={[styles.label, { color: T.text, fontSize: fs(14) }]}>
                  {strings.headline}
                </Text>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => handleToggleMic('headline')}
                  style={[
                    styles.micChip,
                    {
                      backgroundColor: headlineListening ? T.accentSoft : T.pill,
                      borderColor: headlineListening ? T.accent : T.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.micChipTxt,
                      { color: headlineListening ? T.accent : T.subtext, fontSize: fs(11.5) },
                    ]}
                  >
                    {headlineListening ? strings.listening : strings.speak}
                  </Text>
                </TouchableOpacity>
              </View>

              <TextInput
                value={headline}
                onChangeText={setHeadline}
                placeholder={strings.headlinePlaceholder}
                placeholderTextColor={T.muted}
                style={[
                  styles.input,
                  { backgroundColor: T.surface, borderColor: T.border, color: T.text, fontSize: fs(13.5) },
                ]}
              />

              <View style={[styles.fieldHeaderRow, { marginTop: 12 }]}>
                <Text style={[styles.label, { color: T.text, fontSize: fs(14) }]}>
                  {strings.postDetails}
                </Text>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => handleToggleMic('details')}
                  style={[
                    styles.micChip,
                    {
                      backgroundColor: detailsListening ? T.accentSoft : T.pill,
                      borderColor: detailsListening ? T.accent : T.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.micChipTxt,
                      { color: detailsListening ? T.accent : T.subtext, fontSize: fs(11.5) },
                    ]}
                  >
                    {detailsListening ? strings.listening : strings.speakDetails}
                  </Text>
                </TouchableOpacity>
              </View>

              <TextInput
                value={details}
                onChangeText={setDetails}
                placeholder={strings.detailsPlaceholder}
                placeholderTextColor={T.muted}
                multiline
                textAlignVertical="top"
                style={[
                  styles.largeDetailsBox,
                  {
                    backgroundColor: T.surface,
                    borderColor: T.border,
                    color: T.text,
                    fontSize: fs(13.5),
                    lineHeight: Math.round(fs(13.5) * 1.48),
                  },
                ]}
              />

              {attachedMedia.length > 0 ? (
                <View style={styles.mediaListWrap}>
                  {attachedMedia.map(renderMediaItem)}
                </View>
              ) : null}
            </View>

            <View style={[styles.card, { backgroundColor: T.card, borderColor: T.border }]}>
              <Text style={[styles.label, { color: T.text, fontSize: fs(14) }]}>
                {strings.specTitle}
              </Text>
              <Text style={[styles.subLabel, { color: T.subtext, fontSize: fs(11.5) }]}>
                {strings.specSub}
              </Text>

              <TextInput
                value={specQty}
                onChangeText={setSpecQty}
                placeholder={strings.qtyPlaceholder}
                placeholderTextColor={T.muted}
                style={[
                  styles.input,
                  { backgroundColor: T.surface, borderColor: T.border, color: T.text, fontSize: fs(13.5), marginTop: 8 },
                ]}
              />

              <TextInput
                value={specRouteOrPort}
                onChangeText={setSpecRouteOrPort}
                placeholder={strings.portPlaceholder}
                placeholderTextColor={T.muted}
                style={[
                  styles.input,
                  { backgroundColor: T.surface, borderColor: T.border, color: T.text, fontSize: fs(13.5), marginTop: 8 },
                ]}
              />

              <TextInput
                value={specRateOrTerms}
                onChangeText={setSpecRateOrTerms}
                placeholder={strings.ratePlaceholder}
                placeholderTextColor={T.muted}
                style={[
                  styles.input,
                  { backgroundColor: T.surface, borderColor: T.border, color: T.text, fontSize: fs(13.5), marginTop: 8 },
                ]}
              />
            </View>

            <View style={[styles.card, { backgroundColor: T.card, borderColor: T.border }]}>
              <View style={styles.stampHeaderRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: T.text, fontSize: fs(14) }]}>
                    {strings.stampTitle}
                  </Text>
                  <Text style={[styles.subLabel, { color: T.subtext, fontSize: fs(11.5) }]}>
                    {strings.stampSub}
                  </Text>
                </View>
                {AnimatedToggle ? (
                  <AnimatedToggle
                    value={enableStamp}
                    isDark={isDark}
                    accentColor={T.accent}
                    trackOffColor={T.border}
                    onValueChange={setEnableStamp}
                  />
                ) : null}
              </View>

              {enableStamp ? (
                <View style={styles.stampChipsRow}>
                  {STAMP_CONFIG.map((st) => {
                    const active = selectedStampKey === st.key;
                    return (
                      <TouchableOpacity
                        key={st.key}
                        activeOpacity={0.85}
                        onPress={() => setSelectedStampKey(st.key)}
                        style={[
                          styles.stampChip,
                          { backgroundColor: T.pill, borderColor: T.border },
                          active && { backgroundColor: T.accentSoft, borderColor: T.accent },
                        ]}
                      >
                        <Text
                          style={[
                            styles.stampChipTxt,
                            { color: T.text, fontSize: fs(11.5) },
                            active && { color: T.accent, fontWeight: '800' },
                          ]}
                        >
                          {st.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ) : null}
            </View>

            {attachedMedia.length > 0 ? (
              <View style={[styles.card, { backgroundColor: T.card, borderColor: T.border }]}>
                <Text style={[styles.label, { color: T.text, fontSize: fs(14) }]}>
                  {strings.attachedFiles}
                </Text>
                {attachedMedia.map(renderMediaItem)}
              </View>
            ) : null}
          </>
        )}
      </ScrollView>

      <Modal
        visible={voiceModal.visible}
        transparent
        animationType="fade"
        onRequestClose={() =>
          setVoiceModal({ visible: false, field: null, draftText: '', translatedPreview: '' })
        }
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: T.card, borderColor: T.amber }]}>
            <Text style={[styles.modalTitle, { color: T.text, fontSize: fs(15) }]}>
              🎙 Voice & Translate ({voiceLang} → {targetTranslateLang.toUpperCase()})
            </Text>
            <Text style={[styles.modalSub, { color: T.subtext, fontSize: fs(12) }]}>
              Keyboard mic se bolkar likhein ya paste karein; preview translate karke insert karein.
            </Text>

            <TextInput
              value={voiceModal.draftText}
              onChangeText={(txt) =>
                setVoiceModal((prev) => ({ ...prev, draftText: txt, translatedPreview: '' }))
              }
              placeholder="Yahan bolein ya likhein..."
              placeholderTextColor={T.muted}
              multiline
              style={[
                styles.modalInput,
                { backgroundColor: T.surface, borderColor: T.border, color: T.text, fontSize: fs(13) },
              ]}
            />

            {voiceModal.translatedPreview ? (
              <View style={[styles.transBox, { backgroundColor: T.accentSoft, borderColor: T.accent }]}>
                <Text style={[styles.transTxt, { color: T.text, fontSize: fs(12.5) }]}>
                  {voiceModal.translatedPreview}
                </Text>
              </View>
            ) : null}

            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={handleModalTranslatePreview}
                style={[styles.secondaryActionBtn, { backgroundColor: T.pill, borderColor: T.border }]}
              >
                <Text style={[styles.secondaryActionTxt, { color: T.amber, fontSize: fs(12) }]}>
                  {translatingMic ? strings.translating : '🌐 Translate'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleModalInsert}
                style={[styles.primaryActionBtn, { backgroundColor: T.accent }]}
              >
                <Text style={[styles.publishBtnTxt, { fontSize: fs(12) }]}>Insert</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 6,
  },
  hdrBtn: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  hdrBtnTxt: { fontWeight: '700' },
  headerTitle: { flex: 1, fontWeight: '900', textAlign: 'center' },
  hdrRightGroup: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  plusHdrBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusHdrTxt: { fontWeight: '800', lineHeight: 20 },
  previewHdrBtn: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  previewHdrTxt: { fontWeight: '800' },
  publishBtn: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
  },
  publishBtnTxt: { color: '#FFFFFF', fontWeight: '900' },
  topPickerBar: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    gap: 8,
  },
  miniPickBtn: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  miniPickTxt: { fontWeight: '800' },
  scroll: { padding: 12, paddingBottom: 32, gap: 12 },
  typeRow: { flexDirection: 'row', gap: 8 },
  typeChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  typeChipTxt: { fontWeight: '700' },
  langRow: { gap: 6, paddingVertical: 2 },
  langChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  langChipTxt: { fontWeight: '700' },
  card: { borderRadius: 14, borderWidth: 1, padding: 14 },
  fieldHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  micChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  micChipTxt: { fontWeight: '800' },
  label: { fontWeight: '800' },
  subLabel: { marginTop: 2 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginTop: 6,
  },
  largeDetailsBox: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 155,
    marginTop: 6,
  },
  stampHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stampChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  stampChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  stampChipTxt: { fontWeight: '700' },
  mediaListWrap: { marginTop: 10 },
  attachedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 9,
    borderWidth: 1,
    gap: 8,
  },
  mediaLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  mediaActionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inlineThumb: {
    width: 36,
    height: 36,
    borderRadius: 6,
  },
  inlineFileTag: {
    paddingHorizontal: 7,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
  },
  inlineFileTagTxt: {
    fontWeight: '900',
  },
  attachedTxt: { fontWeight: '700', flex: 1 },
  previewTopMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  previewTypePill: {
    fontWeight: '800',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  stampBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  stampBadgeTxt: { fontWeight: '800' },
  previewHeadline: { fontWeight: '900', marginTop: 12 },
  previewBody: { marginTop: 8 },
  previewSpecBox: {
    marginTop: 14,
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    gap: 6,
  },
  previewSpecRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  previewSpecKey: { fontWeight: '800' },
  previewSpecVal: { fontWeight: '800' },
  previewActionBar: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  secondaryActionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  secondaryActionTxt: { fontWeight: '800' },
  primaryActionBtn: {
    flex: 1.3,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 11, 20, 0.75)',
    justifyContent: 'center',
    padding: 18,
  },
  modalCard: {
    borderRadius: 16,
    borderWidth: 1.2,
    padding: 16,
    gap: 10,
  },
  modalTitle: { fontWeight: '900' },
  modalSub: { lineHeight: 17 },
  modalInput: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    minHeight: 90,
    textAlignVertical: 'top',
  },
  transBox: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  transTxt: { fontWeight: '700' },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
});
