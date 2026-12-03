// src/src/features/settingsSchema.js
// Single source of truth for Trade SETUU Account Control Center (9 Categories)

export const SETTING_CONTROL_TYPE = {
  SWITCH: 'switch',
  OPTIONS: 'options',
  ACTION: 'action',
  INFO: 'info',
};

export const SETTING_STATUS = {
  ACTIVE: 'active',
  UI_ONLY: 'ui_only',
  LAUNCH_GATED: 'launch_gated',
};

export const STATUS_META = {
  [SETTING_STATUS.ACTIVE]: {
    shortLabel: 'Active',
    badgeColor: '#20BFAE',
  },
  [SETTING_STATUS.UI_ONLY]: {
    shortLabel: 'UI Ready',
    badgeColor: '#F59E0B',
  },
  [SETTING_STATUS.LAUNCH_GATED]: {
    shortLabel: 'Launch Ready',
    badgeColor: '#94A3B8',
  },
};

// Global Trade + All Indian States & Regional Languages
export const GLOBAL_AND_INDIAN_LANGUAGES = [
  // Core & Global Trade Languages
  'English',
  'हिन्दी',
  'Hinglish',
  'العربية (Arabic)',
  '中文 (Chinese)',
  'Français (French)',
  'Español (Spanish)',
  'Português (Portuguese)',
  'Deutsch (German)',
  'Bahasa Indonesia / Malay',
  'Tiếng Việt (Vietnamese)',
  'Русский (Russian)',
  '日本語 (Japanese)',
  '한국어 (Korean)',
  'Türkçe (Turkish)',
  'فارسی (Persian)',

  // Indian States & Union Territories Languages / Dialects
  'অসমীয়া (Assamese - Assam)',
  'বাংলা (Bengali - West Bengal / Tripura)',
  'Bodo / बर’ (Bodo - Assam)',
  'छत्तीसगढ़ी (Chhattisgarhi - Chhattisgarh)',
  'डोगरी (Dogri - Jammu & Kashmir)',
  'ગુજરાતી (Gujarati - Gujarat / Dadra & Nagar Haveli and Daman & Diu)',
  'कन्नड़ / ಕನ್ನಡ (Kannada - Karnataka)',
  'कश्मीरी (Kashmiri - Jammu & Kashmir)',
  'कोंकणी (Konkani - Goa)',
  'मैथिली (Maithili - Bihar / Jharkhand)',
  'മലയാളം (Malayalam - Kerala / Lakshadweep)',
  'मणिपुरी / मीतेइलॉन (Manipuri - Manipur)',
  'मराठी (Marathi - Maharashtra)',
  'Mizo (Mizo - Mizoram)',
  'नेपाली (Nepali - Sikkim / Darjeeling)',
  'ଓଡ଼ିଆ (Odia - Odisha)',
  'ਪੰਜਾਬੀ (Punjabi - Punjab / Chandigarh)',
  'राजस्थानी (Rajasthani - Rajasthan)',
  'संस्कृत (Sanskrit)',
  'संथाली (Santali - Jharkhand / Odisha / Bengal)',
  'सिंधी (Sindhi)',
  'தமிழ் (Tamil - Tamil Nadu / Puducherry)',
  'తెలుగు (Telugu - Andhra Pradesh / Telangana)',
  'भोजपुरी (Bhojpuri - UP / Bihar)',
  'अवधी / बुंदेली (Awadhi / Bundeli - UP / MP)',
];

