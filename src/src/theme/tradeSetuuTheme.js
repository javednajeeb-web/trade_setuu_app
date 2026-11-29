// src/src/theme/tradeSetuuTheme.js

export const DARK_THEME = {
  bg: '#0C141D',
  surface: '#101923',
  card: '#151F29',
  pill: '#1A2736',
  pillBg: '#1A2736',
  border: '#243547',
  divider: '#1F2D3B',
  text: '#E7EDF2',
  sub: '#9AA8B6',
  subtext: '#9AA8B6',
  muted: '#6D7D8D',
  accent: '#1AB3A6',
  accentSoft: 'rgba(26, 179, 166, 0.16)',
  gold: '#C9B89A',
  dockBg: '#0A131C',
  danger: '#F87171',
};

export const LIGHT_THEME = {
  // Soft light grey palette with teal accent (no harsh pure white)
  bg: '#E4E8EC',
  surface: '#ECEFF2',
  card: '#F2F4F7',
  pill: '#D9DFE5',
  pillBg: '#D9DFE5',
  border: '#C3CCD5',
  divider: '#D2D9E0',
  text: '#1F2933',
  sub: '#52606D',
  subtext: '#52606D',
  muted: '#64748B',
  accent: '#0F8A80',
  accentSoft: 'rgba(15, 138, 128, 0.14)',
  gold: '#9C855C',
  dockBg: '#DFE4E9',
  danger: '#DC2626',
};

export function isDarkMode(themeMode = 'Dark', systemScheme = 'dark') {
  if (themeMode === 'Dark') return true;
  if (themeMode === 'Light') return false;
  return systemScheme !== 'light';
}

export function getTradeSetuuTheme(themeMode = 'Dark', systemScheme = 'dark') {
  return isDarkMode(themeMode, systemScheme) ? DARK_THEME : LIGHT_THEME;
}

export default {
  DARK_THEME,
  LIGHT_THEME,
  isDarkMode,
  getTradeSetuuTheme,
};
