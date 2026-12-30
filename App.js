import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Alert,
  Share,
  Linking,
  StatusBar,
  SafeAreaView,
  BackHandler,
  Image,
  Platform,
  useColorScheme,
} from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { supabase } from './src/lib/supabase';
import * as ThemeModule from './src/src/theme/tradeSetuuTheme';
import TradeSetuuHeader from './src/src/components/TradeSetuuHeader';
import TradeBottomNav from './src/src/components/TradeBottomNav';
import GlobalLogisticsHubScreen from './src/GlobalLogisticsHub';
import ServiceHubScreen from './src/screens/ServiceHubScreen';
import MarketPulseScreen from './src/screens/MarketPulseScreen';
import CreatePostScreen from './src/screens/CreatePostScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import ConnectHomeScreen from './src/src/features/connect/screens/ConnectHomeScreen';
import ProfileViewScreen from './src/src/features/profile/screens/ProfileViewScreen';
import NotificationsScreen from './src/src/features/notifications/screens/NotificationsScreen';
import BusinessDashboardScreen from './src/src/features/businessDashboard/screens/BusinessDashboardScreen';
import TradeRadarScreen from './src/src/features/trade-radar/screens/TradeRadarScreen';
import TradeCalendarScreen from './src/src/features/trade-calendar/screens/TradeCalendarScreen';
import QuickToolsScreen from './src/src/features/quick-tools/screens/QuickToolsScreen';
import WorldClockScreen from './src/src/features/world-clock/screens/WorldClockScreen';
import AdsCampaignManagerScreen from './src/src/features/ads-campaign-manager/screens/AdsCampaignManagerScreen';
import WalletScreen from './src/src/features/wallet/screens/WalletScreen';
import EscrowSettlementsScreen from './src/src/features/escrow-settlements/EscrowSettlementsScreen';
import SubscriptionPlansScreen from './src/src/features/subscriptions/SubscriptionPlansScreen';
import RewardsHomeScreen from './src/src/features/rewards/screens/RewardsHomeScreen';
import {
  fetchRewardsSummary,
  ensureMembershipCard,
  claimActivityReward,
} from './src/src/features/rewards/services/rewardsService';
import { fetchEximNews } from './src/services/eximNewsService';
import { translateText } from './src/services/translationService';

const TS_LOGO = require('./1795099375380.png');

const DIAGNOSTIC_LOGS = [];
function logDiagnostic(level, source, detail, err = null) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    source,
    detail,
    error: err ? String(err?.message || err) : null,
  };
  DIAGNOSTIC_LOGS.push(entry);
  if (DIAGNOSTIC_LOGS.length > 100) DIAGNOSTIC_LOGS.shift();
  try {
    if (level === 'error') {
      console.error(`[TradeSETUU:${source}] ${detail}`, err || '');
    } else {
      console.warn(`[TradeSETUU:${source}] ${detail}`, err || '');
    }
  } catch (e) {}
}

function toComponent(mod) {
  const candidate = mod?.default || mod;
  if (typeof candidate === 'function') return candidate;
  if (candidate && typeof candidate === 'object' && candidate.$$typeof) return candidate;
  return null;
}

let SplashScreen = null;
try {
  SplashScreen = toComponent(require('./src/screens/SplashScreen'));
} catch (e) {
  logDiagnostic('warn', 'SplashScreen', 'SplashScreen not available', e);
}

let HomeScreen = null;
try {
  HomeScreen = toComponent(require('./src/screens/HomeScreen'));
} catch (e) {
  logDiagnostic('warn', 'HomeScreen', 'HomeScreen not available', e);
}

let SideDrawer = null;
try {
  SideDrawer = toComponent(require('./src/src/components/SideDrawer'));
} catch (e) {
  logDiagnostic('warn', 'SideDrawer', 'SideDrawer not available', e);
}

let SuggestFeatureModal = null;
try {
  SuggestFeatureModal = toComponent(
    require('./src/src/features/feedback/SuggestFeatureModal')
  );
} catch (e) {
  logDiagnostic('warn', 'SuggestFeatureModal', 'SuggestFeatureModal not available', e);
}

let DashboardServiceModule = null;
try {
  DashboardServiceModule = require('./src/src/features/businessDashboard/services/businessDashboardService');
} catch (e) {
  logDiagnostic('warn', 'businessDashboardService', 'businessDashboardService not available', e);
}

let RadarServiceModule = null;
try {
  RadarServiceModule = require('./src/src/features/trade-radar/services/radarService');
} catch (e) {
  logDiagnostic('warn', 'radarService', 'radarService not available', e);
}

let DocForgeMakerScreen = null;
try {
  DocForgeMakerScreen = toComponent(require('./src/screens/DocForgeMakerScreen'));
} catch (e) {
  logDiagnostic('warn', 'DocForgeMakerScreen', 'DocForgeMakerScreen not available', e);
}

let SetuAiCopilotScreen = null;
try {
  SetuAiCopilotScreen = toComponent(require('./src/screens/SetuAiCopilotV2Screen'));
} catch (e) {
  logDiagnostic('warn', 'SetuAiCopilotScreen', 'SetuAiCopilotV2Screen not available', e);
}

let SetuAiFloatingTrigger = null;
try {
  const trigMod = require('./src/screens/SetuAiFloatingTrigger');
  SetuAiFloatingTrigger = toComponent(trigMod?.SetuAiFloatingTrigger || trigMod);
} catch (e) {
  logDiagnostic('warn', 'SetuAiFloatingTrigger', 'SetuAiFloatingTrigger not available', e);
}

let MemoryEngineModule = null;
try {
  MemoryEngineModule = require('./src/features/ai_memory/services/setuMemoryEngine');
} catch (e) {
  logDiagnostic('warn', 'setuMemoryEngine', 'setuMemoryEngine not available', e);
}

let FileSystemModule = null;
try {
  FileSystemModule = require('expo-file-system');
} catch (e) {
  logDiagnostic('warn', 'expo-file-system', 'expo-file-system not available', e);
}

let SettingsSchemaModule = null;
try {
  SettingsSchemaModule = require('./src/src/features/settingsSchema');
} catch (e) {
  logDiagnostic('warn', 'settingsSchema', 'settingsSchema not available', e);
}

let SettingsStorageModule = null;
try {
  SettingsStorageModule = require('./src/src/features/settingsStorage');
} catch (e) {
  logDiagnostic('warn', 'settingsStorage', 'settingsStorage not available', e);
}

function resolveFontScale(rawFontPref) {
  if (typeof rawFontPref === 'number' && Number.isFinite(rawFontPref)) {
    return Math.min(1.35, Math.max(0.85, rawFontPref));
  }
  const s = String(rawFontPref || '').toLowerCase();
  if (s.includes('small') || s.includes('compact') || s.includes('छोटा')) return 0.9;
  if (s.includes('extra') || s.includes('xl') || s.includes('बहुत बड़ा')) return 1.24;
  if (s.includes('large') || s.includes('big') || s.includes('बड़ा')) return 1.14;
  return 1.0;
}

const APP_BASE_STRINGS = {
  tagline: 'EXIM & Logistics',
  searchPlaceholder: 'Search rice, maize, ports, FOB...',
  translateBtn: (label) => `Translate (${label})`,
  hideTranslation: 'Hide Translation',
  translating: 'Translating...',
  share: 'Share',
  close: '✕ Close',
  done: 'Done',
  shareCopy: 'Share / Copy',
  draftReady: 'Setu Workspace Draft Ready',
  continueBtn: 'Continue to Trade SETUU →',
  commentsTitle: 'Comments',
  commentPlaceholder: 'Write a comment or enquiry...',
  postComment: 'Post Comment',
  closeModal: 'Close',
};

const APP_LANG_OVERRIDES = {
  हिन्दी: {
    tagline: 'एक्सिम और लॉजिस्टिक्स',
    searchPlaceholder: 'चावल, मक्का, पोर्ट, FOB खोजें...',
    translateBtn: (label) => `अनुवाद (${label})`,
    hideTranslation: 'अनुवाद छुपाएँ',
    translating: 'अनुवाद हो रहा है...',
    share: 'शेयर',
    close: '✕ बंद करें',
    done: 'ठीक है',
    shareCopy: 'शेयर / कॉपी',
    draftReady: 'सेतु वर्कस्पेस ड्राफ्ट तैयार',
    continueBtn: 'Trade SETUU पर आगे बढ़ें →',
    commentsTitle: 'टिप्पणियाँ',
    commentPlaceholder: 'टिप्पणी या पूछताछ लिखें...',
    postComment: 'टिप्पणी पोस्ट करें',
    closeModal: 'बंद करें',
  },
  'বাংলা (Bengali - West Bengal / Tripura)': {
    tagline: 'এক্সিম ও লজিস্টিক্স',
    searchPlaceholder: 'চাল, ভুট্টা, পোর্ট, FOB খুঁজুন...',
    translateBtn: (label) => `অনুবাদ (${label})`,
    hideTranslation: 'অনুবাদ লুকান',
    translating: 'অনুবাদ হচ্ছে...',
    share: 'শেয়ার',
    close: '✕ বন্ধ করুন',
    done: 'সম্পন্ন',
    shareCopy: 'শেয়ার / কপি',
    draftReady: 'সেতু ওয়ার্কস্পেস ড্রাফট প্রস্তুত',
    continueBtn: 'Trade SETUU-এ এগিয়ে যান →',
    commentsTitle: 'মন্তব্য',
    commentPlaceholder: 'মন্তব্য বা অনুসন্ধান লিখুন...',
    postComment: 'মন্তব্য পোস্ট করুন',
    closeModal: 'বন্ধ করুন',
  },
  'Français (French)': {
    tagline: 'EXIM & Logistique',
    searchPlaceholder: 'Rechercher riz, maïs, ports, FOB...',
    translateBtn: (label) => `Traduire (${label})`,
    hideTranslation: 'Masquer la traduction',
    translating: 'Traduction...',
    share: 'Partager',
    close: '✕ Fermer',
    done: 'Terminé',
    shareCopy: 'Partager / Copier',
    draftReady: 'Brouillon Setu Workspace prêt',
    continueBtn: 'Continuer vers Trade SETUU →',
    commentsTitle: 'Commentaires',
    commentPlaceholder: 'Écrire un commentaire ou une demande...',
    postComment: 'Publier',
    closeModal: 'Fermer',
  },
  'العربية (Arabic)': {
    tagline: 'التجارة والخدمات اللوجستية',
    searchPlaceholder: 'ابحث عن أرز، ذرة، موانئ، FOB...',
    translateBtn: (label) => `ترجمة (${label})`,
    hideTranslation: 'إخفاء الترجمة',
    translating: 'جارٍ الترجمة...',
    share: 'مشاركة',
    close: '✕ إغلاق',
    done: 'تم',
    shareCopy: 'مشاركة / نسخ',
    draftReady: 'مسودة مساحة عمل سيتو جاهزة',
    continueBtn: 'المتابعة إلى Trade SETUU →',
    commentsTitle: 'التعليقات',
    commentPlaceholder: 'اكتب تعليقًا أو استفسارًا...',
    postComment: 'نشر التعليق',
    closeModal: 'إغلاق',
  },
};

function getAppUiStrings(appLanguage) {
  const ov = APP_LANG_OVERRIDES[appLanguage];
  return ov ? { ...APP_BASE_STRINGS, ...ov } : APP_BASE_STRINGS;
}

const FALLBACK_LANG_CODES = {
  English: 'en',
  हिन्दी: 'hi',
  Hinglish: 'hi-Latn',
  'العربية (Arabic)': 'ar',
  '中文 (Chinese)': 'zh-CN',
  'Français (French)': 'fr',
  'Español (Spanish)': 'es',
  'Português (Portuguese)': 'pt',
  'Deutsch (German)': 'de',
  'Bahasa Indonesia / Malay': 'id',
  'Tiếng Việt (Vietnamese)': 'vi',
  'Русский (Russian)': 'ru',
  '日本語 (Japanese)': 'ja',
  '한국어 (Korean)': 'ko',
  'বাংলা (Bengali - West Bengal / Tripura)': 'bn',
  'मराठी (Marathi - Maharashtra)': 'mr',
  'ગુજરાતી (Gujarati - Gujarat / Dadra & Nagar Haveli and Daman & Diu)': 'gu',
  'தமிழ் (Tamil - Tamil Nadu / Puducherry)': 'ta',
  'తెలుగు (Telugu - Andhra Pradesh / Telangana)': 'te',
  'ಕನ್ನಡ / ಕನ್ನಡ (Kannada - Karnataka)': 'kn',
  'മലയാളം (Malayalam - Kerala / Lakshadweep)': 'ml',
  'ਪੰਜਾਬੀ (Punjabi - Punjab / Chandigarh)': 'pa',
  'ଓଡ଼ିଆ (Odia - Odisha)': 'or',
  'অসমীয়া (Assamese - Assam)': 'as',
};

function getPreferredTranslateCode(contentLanguage, appLanguage) {
  if (typeof SettingsSchemaModule?.resolveLanguageCode === 'function') {
    return SettingsSchemaModule.resolveLanguageCode(contentLanguage, appLanguage);
  }
  const chosen =
    !contentLanguage || contentLanguage === 'Same as App' ? appLanguage : contentLanguage;
  return FALLBACK_LANG_CODES[chosen] || 'hi';
}

const FALLBACK_DARK = ThemeModule?.DARK_THEME || {
  bg: '#181C20',
  surface: '#20262C',
  card: '#20262C',
  pill: '#283038',
  border: '#35404A',
  text: '#F1F4F7',
  sub: '#A6B2BE',
  subtext: '#A6B2BE',
  accent: '#17A99B',
  accentSoft: 'rgba(23, 169, 155, 0.16)',
  amber: '#E6B65C',
  amberSoft: 'rgba(230, 182, 92, 0.16)',
  gold: '#E6B65C',
  dockBg: '#14181C',
  button: {
    primaryBg: '#17A99B',
    primaryText: '#071716',
    secondaryBg: '#283038',
    secondaryText: '#F1F4F7',
  },
  cards: {
    default: { bg: '#20262C', border: '#35404A' },
    inner: { bg: '#20262C', border: 'rgba(230, 182, 92, 0.34)' },
  },
};