// Map selected display language -> translation / locale code for Home Feed & Trade Translation
export const LANGUAGE_TO_CODE = {
  'Same as App': 'auto',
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
  'Türkçe (Turkish)': 'tr',
  'فارسی (Persian)': 'fa',
  'অসমীয়া (Assamese - Assam)': 'as',
  'বাংলা (Bengali - West Bengal / Tripura)': 'bn',
  'Bodo / बर’ (Bodo - Assam)': 'brx',
  'छत्तीसगढ़ी (Chhattisgarhi - Chhattisgarh)': 'hne',
  'डोगरी (Dogri - Jammu & Kashmir)': 'doi',
  'ગુજરાતી (Gujarati - Gujarat / Dadra & Nagar Haveli and Daman & Diu)': 'gu',
  'कन्नड़ / ಕನ್ನಡ (Kannada - Karnataka)': 'kn',
  'कश्मीरी (Kashmiri - Jammu & Kashmir)': 'ks',
  'कोंकणी (Konkani - Goa)': 'gom',
  'मैथिली (Maithili - Bihar / Jharkhand)': 'mai',
  'മലയാളം (Malayalam - Kerala / Lakshadweep)': 'ml',
  'मणिपुरी / मीतेइलॉन (Manipuri - Manipur)': 'mni-Mtei',
  'मराठी (Marathi - Maharashtra)': 'mr',
  'Mizo (Mizo - Mizoram)': 'lus',
  'नेपाली (Nepali - Sikkim / Darjeeling)': 'ne',
  'ଓଡ଼ିଆ (Odia - Odisha)': 'or',
  'ਪੰਜਾਬੀ (Punjabi - Punjab / Chandigarh)': 'pa',
  'राजस्थानी (Rajasthani - Rajasthan)': 'hi',
  'संस्कृत (Sanskrit)': 'sa',
  'संथाली (Santali - Jharkhand / Odisha / Bengal)': 'sat',
  'सिंधी (Sindhi)': 'sd',
  'தமிழ் (Tamil - Tamil Nadu / Puducherry)': 'ta',
  'తెలుగు (Telugu - Andhra Pradesh / Telangana)': 'te',
  'भोजपुरी (Bhojpuri - UP / Bihar)': 'bho',
  'अवधी / बुंदेली (Awadhi / Bundeli - UP / MP)': 'hi',
};

export function resolveLanguageCode(languageLabel, fallbackAppLang = 'English') {
  if (!languageLabel || languageLabel === 'Same as App') {
    const appCode = LANGUAGE_TO_CODE[fallbackAppLang];
    return appCode && appCode !== 'auto' ? appCode : 'hi';
  }
  return LANGUAGE_TO_CODE[languageLabel] || 'en';
}

const CONTENT_LANGUAGE_OPTIONS = [
  'Same as App',
  ...GLOBAL_AND_INDIAN_LANGUAGES,
];

