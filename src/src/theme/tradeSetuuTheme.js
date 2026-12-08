/**
 * Trade SETUU — Central Design System & Theme Engine
 * File: src/src/theme/tradeSetuuTheme.js
 *
 * Single source of truth for Charcoal Grey base, Teal headers/buttons,
 * Soft Amber inner-screen accents, card surfaces, and Dark/Light balance.
 */

export const BRAND_TOKENS = {
  charcoal950: '#14181C',
  charcoal900: '#181C20',
  charcoal800: '#20262C',
  charcoal700: '#283038',
  charcoal600: '#35404A',
  slateMist100: '#E5E8EC',
  slateMist200: '#EEF1F4',
  slateMist50: '#F7F9FA',
  slateBorderLight: '#CFD6DE',

  teal500: '#17A99B',
  teal400: '#25C2B3',
  teal600: '#0E8A7E',
  tealSoftDark: 'rgba(23, 169, 155, 0.16)',
  tealSoftLight: 'rgba(14, 138, 126, 0.12)',

  amber400: '#E6B65C',
  amber300: '#F0C778',
  amber600: '#C48B24',
  amberSoftDark: 'rgba(230, 182, 92, 0.16)',
  amberSoftLight: 'rgba(196, 139, 36, 0.13)',

  successDark: '#34D399',
  successLight: '#059669',
  dangerDark: '#F87171',
  dangerLight: '#DC2626',
};

export const DARK_THEME = {
  mode: 'dark',
  isDark: true,

  // Base surfaces (Charcoal Grey)
  bg: BRAND_TOKENS.charcoal900,
  screenBg: BRAND_TOKENS.charcoal900,
  innerScreenBg: BRAND_TOKENS.charcoal950,
  surface: BRAND_TOKENS.charcoal800,
  card: BRAND_TOKENS.charcoal800,
  elevatedCard: BRAND_TOKENS.charcoal700,
  pill: BRAND_TOKENS.charcoal700,
  pillBg: BRAND_TOKENS.charcoal700,
  border: BRAND_TOKENS.charcoal600,
  divider: '#2A323A',
  dockBg: BRAND_TOKENS.charcoal950,

  // Typography
  text: '#F1F4F7',
  sub: '#A6B2BE',
  subtext: '#A6B2BE',
  muted: '#768492',
  textOnAccent: '#071716',
  textOnAmber: '#1E1607',

  // Primary Brand Accents: Teal (Header & Buttons) + Soft Amber (Inner Screens & Highlights)
  accent: BRAND_TOKENS.teal500,
  teal: BRAND_TOKENS.teal500,
  tealBright: BRAND_TOKENS.teal400,
  accentSoft: BRAND_TOKENS.tealSoftDark,
  tealSoft: BRAND_TOKENS.tealSoftDark,

  amber: BRAND_TOKENS.amber400,
  amberBright: BRAND_TOKENS.amber300,
  gold: BRAND_TOKENS.amber400,
  amberSoft: BRAND_TOKENS.amberSoftDark,

  success: BRAND_TOKENS.successDark,
  danger: BRAND_TOKENS.dangerDark,

  // Ready-to-use component color presets so screens do not pick colors manually
  header: {
    bg: BRAND_TOKENS.charcoal800,
    border: BRAND_TOKENS.teal500,
    title: '#F1F4F7',
    subtitle: BRAND_TOKENS.teal400,
    icon: BRAND_TOKENS.teal400,
    pillBg: BRAND_TOKENS.charcoal700,
  },
  button: {
    primaryBg: BRAND_TOKENS.teal500,
    primaryBorder: BRAND_TOKENS.teal400,
    primaryText: '#071716',
    secondaryBg: BRAND_TOKENS.charcoal700,
    secondaryBorder: BRAND_TOKENS.charcoal600,
    secondaryText: '#F1F4F7',
    amberBg: BRAND_TOKENS.amberSoftDark,
    amberBorder: BRAND_TOKENS.amber400,
    amberText: BRAND_TOKENS.amber400,
  },
  cards: {
    default: {
      bg: BRAND_TOKENS.charcoal800,
      border: BRAND_TOKENS.charcoal600,
    },
    elevated: {
      bg: BRAND_TOKENS.charcoal700,
      border: BRAND_TOKENS.charcoal600,
    },
    inner: {
      bg: BRAND_TOKENS.charcoal800,
      border: 'rgba(230, 182, 92, 0.34)',
    },
    teal: {
      bg: BRAND_TOKENS.tealSoftDark,
      border: BRAND_TOKENS.teal500,
    },
    amber: {
      bg: BRAND_TOKENS.amberSoftDark,
      border: BRAND_TOKENS.amber400,
    },
  },
};

