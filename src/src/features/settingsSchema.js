// src/features/settings/settingsSchema.js
// Single source of truth for Trade SETUU Account Control Center (9 Categories)

export const SCHEMA_VERSION = 1;

/**
 * Setting operational status levels:
 * - 'active': Works and saves now in Beta (local/app/existing module behavior)
 * - 'ui_only': UI, rules & preferences present; full backend/engine integration pending
 * - 'launch_gated': Preview/controls shown; activates with live server/banking/payment launch
 */
export const SETTING_STATUS = {
  ACTIVE: 'active',
  UI_ONLY: 'ui_only',
  LAUNCH_GATED: 'launch_gated',
};

export const STATUS_META = {
  [SETTING_STATUS.ACTIVE]: {
    key: SETTING_STATUS.ACTIVE,
    label: 'Active in Beta',
    shortLabel: 'Active',
    badgeColor: '#20BFAE',
    description: 'Works now and saves your preference in Beta.',
  },
  [SETTING_STATUS.UI_ONLY]: {
    key: SETTING_STATUS.UI_ONLY,
    label: 'UI & Rules Ready · Backend Pending',
    shortLabel: 'UI Ready',
    badgeColor: '#F59E0B',
    description: 'Preference & rule structure is ready; backend enforcement connects in next phase.',
  },
  [SETTING_STATUS.LAUNCH_GATED]: {
    key: SETTING_STATUS.LAUNCH_GATED,
    label: 'Activates at Live Launch',
    shortLabel: 'Launch Ready',
    badgeColor: '#60A5FA',
    description: 'Previewed in Beta; activates when live server, banking, or payment rails go live.',
  },
};

export const SETTING_CONTROL_TYPE = {
  OPTIONS: 'options',     // Opens compact popup with all choices visible at once
  SWITCH: 'switch',       // Boolean toggle
  ACTION: 'action',       // Triggers navigation, modal, or confirmation alert
  INFO: 'info',           // Read-only status/rule row
};