export const SETTINGS_CATEGORIES = [
  {
    id: 'appearance_display',
    number: '01',
    title: 'Appearance & Display',
    subtitle: 'Theme, global & Indian state languages, currency, date/time & density',
    scope: 'App',
    groups: [
      {
        id: 'theme_lang',
        title: 'Theme & Language',
        settings: [
          {
            id: 'themeMode',
            title: 'Theme Mode',
            subtitle: 'Switch between System, Dark, or Light theme',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'System',
            options: ['System', 'Dark', 'Light'],
            keywords: ['theme', 'dark', 'light', 'system', 'appearance', 'mode'],
          },
          {
            id: 'appLanguage',
            title: 'App Language (Global & Indian States)',
            subtitle: 'Choose preferred language across global trade & all Indian states',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'English',
            options: GLOBAL_AND_INDIAN_LANGUAGES,
            keywords: [
              'language',
              'hindi',
              'english',
              'hinglish',
              'arabic',
              'chinese',
              'french',
              'spanish',
              'bengali',
              'marathi',
              'gujarati',
              'tamil',
              'telugu',
              'kannada',
              'malayalam',
              'punjabi',
              'odia',
              'assamese',
              'chhattisgarhi',
              'bhojpuri',
              'rajasthani',
              'konkani',
              'nepali',
              'kashmiri',
              'dogri',
              'manipuri',
              'maithili',
              'santali',
              'mizo',
              'bodo',
            ],
          },
          {
            id: 'contentLanguage',
            title: 'Home Feed & Post Translate Language',
            subtitle: 'Default target language when tapping Translate on Feed posts & news',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Same as App',
            options: CONTENT_LANGUAGE_OPTIONS,
            keywords: [
              'translate',
              'translation',
              'feed language',
              'post language',
              'auto translate',
              'hindi',
              'arabic',
              'tamil',
              'telugu',
              'marathi',
              'bengali',
              'gujarati',
            ],
          },
          {
            id: 'currencyDisplay',
            title: 'Currency Display',
            subtitle: 'Default currency format for trade quotes and rates',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'INR / USD',
            options: ['INR / USD', 'USD Only', 'INR Only', 'EUR / USD'],
            keywords: ['currency', 'inr', 'usd', 'eur', 'rate', 'fx'],
          },
        ],
      },
      {
        id: 'formats_accessibility',
        title: 'Formats & Comfort',
        settings: [
          {
            id: 'dateFormat',
            title: 'Date Format',
            subtitle: 'Preferred date format for trade records and schedules',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: 'DD MMM YYYY',
            options: ['DD MMM YYYY', 'DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'],
            keywords: ['date', 'format', 'calendar', 'dd/mm/yyyy'],
          },
          {
            id: 'timeFormat',
            title: 'Time Format',
            subtitle: '12-hour or 24-hour clock display',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: '12-hour (AM/PM)',
            options: ['12-hour (AM/PM)', '24-hour'],
            keywords: ['time', 'clock', '12-hour', '24-hour'],
          },
          {
            id: 'fontScale',
            title: 'Text Size Comfort',
            subtitle: 'Adjust readability scale for dense trade listings',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: 'Standard',
            options: ['Compact', 'Standard', 'Large'],
            keywords: ['font', 'text size', 'accessibility', 'readability'],
          },
          {
            id: 'reducedMotion',
            title: 'Reduced Motion',
            subtitle: 'Minimize non-essential transitions and animations',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: false,
            keywords: ['motion', 'animation', 'reduced', 'accessibility'],
          },
        ],
      },
    ],
  },
  {
    id: 'trade_preferences',
    number: '02',
    title: 'Trade & Business Preferences',
    subtitle: 'Active trade side, incoterms & default trade corridors',
    scope: 'Trade',
    groups: [
      {
        id: 'role_side',
        title: 'Trade Direction & Terms',
        settings: [
          {
            id: 'tradeDirection',
            title: 'Active Trade Side',
            subtitle: 'Select whether you primarily sell, buy, or both',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Both (Buy & Sell)',
            options: ['Both (Buy & Sell)', 'Sell / Export Focus', 'Buy / Import Focus'],
            keywords: ['buy', 'sell', 'import', 'export', 'trade side'],
          },
          {
            id: 'defaultIncoterms',
            title: 'Preferred Incoterms',
            subtitle: 'Default delivery terms for trade quotes and enquiries',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'FOB',
            options: ['FOB', 'CIF', 'CFR', 'EXW', 'DDP'],
            keywords: ['incoterms', 'fob', 'cif', 'cfr', 'exw', 'ddp'],
          },
          {
            id: 'unitSystem',
            title: 'Weight & Quantity Unit',
            subtitle: 'Default unit for bulk commodity quantities',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Metric Tons (MT)',
            options: ['Metric Tons (MT)', 'Quintals (Qtl)', 'Kilograms (Kg)', 'Containers (TEU)'],
            keywords: ['unit', 'mt', 'metric tons', 'quintal', 'kg', 'container'],
          },
        ],
      },
      {
        id: 'corridors_defaults',
        title: 'Corridors & Workspace Defaults',
        settings: [
          {
            id: 'focusCorridors',
            title: 'Focus Trade Corridors',
            subtitle: 'Configure target export/import corridors (e.g. India -> Gulf, SEA, Africa)',
            type: SETTING_CONTROL_TYPE.ACTION,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: 'Configure',
            actionKey: 'edit_focus_corridors',
            keywords: ['corridor', 'route', 'country', 'gulf', 'africa', 'sea'],
          },
          {
            id: 'priorityHsn',
            title: 'Priority HSN Commodities',
            subtitle: 'Configure tracked HSN codes (e.g. 1006 Rice, 1005 Maize, 0908 Spices)',
            type: SETTING_CONTROL_TYPE.ACTION,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: 'Configure',
            actionKey: 'edit_focus_hsn',
            keywords: ['hsn', 'commodity', 'rice', 'maize', 'spices', 'code'],
          },
          {
            id: 'defaultPorts',
            title: 'Preferred Ports / ICDs',
            subtitle: 'Set default loading or discharge ports (e.g. JNPT, Mundra, Vizag)',
            type: SETTING_CONTROL_TYPE.ACTION,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: 'Configure',
            actionKey: 'edit_default_ports',
            keywords: ['port', 'jnpt', 'mundra', 'vizag', 'icd', 'shipping'],
          },
          {
            id: 'landingScreen',
            title: 'Default Landing View',
            subtitle: 'Preferred starting workspace view when opening the app',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: 'Trade Feed',
            options: ['Trade Feed', 'Setu Desk', 'Market Radar'],
            keywords: ['landing', 'home', 'start screen', 'feed', 'desk'],
          },
        ],
      },
    ],
  },
  {
    id: 'market_intelligence',
    number: '03',
    title: 'Market Intelligence & Feed',
    subtitle: 'Feed tuning, price & FX display, and saved trade searches',
    scope: 'Feed',
    groups: [
      {
        id: 'feed_tuning',
        title: 'Feed & Market Tuning',
        settings: [
          {
            id: 'feedPersonalization',
            title: 'Tailor Feed to My Trade Profile',
            subtitle: 'Prioritize posts matching your role, commodities, and corridors',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: true,
            keywords: ['feed', 'personalize', 'recommendations', 'trade profile'],
          },
          {
            id: 'showFxTicker',
            title: 'Show Live FX Reference',
            subtitle: 'Display reference exchange rate context where applicable',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: true,
            keywords: ['fx', 'usd', 'inr', 'exchange rate', 'ticker'],
          },
          {
            id: 'priceAlertSensitivity',
            title: 'Market Price & Policy Alert Level',
            subtitle: 'Choose alert frequency for commodity & regulatory shifts',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Important Only',
            options: ['Important Only', 'All Updates', 'Critical Policy Only'],
            keywords: ['price alert', 'market', 'dgft', 'policy', 'alert level'],
          },
          {
            id: 'savedSearchesAction',
            title: 'Saved Searches & Watchlists',
            subtitle: 'Manage saved trade filters and watched commodity alerts',
            type: SETTING_CONTROL_TYPE.ACTION,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: 'View',
            actionKey: 'open_saved_searches',
            keywords: ['saved search', 'watchlist', 'filter', 'bookmarks'],
          },
        ],
      },
    ],
  },
  {
    id: 'notifications_ai',
    number: '04',
    title: 'Notifications & SETU AI',
    subtitle: 'Alert channels, quiet hours, and SETU AI Co-Pilot behavior',
    scope: 'Alerts & AI',
    groups: [
      {
        id: 'alerts_channels',
        title: 'Notifications & Radar',
        settings: [
          {
            id: 'pushEnquiries',
            title: 'Trade Enquiries & Responses',
            subtitle: 'Alerts for buyer/seller enquiries and quote replies',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: true,
            keywords: ['notifications', 'enquiry', 'quote', 'alerts', 'push'],
          },
          {
            id: 'pushMessages',
            title: 'Setu Desk Messages',
            subtitle: 'Alerts for direct trade and logistics messages',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: true,
            keywords: ['messages', 'chat', 'setu desk', 'notifications'],
          },
          {
            id: 'quietHours',
            title: 'Quiet Hours',
            subtitle: 'Reduce non-urgent alert noise during off-hours',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Off',
            options: ['Off', '22:00 – 07:00', '23:00 – 06:30'],
            keywords: ['quiet hours', 'do not disturb', 'dnd', 'night', 'mute'],
          },
          {
            id: 'openNotificationsCenter',
            title: 'Open Notifications & HSN Radar Settings',
            subtitle: 'Configure HSN codes, countries, and siren alerts in Notifications',
            type: SETTING_CONTROL_TYPE.ACTION,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Open',
            actionKey: 'open_notifications_screen',
            keywords: ['notification center', 'hsn radar', 'siren', 'bell'],
          },
        ],
      },
      {
        id: 'ai_copilot_prefs',
        title: 'SETU AI Co-Pilot',
        settings: [
          {
            id: 'aiContextAwareness',
            title: 'Screen & Trade Context Awareness',
            subtitle: 'Allow SETU AI to read active screen context when assisting',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: true,
            keywords: ['ai', 'setu ai', 'context', 'copilot', 'assistant'],
          },
          {
            id: 'aiDraftTone',
            title: 'AI Drafting Tone',
            subtitle: 'Default tone for trade replies, enquiries, and summaries',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Professional Trade',
            options: ['Professional Trade', 'Concise & Direct', 'Detailed & Formal'],
            keywords: ['ai tone', 'drafting', 'writing style', 'copilot'],
          },
          {
            id: 'openAiCopilotAction',
            title: 'Launch SETU AI Co-Pilot',
            subtitle: 'Open the AI trade assistant workspace',
            type: SETTING_CONTROL_TYPE.ACTION,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Open',
            actionKey: 'open_ai_copilot',
            keywords: ['launch ai', 'copilot', 'setu ai'],
          },
        ],
      },
    ],
  },
  {
    id: 'privacy_security',
    number: '05',
    title: 'Privacy, Visibility & Security',
    subtitle: 'Profile visibility, direct contact rules, sessions & account protection',
    scope: 'Security',
    groups: [
      {
        id: 'visibility_reach',
        title: 'Profile & Connect Visibility',
        settings: [
          {
            id: 'profileVisibility',
            title: 'Business Profile Visibility',
            subtitle: 'Control who can view your business profile details',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Verified Trade Network',
            options: ['Verified Trade Network', 'All Trade SETUU Members', 'Connections Only'],
            keywords: ['privacy', 'visibility', 'profile', 'who can see'],
          },
          {
            id: 'directEnquiryPermission',
            title: 'Who Can Send Direct Trade Enquiries',
            subtitle: 'Control incoming trade messages and quote requests',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Verified Traders Only',
            options: ['Verified Traders Only', 'Everyone on Trade SETUU', 'Approved Contacts Only'],
            keywords: ['enquiry', 'messages', 'privacy', 'who can message', 'connect'],
          },
          {
            id: 'showOnlineStatus',
            title: 'Show Active Status',
            subtitle: 'Let trade contacts see when you are active',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: true,
            keywords: ['online status', 'active status', 'presence', 'last seen'],
          },
        ],
      },
      {
        id: 'account_security',
        title: 'Login & Session Security',
        settings: [
          {
            id: 'twoFactorAuth',
            title: 'Two-Factor Verification (2FA)',
            subtitle: 'Extra verification step for sensitive account actions',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.LAUNCH_GATED,
            defaultValue: false,
            keywords: ['2fa', 'two factor', 'otp', 'security', 'verification'],
          },
          {
            id: 'biometricAppLock',
            title: 'Device Biometric / Passkey Lock',
            subtitle: 'Require device authentication when reopening Trade SETUU',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.LAUNCH_GATED,
            defaultValue: false,
            keywords: ['biometric', 'fingerprint', 'faceid', 'passkey', 'lock'],
          },
          {
            id: 'activeSessionsAction',
            title: 'Active Sessions & Devices',
            subtitle: 'Review active sign-in sessions on your account',
            type: SETTING_CONTROL_TYPE.ACTION,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: '1 Active',
            actionKey: 'manage_sessions',
            keywords: ['sessions', 'devices', 'logged in', 'security'],
          },
        ],
      },
    ],
  },
  {
    id: 'documents_compliance',
    number: '06',
    title: 'Documents & Trade Compliance',
    subtitle: 'Document sharing rules, watermarks, and trade compliance readiness',
    scope: 'Compliance',
    groups: [
      {
        id: 'doc_controls',
        title: 'Trade Document Controls',
        settings: [
          {
            id: 'docDefaultAccess',
            title: 'Default Document Sharing Mode',
            subtitle: 'Default permission level when sharing commercial documents',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: 'View Only (Protected)',
            options: ['View Only (Protected)', 'Watermarked Download', 'Verified Counterparty Only'],
            keywords: ['document', 'pdf', 'share', 'view only', 'compliance', 'iec', 'gst'],
          },
          {
            id: 'docWatermark',
            title: 'Auto-Watermark Shared Documents',
            subtitle: 'Stamp viewer/trade reference on shared trade files',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: true,
            keywords: ['watermark', 'document', 'protection', 'leak prevention'],
          },
          {
            id: 'complianceChecklistNote',
            title: 'IEC, GST, FSSAI / APEDA & Lab Docs',
            subtitle: 'Keep trade certificates and quality reports accurate before contracting',
            type: SETTING_CONTROL_TYPE.INFO,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Advisory',
            keywords: ['iec', 'gst', 'apeda', 'fssai', 'compliance', 'certificate'],
          },
        ],
      },
    ],
  },
  {
    id: 'payments_escrow',
    number: '07',
    title: 'Payments, Vault & Escrow',
    subtitle: 'Settlement preferences, Setuu Vault, and Escrow readiness status',
    scope: 'Finance',
    groups: [
      {
        id: 'settlement_escrow',
        title: 'Settlement & Escrow Controls',
        settings: [
          {
            id: 'preferredSettlementMode',
            title: 'Preferred Settlement Method',
            subtitle: 'Preferred commercial settlement channel for trade deals',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: 'Escrow Milestone',
            options: ['Escrow Milestone', 'Bank Transfer / TT', 'Letter of Credit (LC)', 'Advance + Balance'],
            keywords: ['payment', 'escrow', 'settlement', 'lc', 'bank', 'tt'],
          },
          {
            id: 'escrowGatewayStatus',
            title: 'Razorpay & Escrow Live Settlement',
            subtitle: 'Live payment & escrow fund settlement activates at public launch',
            type: SETTING_CONTROL_TYPE.INFO,
            status: SETTING_STATUS.LAUNCH_GATED,
            defaultValue: 'Launch Phase',
            keywords: ['escrow', 'razorpay', 'payment gateway', 'payout', 'vault'],
          },
          {
            id: 'escrowTermsAck',
            title: 'Escrow & Dispute Rules Acknowledgment',
            subtitle: 'Confirm review of milestone release and dispute terms before live escrow',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.LAUNCH_GATED,
            defaultValue: false,
            keywords: ['escrow terms', 'dispute', 'milestone', 'compliance'],
          },
        ],
      },
    ],
  },
  {
    id: 'app_management',
    number: '08',
    title: 'App & Data Management',
    subtitle: 'Local preference storage, cache hygiene, and reset controls',
    scope: 'Storage',
    groups: [
      {
        id: 'storage_reset',
        title: 'Storage & Preferences',
        settings: [
          {
            id: 'localStorageNote',
            title: 'Local Preferences Storage',
            subtitle: 'Non-sensitive UI & trade preferences are stored locally on device',
            type: SETTING_CONTROL_TYPE.INFO,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Local JSON',
            keywords: ['storage', 'cache', 'local', 'preferences', 'data'],
          },
          {
            id: 'resetAllSettingsAction',
            title: 'Reset All Preferences to Default',
            subtitle: 'Restore all saved settings back to default values',
            type: SETTING_CONTROL_TYPE.ACTION,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Reset',
            actionKey: 'reset_all_settings',
            keywords: ['reset', 'default', 'clear preferences', 'restore'],
          },
        ],
      },
    ],
  },
  {
    id: 'legal_support',
    number: '09',
    title: 'Legal, Support & Account',
    subtitle: 'Terms, privacy, trade disclaimers, support, and account actions',
    scope: 'Legal & Help',
    groups: [
      {
        id: 'legal_docs',
        title: 'Legal & Policies',
        settings: [
          {
            id: 'termsOfUseAction',
            title: 'Terms of Use',
            subtitle: 'Platform terms and acceptable trade conduct',
            type: SETTING_CONTROL_TYPE.ACTION,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'View',
            actionKey: 'open_legal_terms',
            keywords: ['terms', 'terms of use', 'agreement', 'legal'],
          },
          {
            id: 'privacyPolicyAction',
            title: 'Privacy Policy & Data Consent',
            subtitle: 'How data is handled, stored, and protected',
            type: SETTING_CONTROL_TYPE.ACTION,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'View',
            actionKey: 'open_legal_privacy',
            keywords: ['privacy', 'privacy policy', 'data consent', 'dpdp', 'gdpr'],
          },
          {
            id: 'tradeDisclaimerAction',
            title: 'Trade, Verification & Escrow Disclaimer',
            subtitle: 'Important due-diligence and Beta platform notices',
            type: SETTING_CONTROL_TYPE.ACTION,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'View',
            actionKey: 'open_legal_disclaimer',
            keywords: ['disclaimer', 'escrow', 'verification', 'due diligence', 'beta'],
          },
        ],
      },
      {
        id: 'support_account_actions',
        title: 'Support & Account Lifecycle',
        settings: [
          {
            id: 'helpSupportAction',
            title: 'Help & Trade Support',
            subtitle: 'Get assistance with verification, trade tools, or app issues',
            type: SETTING_CONTROL_TYPE.ACTION,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Support',
            actionKey: 'open_support',
            keywords: ['help', 'support', 'contact', 'issue', 'assistance'],
          },
          {
            id: 'accountHoldAction',
            title: 'Request Temporary Account Hold',
            subtitle: 'Temporarily pause or freeze account activity',
            type: SETTING_CONTROL_TYPE.ACTION,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: 'Request',
            actionKey: 'request_account_hold',
            keywords: ['freeze', 'hold', 'pause account', 'security hold'],
          },
          {
            id: 'accountCloseAction',
            title: 'Request Account Closure & Data Deletion',
            subtitle: 'Submit account closure request subject to trade/legal obligations',
            type: SETTING_CONTROL_TYPE.ACTION,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: 'Request',
            actionKey: 'request_account_deletion',
            keywords: ['delete account', 'close account', 'data deletion'],
          },
        ],
      },
    ],
  },
];

export function buildDefaultSettingsMap() {
  const map = {};
  for (const cat of SETTINGS_CATEGORIES) {
    for (const grp of cat.groups || []) {
      for (const item of grp.settings || []) {
        if (item.type === SETTING_CONTROL_TYPE.SWITCH) {
          map[item.id] = Boolean(item.defaultValue);
        } else if (item.type === SETTING_CONTROL_TYPE.OPTIONS) {
          map[item.id] = item.defaultValue;
        }
      }
    }
  }
  return map;
}

export function searchSettingsCatalog(rawQuery = '') {
  const q = String(rawQuery || '').trim().toLowerCase();
  if (!q) return [];

  const results = [];
  for (const cat of SETTINGS_CATEGORIES) {
    for (const grp of cat.groups || []) {
      for (const item of grp.settings || []) {
        const hay = [
          item.title,
          item.subtitle,
          grp.title,
          cat.title,
          ...(item.keywords || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        if (hay.includes(q)) {
          results.push({
            ...item,
            categoryId: cat.id,
            categoryNumber: cat.number,
            categoryTitle: cat.title,
            groupTitle: grp.title,
          });
        }
      }
    }
  }
  return results;
}