const FALLBACK_LIGHT = ThemeModule?.LIGHT_THEME || {
  bg: '#E5E8EC',
  surface: '#EEF1F4',
  card: '#F7F9FA',
  pill: '#EEF1F4',
  border: '#CFD6DE',
  text: '#1B2229',
  sub: '#52606E',
  subtext: '#52606E',
  accent: '#0E8A7E',
  accentSoft: 'rgba(14, 138, 126, 0.12)',
  amber: '#C48B24',
  amberSoft: 'rgba(196, 139, 36, 0.13)',
  gold: '#C48B24',
  dockBg: '#EEF1F4',
  button: {
    primaryBg: '#0E8A7E',
    primaryText: '#FFFFFF',
    secondaryBg: '#EEF1F4',
    secondaryText: '#1B2229',
  },
  cards: {
    default: { bg: '#F7F9FA', border: '#CFD6DE' },
    inner: { bg: '#F7F9FA', border: 'rgba(196, 139, 36, 0.36)' },
  },
};

class ModuleErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      retryCount: 0,
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: String(error?.message || error || 'Unexpected runtime error'),
    };
  }

  componentDidCatch(error, info) {
    const label = this.props.label || 'ModuleErrorBoundary';
    logDiagnostic('error', label, info?.componentStack || 'Component crash caught', error);
    if (typeof this.props.onError === 'function') {
      try {
        this.props.onError(error, info);
      } catch (cbErr) {
        logDiagnostic('warn', label, 'onError callback failed', cbErr);
      }
    }
  }

  handleRetry = () => {
    const nextRetry = this.state.retryCount + 1;
    logDiagnostic('warn', this.props.label || 'Module', `Retry #${nextRetry} triggered`);
    if (typeof this.props.onRetry === 'function') {
      try {
        this.props.onRetry(nextRetry);
      } catch (e) {}
    }
    this.setState({
      hasError: false,
      errorMessage: '',
      retryCount: nextRetry,
    });
  };

  render() {
    if (this.state.hasError) {
      if (typeof this.props.renderFallback === 'function') {
        return this.props.renderFallback({
          errorMessage: this.state.errorMessage,
          retryCount: this.state.retryCount,
          onRetry: this.handleRetry,
        });
      }
      if (this.props.fallback !== undefined) {
        return this.props.fallback;
      }
      return (
        <View style={errStyles.box}>
          <Text style={errStyles.title}>
            {this.props.label || 'Module'} temporary issue
          </Text>
          <Text style={errStyles.msg} numberOfLines={3}>
            {this.state.errorMessage}
          </Text>
          <TouchableOpacity style={errStyles.btn} onPress={this.handleRetry}>
            <Text style={errStyles.btnTxt}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <React.Fragment key={`${this.props.label || 'mod'}-${this.state.retryCount}`}>
        {this.props.children}
      </React.Fragment>
    );
  }
}