export const SETTINGS_CATEGORIES = [
  {
    id: 'appearance_language',
    number: '01',
    title: 'Appearance & Language',
    subtitle: 'Theme, language, formats, accessibility & layout',
    scope: 'Personal',
    keywords: ['theme', 'dark', 'light', 'system', 'language', 'hindi', 'hinglish', 'english', 'date', 'time', 'currency', 'timezone', 'font', 'accessibility', 'animation', 'home', 'feed'],
    groups: [
      {
        id: 'display_language',
        title: 'Theme, Language & Regional Formats',
        settings: [
          {
            id: 'themeMode',
            categoryId: 'appearance_language',
            title: 'Theme Mode',
            subtitle: 'System follows device theme; Dark or Light overrides manually',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            options: ['System', 'Dark', 'Light'],
            defaultValue: 'System',
            keywords: ['theme', 'dark mode', 'light mode', 'system', 'appearance'],
          },
          {
            id: 'appLanguage',
            categoryId: 'appearance_language',
            title: 'App & Interface Language',
            subtitle: 'Language used for menus, buttons, and navigation labels',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            options: ['English', 'हिन्दी', 'Hinglish'],
            defaultValue: 'English',
            keywords: ['language', 'bhasha', 'hindi', 'hinglish', 'english', 'locale'],
          },
          {
            id: 'contentLanguage',
            categoryId: 'appearance_language',
            title: 'Preferred Trade Feed Language',
            subtitle: 'Preferred language for trade posts, briefs, and summaries',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.UI_ONLY,
            options: ['English', 'हिन्दी', 'Hinglish', 'Same as App'],
            defaultValue: 'Same as App',
            keywords: ['content language', 'feed language', 'translation', 'summary'],
          },
          {
            id: 'dateTimeFormat',
            categoryId: 'appearance_language',
            title: 'Date & Time Format',
            subtitle: 'Display format for timestamps, schedules, and shipments',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.UI_ONLY,
            options: ['DD/MM/YYYY · 24h', 'DD MMM YYYY · 12h', 'YYYY-MM-DD · 24h'],
            defaultValue: 'DD MMM YYYY · 12h',
            keywords: ['date', 'time', 'format', 'clock', 'timestamp'],
          },
          {
            id: 'currencyDisplay',
            categoryId: 'appearance_language',
            title: 'Display Currency',
            subtitle: 'Preferred currency format for indicative rates and quotes',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            options: ['INR / USD', 'INR Only', 'USD Only', 'EUR / USD'],
            defaultValue: 'INR / USD',
            keywords: ['currency', 'inr', 'usd', 'eur', 'rate', 'forex'],
          },
          {
            id: 'timeZoneMode',
            categoryId: 'appearance_language',
            title: 'Time Zone Reference',
            subtitle: 'Show times in local zone or IST/UTC trade reference',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.UI_ONLY,
            options: ['Device Local', 'IST (UTC+05:30)', 'UTC'],
            defaultValue: 'Device Local',
            keywords: ['timezone', 'time zone', 'ist', 'utc', 'global time'],
          },
        ],
      },
      {
        id: 'accessibility_layout',
        title: 'Accessibility & Workspace Layout',
        settings: [
          {
            id: 'fontScale',
            categoryId: 'appearance_language',
            title: 'Text & Readability Scale',
            subtitle: 'Adjust text comfort level across trade screens',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.UI_ONLY,
            options: ['Standard', 'Large', 'Extra Large'],
            defaultValue: 'Standard',
            keywords: ['font', 'text size', 'accessibility', 'readability', 'zoom'],
          },
          {
            id: 'reducedMotion',
            categoryId: 'appearance_language',
            title: 'Reduce Motion & Transitions',
            subtitle: 'Minimize animations for smoother or calmer transitions',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: false,
            keywords: ['animation', 'motion', 'reduced motion', 'smooth'],
          },
          {
            id: 'landingScreen',
            categoryId: 'appearance_language',
            title: 'Default Landing View',
            subtitle: 'Primary workspace opened after sign-in',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.UI_ONLY,
            options: ['Trade Feed', 'Setu Desk', 'Market Radar'],
            defaultValue: 'Trade Feed',
            keywords: ['landing', 'home', 'start screen', 'trade feed', 'setu desk'],
          },
        ],
      },
    ],
  },

  {
    id: 'trade_preferences',
    number: '02',
    title: 'Trade Preferences',
    subtitle: 'Role, markets, HSN/commodities, Incoterms & shipment defaults',
    scope: 'Business',
    keywords: ['trade', 'exporter', 'importer', 'incoterms', 'cif', 'fob', 'port', 'shipment', 'hsn', 'commodity', 'packaging', 'rfq', 'payment terms', 'corridor'],
    groups: [
      {
        id: 'business_role_scope',
        title: 'Role, Markets & Commodities',
        settings: [
          {
            id: 'businessRole',
            categoryId: 'trade_preferences',
            title: 'Primary Trade Role',
            subtitle: 'Your core business role on Trade SETUU',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            options: ['Exporter', 'Importer', 'Merchant Trader', 'Manufacturer', 'Logistics / Service'],
            defaultValue: 'Exporter',
            keywords: ['role', 'exporter', 'importer', 'trader', 'manufacturer', 'account type'],
          },
          {
            id: 'marketScope',
            categoryId: 'trade_preferences',
            title: 'Primary Market Focus',
            subtitle: 'Default trade orientation across cross-border and domestic',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            options: ['International (Export/Import)', 'Both Domestic & Global', 'Domestic B2B'],
            defaultValue: 'International (Export/Import)',
            keywords: ['market', 'export', 'import', 'domestic', 'international', 'global'],
          },
          {
            id: 'focusCorridors',
            categoryId: 'trade_preferences',
            title: 'Target Countries / Regions',
            subtitle: 'Comma-separated countries or regions (e.g. UAE, Senegal, Gambia, China)',
            type: SETTING_CONTROL_TYPE.ACTION,
            actionKey: 'edit_focus_corridors',
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: 'UAE, Senegal, Gambia',
            keywords: ['country', 'countries', 'region', 'corridor', 'uae', 'africa', 'china'],
          },
          {
            id: 'focusHsnCodes',
            categoryId: 'trade_preferences',
            title: 'Priority HSN Codes',
            subtitle: 'Comma-separated HSN codes for trade & radar matching (e.g. 1006, 100590)',
            type: SETTING_CONTROL_TYPE.ACTION,
            actionKey: 'edit_focus_hsn',
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: '1006, 100590',
            keywords: ['hsn', 'hs code', 'commodity', 'product', 'rice', 'maize', 'spices'],
          },
        ],
      },
      {
        id: 'shipment_contract_defaults',
        title: 'Shipment, Incoterms & Quote Defaults',
        settings: [
          {
            id: 'defaultIncoterm',
            categoryId: 'trade_preferences',
            title: 'Default Incoterms',
            subtitle: 'Default trade term for drafts & enquiries (never alters signed contracts)',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.UI_ONLY,
            options: ['CIF', 'FOB', 'CFR', 'EXW', 'DDP'],
            defaultValue: 'CIF',
            keywords: ['incoterms', 'cif', 'fob', 'cfr', 'exw', 'ddp', 'trade terms'],
          },
          {
            id: 'shipmentMode',
            categoryId: 'trade_preferences',
            title: 'Preferred Shipment Mode',
            subtitle: 'Primary transport mode for cargo movement',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.UI_ONLY,
            options: ['Ocean / Container', 'Road / Bulk Freight', 'Rail', 'Air Cargo'],
            defaultValue: 'Ocean / Container',
            keywords: ['shipment', 'ocean', 'sea', 'road', 'rail', 'air', 'freight', 'logistics'],
          },
          {
            id: 'defaultPorts',
            categoryId: 'trade_preferences',
            title: 'Default Loading / Destination Ports',
            subtitle: 'Preferred origin and destination ports or hubs',
            type: SETTING_CONTROL_TYPE.ACTION,
            actionKey: 'edit_default_ports',
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: 'JNPT (Nhava Sheva) → Jebel Ali / Dakar',
            keywords: ['port', 'loading port', 'destination port', 'jnpt', 'jebel ali', 'dakar'],
          },
          {
            id: 'defaultPackagingUnit',
            categoryId: 'trade_preferences',
            title: 'Preferred Packaging & Quantity Unit',
            subtitle: 'Standard bag/pack and weight/volume unit for quotes',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.UI_ONLY,
            options: ['50 kg Bags · Metric Ton (MT)', '25 kg Bags · Metric Ton (MT)', 'Bulk / Container · MT', 'Custom Pack · Kg'],
            defaultValue: '50 kg Bags · Metric Ton (MT)',
            keywords: ['packaging', 'bags', '50kg', 'metric ton', 'mt', 'quantity', 'unit'],
          },
          {
            id: 'defaultPaymentTerms',
            categoryId: 'trade_preferences',
            title: 'Preferred Payment Terms',
            subtitle: 'Standard settlement preference for initial enquiries',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.UI_ONLY,
            options: ['LC at Sight', 'TT / Advance + Balance', 'Escrow Milestone', 'Negotiable'],
            defaultValue: 'TT / Advance + Balance',
            keywords: ['payment terms', 'lc', 'tt', 'escrow', 'advance', 'quotation', 'rfq'],
          },
          {
            id: 'contractGuardNote',
            categoryId: 'trade_preferences',
            title: 'Contract Non-Override Rule',
            subtitle: 'Default preferences guide new drafts only and never modify agreed deals or contracts.',
            type: SETTING_CONTROL_TYPE.INFO,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Protected',
            keywords: ['contract', 'deal', 'terms', 'override', 'rfq', 'quotation'],
          },
        ],
      },
    ],
  },

  {
    id: 'market_intelligence',
    number: '03',
    title: 'Global Market Intelligence',
    subtitle: 'HSN radar, price alerts, corridors, feed ranking & sources',
    scope: 'Business',
    keywords: ['market', 'radar', 'hsn', 'price', 'alert', 'mandi', 'country', 'feed', 'algorithm', 'watchlist', 'saved search', 'source'],
    groups: [
      {
        id: 'radar_signals',
        title: 'HSN Radar & Market Signals',
        settings: [
          {
            id: 'marketAlertsEnabled',
            categoryId: 'market_intelligence',
            title: 'Market & Commodity Alerts',
            subtitle: 'Alerts on price movements and tracked HSN/corridor updates',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: true,
            keywords: ['market alert', 'commodity', 'price alert', 'rate'],
          },
          {
            id: 'alertSensitivity',
            categoryId: 'market_intelligence',
            title: 'Market Alert Sensitivity',
            subtitle: 'Choose between major shifts only or broader market updates',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            options: ['Significant Changes Only', 'All Market Updates'],
            defaultValue: 'Significant Changes Only',
            keywords: ['sensitivity', 'frequency', 'price movement', 'threshold'],
          },
          {
            id: 'corridorAlertsEnabled',
            categoryId: 'market_intelligence',
            title: 'Corridor & Freight Updates',
            subtitle: 'Route, port, and freight movement signals on active corridors',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: true,
            keywords: ['corridor', 'freight', 'route', 'port', 'transit'],
          },
          {
            id: 'mandiLiveUpdates',
            categoryId: 'market_intelligence',
            title: 'Mandi & Origin Rate Updates',
            subtitle: 'Domestic origin/mandi price indications for tracked commodities',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: true,
            keywords: ['mandi', 'origin', 'rate', 'spot price', 'agriculture'],
          },
          {
            id: 'marketDigestCadence',
            categoryId: 'market_intelligence',
            title: 'Market Digest Frequency',
            subtitle: 'How often grouped market summaries are compiled',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.UI_ONLY,
            options: ['Real-Time + Daily Digest', 'Daily Digest Only', 'Weekly Summary'],
            defaultValue: 'Real-Time + Daily Digest',
            keywords: ['digest', 'frequency', 'daily', 'weekly', 'summary'],
          },
        ],
      },
      {
        id: 'feed_personalization',
        title: 'Feed Personalization & Watchlists',
        settings: [
          {
            id: 'feedPersonalization',
            categoryId: 'market_intelligence',
            title: 'Interest-Based Feed Ranking',
            subtitle: 'Prioritize posts matching your HSN/country watchlist and trade activity',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: true,
            keywords: ['feed', 'personalization', 'algorithm', 'ranking', 'relevance', 'recommendation'],
          },
          {
            id: 'manageWatchlistAction',
            categoryId: 'market_intelligence',
            title: 'Open HSN & Country Radar Watchlist',
            subtitle: 'Configure HSN codes, target countries, and radar-only mode',
            type: SETTING_CONTROL_TYPE.ACTION,
            actionKey: 'open_radar_watchlist',
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Configure',
            keywords: ['watchlist', 'hsn', 'country', 'radar', 'filter'],
          },
          {
            id: 'savedSearchesInfo',
            categoryId: 'market_intelligence',
            title: 'Saved Searches & Data Sources',
            subtitle: 'Manage saved trade queries and verified intelligence source preferences',
            type: SETTING_CONTROL_TYPE.ACTION,
            actionKey: 'open_saved_searches',
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: 'View',
            keywords: ['saved search', 'sources', 'data source', 'news'],
          },
        ],
      },
    ],
  },

  {
    id: 'notifications_ai',
    number: '04',
    title: 'Notifications & SETU AI',
    subtitle: 'Alert channels, DGFT/EXIM policy siren & SETU AI permissions',
    scope: 'Personal',
    keywords: ['notification', 'alert', 'siren', 'dgft', 'exim', 'push', 'email', 'quiet hours', 'ai', 'setu ai', 'copilot', 'draft', 'context'],
    groups: [
      {
        id: 'notification_controls',
        title: 'Notifications, Policy Siren & Quiet Hours',
        settings: [
          {
            id: 'openNotificationsCenter',
            categoryId: 'notifications_ai',
            title: 'Open Notifications & Radar Screen',
            subtitle: 'View alerts, filter categories, and edit HSN/country radar',
            type: SETTING_CONTROL_TYPE.ACTION,
            actionKey: 'open_notifications_screen',
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Open',
            keywords: ['notifications', 'alerts', 'inbox', 'unread'],
          },
          {
            id: 'pushEnabled',
            categoryId: 'notifications_ai',
            title: 'Push Notifications',
            subtitle: 'Enable device push alerts for trade activity and updates',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: true,
            keywords: ['push', 'notification', 'device alert'],
          },
          {
            id: 'policySirenAlerts',
            categoryId: 'notifications_ai',
            title: 'DGFT / EXIM Policy Siren Alert',
            subtitle: 'Highlight urgent regulatory, duty, or trade policy announcements',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: true,
            keywords: ['siren', 'dgft', 'exim', 'policy', 'customs', 'regulatory', 'urgent'],
          },
          {
            id: 'quietHoursEnabled',
            categoryId: 'notifications_ai',
            title: 'Quiet Hours',
            subtitle: 'Mute non-urgent alerts during chosen hours',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: true,
            keywords: ['quiet hours', 'dnd', 'do not disturb', 'mute', 'night'],
          },
          {
            id: 'quietWindow',
            categoryId: 'notifications_ai',
            title: 'Quiet Hours Schedule',
            subtitle: 'Select quiet window for non-urgent notifications',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            options: ['10:00 PM – 07:00 AM', '11:00 PM – 06:30 AM', '09:30 PM – 07:30 AM'],
            defaultValue: '10:00 PM – 07:00 AM',
            keywords: ['quiet window', 'schedule', 'time', 'mute hours'],
          },
          {
            id: 'channelMatrixInfo',
            categoryId: 'notifications_ai',
            title: 'RFQ, Deal, Document & Escrow Alert Channels',
            subtitle: 'Per-event Push / Email / In-App channel matrix expands with live event feeds',
            type: SETTING_CONTROL_TYPE.INFO,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: 'In-App Ready',
            keywords: ['rfq', 'email', 'in-app', 'escrow alert', 'shipment alert', 'document alert'],
          },
        ],
      },
      {
        id: 'setu_ai_permissions',
        title: 'SETU AI Permissions & Assistance',
        settings: [
          {
            id: 'aiEnabled',
            categoryId: 'notifications_ai',
            title: 'SETU AI Assistance',
            subtitle: 'Enable or pause SETU AI trade assistance across the app',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: true,
            keywords: ['setu ai', 'ai', 'assistant', 'copilot'],
          },
          {
            id: 'aiAskFirstContext',
            categoryId: 'notifications_ai',
            title: 'Ask Before Attaching Screen Context',
            subtitle: 'Request permission before reading active screen or trade item',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: true,
            keywords: ['context', 'permission', 'ask first', 'screen'],
          },
          {
            id: 'aiManualApproval',
            categoryId: 'notifications_ai',
            title: 'Manual Approval Before Sending / Posting',
            subtitle: 'SETU AI never sends messages or publishes posts automatically',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: true,
            keywords: ['approval', 'manual', 'draft', 'auto send'],
          },
          {
            id: 'aiWritingStyle',
            categoryId: 'notifications_ai',
            title: 'SETU AI · Draft Tone',
            subtitle: 'Default tone for trade replies, quotes, and summaries',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            options: ['Professional Trade', 'Short & Direct', 'Detailed Brief'],
            defaultValue: 'Professional Trade',
            keywords: ['tone', 'style', 'draft', 'reply', 'summary'],
          },
          {
            id: 'aiDocAccessPermission',
            categoryId: 'notifications_ai',
            title: 'AI Access to Trade Documents',
            subtitle: 'Explicitly permit AI to inspect selected trade documents (never automatic)',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: false,
            keywords: ['ai document', 'document access', 'private files', 'permission'],
          },
          {
            id: 'aiMessageAccessPermission',
            categoryId: 'notifications_ai',
            title: 'AI Access to Messages & Threads',
            subtitle: 'Explicitly allow AI drafting assistance on selected conversations',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: false,
            keywords: ['ai message', 'chat access', 'threads', 'copilot'],
          },
          {
            id: 'openAiCopilotAction',
            categoryId: 'notifications_ai',
            title: 'Open SETU AI Co-Pilot',
            subtitle: 'Launch SETU AI workspace',
            type: SETTING_CONTROL_TYPE.ACTION,
            actionKey: 'open_ai_copilot',
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Open',
            keywords: ['copilot', 'ai workspace', 'launch ai'],
          },
        ],
      },
    ],
  },

  {
    id: 'account_security',
    number: '05',
    title: 'Account & Security',
    subtitle: 'Login protection, sessions, team roles & account lifecycle',
    scope: 'Business',
    keywords: ['account', 'security', 'login', 'password', '2fa', 'two factor', 'otp', 'session', 'device', 'role', 'team', 'freeze', 'deactivate', 'delete'],
    groups: [
      {
        id: 'auth_and_sessions',
        title: 'Authentication & Active Sessions',
        settings: [
          {
            id: 'twoFactorAuth',
            categoryId: 'account_security',
            title: 'Two-Factor Protection',
            subtitle: 'Extra verification step for sensitive account changes',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: true,
            keywords: ['2fa', 'two factor', 'otp', 'verification', 'security'],
          },
          {
            id: 'loginAlertsEnabled',
            categoryId: 'account_security',
            title: 'New Sign-In & Security Alerts',
            subtitle: 'Alert on new sign-ins or security preference changes',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: true,
            keywords: ['login alert', 'sign in', 'suspicious', 'security alert'],
          },
          {
            id: 'manageSessionsAction',
            categoryId: 'account_security',
            title: 'Active Sessions & Trusted Devices',
            subtitle: 'Inspect current session and manage signed-in devices',
            type: SETTING_CONTROL_TYPE.ACTION,
            actionKey: 'manage_sessions',
            status: SETTING_STATUS.ACTIVE,
            defaultValue: '1 Session',
            keywords: ['session', 'device', 'logout', 'sign out all', 'trusted'],
          },
          {
            id: 'passwordRecoveryInfo',
            categoryId: 'account_security',
            title: 'Password, Passkeys & Recovery Channels',
            subtitle: 'Managed via authentication & identity service at live rollout',
            type: SETTING_CONTROL_TYPE.INFO,
            status: SETTING_STATUS.LAUNCH_GATED,
            defaultValue: 'Auth Service',
            keywords: ['password', 'passkey', 'recovery', 'email', 'phone', 'otp'],
          },
        ],
      },
      {
        id: 'team_and_account_controls',
        title: 'Team Roles & Account Lifecycle',
        settings: [
          {
            id: 'teamRolesInfo',
            categoryId: 'account_security',
            title: 'Company Team Roles & Approval Authority',
            subtitle: 'Owner, Admin, Manager, and Staff permissions governed by org role rules',
            type: SETTING_CONTROL_TYPE.INFO,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: 'Role-Based',
            keywords: ['team', 'role', 'owner', 'admin', 'manager', 'staff', 'approval'],
          },
          {
            id: 'accountFreezeRequest',
            categoryId: 'account_security',
            title: 'Temporary Account Hold / Freeze',
            subtitle: 'Request a temporary hold if account compromise is suspected',
            type: SETTING_CONTROL_TYPE.ACTION,
            actionKey: 'request_account_hold',
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: 'Request',
            keywords: ['freeze', 'hold', 'compromised', 'deactivate', 'suspend'],
          },
          {
            id: 'accountDeletionRequest',
            categoryId: 'account_security',
            title: 'Account Closure & Data Request',
            subtitle: 'Request account closure subject to legal/financial retention obligations',
            type: SETTING_CONTROL_TYPE.ACTION,
            actionKey: 'request_account_deletion',
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: 'Request',
            keywords: ['delete', 'close account', 'data export', 'retention'],
          },
        ],
      },
    ],
  },

  {
    id: 'documents_protection',
    number: '06',
    title: 'Documents & Data Protection',
    subtitle: 'Visibility, connect rules, document sharing, watermarks & consent',
    scope: 'Business',
    keywords: ['document', 'privacy', 'visibility', 'connect', 'follow', 'message', 'iec', 'gst', 'kyc', 'invoice', 'bol', 'watermark', 'audit', 'consent'],
    groups: [
      {
        id: 'profile_connect_visibility',
        title: 'Visibility, Connect & Messaging Controls',
        settings: [
          {
            id: 'profileVisibility',
            categoryId: 'documents_protection',
            title: 'Who Can View Profile & Trade Activity',
            subtitle: 'Choose all options at once in the popup selector',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            options: ['Everyone', 'Verified Traders', 'Connections Only'],
            defaultValue: 'Everyone',
            keywords: ['visibility', 'who can view', 'profile', 'public', 'connections'],
          },
          {
            id: 'whoCanConnectOrFollow',
            categoryId: 'documents_protection',
            title: 'Who Can Follow / Connect',
            subtitle: 'Control who can send connection or follow requests',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            options: ['Everyone', 'Verified Traders', 'Nobody'],
            defaultValue: 'Everyone',
            keywords: ['connect', 'follow', 'network', 'requests', 'who can connect'],
          },
          {
            id: 'requireConnectApproval',
            categoryId: 'documents_protection',
            title: 'Manual Approval for Connection Requests',
            subtitle: 'Approve connection requests before adding to your network',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: true,
            keywords: ['approve', 'connection request', 'network approval'],
          },
          {
            id: 'whoCanMessage',
            categoryId: 'documents_protection',
            title: 'Who Can Message Me',
            subtitle: 'Control who can initiate direct messages or enquiries',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            options: ['Everyone', 'Connections Only', 'Verified Only'],
            defaultValue: 'Connections Only',
            keywords: ['message', 'chat', 'dm', 'who can message', 'enquiry'],
          },
          {
            id: 'hideContactUntilApproved',
            categoryId: 'documents_protection',
            title: 'Protect Direct Contact Details',
            subtitle: 'Keep phone, email, and WhatsApp masked until approval',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: true,
            keywords: ['contact', 'phone', 'email', 'whatsapp', 'hide contact', 'privacy'],
          },
          {
            id: 'blockUnsafeLinks',
            categoryId: 'documents_protection',
            title: 'External Link Safety Filter',
            subtitle: 'Warn or block suspicious or shortened links in shared posts',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: true,
            keywords: ['link', 'url', 'phishing', 'safe link', 'security'],
          },
        ],
      },
      {
        id: 'document_vault_rules',
        title: 'Trade Documents & Sensitive Data Rules',
        settings: [
          {
            id: 'docSharePermission',
            categoryId: 'documents_protection',
            title: 'Default Document Sharing & Download Rule',
            subtitle: 'Control whether shared trade files allow view-only or download',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.UI_ONLY,
            options: ['View Only (No Download)', 'Verified Counterparty Download', 'Approval Required per File'],
            defaultValue: 'Approval Required per File',
            keywords: ['document', 'download', 'share', 'view only', 'iec', 'gst', 'invoice', 'bill of lading'],
          },
          {
            id: 'docWatermarkEnabled',
            categoryId: 'documents_protection',
            title: 'Apply Watermark on Shared Copies',
            subtitle: 'Stamp recipient/purpose context on shared trade documents',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: true,
            keywords: ['watermark', 'stamp', 'document protection', 'leak'],
          },
          {
            id: 'docAuditAndServerRule',
            categoryId: 'documents_protection',
            title: 'Server-Side Access & Audit Trail',
            subtitle: 'Sensitive KYC/GST/banking/trade files require encrypted storage & server access checks (UI alone cannot block screen capture).',
            type: SETTING_CONTROL_TYPE.INFO,
            status: SETTING_STATUS.LAUNCH_GATED,
            defaultValue: 'Server-Enforced',
            keywords: ['audit', 'log', 'encryption', 'kyc', 'gst', 'bank', 'compliance'],
          },
        ],
      },
    ],
  },

  {
    id: 'payments_escrow',
    number: '07',
    title: 'Payments, Wallet & Escrow',
    subtitle: 'Escrow & Razorpay preview (live at launch), approvals & limits',
    scope: 'Financial',
    keywords: ['payment', 'razorpay', 'escrow', 'wallet', 'balance', 'settlement', 'milestone', 'dispute', 'limit', 'beneficiary', 'bank'],
    groups: [
      {
        id: 'beta_escrow_status',
        title: 'Beta Preview & Live Launch Guardrails',
        settings: [
          {
            id: 'razorpayEscrowStatus',
            categoryId: 'payments_escrow',
            title: 'Razorpay & Escrow Processing Mode',
            subtitle: 'Screens & workflows are viewable in Beta; live fund lock, settlement & Razorpay charges activate at public launch.',
            type: SETTING_CONTROL_TYPE.INFO,
            status: SETTING_STATUS.LAUNCH_GATED,
            defaultValue: 'Beta Preview Only',
            keywords: ['razorpay', 'escrow', 'payment', 'live', 'beta', 'gateway'],
          },
          {
            id: 'escrowAlertsEnabled',
            categoryId: 'payments_escrow',
            title: 'Escrow Milestone & Status Alerts',
            subtitle: 'Notify on funding, verification, release, or dispute updates',
            type: SETTING_CONTROL_TYPE.SWITCH,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: true,
            keywords: ['escrow alert', 'milestone', 'release', 'dispute', 'status'],
          },
          {
            id: 'paymentApprovalMode',
            categoryId: 'payments_escrow',
            title: 'Fund Action Approval Mode',
            subtitle: 'Require explicit confirmation before any payment or wallet action',
            type: SETTING_CONTROL_TYPE.OPTIONS,
            status: SETTING_STATUS.ACTIVE,
            options: ['Manual Approval Only', 'Verified Escrow Milestones'],
            defaultValue: 'Manual Approval Only',
            keywords: ['approval', 'manual', 'deduction', 'wallet', 'limit'],
          },
          {
            id: 'escrowMutualRule',
            categoryId: 'payments_escrow',
            title: 'Agreed Escrow Terms Protection',
            subtitle: 'Agreed escrow deal terms cannot be altered unilaterally by a single party.',
            type: SETTING_CONTROL_TYPE.INFO,
            status: SETTING_STATUS.LAUNCH_GATED,
            defaultValue: 'Protected',
            keywords: ['escrow terms', 'dispute', 'mutual', 'settlement', 'refund'],
          },
        ],
      },
    ],
  },

  {
    id: 'app_management',
    number: '08',
    title: 'App Management',
    subtitle: 'Local preferences storage, reset, diagnostics & connected modules',
    scope: 'Business',
    keywords: ['app', 'storage', 'cache', 'reset', 'default', 'sync', 'diagnostics', 'beta', 'connected'],
    groups: [
      {
        id: 'local_storage_ops',
        title: 'Local Preferences & App Controls',
        settings: [
          {
            id: 'resetAllSettingsAction',
            categoryId: 'app_management',
            title: 'Reset All Preferences to Defaults',
            subtitle: 'Restore saved appearance, radar, privacy, and AI settings',
            type: SETTING_CONTROL_TYPE.ACTION,
            actionKey: 'reset_all_settings',
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Reset',
            keywords: ['reset', 'default', 'restore', 'clear preferences'],
          },
          {
            id: 'localStorageScopeNote',
            categoryId: 'app_management',
            title: 'Local Storage Scope',
            subtitle: 'Only non-sensitive UI/trade preferences are stored locally; passwords, banking & KYC credentials are never stored in local files.',
            type: SETTING_CONTROL_TYPE.INFO,
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Prefs Only',
            keywords: ['storage', 'local', 'security', 'credentials', 'cache'],
          },
          {
            id: 'syncDiagnosticsInfo',
            categoryId: 'app_management',
            title: 'Background Sync & Diagnostics',
            subtitle: 'Syncs with Supabase messaging & local preferences during Beta',
            type: SETTING_CONTROL_TYPE.INFO,
            status: SETTING_STATUS.UI_ONLY,
            defaultValue: 'Beta Build',
            keywords: ['sync', 'diagnostics', 'supabase', 'version', 'beta'],
          },
        ],
      },
    ],
  },

  {
    id: 'about_legal_support',
    number: '09',
    title: 'About, Legal & Support',
    subtitle: 'Terms, privacy, data/KYC consent rules, escrow terms & support',
    scope: 'Personal',
    keywords: ['about', 'legal', 'terms', 'privacy', 'disclaimer', 'escrow terms', 'kyc', 'support', 'help', 'dispute'],
    groups: [
      {
        id: 'policies_and_help',
        title: 'Policies, Disclaimers & Support',
        settings: [
          {
            id: 'docTermsOfUse',
            categoryId: 'about_legal_support',
            title: 'Terms of Use',
            subtitle: 'Platform usage terms for Trade SETUU',
            type: SETTING_CONTROL_TYPE.ACTION,
            actionKey: 'open_legal_terms',
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'View',
            keywords: ['terms', 'terms of use', 'conditions', 'legal'],
          },
          {
            id: 'docPrivacyPolicy',
            categoryId: 'about_legal_support',
            title: 'Privacy Policy & Data Consent',
            subtitle: 'How personal/business data and explicit consent are handled',
            type: SETTING_CONTROL_TYPE.ACTION,
            actionKey: 'open_legal_privacy',
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'View',
            keywords: ['privacy', 'policy', 'data', 'consent', 'aadhaar', 'gst', 'kyc'],
          },
          {
            id: 'docEscrowDisclaimer',
            categoryId: 'about_legal_support',
            title: 'Trade, Verification & Escrow Disclaimer',
            subtitle: 'Beta preview notice, due diligence responsibility & escrow rules',
            type: SETTING_CONTROL_TYPE.ACTION,
            actionKey: 'open_legal_disclaimer',
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'View',
            keywords: ['disclaimer', 'escrow terms', 'verification', 'risk'],
          },
          {
            id: 'openSupportAction',
            categoryId: 'about_legal_support',
            title: 'Help & Trade Support',
            subtitle: 'Reach Trade SETUU support for assistance or dispute guidance',
            type: SETTING_CONTROL_TYPE.ACTION,
            actionKey: 'open_support',
            status: SETTING_STATUS.ACTIVE,
            defaultValue: 'Contact',
            keywords: ['help', 'support', 'contact', 'dispute', 'issue'],
          },
        ],
      },
    ],
  },
];

