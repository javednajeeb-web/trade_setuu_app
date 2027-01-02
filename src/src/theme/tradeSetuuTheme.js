/**
 * Trade SETUU — Central Design System & Theme Engine
 * File: src/src/theme/tradeSetuuTheme.js
 *
 * Single source of truth for:
 * - Dark Mode: Midnight Navy Blue + Teal + Soft Amber
 * - Light Mode: Warm Ivory / Beige + Deep Teal + Soft Amber
 */

export const BRAND_TOKENS = {
  // Midnight Navy Dark Palette
  navy950: '#060B14',
  navy900: '#09111E',
  navy800: '#111C2D',
  navy700: '#19283E',
  navy600: '#263852',
  navyDivider: '#1B2A40',

  // Warm Ivory / Beige Light Palette (Zero bluish-white)
  ivoryCanvas: '#F6F3EB',
  ivoryCard: '#FFFDF8',
  ivoryElevated: '#FBF7EE',
  ivorySurface: '#EFEAE0',
  ivoryBorder: '#DDD4C2',
  ivoryDivider: '#E5DEC9',

  // Primary Teal & Controlled Soft Amber
  teal500: '#17A99B',
  teal400: '#25C2B3',
  teal600: '#0F766E',
  tealSoftDark: 'rgba(23, 169, 155, 0.16)',
  tealSoftLight: 'rgba(15, 118, 110, 0.12)',

  amber400: '#E6B65C',
  amber300: '#F0C778',
  amber600: '#C98A1A',
  amberSoftDark: 'rgba(230, 182, 92, 0.16)',
  amberSoftLight: 'rgba(201, 138, 26, 0.14)',

  successDark: '#34D399',
  successLight: '#059669',
  dangerDark: '#F87171',
  dangerLight: '#DC2626',
};

export const DARK_THEME = {
  mode: 'dark',
  themeString: 'dark',
  isDark: true,

  // Base surfaces (Midnight Navy Blue)
  bg: BRAND_TOKENS.navy900,
  background: BRAND_TOKENS.navy900,
  screenBg: BRAND_TOKENS.navy900,
  innerScreenBg: BRAND_TOKENS.navy950,
  surface: BRAND_TOKENS.navy800,
  card: BRAND_TOKENS.navy800,
  cardBg: BRAND_TOKENS.navy800,
  elevatedCard: BRAND_TOKENS.navy700,
  pill: BRAND_TOKENS.navy700,
  pillBg: BRAND_TOKENS.navy700,
  inputBg: BRAND_TOKENS.navy950,
  border: BRAND_TOKENS.navy600,
  divider: BRAND_TOKENS.navyDivider,
  dockBg: BRAND_TOKENS.navy950,
  drawerBg: BRAND_TOKENS.navy950,
  tileBg: BRAND_TOKENS.navy800,

  // Typography
  text: '#F1F5F9',
  sub: '#A3B3C6',
  subtext: '#A3B3C6',
  muted: '#72859C',
  textOnAccent: '#071716',
  textOnAmber: '#1E1607',

  // Primary Brand Accents: Teal + Soft Amber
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

  // Component color presets
  header: {
    bg: BRAND_TOKENS.navy800,
    border: BRAND_TOKENS.teal500,
    title: '#F1F5F9',
    subtitle: BRAND_TOKENS.teal400,
    icon: BRAND_TOKENS.teal400,
    pillBg: BRAND_TOKENS.navy700,
  },
  button: {
    primaryBg: BRAND_TOKENS.teal500,
    primaryBorder: BRAND_TOKENS.teal400,
    primaryText: '#071716',
    secondaryBg: BRAND_TOKENS.navy700,
    secondaryBorder: BRAND_TOKENS.navy600,
    secondaryText: '#F1F5F9',
    amberBg: BRAND_TOKENS.amberSoftDark,
    amberBorder: BRAND_TOKENS.amber400,
    amberText: BRAND_TOKENS.amber400,
  },
  cards: {
    default: {
      bg: BRAND_TOKENS.navy800,
      border: BRAND_TOKENS.navy600,
    },
    elevated: {
      bg: BRAND_TOKENS.navy700,
      border: BRAND_TOKENS.navy600,
    },
    inner: {
      bg: BRAND_TOKENS.navy800,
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
  themeString: 'light',
  isDark: false,

  // Base surfaces (Warm Ivory / Beige — zero harsh glare or bluish tint)
  bg: BRAND_TOKENS.ivoryCanvas,
  background: BRAND_TOKENS.ivoryCanvas,
  screenBg: BRAND_TOKENS.ivoryCanvas,
  innerScreenBg: BRAND_TOKENS.ivorySurface,
  surface: BRAND_TOKENS.ivorySurface,
  card: BRAND_TOKENS.ivoryCard,
  cardBg: BRAND_TOKENS.ivoryCard,
  elevatedCard: BRAND_TOKENS.ivoryElevated,
  pill: BRAND_TOKENS.ivorySurface,
  pillBg: BRAND_TOKENS.ivorySurface,
  inputBg: BRAND_TOKENS.ivoryCard,
  border: BRAND_TOKENS.ivoryBorder,
  divider: BRAND_TOKENS.ivoryDivider,
  dockBg: BRAND_TOKENS.ivorySurface,
  drawerBg: BRAND_TOKENS.ivoryCanvas,
  tileBg: BRAND_TOKENS.ivoryCard,

  // Typography (Deep Slate-Teal for crisp readability on Ivory)
  text: '#122628',
  sub: '#566A6C',
  subtext: '#566A6C',
  muted: '#738587',
  textOnAccent: '#FFFFFF',
  textOnAmber: '#231805',

  // Primary Brand Accents: Teal + Soft Amber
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

  // Component color presets
  header: {
    bg: BRAND_TOKENS.ivoryCard,
    border: BRAND_TOKENS.teal600,
    title: '#122628',
    subtitle: BRAND_TOKENS.teal600,
    icon: BRAND_TOKENS.teal600,
    pillBg: BRAND_TOKENS.ivorySurface,
  },
  button: {
    primaryBg: BRAND_TOKENS.teal600,
    primaryBorder: BRAND_TOKENS.teal500,
    primaryText: '#FFFFFF',
    secondaryBg: BRAND_TOKENS.ivorySurface,
    secondaryBorder: BRAND_TOKENS.ivoryBorder,
    secondaryText: '#122628',
    amberBg: BRAND_TOKENS.amberSoftLight,
    amberBorder: BRAND_TOKENS.amber600,
    amberText: BRAND_TOKENS.amber600,
  },
  cards: {
    default: {
      bg: BRAND_TOKENS.ivoryCard,
      border: BRAND_TOKENS.ivoryBorder,
    },
    elevated: {
      bg: BRAND_TOKENS.ivoryElevated,
      border: BRAND_TOKENS.ivoryBorder,
    },
    inner: {
      bg: BRAND_TOKENS.ivoryCard,
      border: 'rgba(201, 138, 26, 0.38)',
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
  const mode = String(themeMode || 'Dark').trim().toLowerCase();
  if (mode === 'dark') return true;
  if (mode === 'light') return false;
  return String(systemScheme || 'dark').toLowerCase() !== 'light';
}

export function getTradeSetuuTheme(themeMode = 'Dark', systemScheme = 'dark') {
  return isDarkMode(themeMode, systemScheme) ? DARK_THEME : LIGHT_THEME;
}

export function getThemeColors(isDark = true) {
  return isDark ? DARK_THEME : LIGHT_THEME;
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
  getThemeColors,
  createScreenPalette,
};