export const LIGHT_THEME = {
  mode: 'light',
  isDark: false,

  // Base surfaces (Balanced light grey & soft surfaces, never harsh glare)
  bg: BRAND_TOKENS.slateMist100,
  screenBg: BRAND_TOKENS.slateMist100,
  innerScreenBg: BRAND_TOKENS.slateMist200,
  surface: BRAND_TOKENS.slateMist200,
  card: BRAND_TOKENS.slateMist50,
  elevatedCard: '#FFFFFF',
  pill: BRAND_TOKENS.slateMist200,
  pillBg: BRAND_TOKENS.slateMist200,
  border: BRAND_TOKENS.slateBorderLight,
  divider: '#DCE2E8',
  dockBg: BRAND_TOKENS.slateMist200,

  // Typography
  text: '#1B2229',
  sub: '#52606E',
  subtext: '#52606E',
  muted: '#6F7E8C',
  textOnAccent: '#FFFFFF',
  textOnAmber: '#231805',

  // Primary Brand Accents: Teal (Header & Buttons) + Soft Amber (Inner Screens & Highlights)
  accent: BRAND_TOKENS.teal600,
  teal: BRAND_TOKENS.teal600,
  tealBright: BRAND_TOKENS.teal500,
  accentSoft: BRAND_TOKENS.tealSoftLight,
  tealSoft: BRAND_TOKENS.tealSoftLight,

  amber: BRAND_TOKENS.amber600,
  amberBright: BRAND_TOKENS.amber400,
  gold: BRAND_TOKENS.amber600,
  amberSoft: BRAND_TOKENS.amberSoftLight,

  success: BRAND_TOKENS.successLight,
  danger: BRAND_TOKENS.dangerLight,

  // Ready-to-use component color presets
  header: {
    bg: BRAND_TOKENS.slateMist50,
    border: BRAND_TOKENS.teal600,
    title: '#1B2229',
    subtitle: BRAND_TOKENS.teal600,
    icon: BRAND_TOKENS.teal600,
    pillBg: BRAND_TOKENS.slateMist200,
  },
  button: {
    primaryBg: BRAND_TOKENS.teal600,
    primaryBorder: BRAND_TOKENS.teal500,
    primaryText: '#FFFFFF',
    secondaryBg: BRAND_TOKENS.slateMist200,
    secondaryBorder: BRAND_TOKENS.slateBorderLight,
    secondaryText: '#1B2229',
    amberBg: BRAND_TOKENS.amberSoftLight,
    amberBorder: BRAND_TOKENS.amber600,
    amberText: BRAND_TOKENS.amber600,
  },
  cards: {
    default: {
      bg: BRAND_TOKENS.slateMist50,
      border: BRAND_TOKENS.slateBorderLight,
    },
    elevated: {
      bg: '#FFFFFF',
      border: BRAND_TOKENS.slateBorderLight,
    },
    inner: {
      bg: BRAND_TOKENS.slateMist50,
      border: 'rgba(196, 139, 36, 0.36)',
    },
    teal: {
      bg: BRAND_TOKENS.tealSoftLight,
      border: BRAND_TOKENS.teal600,
    },
    amber: {
      bg: BRAND_TOKENS.amberSoftLight,
      border: BRAND_TOKENS.amber600,
    },
  },
};

export function isDarkMode(themeMode = 'Dark', systemScheme = 'dark') {
  if (themeMode === 'Dark') return true;
  if (themeMode === 'Light') return false;
  return systemScheme !== 'light';
}

export function getTradeSetuuTheme(themeMode = 'Dark', systemScheme = 'dark') {
  return isDarkMode(themeMode, systemScheme) ? DARK_THEME : LIGHT_THEME;
}

export function createScreenPalette(themeMode = 'Dark', systemScheme = 'dark', overrides = null) {
  const base = getTradeSetuuTheme(themeMode, systemScheme);
  if (!overrides || typeof overrides !== 'object') return base;
  return {
    ...base,
    ...overrides,
    header: { ...base.header, ...(overrides.header || {}) },
    button: { ...base.button, ...(overrides.button || {}) },
    cards: {
      default: { ...base.cards.default, ...(overrides.cards?.default || {}) },
      elevated: { ...base.cards.elevated, ...(overrides.cards?.elevated || {}) },
      inner: { ...base.cards.inner, ...(overrides.cards?.inner || {}) },
      teal: { ...base.cards.teal, ...(overrides.cards?.teal || {}) },
      amber: { ...base.cards.amber, ...(overrides.cards?.amber || {}) },
    },
  };
}

export default {
  BRAND_TOKENS,
  DARK_THEME,
  LIGHT_THEME,
  isDarkMode,
  getTradeSetuuTheme,
  createScreenPalette,
};