function stripHtmlTags(str = '') {
  return String(str || '')
    .replace(/<a\b[^>]*>([\s\S]*?)<\/a>/gi, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveThemeTokens(themeMode, systemScheme) {
  try {
    const palette =
      typeof ThemeModule?.createScreenPalette === 'function'
        ? ThemeModule.createScreenPalette(themeMode, systemScheme)
        : typeof ThemeModule?.getTradeSetuuTheme === 'function'
        ? ThemeModule.getTradeSetuuTheme(themeMode, systemScheme)
        : null;

    if (palette && typeof palette === 'object') {
      const isDark = Boolean(palette.isDark);
      return {
        ...palette,
        isDark,
        themeString: isDark ? 'dark' : 'light',
        sub: palette.sub || palette.subtext,
      };
    }

    const isDark =
      themeMode === 'System' ? systemScheme !== 'light' : themeMode === 'Dark';
    const base = isDark ? FALLBACK_DARK : FALLBACK_LIGHT;
    return {
      ...base,
      isDark,
      themeString: isDark ? 'dark' : 'light',
      sub: base.subtext,
    };
  } catch (e) {
    logDiagnostic('warn', 'ThemeResolver', 'Fell back to default theme tokens', e);
    return {
      ...FALLBACK_DARK,
      isDark: true,
      themeString: 'dark',
      sub: FALLBACK_DARK.subtext,
    };
  }
}

export function smartSearchMatch(rawQuery = '', targetText = '') {
  const q = String(rawQuery || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  if (!q) return true;

  const hay = String(targetText || '')
    .toLowerCase()
    .replace(/\s+/g, ' ');
  if (!hay) return false;

  if (hay.includes(q)) return true;

  const words = q.split(' ').filter((w) => w.length >= 2);
  if (words.length >= 3) {
    return words.every((w) => hay.includes(w));
  }

  if (q.length >= 3) {
    return words.length > 0 ? words.every((w) => hay.includes(w)) : hay.includes(q);
  }

  return hay.includes(q);
}

const CORE_EXIM_TERMS = [
  'dgft',
  'apeda',
  'cbic',
  'customs duty',
  'import duty',
  'export duty',
  'tariff',
  'anti-dumping',
  'phytosanitary',
  'bill of lading',
  'letter of credit',
  'incoterms',
  'fob',
  'cif',
  'jnpt',
  'nhava sheva',
  'mundra port',
  'vizag port',
  'kandla port',
  'container freight',
  'ocean freight',
  'maritime',
  'port congestion',
  'shipping line',
  'free trade agreement',
  'fta',
  'exim',
  'export policy',
  'import policy',
  'trade corridor',
  'mercosur',
  'asean trade',
];

const COMMODITY_TRADE_TERMS = [
  'basmati',
  'parboiled rice',
  'non-basmati',
  'rice export',
  'yellow maize',
  'maize export',
  'wheat export',
  'sugar export',
  'onion export',
  'spice export',
  'turmeric',
  'cumin',
  'pulses import',
  'edible oil import',
  'agro export',
  'commodity export',
];

const STRICT_EXCLUDE_TERMS = [
  'samsung',
  'galaxy s25',
  'iphone',
  'apple watch',
  'nvidia',
  'geforce',
  'gaming',
  'playstation',
  'xbox',
  'zara',
  'h&m',
  'under armour',
  'black friday',
  'fashion',
  'sneaker',
  'movie',
  'bollywood',
  'hollywood',
  'celebrity',
  'cricket',
  'football',
  'smartphone',
  'laptop review',
  'earbuds',
  'tax case',
  'horoscope',
  'astrology',
  'recipe',
  'wedding',
  'election',
  'crypto',
  'bitcoin',
  'stock tip',
  'lottery',
];

const BLOCKED_URL_PATTERNS = [
  /^\s*javascript:/i,
  /^\s*data:/i,
  /^\s*file:/i,
  /^\s*vbscript:/i,
  /bit\.ly|tinyurl\.com|t\.co|goo\.gl|rb\.gy/i,
];

function extractSafeLinks(text = '') {
  if (!text || typeof text !== 'string') return [];
  const rawMatches = text.match(/https?:\/\/[^\s<>"']+/gi) || [];

  return Array.from(new Set(rawMatches)).filter((url) => {
    const clean = url.trim().replace(/[.,;!?)]+$/, '');
    if (!/^https?:\/\//i.test(clean)) return false;
    if (BLOCKED_URL_PATTERNS.some((rx) => rx.test(clean))) return false;
    return true;
  });
}

function openFilteredLink(rawUrl) {
  const clean = (rawUrl || '').trim().replace(/[.,;!?)]+$/, '');
  const safeList = extractSafeLinks(clean);

  if (safeList.length === 0) {
    Alert.alert(
      'Unsafe or Invalid Link',
      'Yeh link security filter ki wajah se block kar diya gaya hai ya valid nahi hai.'
    );
    return;
  }

  const safeUrl = safeList[0];
  Alert.alert(
    'Open External Link',
    `Kya aap is website ya digital card link ko open karna chahte hain?\n\n${safeUrl}`,
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Open',
        onPress: () => {
          Linking.openURL(safeUrl).catch(() => {
            Alert.alert('Error', 'Link open karne mein problem aayi.');
          });
        },
      },
    ]
  );
}

function isRelevantEximArticle(item) {
  const titleClean = stripHtmlTags(item?.title || '').toLowerCase();
  const summaryClean = stripHtmlTags(item?.summary || '').toLowerCase();
  const hay = `${titleClean} ${summaryClean}`.trim();
  if (!hay) return false;
  if (STRICT_EXCLUDE_TERMS.some((w) => hay.includes(w))) return false;

  const hasCoreExim = CORE_EXIM_TERMS.some((kw) => hay.includes(kw));
  const hasCommodityTrade = COMMODITY_TRADE_TERMS.some((kw) => hay.includes(kw));
  const hasTradeAction =
    /\b(export|import|customs|tariff|port|shipment|cargo|freight|quota|ban|duty|exporters|importers|maritime|vessel)\b/i.test(
      hay
    );

  return (
    hasCoreExim ||
    (hasCommodityTrade && hasTradeAction) ||
    (hasTradeAction && /\b(india|global|trade|supply chain|container)\b/i.test(hay))
  );
}

const FALLBACK_NEWS = [
  {
    id: 'n1',
    title: 'DGFT Streamlines Non-Basmati Parboiled Rice Export Clearance at JNPT & Vizag',
    source: 'Exim Trade Desk',
    date: '2026',
    summary:
      'Exporters shipping parboiled rice via JNPT, Vizag, and Kakinada ports can now complete customs EDI verification faster with digital LUT and APEDA sync. Port turnaround and container slot availability remain key focus areas for exporters.',
    url: '',
  },
  {
    id: 'n2',
    title: 'India & Gulf Trade Corridors: Customs Duty & Port Logistics Updates',
    source: 'Global Trade Desk',
    date: '2026',
    summary:
      'Bilateral trade negotiations, tariff adjustments, and shipping lane updates are shaping agricultural, food processing, and industrial export competitiveness.',
    url: '',
  },
  {
    id: 'n3',
    title: 'Global Container Freight, Port Congestion & Commodity Export Demand',
    source: 'Maritime & EXIM Desk',
    date: '2026',
    summary:
      'Shippers tracking FOB/CIF pricing, phytosanitary and quality inspection norms, and vessel schedules across Asian and Middle Eastern ports.',
    url: '',
  },
];

const INITIAL_FEED = [
  {
    id: 'p1',
    post_type: 'Sell Offer',
    initials: 'UE',
    trader_name: 'UA EXIM Overseas',
    trader_role: 'Verified Exporter • Raipur, CG • 2h',
    title: 'Indian Non-Basmati Parboiled Rice (5% Broken, Sortex Clean)',
    desc:
      'Ready mill stock packed in 50 Kg PP bags. SGS / APEDA inspection ready for immediate container stuffing. Full phytosanitary and origin documentation available for prompt dispatch.\n\n#RiceExport #ParboiledRice #FOBIndia #JNPT',
    qty: '2,500 MT',
    port: 'FOB JNPT / Vizag',
    price: 'USD 465 / MT',
    phone: '+919826100101',
    comments: ['Gulf Foodstuff: Please share latest lab report on WhatsApp.'],
  },
  {
    id: 'p2',
    post_type: 'Buy Requirement',
    initials: 'AG',
    trader_name: 'Apex Global Commodities',
    trader_role: 'Commodity Broker • Dubai / Singapore • 4h',
    title: 'Urgent Buyer Requirement: Yellow Maize (Moisture <14%, Aflatoxin <20ppb)',
    desc:
      'Looking for direct millers or FOB exporters for regular monthly shipments to Port Klang & Vietnam. LC or confirmed advance terms based on inspection.\n\n#YellowMaize #GrainImport #CIFPortKlang',
    qty: '1,000 MT',
    port: 'CIF Port Klang',
    price: 'USD 272 / MT',
    phone: '+919826100202',
    comments: [],
  },
  {
    id: 'p3',
    post_type: 'Logistics',
    initials: 'MB',
    trader_name: 'Mahamaya Bulk Logistics & Trade',
    trader_role: 'Logistics Partner • Raipur -> Vizag • 6h',
    title: 'Direct Mill-to-Port Rake & 22-Wheeler Fleet Available for Rice & Maize',
    desc:
      'GPS-enabled tarpaulin covered trucks with transit insurance and instant E-Way bill support for bulk agricultural and industrial cargo movement.\n\n#Freight #Logistics #VizagPort #BulkCargo',
    qty: '35–42 MT / Truck',
    port: 'Raipur -> Vizag',
    price: '₹2,150 / MT',
    phone: '+919826100303',
    comments: [],
  },
];

function mapDbPostToFeedItem(row) {
  if (!row || typeof row !== 'object') return null;
  const media =
    row.media_url
      ? {
          id: `media-${row.id}`,
          type: row.media_type || 'image',
          url: row.media_url,
          uri: row.media_url,
        }
      : null;

  return {
    id: row.id,
    user_id: row.user_id || null,
    post_type: row.post_type || 'Sell Offer',
    initials: 'TS',
    trader_name: 'Trade SETUU Member',
    trader_role: 'Verified Trade Post',
    title: row.title || 'Trade Update',
    desc: row.description || '',
    qty: row.qty || 'Bulk / Lot',
    port: row.port || 'EXIM / Domestic',
    price: row.price || 'Best Quote',
    stamp: row.stamp || '',
    stampKey: row.stamp_key || '',
    media,
    source_lang: row.source_lang || 'auto',
    translated_to: row.translated_to || null,
    created_at: row.created_at,
    phone: '+919826100000',
    comments: [],
  };
}

const MEMORY_FILE_URI =
  FileSystemModule?.documentDirectory
    ? `${FileSystemModule.documentDirectory}tradesetuu_ai_memory_v1.json`
    : null;

async function loadPersistedMemorySafe() {
  if (!MEMORY_FILE_URI || typeof FileSystemModule?.getInfoAsync !== 'function') {
    return null;
  }
  try {
    const info = await FileSystemModule.getInfoAsync(MEMORY_FILE_URI);
    if (!info?.exists) return null;
    const raw = await FileSystemModule.readAsStringAsync(MEMORY_FILE_URI);
    return JSON.parse(raw);
  } catch (e) {
    logDiagnostic('warn', 'MemoryPersistence', 'Failed reading persisted memory', e);
    return null;
  }
}

async function savePersistedMemorySafe(memoryObj) {
  if (!MEMORY_FILE_URI || typeof FileSystemModule?.writeAsStringAsync !== 'function') {
    return false;
  }
  try {
    await FileSystemModule.writeAsStringAsync(
      MEMORY_FILE_URI,
      JSON.stringify(memoryObj || {})
    );
    return true;
  } catch (e) {
    logDiagnostic('warn', 'MemoryPersistence', 'Failed writing persisted memory', e);
    return false;
  }
}

function TradeSetuuMainApp() {
  const systemScheme = useColorScheme();
  const [showSplash, setShowSplash] = useState(true);
  const [themeMode, setThemeMode] = useState('Dark');
  const [appLanguage, setAppLanguage] = useState('English');
  const [contentLanguage, setContentLanguage] = useState('Same as App');
  const [fontPref, setFontPref] = useState('Medium');
  const [aiDraftTone, setAiDraftTone] = useState('Professional Trade');
  const [aiContextAwareness, setAiContextAwareness] = useState(true);

  const [isLoggedIn, setIsLoggedIn] = useState(true);
  const [userName, setUserName] = useState('Najeeb Javed');
  const [userCompany, setUserCompany] = useState('UA EXIM Overseas');
  const [userRole, setUserRole] = useState('Exporter & Trader');
  const [loginMobile, setLoginMobile] = useState('+91 98261 00000');

  const [profileScreenOpen, setProfileScreenOpen] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileRecord, setProfileRecord] = useState(() => ({
    personal: {
      fullName: 'Najeeb Javed',
      designation: 'Exporter & Trader',
      photoUrl: null,
      showPersonalPhoto: true,
    },
    business: {
      companyName: 'UA EXIM Overseas',
      businessType: 'Exporter & Trader',
      city: 'Raipur',
      country: 'India',
      countryCode: 'IN',
    },
  }));

  const [activeTab, setActiveTab] = useState('feed');
  const [tabHistory, setTabHistory] = useState(['feed']);
  const [searchQuery, setSearchQuery] = useState('');

  const [showBusinessDashboard, setShowBusinessDashboard] = useState(false);
  const [showTradeRadarScreen, setShowTradeRadarScreen] = useState(false);
  const [showTradeCalendarScreen, setShowTradeCalendarScreen] = useState(false);
  const [showQuickToolsScreen, setShowQuickToolsScreen] = useState(false);
  const [showWorldClockScreen, setShowWorldClockScreen] = useState(false);
  const [showAdsCampaignManagerScreen, setShowAdsCampaignManagerScreen] = useState(false);
  const [showWalletScreen, setShowWalletScreen] = useState(false);
  const [showEscrowScreen, setShowEscrowScreen] = useState(false);
  const [showSubscriptionsScreen, setShowSubscriptionsScreen] = useState(false);
  const [showRewardsScreen, setShowRewardsScreen] = useState(false);
  const [showDocForgeScreen, setShowDocForgeScreen] = useState(false);
  const [showCreatePostScreen, setShowCreatePostScreen] = useState(false);
  const [showSettingsScreen, setShowSettingsScreen] = useState(false);
  const [suggestFeatureModalVisible, setSuggestFeatureModalVisible] = useState(false);

  const [rewardsSummary, setRewardsSummary] = useState({
    card: null,
    balance: { available: 0, earned: 0, redeemed: 0, pending: 0 },
    offers: [],
    ledgerHistory: [],
  });

  const [radarPreferences, setRadarPreferences] = useState(null);
  const [radarOpportunities, setRadarOpportunities] = useState([]);
  const [savedRadarIds, setSavedRadarIds] = useState([]);
  const [seenRadarAlertIds, setSeenRadarAlertIds] = useState([]);

  const [showConnectScreen, setShowConnectScreen] = useState(false);
  const [showNotificationsScreen, setShowNotificationsScreen] = useState(false);
  const [notifPrefs, setNotifPrefs] = useState(null);
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [copilotFloating, setCopilotFloating] = useState(true);
  const [draftPreviewText, setDraftPreviewText] = useState('');

  const triggerPositionRef = useRef(null);

  const [appMemory, setAppMemory] = useState(() => ({
    ...(MemoryEngineModule?.INITIAL_UNIVERSAL_MEMORY || {
      profile: {
        preferredLanguage: 'hi-en',
        commodities: ['Rice', 'Maize'],
        frequentTerms: ['FOB', 'CIF', 'Port Details', 'Payment Terms'],
      },
      activity: { topModules: ['feed'], lastActiveModule: 'feed' },
      conversations: {},
      contexts: {},
      consent: { termsAgreed: false, contextAccessMode: 'prompt', learningEnabled: true },
    }),
  }));

  const [translations, setTranslations] = useState({});

  const [vaultBalance, setVaultBalance] = useState(500);
  const [isPaid, setIsPaid] = useState(false);
  const [planLabel, setPlanLabel] = useState('Free Member');

  const [, setUsdInr] = useState(92.65);
  const [newsList, setNewsList] = useState(FALLBACK_NEWS);
  const [selectedNews, setSelectedNews] = useState(null);

  const [posts, setPosts] = useState(INITIAL_FEED);
  const [likedIds, setLikedIds] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [commentPost, setCommentPost] = useState(null);
  const [commentText, setCommentText] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [modal, setModal] = useState(null);

  const [adTitle, setAdTitle] = useState('');
  const [adDesc, setAdDesc] = useState('');
  const [adBudget, setAdBudget] = useState(299);

  const applySettingsValues = useCallback((vals) => {
    if (!vals || typeof vals !== 'object') return;
    if (vals.themeMode) setThemeMode(vals.themeMode);
    if (vals.appLanguage) setAppLanguage(vals.appLanguage);
    if (vals.contentLanguage) setContentLanguage(vals.contentLanguage);
    const nextFont =
      vals.fontSize || vals.fontScale || vals.textSize || vals.uiFontSize;
    if (nextFont !== undefined) setFontPref(nextFont);
    if (vals.aiDraftTone) setAiDraftTone(vals.aiDraftTone);
    if (typeof vals.aiContextAwareness === 'boolean') {
      setAiContextAwareness(vals.aiContextAwareness);
    }
  }, []);

  useEffect(() => {
    if (typeof SettingsStorageModule?.loadSettingsSafe !== 'function') return;
    let mounted = true;
    SettingsStorageModule.loadSettingsSafe()
      .then((res) => {
        if (mounted && res?.values) {
          applySettingsValues(res.values);
        }
      })
      .catch((err) => logDiagnostic('warn', 'SettingsLoad', 'Failed loading settings', err));
    return () => {
      mounted = false;
    };
  }, [applySettingsValues]);

  useEffect(() => {
    if (!supabase?.from) return;
    let mounted = true;
    supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(30)
      .then(({ data, error }) => {
        if (!mounted) return;
        if (error) {
          logDiagnostic('warn', 'PostsSync', 'Failed loading public.posts', error);
          return;
        }
        if (Array.isArray(data) && data.length > 0) {
          const mapped = data.map(mapDbPostToFeedItem).filter(Boolean);
          setPosts((prev) => {
            const seen = new Set(mapped.map((m) => String(m.id)));
            const extras = prev.filter((p) => !seen.has(String(p.id)));
            return [...mapped, ...extras];
          });
        }
      })
      .catch((err) => logDiagnostic('warn', 'PostsSync', 'Posts fetch exception', err));
    return () => {
      mounted = false;
    };
  }, []);

  const fontScale = useMemo(() => resolveFontScale(fontPref), [fontPref]);
  const fs = useCallback((baseSize) => Math.round(baseSize * fontScale), [fontScale]);

  const uiStrings = useMemo(() => getAppUiStrings(appLanguage), [appLanguage]);

  const preferredTranslateCode = useMemo(
    () => getPreferredTranslateCode(contentLanguage, appLanguage),
    [contentLanguage, appLanguage]
  );

  const preferredTranslateLabel = useMemo(() => {
    const chosen =
      !contentLanguage || contentLanguage === 'Same as App' ? appLanguage : contentLanguage;
    return chosen || 'हिन्दी';
  }, [contentLanguage, appLanguage]);

  const T = useMemo(
    () => resolveThemeTokens(themeMode, systemScheme),
    [themeMode, systemScheme]
  );
  const { isDark, themeString } = T;
  const primaryBtnBg = T.button?.primaryBg || T.accent;
  const primaryBtnText = T.button?.primaryText || '#071716';
  const innerCardStyle = T.cards?.inner || { bg: T.card, border: T.border };

  const syncedProfile = useMemo(
    () => ({
      ...profileRecord,
      personal: {
        ...(profileRecord?.personal || {}),
        fullName: profileRecord?.personal?.fullName || userName,
        designation: profileRecord?.personal?.designation || userRole,
      },
      business: {
        ...(profileRecord?.business || {}),
        companyName: profileRecord?.business?.companyName || userCompany,
      },
      subscription: {
        ...(profileRecord?.subscription || {}),
        plan: isPaid ? 'pro' : 'free',
        status: isPaid ? 'active' : 'inactive',
      },
    }),
    [profileRecord, userName, userRole, userCompany, isPaid]
  );

  const refreshRewards = useCallback(async () => {
    const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
    const userId = syncedProfile?.userId || syncedProfile?.id || '';
    if (!supabaseUrl || !anonKey || !userId) return;

    const summary = await fetchRewardsSummary({
      supabaseUrl,
      anonKey,
      accessToken: anonKey,
      userId,
    });
    if (summary?.ok) {
      setRewardsSummary({
        card: summary.card,
        balance: summary.balance,
        offers: summary.offers,
        ledgerHistory: summary.ledgerHistory,
      });
    }
  }, [syncedProfile]);

  const handleClaimRewardActivity = useCallback(
    async ({ source_event_id, source_module, points, meta }) => {
      const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
      const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
      const accessToken = syncedProfile?.accessToken || '';

      if (!supabaseUrl || !anonKey || !accessToken) {
        Alert.alert(
          appLanguage === 'हिन्दी' ? 'Beta मोड' : 'Beta Mode',
          appLanguage === 'हिन्दी'
            ? 'Supabase लॉगिन सेशन जुड़ने पर SP लेज़र में क्लेम दर्ज होगा।'
            : 'Activity claims post to the SP ledger once an authenticated Supabase session is active.'
        );
        return;
      }

      const res = await claimActivityReward({
        supabaseUrl,
        anonKey,
        accessToken,
        organizationId: syncedProfile?.business?.organizationId || null,
        sourceEventId: source_event_id,
        sourceModule: source_module,
        points,
        meta,
      });

      if (!res.ok) {
        Alert.alert(appLanguage === 'हिन्दी' ? 'त्रुटि' : 'Error', res.error);
        return;
      }
      await refreshRewards();
      Alert.alert(
        appLanguage === 'हिन्दी' ? 'रिवॉर्ड दर्ज' : 'Claim Recorded',
        `+${points} SP`
      );
    },
    [syncedProfile, appLanguage, refreshRewards]
  );

  const dashboardSummary = useMemo(() => {
    if (typeof DashboardServiceModule?.buildDashboardSummary === 'function') {
      return DashboardServiceModule.buildDashboardSummary(
        {
          profile: syncedProfile,
          financial: {
            currency: 'INR',
            walletEscrow: vaultBalance,
          },
        },
        { appLanguage }
      );
    }
    return {
      kpis: {
        enquiries: null,
        activeDeals: null,
        confirmedOrders: null,
        activeShipments: null,
      },
      actionItems: [],
      pipeline: { leads: 0, negotiation: 0, confirmed: 0, completed: 0, totalDeals: 0 },
      performanceSeries: [],
      documents: { quotations: 0, pi: 0, po: 0, others: 0, recent: [] },
      logistics: { ready: 0, inTransit: 0, arrivingSoon: 0, delayed: 0 },
      financial: { currency: 'INR', receivables: null, payables: null, walletEscrow: vaultBalance },
      commodities: [],
      recentActivities: [],
    };
  }, [syncedProfile, vaultBalance, appLanguage]);

  useEffect(() => {
    if (typeof RadarServiceModule?.buildRadarNotificationEvents !== 'function') return;
    const events = RadarServiceModule.buildRadarNotificationEvents(
      radarOpportunities,
      radarPreferences,
      new Set(seenRadarAlertIds)
    );
    if (events.length > 0) {
      setSeenRadarAlertIds((prev) => Array.from(new Set([...prev, ...events.map((e) => e.id)])));
    }
  }, [radarOpportunities, radarPreferences, seenRadarAlertIds]);

  const closeAllFeatureModals = useCallback(() => {
    setShowRewardsScreen(false);
    setShowSubscriptionsScreen(false);
    setShowEscrowScreen(false);
    setShowWalletScreen(false);
    setShowAdsCampaignManagerScreen(false);
    setShowWorldClockScreen(false);
    setShowQuickToolsScreen(false);
    setShowTradeCalendarScreen(false);
    setShowTradeRadarScreen(false);
    setShowBusinessDashboard(false);
    setShowNotificationsScreen(false);
    setProfileScreenOpen(false);
  }, []);

  const openRewardsView = useCallback(() => {
    closeAllFeatureModals();
    setShowSettingsScreen(false);
    setShowCreatePostScreen(false);
    setShowDocForgeScreen(false);
    setDrawerOpen(false);
    setShowRewardsScreen(true);

    const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
    const accessToken = syncedProfile?.accessToken || '';
    if (supabaseUrl && anonKey && accessToken) {
      ensureMembershipCard({
        supabaseUrl,
        anonKey,
        accessToken,
        organizationId: syncedProfile?.business?.organizationId || null,
      })
        .then(() => refreshRewards())
        .catch(() => {});
    } else {
      refreshRewards().catch(() => {});
    }
  }, [closeAllFeatureModals, syncedProfile, refreshRewards]);

  const openSubscriptionsView = useCallback(() => {
    closeAllFeatureModals();
    setShowSettingsScreen(false);
    setShowCreatePostScreen(false);
    setShowDocForgeScreen(false);
    setDrawerOpen(false);
    setShowSubscriptionsScreen(true);
  }, [closeAllFeatureModals]);

  const openEscrowView = useCallback(() => {
    closeAllFeatureModals();
    setShowSettingsScreen(false);
    setShowCreatePostScreen(false);
    setShowDocForgeScreen(false);
    setDrawerOpen(false);
    setShowEscrowScreen(true);
  }, [closeAllFeatureModals]);

  const openWalletView = useCallback(() => {
    closeAllFeatureModals();
    setShowSettingsScreen(false);
    setShowCreatePostScreen(false);
    setShowDocForgeScreen(false);
    setDrawerOpen(false);
    setShowWalletScreen(true);
    refreshRewards().catch(() => {});
  }, [closeAllFeatureModals, refreshRewards]);

  const openProfileView = useCallback(() => {
    closeAllFeatureModals();
    setDrawerOpen(false);
    setProfileScreenOpen(true);
  }, [closeAllFeatureModals]);

  const openBusinessDashboardView = useCallback(() => {
    closeAllFeatureModals();
    setShowSettingsScreen(false);
    setShowCreatePostScreen(false);
    setShowDocForgeScreen(false);
    setDrawerOpen(false);
    setShowBusinessDashboard(true);
  }, [closeAllFeatureModals]);

  const openAdsCampaignManagerView = useCallback(() => {
    closeAllFeatureModals();
    setShowSettingsScreen(false);
    setShowCreatePostScreen(false);
    setShowDocForgeScreen(false);
    setDrawerOpen(false);
    setShowAdsCampaignManagerScreen(true);
  }, [closeAllFeatureModals]);

  const openTradeRadarView = useCallback(() => {
    closeAllFeatureModals();
    setShowSettingsScreen(false);
    setShowCreatePostScreen(false);
    setShowDocForgeScreen(false);
    setDrawerOpen(false);
    setShowTradeRadarScreen(true);
  }, [closeAllFeatureModals]);

  const openTradeCalendarView = useCallback(() => {
    closeAllFeatureModals();
    setShowSettingsScreen(false);
    setShowCreatePostScreen(false);
    setShowDocForgeScreen(false);
    setDrawerOpen(false);
    setShowTradeCalendarScreen(true);
  }, [closeAllFeatureModals]);

  const openQuickToolsView = useCallback(() => {
    closeAllFeatureModals();
    setShowSettingsScreen(false);
    setShowCreatePostScreen(false);
    setShowDocForgeScreen(false);
    setDrawerOpen(false);
    setShowQuickToolsScreen(true);
  }, [closeAllFeatureModals]);

  const openWorldClockView = useCallback(() => {
    closeAllFeatureModals();
    setShowSettingsScreen(false);
    setShowCreatePostScreen(false);
    setShowDocForgeScreen(false);
    setDrawerOpen(false);
    setShowWorldClockScreen(true);
  }, [closeAllFeatureModals]);

  const openNotificationsView = useCallback(() => {
    closeAllFeatureModals();
    setDrawerOpen(false);
    setShowNotificationsScreen(true);
  }, [closeAllFeatureModals]);

  const openSetuDeskView = useCallback(() => {
    closeAllFeatureModals();
    setDrawerOpen(false);
    if (typeof ConnectHomeScreen === 'function') setShowConnectScreen(true);
    else setModal('chat');
  }, [closeAllFeatureModals]);

  const openSettingsView = useCallback(() => {
    closeAllFeatureModals();
    setDrawerOpen(false);
    setShowCreatePostScreen(false);
    setShowSettingsScreen(true);
  }, [closeAllFeatureModals]);

  const openSuggestFeatureView = useCallback(() => {
    setDrawerOpen(false);
    if (typeof SuggestFeatureModal === 'function') {
      setSuggestFeatureModalVisible(true);
    } else {
      Alert.alert(
        'Suggest a Feature',
        'यह फ़ीचर अभी उपलब्ध नहीं है। कृपया बाद में प्रयास करें।'
      );
    }
  }, []);

  const handleActivateFreePlanBackend = useCallback(
    async ({ planId, label }) => {
      setIsPaid(false);
      setPlanLabel(label || 'Free Plan');

      const orgId = syncedProfile?.business?.organizationId;
      const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
      const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

      if (!orgId || !supabaseUrl || !anonKey) {
        logDiagnostic('warn', 'Subscriptions', 'Free plan activated locally (orgId/env pending)');
        return;
      }

      try {
        const res = await fetch(`${supabaseUrl}/functions/v1/activate-free-plan`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            apikey: anonKey,
            Authorization: `Bearer ${anonKey}`,
          },
          body: JSON.stringify({ organization_id: orgId, plan_id: planId }),
        });
        if (!res.ok) {
          const errText = await res.text().catch(() => '');
          logDiagnostic('warn', 'Subscriptions', `activate-free-plan ${res.status}: ${errText}`);
        }
      } catch (e) {
        logDiagnostic('warn', 'Subscriptions', 'activate-free-plan request failed', e);
      }
    },
    [syncedProfile]
  );

  const handleDashboardNavigate = useCallback(
    (moduleKey) => {
      closeAllFeatureModals();
      if (moduleKey === 'docforge' && typeof DocForgeMakerScreen === 'function') {
        setShowDocForgeScreen(true);
      } else if (moduleKey === 'logistics') {
        setShowCreatePostScreen(false);
        setShowSettingsScreen(false);
        setActiveTab('logistics');
      } else if (moduleKey === 'setu_desk' && typeof ConnectHomeScreen === 'function') {
        setShowConnectScreen(true);
      } else if (moduleKey === 'profile' || moduleKey === 'catalogue') {
        setProfileScreenOpen(true);
      } else if (moduleKey === 'wallet') {
        setShowWalletScreen(true);
      } else if (moduleKey === 'rewards_earn') {
        setShowRewardsScreen(true);
      } else if (moduleKey === 'escrow_settlements' || moduleKey === 'escrow') {
        setShowEscrowScreen(true);
      } else if (moduleKey === 'subscription_plans') {
        setShowSubscriptionsScreen(true);
      }
    },
    [closeAllFeatureModals]
  );

  const handleCalendarSourceNavigate = useCallback((moduleKey) => {
    setShowTradeCalendarScreen(false);
    if (moduleKey === 'docforge' && typeof DocForgeMakerScreen === 'function') {
      setShowDocForgeScreen(true);
    } else if (moduleKey === 'logistics') {
      setActiveTab('logistics');
    } else if (moduleKey === 'setu_desk' && typeof ConnectHomeScreen === 'function') {
      setShowConnectScreen(true);
    } else if (moduleKey === 'wallet') {
      setShowWalletScreen(true);
    } else if (moduleKey === 'escrow_settlements' || moduleKey === 'escrow') {
      setShowEscrowScreen(true);
    }
  }, []);

  const handleToggleSaveRadarOpportunity = useCallback((oppId) => {
    if (!oppId) return;
    setSavedRadarIds((prev) =>
      prev.includes(oppId) ? prev.filter((id) => id !== oppId) : [...prev, oppId]
    );
  }, []);

  const handleSendRadarEnquiry = useCallback(
    (opp) => {
      if (!opp || typeof opp !== 'object') return;
      const summaryMsg = `Enquiry regarding: ${opp.title || 'Trade Opportunity'}${
        opp.hsnCode ? ` (HSN ${opp.hsnCode})` : ''
      }${opp.quantity ? ` • Qty: ${opp.quantity}${opp.unit ? ` ${opp.unit}` : ''}` : ''}`;

      if (opp.contactPhone) {
        Linking.openURL(
          `https://wa.me/${String(opp.contactPhone).replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
            summaryMsg
          )}`
        ).catch(() => {
          if (typeof ConnectHomeScreen === 'function') {
            setShowTradeRadarScreen(false);
            setShowConnectScreen(true);
          }
        });
        return;
      }

      if (typeof ConnectHomeScreen === 'function') {
        setShowTradeRadarScreen(false);
        setShowConnectScreen(true);
        return;
      }

      Alert.alert(appLanguage === 'हिन्दी' ? 'इंक्वायरी' : 'Send Enquiry', summaryMsg);
    },
    [appLanguage]
  );

  const handleProfileSaved = useCallback((updatedProfile) => {
    if (!updatedProfile || typeof updatedProfile !== 'object') return;
    setProfileRecord(updatedProfile);
    if (updatedProfile?.personal?.fullName) {
      setUserName(updatedProfile.personal.fullName);
    }
    if (updatedProfile?.business?.companyName) {
      setUserCompany(updatedProfile.business.companyName);
    }
    if (updatedProfile?.personal?.designation) {
      setUserRole(updatedProfile.personal.designation);
    }
    setProfileSaved(true);
    setProfileScreenOpen(true);
  }, []);

  useEffect(() => {
    if (!showSplash) return;
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, [showSplash]);

  useEffect(() => {
    let mounted = true;
    loadPersistedMemorySafe().then((saved) => {
      if (!mounted || !saved || typeof saved !== 'object') return;
      setAppMemory((prev) => ({
        ...prev,
        ...saved,
        profile: { ...(prev.profile || {}), ...(saved.profile || {}) },
        activity: { ...(prev.activity || {}), ...(saved.activity || {}) },
        conversations: { ...(prev.conversations || {}), ...(saved.conversations || {}) },
        contexts: { ...(prev.contexts || {}), ...(saved.contexts || {}) },
        consent: { ...(prev.consent || {}), ...(saved.consent || {}) },
      }));
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    savePersistedMemorySafe(appMemory);
  }, [appMemory]);

  const currentAiContext = useMemo(() => {
    let baseCtx;
    if (suggestFeatureModalVisible) {
      baseCtx = {
        entityKey: 'module:suggest_feature',
        screenName: 'SuggestFeature',
        title: 'Suggest a Feature',
        summary: 'Submitting beta feedback or feature request',
      };
    } else if (showRewardsScreen) {
      baseCtx = {
        entityKey: 'module:rewards_earn',
        screenName: 'RewardsHome',
        title: 'Rewards & Partner Benefits',
        summary: 'Gold Coins balance, membership card & partner offers',
      };
    } else if (showSubscriptionsScreen) {
      baseCtx = {
        entityKey: 'module:subscription_plans',
        screenName: 'SubscriptionPlans',
        title: 'Subscription & Plans',
        summary: 'Master v2.0 plans, country billing lock & beta checkout lock',
      };
    } else if (showEscrowScreen) {
      baseCtx = {
        entityKey: 'module:escrow_settlements',
        screenName: 'EscrowSettlements',
        title: 'Escrow & Settlements',
        summary: 'Buyer/Seller payment workflow, milestones, disputes & beta lock',
      };
    } else if (showWalletScreen) {
      baseCtx = {
        entityKey: 'module:wallet',
        screenName: 'Wallet',
        title: 'Wallet & Platform Credits',
        summary: 'Promotional credits, rewards, logistics/ads ledger & beta payment lock',
      };
    } else if (showAdsCampaignManagerScreen) {
      baseCtx = {
        entityKey: 'module:ads_campaign_manager',
        screenName: 'AdsCampaignManager',
        title: 'Ads & Campaign Manager',
        summary: `B2B self-service advertising & campaigns for ${userName} (${userCompany})`,
      };
    } else if (showWorldClockScreen) {
      baseCtx = {
        entityKey: 'module:world_clock',
        screenName: 'WorldClock',
        title: 'World Clock',
        summary: 'Trade hub clocks, time converter & working hours overlap',
      };
    } else if (showQuickToolsScreen) {
      baseCtx = {
        entityKey: 'module:quick_tools',
        screenName: 'QuickTools',
        title: 'Quick Tools',
        summary: `Trade reference centre for ${userName} (${userCompany})`,
      };
    } else if (showTradeCalendarScreen) {
      baseCtx = {
        entityKey: 'module:trade_calendar',
        screenName: 'TradeCalendar',
        title: 'Trade Calendar',
        summary: `Trade & business schedule planner for ${userName} (${userCompany})`,
      };
    } else if (showTradeRadarScreen) {
      baseCtx = {
        entityKey: 'module:trade_radar',
        screenName: 'TradeRadar',
        title: 'Trade Radar',
        summary: `Trade opportunity discovery for ${userName} (${userCompany})`,
      };
    } else if (showBusinessDashboard) {
      baseCtx = {
        entityKey: 'module:business_dashboard',
        screenName: 'BusinessDashboard',
        title: 'Business Dashboard',
        summary: `Control centre summary for ${userName} (${userCompany})`,
      };
    } else if (showDocForgeScreen) {
      baseCtx = {
        entityKey: 'module:docforge',
        screenName: 'DocForge',
        title: 'DocForge',
        summary: 'Trade documentation & Quotation to PI workflow',
      };
    } else if (profileScreenOpen) {
      baseCtx = {
        entityKey: 'module:profile_view',
        screenName: 'ProfileView',
        title: 'Profile & Business',
        summary: `Viewing business profile for ${userName} (${userCompany})`,
      };
    } else if (showConnectScreen) {
      baseCtx = {
        entityKey: 'module:connect',
        screenName: 'Connect',
        title: 'Setu Desk',
        summary: 'Active trade & logistics messaging desk',
      };
    } else if (showNotificationsScreen) {
      baseCtx = {
        entityKey: 'module:notifications',
        screenName: 'Notifications',
        title: 'Notifications Center',
        summary: 'Trade enquiries, messages, market & network alerts',
      };
    } else if (showSettingsScreen) {
      baseCtx = {
        entityKey: 'module:settings',
        screenName: 'Settings',
        title: 'App Settings',
        summary: 'Theme, preferences & account controls',
      };
    } else if (showCreatePostScreen) {
      baseCtx = {
        entityKey: 'module:create_post',
        screenName: 'Create Post',
        title: 'Create Trade Post',
        summary: 'Drafting sell offer, buy requirement, or logistics post',
      };
    } else if (selectedNews) {
      baseCtx = {
        entityKey: `news:${selectedNews.id}`,
        screenName: 'EXIM News Reader',
        title: stripHtmlTags(selectedNews.title || 'Trade News'),
        summary: stripHtmlTags(selectedNews.summary || ''),
      };
    } else if (commentPost) {
      baseCtx = {
        entityKey: `post:${commentPost.id}`,
        screenName: 'Trade Feed Discussion',
        title: commentPost.title || commentPost.trader_name,
        summary: commentPost.desc || '',
      };
    } else {
      baseCtx = {
        entityKey: `tab:${activeTab}`,
        screenName: activeTab,
        title: `Trade SETUU • ${activeTab.toUpperCase()}`,
        summary: `User: ${userName} (${userCompany}) • Role: ${userRole}`,
      };
    }

    const scoped =
      aiContextAwareness && typeof MemoryEngineModule?.retrieveRelevantContext === 'function'
        ? MemoryEngineModule.retrieveRelevantContext(appMemory, {
            screen: baseCtx.screenName,
            entityKey: baseCtx.entityKey,
          })
        : null;

    return {
      ...baseCtx,
      memorySnapshot: scoped,
    };
  }, [
    suggestFeatureModalVisible,
    showRewardsScreen,
    showSubscriptionsScreen,
    showEscrowScreen,
    showWalletScreen,
    showAdsCampaignManagerScreen,
    showWorldClockScreen,
    showQuickToolsScreen,
    showTradeCalendarScreen,
    showTradeRadarScreen,
    showBusinessDashboard,
    showDocForgeScreen,
    profileScreenOpen,
    showConnectScreen,
    showNotificationsScreen,
    showSettingsScreen,
    showCreatePostScreen,
    selectedNews,
    commentPost,
    activeTab,
    userName,
    userCompany,
    userRole,
    appMemory,
    aiContextAwareness,
  ]);

  const recordScreenVisit = useCallback((screenLabel) => {
    if (!screenLabel) return;
    setAppMemory((prev) =>
      typeof MemoryEngineModule?.recordScreenActivity === 'function'
        ? MemoryEngineModule.recordScreenActivity(prev, screenLabel)
        : prev
    );
  }, []);

  useEffect(() => {
    recordScreenVisit(currentAiContext.screenName);
  }, [currentAiContext.screenName, recordScreenVisit]);

  useEffect(() => {
    let mounted = true;
    try {
      fetch('https://open.er-api.com/v6/latest/USD')
        .then((r) => r.json())
        .then((d) => {
          if (mounted && d?.rates?.INR) setUsdInr(Number(d.rates.INR.toFixed(2)));
        })
        .catch((err) => logDiagnostic('warn', 'FXFetch', 'USD/INR fetch failed', err));
    } catch (e) {
      logDiagnostic('warn', 'FXFetch', 'USD/INR fetch exception', e);
    }

    try {
      if (typeof fetchEximNews === 'function') {
        Promise.resolve(fetchEximNews())
          .then((res) => {
            if (!mounted || !Array.isArray(res?.articles)) return;
            const cleanArticles = res.articles
              .filter(isRelevantEximArticle)
              .slice(0, 15)
              .map((it, idx) => ({
                id: it.id || 'nw-' + idx,
                title: stripHtmlTags(it.title || 'EXIM Trade Update'),
                source: stripHtmlTags(it.source || 'EXIM Desk'),
                date: stripHtmlTags(it.publishedAt || 'Latest'),
                summary: stripHtmlTags(it.summary || it.title || ''),
                url: it.url || '',
              }));
            if (cleanArticles.length > 0) {
              setNewsList(cleanArticles);
            }
          })
          .catch((err) => logDiagnostic('warn', 'EximNews', 'fetchEximNews failed', err));
      }
    } catch (e) {
      logDiagnostic('warn', 'EximNews', 'fetchEximNews exception', e);
    }

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const handler = () => {
      if (suggestFeatureModalVisible) {
        setSuggestFeatureModalVisible(false);
        return true;
      }
      if (draftPreviewText) {
        setDraftPreviewText('');
        return true;
      }
      if (copilotOpen) {
        setCopilotOpen(false);
        return true;
      }
      if (showRewardsScreen) {
        setShowRewardsScreen(false);
        return true;
      }
      if (showSubscriptionsScreen) {
        setShowSubscriptionsScreen(false);
        return true;
      }
      if (showEscrowScreen) {
        setShowEscrowScreen(false);
        return true;
      }
      if (showWalletScreen) {
        setShowWalletScreen(false);
        return true;
      }
      if (showAdsCampaignManagerScreen) {
        setShowAdsCampaignManagerScreen(false);
        return true;
      }
      if (showWorldClockScreen) {
        setShowWorldClockScreen(false);
        return true;
      }
      if (showQuickToolsScreen) {
        setShowQuickToolsScreen(false);
        return true;
      }
      if (showTradeCalendarScreen) {
        setShowTradeCalendarScreen(false);
        return true;
      }
      if (showTradeRadarScreen) {
        setShowTradeRadarScreen(false);
        return true;
      }
      if (showBusinessDashboard) {
        setShowBusinessDashboard(false);
        return true;
      }
      if (showDocForgeScreen) {
        setShowDocForgeScreen(false);
        return true;
      }
      if (profileScreenOpen) {
        setProfileScreenOpen(false);
        return true;
      }
      if (showConnectScreen) {
        setShowConnectScreen(false);
        return true;
      }
      if (showNotificationsScreen) {
        setShowNotificationsScreen(false);
        return true;
      }
      if (showSettingsScreen) {
        setShowSettingsScreen(false);
        return true;
      }
      if (showCreatePostScreen) {
        setShowCreatePostScreen(false);
        return true;
      }
      if (selectedNews) {
        setSelectedNews(null);
        return true;
      }
      if (commentPost) {
        setCommentPost(null);
        return true;
      }
      if (modal) {
        setModal(null);
        return true;
      }
      if (drawerOpen) {
        setDrawerOpen(false);
        return true;
      }
      if (tabHistory.length > 1) {
        const next = tabHistory.slice(0, -1);
        setTabHistory(next);
        setActiveTab(next[next.length - 1]);
        return true;
      }
      if (activeTab !== 'feed') {
        setActiveTab('feed');
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', handler);
    return () => sub?.remove?.();
  }, [
    suggestFeatureModalVisible,
    draftPreviewText,
    copilotOpen,
    showRewardsScreen,
    showSubscriptionsScreen,
    showEscrowScreen,
    showWalletScreen,
    showAdsCampaignManagerScreen,
    showWorldClockScreen,
    showQuickToolsScreen,
    showTradeCalendarScreen,
    showTradeRadarScreen,
    showBusinessDashboard,
    showDocForgeScreen,
    profileScreenOpen,
    showConnectScreen,
    showNotificationsScreen,
    showSettingsScreen,
    showCreatePostScreen,
    selectedNews,
    commentPost,
    modal,
    drawerOpen,
    tabHistory,
    activeTab,
  ]);

  const switchTab = (t) => {
    if (t === 'create') {
      setShowSettingsScreen(false);
      setShowCreatePostScreen(true);
      return;
    }
    setShowCreatePostScreen(false);
    setShowSettingsScreen(false);
    setActiveTab(t);
    setTabHistory((prev) => (prev[prev.length - 1] === t ? prev : [...prev, t]));
  };

  const handleCloseCopilot = useCallback(() => {
    setCopilotOpen(false);
  }, []);

  const handleOpenCopilot = useCallback(() => {
    setCopilotOpen(true);
  }, []);

  const handleTriggerPositionChange = useCallback((nextPos) => {
    if (nextPos && typeof nextPos.x === 'number' && typeof nextPos.y === 'number') {
      triggerPositionRef.current = { x: nextPos.x, y: nextPos.y };
    }
  }, []);

  const shareText = (title, body) =>
    Share.share({
      message: `${stripHtmlTags(title)}\n${stripHtmlTags(body)}\n— Trade SETUU`,
    }).catch(() => {});

  const openWA = (phone, msg) =>
    Linking.openURL(
      `https://wa.me/${(phone || '+919826100000').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(msg)}`
    ).catch(() => {});

  const handleToggleTranslation = async (id, title, body, preferredLang) => {
    const current = translations[id];
    const targetLang = preferredLang || current?.lang || preferredTranslateCode;

    if (current?.visible && !preferredLang) {
      setTranslations((prev) => ({
        ...prev,
        [id]: { ...prev[id], visible: false },
      }));
      return;
    }

    setTranslations((prev) => ({
      ...prev,
      [id]: {
        visible: true,
        lang: targetLang,
        text: current?.text || '',
        loading: true,
      },
    }));

    const translated =
      typeof translateText === 'function'
        ? await translateText(
            `${stripHtmlTags(title || '')}\n${stripHtmlTags(body || '')}`.trim(),
            targetLang
          ).catch(() => `${stripHtmlTags(title || '')}\n${stripHtmlTags(body || '')}`)
        : `${stripHtmlTags(title || '')}\n${stripHtmlTags(body || '')}`;

    setTranslations((prev) => ({
      ...prev,
      [id]: {
        visible: true,
        lang: targetLang,
        text: translated,
        loading: false,
      },
    }));
  };

  const renderTranslationBlock = (id, title, body) => {
    const tState = translations[id];
    const activeLang = tState?.lang || preferredTranslateCode;
    const chipList =
      activeLang === 'en'
        ? [{ code: 'en', label: 'EN' }]
        : [
            { code: activeLang, label: preferredTranslateLabel.split(' ')[0] || activeLang.toUpperCase() },
            { code: 'en', label: 'EN' },
          ];

    return (
      <View style={styles.transWrap}>
        <View style={styles.rowBetween}>
          <TouchableOpacity onPress={() => handleToggleTranslation(id, title, body)}>
            <Text style={[styles.transToggleTxt, { color: T.accent, fontSize: fs(11.5) }]}>
              {tState?.visible
                ? uiStrings.hideTranslation
                : uiStrings.translateBtn(chipList[0]?.label)}
            </Text>
          </TouchableOpacity>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {chipList.map((chip) => {
              const selected = activeLang === chip.code;
              return (
                <TouchableOpacity
                  key={chip.code}
                  style={[
                    styles.langChip,
                    { borderColor: T.border },
                    selected && { borderColor: T.accent, backgroundColor: T.accentSoft },
                  ]}
                  onPress={() => handleToggleTranslation(id, title, body, chip.code)}
                >
                  <Text
                    style={[
                      styles.langChipTxt,
                      { color: selected ? T.accent : T.sub, fontSize: fs(10) },
                    ]}
                    numberOfLines={1}
                  >
                    {chip.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {tState?.visible ? (
          <View style={[styles.transBox, { backgroundColor: T.pill, borderColor: T.border }]}>
            <Text style={{ color: T.text, fontSize: fs(12.5), lineHeight: Math.round(fs(12.5) * 1.5) }}>
              {tState.loading ? uiStrings.translating : tState.text}
            </Text>
          </View>
        ) : null}
      </View>
    );
  };

  const renderFeedMedia = (media) => {
    if (!media) return null;

    if (media.type === 'video') {
      return (
        <View style={styles.videoBox}>
          {media.thumbnail ? (
            <Image source={{ uri: media.thumbnail }} style={styles.videoThumb} resizeMode="cover" />
          ) : null}
          <Text style={[styles.videoBadge, { fontSize: fs(12.5) }]}>
            ▶ Video · {media.duration || 'Clip'}
          </Text>
        </View>
      );
    }

    if (media.type === 'image' && (media.url || media.uri)) {
      return (
        <Image
          source={{ uri: media.url || media.uri }}
          style={styles.feedImg}
          resizeMode="cover"
        />
      );
    }

    if (media.type === 'pdf') {
      return (
        <View style={[styles.pdfCard, { backgroundColor: T.pill, borderColor: T.border }]}>
          <Text style={[styles.pdfTag, { fontSize: fs(11) }]}>PDF</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ color: T.text, fontSize: fs(13), fontWeight: '800' }} numberOfLines={1}>
              {media.fileName || 'Trade_Document.pdf'}
            </Text>
            <Text style={{ color: T.sub, fontSize: fs(11) }}>{media.fileSize || 'Document'}</Text>
          </View>
        </View>
      );
    }

    return null;
  };

  const renderBrandHeader = ({ onBack: customBack, title: customTitle = '' } = {}) => {
    if (typeof TradeSetuuHeader !== 'function') return null;
    return (
      <TradeSetuuHeader
        searchQuery={customBack ? '' : searchQuery}
        onChangeSearch={customBack ? undefined : setSearchQuery}
        onOpenMenu={() => setDrawerOpen(true)}
        onBack={customBack}
        title={customTitle}
        onOpenChat={openSetuDeskView}
        onOpenNotifications={openNotificationsView}
        onOpenSettings={openSettingsView}
        isDark={isDark}
        theme={themeString}
        palette={T}
        fontScale={fontScale}
      />
    );
  };

  if (showSplash && typeof SplashScreen === 'function') {
    return (
      <SplashScreen
        onFinish={() => setShowSplash(false)}
        appLanguage={appLanguage}
        fontScale={fontScale}
      />
    );
  }

  if (!isLoggedIn) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: T.bg, justifyContent: 'center', padding: 20 }}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={T.bg} />
        <View style={{ alignItems: 'center', marginBottom: 24 }}>
          <Image source={TS_LOGO} style={{ width: 84, height: 84, borderRadius: 42, marginBottom: 12 }} />
          <Text style={{ color: T.text, fontSize: fs(22), fontWeight: '900' }}>Trade SETUU</Text>
          <Text style={{ color: T.accent, fontSize: fs(12), fontWeight: '700' }}>
            Global Trade & Logistics Ecosystem
          </Text>
        </View>
        <Text style={{ color: T.sub, fontSize: fs(12), fontWeight: '700', marginBottom: 4 }}>Your Name</Text>
        <TextInput
          style={[styles.mInp, { backgroundColor: T.card, color: T.text, borderColor: T.border, fontSize: fs(13) }]}
          value={userName}
          onChangeText={setUserName}
        />
        <Text style={{ color: T.sub, fontSize: fs(12), fontWeight: '700', marginBottom: 4 }}>Company / Firm Name</Text>
        <TextInput
          style={[styles.mInp, { backgroundColor: T.card, color: T.text, borderColor: T.border, fontSize: fs(13) }]}
          value={userCompany}
          onChangeText={setUserCompany}
        />
        <Text style={{ color: T.sub, fontSize: fs(12), fontWeight: '700', marginBottom: 4 }}>Mobile / Email</Text>
        <TextInput
          style={[styles.mInp, { backgroundColor: T.card, color: T.text, borderColor: T.border, fontSize: fs(13) }]}
          value={loginMobile}
          onChangeText={setLoginMobile}
        />
        <TouchableOpacity style={[styles.mBtn, { backgroundColor: primaryBtnBg }]} onPress={() => setIsLoggedIn(true)}>
          <Text style={[styles.mBtnTxt, { color: primaryBtnText, fontSize: fs(13) }]}>{uiStrings.continueBtn}</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const isCompactSpaceScreen =
    showRewardsScreen ||
    showSubscriptionsScreen ||
    showEscrowScreen ||
    showWalletScreen ||
    showAdsCampaignManagerScreen ||
    showWorldClockScreen ||
    showQuickToolsScreen ||
    showTradeCalendarScreen ||
    showTradeRadarScreen ||
    showBusinessDashboard ||
    showDocForgeScreen ||
    showConnectScreen ||
    showNotificationsScreen ||
    showCreatePostScreen ||
    showSettingsScreen ||
    profileScreenOpen ||
    suggestFeatureModalVisible;
  const triggerMode = isCompactSpaceScreen ? 'mini' : 'square';

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: T.bg, paddingTop: Platform.OS === 'android' ? 4 : 0 }}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={T.bg}
      />

      {!showSettingsScreen && !showCreatePostScreen ? renderBrandHeader() : null}

      {showSettingsScreen && typeof SettingsScreen === 'function' ? (
        <View style={{ flex: 1, backgroundColor: T.innerScreenBg || T.bg }}>
          <SettingsScreen
            theme={themeString}
            isDark={isDark}
            themeMode={themeMode}
            palette={T}
            appLanguage={appLanguage}
            fontScale={fontScale}
            onChangeThemeMode={(nextMode) => setThemeMode(nextMode)}
            onSettingsUpdated={applySettingsValues}
            onClose={() => setShowSettingsScreen(false)}
            onSignOut={() => {
              setShowSettingsScreen(false);
              setIsLoggedIn(false);
            }}
          />
        </View>
      ) : showCreatePostScreen && typeof CreatePostScreen === 'function' ? (
        <View style={{ flex: 1, backgroundColor: T.innerScreenBg || T.bg }}>
          <CreatePostScreen
            theme={themeString}
            isDark={isDark}
            palette={T}
            appLanguage={appLanguage}
            fontScale={fontScale}
            onClose={() => setShowCreatePostScreen(false)}
            onPublishPost={(newPost) => {
              const feedItem = {
                ...newPost,
                id: newPost?.id ?? `local-${Date.now()}`,
                initials: (userName || 'TS')
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase(),
                trader_name: userName,
                trader_role: `${userCompany} • Just now`,
                qty: newPost.qty || 'Bulk / Lot',
                port: newPost.port || 'EXIM / Domestic',
                price: newPost.price || 'Best Quote',
                phone: '+919826100000',
                comments: [],
              };
              setPosts((prev) => [
                feedItem,
                ...prev.filter((p) => String(p.id) !== String(feedItem.id)),
              ]);
              setShowCreatePostScreen(false);
              setActiveTab('feed');
            }}
          />
        </View>
      ) : (
        <>
          {activeTab === 'feed' && typeof HomeScreen === 'function' && (
            <HomeScreen
              theme={themeString}
              isDark={isDark}
              palette={T}
              appLanguage={appLanguage}
              fontScale={fontScale}
              posts={posts}
              newsList={newsList}
              searchQuery={searchQuery}
              onResetFilters={() => setSearchQuery('')}
              onSelectNews={(n) => setSelectedNews(n)}
              onShareItem={shareText}
              onOpenLink={openFilteredLink}
              onOpenWhatsApp={openWA}
              onOpenComment={(post) => setCommentPost(post)}
              likedIds={likedIds}
              onToggleLike={(postId) =>
                setLikedIds(
                  likedIds.includes(postId)
                    ? likedIds.filter((i) => i !== postId)
                    : [...likedIds, postId]
                )
              }
              savedIds={savedIds}
              onToggleSave={(postId) =>
                setSavedIds(
                  savedIds.includes(postId)
                    ? savedIds.filter((i) => i !== postId)
                    : [...savedIds, postId]
                )
              }
              renderTranslationBlock={renderTranslationBlock}
              renderFeedMedia={renderFeedMedia}
              contentBottomPadding={112}
            />
          )}

          {activeTab === 'mandi' && typeof MarketPulseScreen === 'function' && (
            <View style={{ flex: 1, backgroundColor: T.innerScreenBg || T.bg }}>
              <MarketPulseScreen
                theme={themeString}
                isDark={isDark}
                palette={T}
                appLanguage={appLanguage}
                fontScale={fontScale}
                onBackToApp={() => switchTab('feed')}
              />
            </View>
          )}

          {activeTab === 'logistics' && typeof GlobalLogisticsHubScreen === 'function' && (
            <View style={{ flex: 1, backgroundColor: T.innerScreenBg || T.bg }}>
              <GlobalLogisticsHubScreen
                theme={themeString}
                isDark={isDark}
                palette={T}
                appLanguage={appLanguage}
                fontScale={fontScale}
                onExitHub={() => switchTab('feed')}
              />
            </View>
          )}

          {activeTab === 'services' && typeof ServiceHubScreen === 'function' && (
            <View style={{ flex: 1, backgroundColor: T.innerScreenBg || T.bg }}>
              <ServiceHubScreen
                theme={themeString}
                isDark={isDark}
                palette={T}
                appLanguage={appLanguage}
                fontScale={fontScale}
                isPaid={isPaid}
                vaultBalance={vaultBalance}
                onDeductVault={(amt) => setVaultBalance((v) => Math.max(0, v - amt))}
                onOpenCalc={() => switchTab('services')}
                onOpenLogistics={() => switchTab('logistics')}
              />
            </View>
          )}

          {typeof TradeBottomNav === 'function' && (
            <TradeBottomNav
              activeTab={activeTab}
              isDark={isDark}
              palette={T}
              appLanguage={appLanguage}
              fontScale={fontScale}
              onSelectTab={switchTab}
            />
          )}
        </>
      )}

      {typeof SuggestFeatureModal === 'function' ? (
        <ModuleErrorBoundary
          label="Suggest a Feature"
          onError={(err) =>
            logDiagnostic('error', 'SuggestFeatureModal', 'Suggest feature failure', err)
          }
        >
          <SuggestFeatureModal
            visible={suggestFeatureModalVisible}
            onClose={() => setSuggestFeatureModalVisible(false)}
            themeColors={T}
            isDark={isDark}
            appVersion={syncedProfile?.version || '1.0.0-beta'}
          />
        </ModuleErrorBoundary>
      ) : null}

      <Modal
        visible={showRewardsScreen}
        animationType="slide"
        onRequestClose={() => setShowRewardsScreen(false)}
      >
        <View style={{ flex: 1, backgroundColor: T.bg }}>
          {renderBrandHeader({
            onBack: () => setShowRewardsScreen(false),
            title: appLanguage === 'हिन्दी' ? 'रिवॉर्ड्स व पार्टनर बेनिफिट्स' : 'Rewards & Partner Benefits',
          })}
          <ModuleErrorBoundary
            label="Rewards & Partner Benefits"
            onError={(err) =>
              logDiagnostic('error', 'RewardsHomeScreen', 'Rewards screen failure', err)
            }
          >
            <View style={{ flex: 1 }}>
              <RewardsHomeScreen
                profile={syncedProfile}
                logoSource={TS_LOGO}
                card={rewardsSummary.card}
                balance={rewardsSummary.balance}
                offers={rewardsSummary.offers}
                ledgerHistory={rewardsSummary.ledgerHistory}
                onClaimActivity={handleClaimRewardActivity}
                onOpenWallet={openWalletView}
                isDark={isDark}
                palette={T}
                themeColors={T}
                appLanguage={appLanguage}
                fontScale={fontScale}
              />
            </View>
          </ModuleErrorBoundary>
        </View>
      </Modal>

      <Modal
        visible={showSubscriptionsScreen}
        animationType="slide"
        onRequestClose={() => setShowSubscriptionsScreen(false)}
      >
        <View style={{ flex: 1, backgroundColor: T.bg }}>
          {renderBrandHeader({
            onBack: () => setShowSubscriptionsScreen(false),
            title: appLanguage === 'हिन्दी' ? 'सब्सक्रिप्शन और प्लान्स' : 'Subscription & Plans',
          })}
          <ModuleErrorBoundary
            label="Subscription & Plans"
            onError={(err) =>
              logDiagnostic('error', 'SubscriptionPlansScreen', 'Subscriptions failure', err)
            }
          >
            <View style={{ flex: 1 }}>
              <SubscriptionPlansScreen
                profile={syncedProfile}
                currentPlanLabel={planLabel}
                onActivateFreePlan={handleActivateFreePlanBackend}
                onOpenWallet={openWalletView}
                onOpenHelp={() =>
                  Alert.alert(
                    appLanguage === 'हिन्दी' ? 'सब्सक्रिप्शन सहायता' : 'Subscription & Beta Info',
                    appLanguage === 'हिन्दी'
                      ? 'फ़्री प्लान बिना पेमेंट सक्रिय होते हैं। Beta में पेड चेकआउट लॉक है और कंट्री लॉक बैकएंड से लागू होता है।'
                      : 'Free plans activate without payment. Paid checkout is locked in Beta and billing country is enforced on the backend.'
                  )
                }
                isDark={isDark}
                themeColors={T}
                palette={T}
                appLanguage={appLanguage}
                fontScale={fontScale}
              />
            </View>
          </ModuleErrorBoundary>
        </View>
      </Modal>

      <Modal
        visible={showEscrowScreen}
        animationType="slide"
        onRequestClose={() => setShowEscrowScreen(false)}
      >
        <View style={{ flex: 1, backgroundColor: T.bg }}>
          {renderBrandHeader({
            onBack: () => setShowEscrowScreen(false),
            title: appLanguage === 'हिन्दी' ? 'एस्क्रो और सेटलमेंट्स' : 'Escrow & Settlements',
          })}
          <ModuleErrorBoundary
            label="Escrow & Settlements"
            onError={(err) =>
              logDiagnostic('error', 'EscrowSettlementsScreen', 'Escrow failure', err)
            }
          >
            <View style={{ flex: 1 }}>
              <EscrowSettlementsScreen
                profile={syncedProfile}
                onOpenWallet={openWalletView}
                onOpenDocForge={() => {
                  setShowEscrowScreen(false);
                  if (typeof DocForgeMakerScreen === 'function') setShowDocForgeScreen(true);
                }}
                onOpenHelp={() =>
                  Alert.alert(
                    appLanguage === 'हिन्दी' ? 'एस्क्रो सहायता' : 'Escrow & Beta Info',
                    appLanguage === 'हिन्दी'
                      ? 'Beta में वास्तविक पेमेंट बंद है। Trade SETUU वर्कफ़्लो और डॉक्यूमेंट विज़िबिलिटी देता है, जबकि फ़ंड कस्टडी अधिकृत पार्टनर के पास रहती है।'
                      : 'Real payments are disabled during Beta. Trade SETUU provides workflow visibility while authorised partners handle regulated funds.'
                  )
                }
                isDark={isDark}
                themeColors={T}
                palette={T}
                appLanguage={appLanguage}
                fontScale={fontScale}
              />
            </View>
          </ModuleErrorBoundary>
        </View>
      </Modal>

      <Modal
        visible={showWalletScreen}
        animationType="slide"
        onRequestClose={() => setShowWalletScreen(false)}
      >
        <View style={{ flex: 1, backgroundColor: T.bg }}>
          {renderBrandHeader({
            onBack: () => setShowWalletScreen(false),
            title: appLanguage === 'हिन्दी' ? 'वॉलेट' : 'Wallet',
          })}
          <ModuleErrorBoundary
            label="Wallet"
            onError={(err) =>
              logDiagnostic('error', 'WalletScreen', 'Wallet failure', err)
            }
          >
            <View style={{ flex: 1 }}>
              <WalletScreen
                profile={syncedProfile}
                membershipCard={rewardsSummary.card}
                goldCoinsBalance={rewardsSummary.balance.available}
                onOpenRewards={openRewardsView}
                onOpenEscrow={openEscrowView}
                onOpenHelp={() =>
                  Alert.alert(
                    appLanguage === 'हिन्दी' ? 'वॉलेट सहायता' : 'Wallet & Beta Lock Info',
                    appLanguage === 'हिन्दी'
                      ? 'प्रमोशनल क्रेडिट्स नकद नहीं हैं और एस्क्रो फ़ंड अलग रहते हैं। Beta में वास्तविक पेमेंट लॉक है।'
                      : 'Promotional credits are not cash, escrow stays separate, and real payments are locked in Beta.'
                  )
                }
                isDark={isDark}
                themeColors={T}
                palette={T}
                appLanguage={appLanguage}
                fontScale={fontScale}
              />
            </View>
          </ModuleErrorBoundary>
        </View>
      </Modal>

      <Modal
        visible={showTradeRadarScreen}
        animationType="slide"
        onRequestClose={() => setShowTradeRadarScreen(false)}
      >
        <View style={{ flex: 1, backgroundColor: T.bg }}>
          {renderBrandHeader({
            onBack: () => setShowTradeRadarScreen(false),
            title: appLanguage === 'हिन्दी' ? 'ट्रेड रडार' : 'Trade Radar',
          })}
          <ModuleErrorBoundary
            label="Trade Radar"
            onError={(err) =>
              logDiagnostic('error', 'TradeRadarScreen', 'Trade Radar failure', err)
            }
          >
            <View style={{ flex: 1 }}>
              <TradeRadarScreen
                profile={syncedProfile}
                opportunities={radarOpportunities}
                savedIds={savedRadarIds}
                onToggleSaveOpportunity={handleToggleSaveRadarOpportunity}
                onSendEnquiry={handleSendRadarEnquiry}
                onOpenNotifications={openNotificationsView}
                preferences={radarPreferences}
                onSavePreferences={(nextPrefs) => setRadarPreferences(nextPrefs)}
                isDark={isDark}
                themeColors={T}
                palette={T}
                appLanguage={appLanguage}
                fontScale={fontScale}
              />
            </View>
          </ModuleErrorBoundary>
        </View>
      </Modal>

      <Modal
        visible={showTradeCalendarScreen}
        animationType="slide"
        onRequestClose={() => setShowTradeCalendarScreen(false)}
      >
        <View style={{ flex: 1, backgroundColor: T.bg }}>
          {renderBrandHeader({
            onBack: () => setShowTradeCalendarScreen(false),
            title: appLanguage === 'हिन्दी' ? 'ट्रेड कैलेंडर' : 'Trade Calendar',
          })}
          <ModuleErrorBoundary
            label="Trade Calendar"
            onError={(err) =>
              logDiagnostic('error', 'TradeCalendarScreen', 'Trade Calendar failure', err)
            }
          >
            <View style={{ flex: 1 }}>
              <TradeCalendarScreen
                profile={syncedProfile}
                onOpenSourceModule={handleCalendarSourceNavigate}
                isDark={isDark}
                themeColors={T}
                palette={T}
                appLanguage={appLanguage}
                fontScale={fontScale}
              />
            </View>
          </ModuleErrorBoundary>
        </View>
      </Modal>

      <Modal
        visible={showQuickToolsScreen}
        animationType="slide"
        onRequestClose={() => setShowQuickToolsScreen(false)}
      >
        <View style={{ flex: 1, backgroundColor: T.bg }}>
          {renderBrandHeader({
            onBack: () => setShowQuickToolsScreen(false),
            title: appLanguage === 'हिन्दी' ? 'क्विक टूल्स' : 'Quick Tools',
          })}
          <ModuleErrorBoundary
            label="Quick Tools"
            onError={(err) =>
              logDiagnostic('error', 'QuickToolsScreen', 'Quick Tools failure', err)
            }
          >
            <View style={{ flex: 1 }}>
              <QuickToolsScreen
                isDark={isDark}
                themeColors={T}
                palette={T}
                appLanguage={appLanguage}
                fontScale={fontScale}
              />
            </View>
          </ModuleErrorBoundary>
        </View>
      </Modal>

      <Modal
        visible={showWorldClockScreen}
        animationType="slide"
        onRequestClose={() => setShowWorldClockScreen(false)}
      >
        <View style={{ flex: 1, backgroundColor: T.bg }}>
          {renderBrandHeader({
            onBack: () => setShowWorldClockScreen(false),
            title: appLanguage === 'हिन्दी' ? 'वर्ल्ड क्लॉक' : 'World Clock',
          })}
          <ModuleErrorBoundary
            label="World Clock"
            onError={(err) =>
              logDiagnostic('error', 'WorldClockScreen', 'World Clock failure', err)
            }
          >
            <View style={{ flex: 1 }}>
              <WorldClockScreen
                onOpenTradeCalendar={openTradeCalendarView}
                isDark={isDark}
                themeColors={T}
                palette={T}
                appLanguage={appLanguage}
                fontScale={fontScale}
              />
            </View>
          </ModuleErrorBoundary>
        </View>
      </Modal>

      <Modal
        visible={showAdsCampaignManagerScreen}
        animationType="slide"
        onRequestClose={() => setShowAdsCampaignManagerScreen(false)}
      >
        <View style={{ flex: 1, backgroundColor: T.bg }}>
          {renderBrandHeader({
            onBack: () => setShowAdsCampaignManagerScreen(false),
            title: appLanguage === 'हिन्दी' ? 'विज्ञापन व कैंपेन मैनेजर' : 'Ads & Campaign Manager',
          })}
          <ModuleErrorBoundary
            label="Ads & Campaign Manager"
            onError={(err) =>
              logDiagnostic('error', 'AdsCampaignManagerScreen', 'Ads manager failure', err)
            }
          >
            <View style={{ flex: 1 }}>
              <AdsCampaignManagerScreen
                profile={syncedProfile}
                walletBalance={vaultBalance}
                onOpenWallet={openWalletView}
                onOpenHelp={() =>
                  Alert.alert(
                    appLanguage === 'हिन्दी' ? 'विज्ञापन सहायता' : 'Ads Help & Policy',
                    appLanguage === 'हिन्दी'
                      ? 'स्पॉन्सर्ड प्लेसमेंट स्पष्ट रूप से लेबल किए जाते हैं और ऑर्गेनिक Trade Radar व AI स्कोरिंग को प्रभावित नहीं करते।'
                      : 'Sponsored placements remain clearly labelled and do not alter organic Trade Radar or AI scores.'
                  )
                }
                isDark={isDark}
                themeColors={T}
                palette={T}
                appLanguage={appLanguage}
                fontScale={fontScale}
              />
            </View>
          </ModuleErrorBoundary>
        </View>
      </Modal>

      <Modal
        visible={showBusinessDashboard}
        animationType="slide"
        onRequestClose={() => setShowBusinessDashboard(false)}
      >
        <View style={{ flex: 1, backgroundColor: T.bg }}>
          {renderBrandHeader({
            onBack: () => setShowBusinessDashboard(false),
            title: appLanguage === 'हिन्दी' ? 'बिज़नेस डैशबोर्ड' : 'Business Dashboard',
          })}
          <ModuleErrorBoundary
            label="Business Dashboard"
            onError={(err) =>
              logDiagnostic('error', 'BusinessDashboardScreen', 'Dashboard failure', err)
            }
          >
            <View style={{ flex: 1 }}>
              <BusinessDashboardScreen
                profile={syncedProfile}
                summaryData={dashboardSummary}
                isDark={isDark}
                theme={T}
                themeColors={T}
                palette={T}
                appLanguage={appLanguage}
                fontScale={fontScale}
                onNavigateModule={handleDashboardNavigate}
              />
            </View>
          </ModuleErrorBoundary>
        </View>
      </Modal>

      {typeof DocForgeMakerScreen === 'function' ? (
        <Modal
          visible={showDocForgeScreen}
          animationType="slide"
          onRequestClose={() => setShowDocForgeScreen(false)}
        >
          <View style={{ flex: 1, backgroundColor: T.bg }}>
            {renderBrandHeader({
              onBack: () => setShowDocForgeScreen(false),
              title: 'DocForge',
            })}
            <ModuleErrorBoundary label="DocForge">
              <DocForgeMakerScreen
                theme={T}
                palette={T}
                isDark={isDark}
                appLanguage={appLanguage}
                fontScale={fontScale}
                onBack={() => setShowDocForgeScreen(false)}
              />
            </ModuleErrorBoundary>
          </View>
        </Modal>
      ) : null}

      <Modal
        visible={showNotificationsScreen}
        animationType="slide"
        onRequestClose={() => setShowNotificationsScreen(false)}
      >
        <View style={{ flex: 1, backgroundColor: T.bg }}>
          {renderBrandHeader({
            onBack: () => setShowNotificationsScreen(false),
            title: appLanguage === 'हिन्दी' ? 'नोटिफिकेशंस' : 'Notifications',
          })}
          {typeof NotificationsScreen === 'function' ? (
            <ModuleErrorBoundary
              label="Notifications"
              onError={(err) =>
                logDiagnostic('error', 'NotificationsScreen', 'Notifications screen failure', err)
              }
            >
              <NotificationsScreen
                visible={showNotificationsScreen}
                theme={themeString}
                palette={T}
                isDark={isDark}
                appLanguage={appLanguage}
                fontScale={fontScale}
                onClose={() => setShowNotificationsScreen(false)}
                initialPrefs={notifPrefs}
                onPrefsChange={(nextPrefs) => setNotifPrefs(nextPrefs)}
                onNavigateTarget={(target) => {
                  setShowNotificationsScreen(false);
                  if (target?.module === 'trade_radar') {
                    openTradeRadarView();
                  } else if (target?.module === 'trade_calendar') {
                    openTradeCalendarView();
                  } else if (target?.module === 'quick_tools') {
                    openQuickToolsView();
                  } else if (target?.module === 'world_clock') {
                    openWorldClockView();
                  } else if (target?.module === 'ads_campaign_manager') {
                    openAdsCampaignManagerView();
                  } else if (target?.module === 'wallet') {
                    openWalletView();
                  } else if (target?.module === 'rewards_earn') {
                    openRewardsView();
                  } else if (target?.module === 'escrow_settlements' || target?.module === 'escrow') {
                    openEscrowView();
                  } else if (target?.module === 'subscription_plans') {
                    openSubscriptionsView();
                  } else if (target?.module === 'connect' && typeof ConnectHomeScreen === 'function') {
                    setShowConnectScreen(true);
                  } else if (target?.module === 'market_pulse') {
                    switchTab('mandi');
                  } else if (target?.module === 'logistics') {
                    switchTab('logistics');
                  }
                }}
              />
            </ModuleErrorBoundary>
          ) : (
            <SafeAreaView style={[errStyles.root, { backgroundColor: T.bg }]}>
              <View style={[errStyles.card, { backgroundColor: innerCardStyle.bg, borderColor: innerCardStyle.border }]}>
                <Text style={[errStyles.title, { color: T.text }]}>Notifications Screen</Text>
                <Text style={[errStyles.msg, { color: T.sub }]}>Notifications module is not available.</Text>
                <TouchableOpacity
                  style={[errStyles.btn, { backgroundColor: primaryBtnBg }]}
                  onPress={() => setShowNotificationsScreen(false)}
                >
                  <Text style={[errStyles.btnTxt, { color: primaryBtnText }]}>{uiStrings.closeModal}</Text>
                </TouchableOpacity>
              </View>
            </SafeAreaView>
          )}
        </View>
      </Modal>

      <Modal
        visible={profileScreenOpen}
        animationType="slide"
        onRequestClose={() => setProfileScreenOpen(false)}
      >
        <View style={{ flex: 1, backgroundColor: T.bg }}>
          <ModuleErrorBoundary
            label="Profile & Business"
            onError={(err) =>
              logDiagnostic('error', 'ProfileViewScreen', 'Profile screen failure', err)
            }
          >
            <ProfileViewScreen
              profile={syncedProfile}
              isOwnProfile={true}
              isSaved={profileSaved}
              isDark={isDark}
              themeColors={T}
              palette={T}
              appLanguage={appLanguage}
              fontScale={fontScale}
              onRenderHeader={({ onBack: screenBack, title: screenTitle }) =>
                renderBrandHeader({
                  onBack: screenBack || (() => setProfileScreenOpen(false)),
                  title:
                    screenTitle ||
                    (appLanguage === 'हिन्दी' ? 'प्रोफ़ाइल और बिज़नेस' : 'Profile & Business'),
                })
              }
              onBack={() => setProfileScreenOpen(false)}
              onShareStore={(url) => shareText(userCompany, url)}
              onProfileChange={handleProfileSaved}
              onOpenMenu={() => setDrawerOpen(true)}
              onOpenChat={openSetuDeskView}
              onOpenNotifications={openNotificationsView}
              onOpenSettings={() => {
                setProfileScreenOpen(false);
                openSettingsView();
              }}
            />
          </ModuleErrorBoundary>
        </View>
      </Modal>

      {!copilotOpen && typeof SetuAiFloatingTrigger === 'function' ? (
        <ModuleErrorBoundary
          label="SETU AI Trigger"
          onError={(err) =>
            logDiagnostic('error', 'SetuAiFloatingTrigger', 'Trigger runtime failure', err)
          }
          renderFallback={({ errorMessage, onRetry }) => {
            logDiagnostic('error', 'SetuAiFloatingTriggerBoundary', errorMessage);
            return (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={onRetry}
                style={[errStyles.diagChip, { backgroundColor: innerCardStyle.bg, borderColor: innerCardStyle.border }]}
              >
                <Text style={[errStyles.diagChipTxt, { color: T.text, fontSize: fs(11) }]}>AI Trigger Retry</Text>
              </TouchableOpacity>
            );
          }}
        >
          <SetuAiFloatingTrigger
            isDark={isDark}
            palette={T}
            mode={triggerMode}
            initialPosition={triggerPositionRef.current}
            onPositionChange={handleTriggerPositionChange}
            onPress={handleOpenCopilot}
          />
        </ModuleErrorBoundary>
      ) : null}

      {typeof ConnectHomeScreen === 'function' ? (
        <ModuleErrorBoundary
          label="Setu Desk"
          fallback={
            showConnectScreen ? (
              <Modal visible={showConnectScreen} transparent animationType="slide">
                <View style={styles.modalOverlay}>
                  <View style={[styles.modalBox, { backgroundColor: innerCardStyle.bg, borderColor: innerCardStyle.border }]}>
                    <Text style={[styles.mHead, { color: T.text, fontSize: fs(16) }]}>Setu Desk</Text>
                    <Text style={{ color: T.sub, fontSize: fs(13) }}>
                      Setu Desk encountered a temporary issue. Please reopen or continue on Feed.
                    </Text>
                    <TouchableOpacity
                      style={[styles.mBtn, { backgroundColor: primaryBtnBg, marginTop: 12 }]}
                      onPress={() => setShowConnectScreen(false)}
                    >
                      <Text style={[styles.mBtnTxt, { color: primaryBtnText, fontSize: fs(13) }]}>{uiStrings.closeModal}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </Modal>
            ) : null
          }
        >
          <ConnectHomeScreen
            visible={showConnectScreen}
            palette={T}
            isDark={isDark}
            appLanguage={appLanguage}
            fontScale={fontScale}
            onClose={() => setShowConnectScreen(false)}
          />
        </ModuleErrorBoundary>
      ) : null}

      {copilotOpen && typeof SetuAiCopilotScreen === 'function' ? (
        <ModuleErrorBoundary
          label="Setu Workspace"
          onError={(err) =>
            logDiagnostic('error', 'SetuAiCopilotScreen', 'Copilot render failed', err)
          }
          renderFallback={({ errorMessage, onRetry }) => (
            <Modal visible={copilotOpen} transparent animationType="fade">
              <View style={styles.modalOverlay}>
                <View style={[styles.modalBox, { backgroundColor: innerCardStyle.bg, borderColor: innerCardStyle.border }]}>
                  <Text style={[styles.mHead, { color: T.text, fontSize: fs(16) }]}>Setu Workspace</Text>
                  <Text style={{ color: T.sub, fontSize: fs(13), lineHeight: Math.round(fs(13) * 1.5) }}>
                    Workspace window could not open right now.
                  </Text>
                  <Text style={{ color: T.amber || T.gold, fontSize: fs(11.5), marginTop: 8, lineHeight: Math.round(fs(11.5) * 1.5) }}>
                    Diagnostic: {errorMessage || 'Unknown error'}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                    <TouchableOpacity
                      style={[styles.mBtn, { backgroundColor: T.pill, borderWidth: 1, borderColor: T.border }]}
                      onPress={onRetry}
                    >
                      <Text style={[styles.mBtnTxt, { color: T.text, fontSize: fs(13) }]}>Retry</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.mBtn, { backgroundColor: primaryBtnBg }]}
                      onPress={handleCloseCopilot}
                    >
                      <Text style={[styles.mBtnTxt, { color: primaryBtnText, fontSize: fs(13) }]}>{uiStrings.closeModal}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>
          )}
        >
          <SetuAiCopilotScreen
            isDark={isDark}
            palette={T}
            appLanguage={appLanguage}
            fontScale={fontScale}
            floatingWindow={copilotFloating}
            currentContext={currentAiContext}
            writingStyle={aiDraftTone}
            onClose={handleCloseCopilot}
            onToggleExpand={() => setCopilotFloating((prev) => !prev)}
            onApplyDraftToScreen={(payload) => {
              const draftText = String(payload?.draftText || '').trim();
              if (!draftText) return;
              if (commentPost) {
                setCommentText(draftText);
              } else if (modal === 'ad') {
                setAdDesc(draftText);
              } else {
                setDraftPreviewText(draftText);
              }
            }}
          />
        </ModuleErrorBoundary>
      ) : null}

      <Modal visible={Boolean(draftPreviewText)} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: innerCardStyle.bg, borderColor: innerCardStyle.border }]}>
            <Text style={[styles.mHead, { color: T.text, fontSize: fs(16) }]}>{uiStrings.draftReady}</Text>
            <ScrollView style={{ maxHeight: 220, marginBottom: 10 }}>
              <Text style={{ color: T.sub, fontSize: fs(13), lineHeight: Math.round(fs(13) * 1.55) }}>
                {draftPreviewText}
              </Text>
            </ScrollView>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                style={[styles.mBtn, { backgroundColor: T.pill, borderWidth: 1, borderColor: T.border }]}
                onPress={() => {
                  Share.share({ message: draftPreviewText }).catch(() => {});
                }}
              >
                <Text style={[styles.mBtnTxt, { color: T.text, fontSize: fs(13) }]}>{uiStrings.shareCopy}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.mBtn, { backgroundColor: primaryBtnBg }]}
                onPress={() => setDraftPreviewText('')}
              >
                <Text style={[styles.mBtnTxt, { color: primaryBtnText, fontSize: fs(13) }]}>{uiStrings.done}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={!!selectedNews} transparent animationType="slide">
        <SafeAreaView style={styles.readerBackdrop}>
          <View style={[styles.readerCard, { backgroundColor: innerCardStyle.bg, borderColor: innerCardStyle.border }]}>
            <View style={[styles.readerHeader, { borderBottomColor: T.border }]}>
              <Text style={{ color: T.accent, fontSize: fs(12), fontWeight: '800', flex: 1 }} numberOfLines={1}>
                {selectedNews?.source || 'EXIM News'} • {selectedNews?.date || ''}
              </Text>
              <TouchableOpacity
                onPress={() => setSelectedNews(null)}
                style={[styles.readerCloseBtn, { backgroundColor: T.pill }]}
              >
                <Text style={{ color: T.text, fontSize: fs(12), fontWeight: '800' }}>{uiStrings.close}</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={{ maxHeight: 430 }} showsVerticalScrollIndicator={false}>
              <Text style={{ color: T.text, fontSize: fs(17.5), fontWeight: '900', lineHeight: Math.round(fs(17.5) * 1.38) }}>
                {stripHtmlTags(selectedNews?.title || '')}
              </Text>
              <Text style={{ color: T.sub, fontSize: fs(14), lineHeight: Math.round(fs(14) * 1.58), marginTop: 10 }}>
                {stripHtmlTags(selectedNews?.summary || '')}
              </Text>
              {selectedNews &&
                renderTranslationBlock(`reader-${selectedNews.id}`, selectedNews.title, selectedNews.summary)}
            </ScrollView>

            <View style={styles.readerActionsRow}>
              <TouchableOpacity
                style={[styles.readerSecondaryBtn, { backgroundColor: T.pill, borderColor: T.border }]}
                onPress={() => selectedNews && shareText(selectedNews.title, selectedNews.summary)}
              >
                <Text style={{ color: T.text, fontSize: fs(12.5), fontWeight: '800' }}>{uiStrings.share}</Text>
              </TouchableOpacity>

              {selectedNews?.url ? (
                <TouchableOpacity
                  style={[styles.mBtn, { backgroundColor: primaryBtnBg }]}
                  onPress={() => openFilteredLink(selectedNews.url)}
                >
                  <Text style={[styles.mBtnTxt, { color: primaryBtnText, fontSize: fs(13) }]}>Open Source Link →</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>
        </SafeAreaView>
      </Modal>

      <Modal visible={!!modal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
            <View style={[styles.modalBox, { backgroundColor: innerCardStyle.bg, borderColor: innerCardStyle.border }]}>
              {modal === 'ad' && (
                <View>
                  <Text style={[styles.mHead, { color: T.text, fontSize: fs(16) }]}>
                    Ad Manager (Setuu Vault: ₹{vaultBalance})
                  </Text>
                  <TextInput
                    style={[styles.mInp, { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(13) }]}
                    placeholder="Ad Headline"
                    placeholderTextColor={T.sub}
                    value={adTitle}
                    onChangeText={setAdTitle}
                  />
                  <TextInput
                    style={[styles.mInp, { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(13) }]}
                    placeholder="Offer & Port Details"
                    placeholderTextColor={T.sub}
                    value={adDesc}
                    onChangeText={setAdDesc}
                  />
                  <View style={{ flexDirection: 'row', marginBottom: 10 }}>
                    {[199, 299, 499].map((b) => (
                      <TouchableOpacity
                        key={b}
                        onPress={() => setAdBudget(b)}
                        style={[
                          styles.chipBtn,
                          { borderColor: T.border },
                          adBudget === b && { backgroundColor: primaryBtnBg, borderColor: primaryBtnBg },
                        ]}
                      >
                        <Text style={{ color: adBudget === b ? primaryBtnText : T.text, fontSize: fs(11), fontWeight: '800' }}>
                          ₹{b} Boost
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                  <TouchableOpacity
                    style={[styles.mBtn, { backgroundColor: primaryBtnBg }]}
                    onPress={() => {
                      if (vaultBalance < adBudget) {
                        Alert.alert('Low Balance', 'Add funds to Setuu Vault first.');
                        return;
                      }
                      setVaultBalance((v) => v - adBudget);
                      setPosts([
                        {
                          id: 'ad-' + Date.now(),
                          post_type: 'Sponsored',
                          initials: 'NJ',
                          trader_name: userCompany,
                          trader_role: 'Sponsored Promotion',
                          title: adTitle || 'Featured Export Offer',
                          desc: `${adDesc || 'Direct verified exporter supply.'}\n\n#FeaturedExport #TradeSETUU`,
                          qty: 'Bulk Ready',
                          port: 'Pan-India / Global',
                          price: `Promoted • ₹${adBudget}`,
                          phone: '+919826100000',
                          comments: [],
                        },
                        ...posts,
                      ]);
                      setModal(null);
                    }}
                  >
                    <Text style={[styles.mBtnTxt, { color: primaryBtnText, fontSize: fs(13) }]}>Pay ₹{adBudget} & Boost</Text>
                  </TouchableOpacity>
                </View>
              )}

              {(modal === 'catalogue' || modal === 'dashboard' || modal === 'chat') && (
                <View>
                  <Text style={[styles.mHead, { color: T.text, fontSize: fs(16) }]}>{modal.toUpperCase()}</Text>
                  <Text style={{ color: T.sub, fontSize: fs(13), lineHeight: Math.round(fs(13) * 1.55) }}>
                    {modal === 'catalogue'
                      ? '• 1121 Sella Basmati Rice\n• IR-64 Parboiled Rice (5% Broken)\n• Yellow Maize Feed Grade\n• Nutmeg ABC Grade'
                      : `${userName} (${userRole}) • ${userCompany}\nIEC, GSTIN & LUT Verified`}
                  </Text>
                </View>
              )}

              <TouchableOpacity style={{ marginTop: 12, alignItems: 'center' }} onPress={() => setModal(null)}>
                <Text style={{ color: T.sub, fontSize: fs(12), fontWeight: '700' }}>{uiStrings.closeModal}</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>

      <Modal visible={!!commentPost} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBox, { backgroundColor: innerCardStyle.bg, borderColor: innerCardStyle.border }]}>
            <Text style={[styles.mHead, { color: T.text, fontSize: fs(16) }]}>
              {uiStrings.commentsTitle} — {commentPost?.trader_name}
            </Text>
            {(commentPost?.comments || []).map((c, idx) => (
              <Text key={idx} style={{ color: T.sub, fontSize: fs(12.5), marginBottom: 6 }}>
                • {c}
              </Text>
            ))}
            <TextInput
              style={[styles.mInp, { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(13) }]}
              placeholder={uiStrings.commentPlaceholder}
              placeholderTextColor={T.sub}
              value={commentText}
              onChangeText={setCommentText}
            />
            <TouchableOpacity
              style={[styles.mBtn, { backgroundColor: primaryBtnBg }]}
              onPress={() => {
                if (!commentText.trim()) return;
                setPosts(
                  posts.map((p) =>
                    p.id === commentPost.id
                      ? { ...p, comments: [...(p.comments || []), `${userName}: ${commentText.trim()}`] }
                      : p
                  )
                );
                setCommentText('');
                setCommentPost(null);
              }}
            >
              <Text style={[styles.mBtnTxt, { color: primaryBtnText, fontSize: fs(13) }]}>{uiStrings.postComment}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={{ marginTop: 10, alignItems: 'center' }} onPress={() => setCommentPost(null)}>
              <Text style={{ color: T.sub, fontSize: fs(12) }}>{uiStrings.closeModal}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {typeof SideDrawer === 'function' ? (
        <ModuleErrorBoundary
          label="Side Drawer"
          onError={(err) => logDiagnostic('error', 'SideDrawer', 'Drawer render error', err)}
        >
          <SideDrawer
            visible={drawerOpen}
            appLanguage={appLanguage}
            fontScale={fontScale}
            palette={T}
            isDark={isDark}
            onClose={() => setDrawerOpen(false)}
            profile={{
              ...syncedProfile,
              initials: (userName || 'NJ')
                .split(' ')
                .map((w) => w[0])
                .join('')
                .slice(0, 2)
                .toUpperCase(),
              name: userName,
              company: userCompany,
              walletBalance: `₹ ${vaultBalance}.00`,
              planName: planLabel,
            }}
            onOpenProfile={openProfileView}
            onOpenBusinessDashboard={openBusinessDashboardView}
            onOpenTradeCalendar={openTradeCalendarView}
            onOpenQuickTools={openQuickToolsView}
            onOpenWorldClock={openWorldClockView}
            onOpenAdsCampaignManager={openAdsCampaignManagerView}
            onOpenWallet={openWalletView}
            onOpenEscrowSettlements={openEscrowView}
            onOpenSubscriptionPlans={openSubscriptionsView}
            onOpenRewards={openRewardsView}
            onOpenNotifications={openNotificationsView}
            onOpenSettings={openSettingsView}
            onOpenSuggestFeature={openSuggestFeatureView}
            onOpenAiCopilot={() => {
              setDrawerOpen(false);
              if (typeof SetuAiCopilotScreen === 'function') setCopilotOpen(true);
            }}
            onSelectItem={(itemId, item) => {
              if (itemId === 'profile_business') {
                openProfileView();
              } else if (itemId === 'business_dashboard') {
                openBusinessDashboardView();
              } else if (itemId === 'ads_campaign_manager' || itemId === 'ppc_campaign_manager') {
                openAdsCampaignManagerView();
              } else if (itemId === 'wallet') {
                openWalletView();
              } else if (itemId === 'rewards_earn') {
                openRewardsView();
              } else if (itemId === 'escrow_settlements' || itemId === 'escrow') {
                openEscrowView();
              } else if (itemId === 'suggest_feature') {
                openSuggestFeatureView();
              } else if (itemId === 'value_added_services') {
                setDrawerOpen(false);
                switchTab('services');
              } else if (
                itemId === 'trade_radar' ||
                itemId === 'personal_radar' ||
                itemId === 'global_radar' ||
                itemId === 'opportunity_radar_personal'
              ) {
                openTradeRadarView();
              } else if (itemId === 'trade_calendar' || itemId === 'calendar') {
                openTradeCalendarView();
              } else if (
                itemId === 'quick_tools' ||
                itemId === 'incoterms_guide' ||
                itemId === 'hs_code_finder' ||
                itemId === 'country_port_dir' ||
                itemId === 'trade_terms_dict'
              ) {
                openQuickToolsView();
              } else if (itemId === 'world_clock') {
                openWorldClockView();
              } else if (itemId === 'notifications') {
                openNotificationsView();
              } else if (itemId === 'freight_logistics' || itemId === 'logistics') {
                setDrawerOpen(false);
                switchTab('logistics');
              } else if (itemId === 'market_mandi_watch') {
                setDrawerOpen(false);
                switchTab('mandi');
              } else if (itemId === 'subscription_plans') {
                openSubscriptionsView();
              } else {
                Alert.alert(
                  item?.title || itemId,
                  'डमी सेक्शन — इसकी अलग फ़ाइल आगे जोड़ेंगे।'
                );
              }
            }}
            onLogout={() => {
              setDrawerOpen(false);
              setIsLoggedIn(false);
            }}
          />
        </ModuleErrorBoundary>
      ) : null}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ModuleErrorBoundary
        label="Trade SETUU"
        renderFallback={({ errorMessage, onRetry }) => (
          <SafeAreaView style={errStyles.root}>
            <View style={errStyles.card}>
              <Text style={errStyles.title}>Trade SETUU Recovery Mode</Text>
              <Text style={errStyles.msg}>
                {errorMessage || 'Startup error was caught safely with diagnostic logging enabled.'}
              </Text>
              <TouchableOpacity style={errStyles.btn} onPress={onRetry}>
                <Text style={errStyles.btnTxt}>Reload App</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        )}
      >
        <TradeSetuuMainApp />
      </ModuleErrorBoundary>
    </SafeAreaProvider>
  );
}

const errStyles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#181C20',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#20262C',
    borderColor: '#17A99B',
    borderWidth: 1,
    borderRadius: 16,
    padding: 18,
  },
  box: {
    margin: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#20262C',
    borderWidth: 1,
    borderColor: '#E6B65C',
  },
  diagChip: {
    position: 'absolute',
    right: 12,
    bottom: 92,
    zIndex: 95,
    elevation: 18,
    backgroundColor: '#20262C',
    borderColor: '#E6B65C',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  diagChipTxt: {
    color: '#F1F4F7',
    fontSize: 11,
    fontWeight: '800',
  },
  title: {
    color: '#F1F4F7',
    fontSize: 15,
    fontWeight: '900',
    marginBottom: 6,
  },
  msg: {
    color: '#A6B2BE',
    fontSize: 12.5,
    lineHeight: 18,
  },
  btn: {
    marginTop: 10,
    alignSelf: 'flex-start',
    backgroundColor: '#17A99B',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  btnTxt: {
    color: '#071716',
    fontSize: 12,
    fontWeight: '800',
  },
});

const styles = StyleSheet.create({
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  transWrap: { marginTop: 10 },
  transToggleTxt: { fontSize: 11.5, fontWeight: '800' },
  langChip: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 5,
    borderWidth: 1,
  },
  langChipTxt: { fontSize: 10, fontWeight: '800' },
  transBox: { marginTop: 6, padding: 9, borderRadius: 8, borderWidth: 1 },
  videoBox: {
    marginTop: 12,
    height: 225,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#14181C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoThumb: { width: '100%', height: '100%', opacity: 0.75 },
  videoBadge: {
    position: 'absolute',
    color: '#F1F4F7',
    fontSize: 12.5,
    fontWeight: '800',
    backgroundColor: 'rgba(20, 24, 28, 0.78)',
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 8,
  },
  feedImg: { marginTop: 12, width: '100%', height: 170, borderRadius: 12 },
  pdfCard: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
  },
  pdfTag: {
    color: '#F87171',
    backgroundColor: 'rgba(239,68,68,0.16)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    fontSize: 11,
    fontWeight: '900',
  },

  readerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.82)',
    justifyContent: 'center',
    padding: 14,
  },
  readerCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  readerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingBottom: 8,
    borderBottomWidth: 1,
  },
  readerCloseBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  readerActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
  },
  readerSecondaryBtn: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
  },

  closeBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#283038', alignItems: 'center', justifyContent: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.78)', justifyContent: 'center', padding: 16 },
  modalBox: { borderRadius: 16, padding: 16, borderWidth: 1 },
  mHead: { fontSize: 16, fontWeight: '900', marginBottom: 10 },
  mInp: {
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    marginBottom: 9,
  },
  mBtn: { flex: 1, backgroundColor: '#17A99B', borderRadius: 10, paddingVertical: 11, alignItems: 'center' },
  mBtnTxt: { color: '#071716', fontSize: 13, fontWeight: '900' },
  chipBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 6,
    marginBottom: 6,
  },
});