/**
 * Flattens all settings across all 9 categories with category metadata attached.
 */
export function getAllSettingsFlat() {
  const list = [];
  for (const cat of SETTINGS_CATEGORIES) {
    for (const grp of cat.groups || []) {
      for (const item of grp.settings || []) {
        list.push({
          ...item,
          categoryNumber: cat.number,
          categoryTitle: cat.title,
          categoryScope: cat.scope,
          groupId: grp.id,
          groupTitle: grp.title,
        });
      }
    }
  }
  return list;
}

/**
 * Builds default values object for all configurable settings.
 */
export function buildDefaultSettingsMap() {
  const map = {};
  for (const item of getAllSettingsFlat()) {
    if (
      item.type === SETTING_CONTROL_TYPE.OPTIONS ||
      item.type === SETTING_CONTROL_TYPE.SWITCH
    ) {
      map[item.id] = item.defaultValue;
    }
  }
  return map;
}

/**
 * Searches settings by query across title, subtitle, category, status, and keywords.
 */
export function searchSettingsCatalog(query = '') {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);

  return getAllSettingsFlat().filter((item) => {
    const haystack = [
      item.title,
      item.subtitle,
      item.categoryTitle,
      item.groupTitle,
      item.status,
      ...(item.keywords || []),
    ]
      .join(' ')
      .toLowerCase();

    return terms.every((t) => haystack.includes(t));
  });
}
