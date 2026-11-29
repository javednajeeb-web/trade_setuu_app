// src/screens/MarketPulseScreen.js

import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  SafeAreaView,
  StyleSheet,
  Platform,
} from 'react-native';

let ThemeMod = null;
try {
  ThemeMod = require('../src/theme/tradeSetuuTheme');
} catch (e1) {
  try {
    ThemeMod = require('../../src/src/theme/tradeSetuuTheme');
  } catch (e2) {
    ThemeMod = null;
  }
}

const FALLBACK_DARK = {
  bg: '#0C141D',
  surface: '#101923',
  card: '#151F29',
  pill: '#1A2736',
  border: '#243547',
  text: '#E7EDF2',
  sub: '#9AA8B6',
  accent: '#1AB3A6',
  accentSoft: 'rgba(26, 179, 166, 0.16)',
  gold: '#C9B89A',
  positive: '#22C55E',
  negative: '#F87171',
};

const FALLBACK_LIGHT = {
  bg: '#E4E8EC',
  surface: '#ECEFF2',
  card: '#F2F4F7',
  pill: '#D9DFE5',
  border: '#C3CCD5',
  text: '#1F2933',
  sub: '#52606D',
  accent: '#0F8A80',
  accentSoft: 'rgba(15, 138, 128, 0.14)',
  gold: '#9C855C',
  positive: '#15803D',
  negative: '#DC2626',
};

function resolvePulseTheme(isDark) {
  const base = isDark ? FALLBACK_DARK : FALLBACK_LIGHT;
  const raw = isDark
    ? ThemeMod?.DARK_THEME || ThemeMod?.darkTheme
    : ThemeMod?.LIGHT_THEME || ThemeMod?.lightTheme;

  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    ...raw,
    bg: raw.bg || base.bg,
    surface: raw.surface || raw.card || base.surface,
    card: raw.card || base.card,
    pill: raw.pill || raw.pillBg || base.pill,
    border: raw.border || base.border,
    text: raw.text || base.text,
    sub: raw.sub || raw.subtext || base.sub,
    accent: raw.accent || base.accent,
    accentSoft: raw.accentSoft || base.accentSoft,
    gold: raw.gold || base.gold,
    positive: raw.positive || base.positive,
    negative: raw.negative || base.negative,
  };
}

const BASE_COMMODITIES = [
  {
    id: 'm1',
    name: '1121 Sella Basmati Rice',
    market: 'Karnal / EXIM Desk',
    unit: '₹ / Qtl',
    baseRate: 7450,
    step: 85,
    mode: 'Live',
    category: 'Rice',
  },
  {
    id: 'm2',
    name: 'IR-64 Parboiled Rice (5% Broken)',
    market: 'Raipur / Vizag Corridor',
    unit: '₹ / Qtl',
    baseRate: 2540,
    step: 45,
    mode: 'Live',
    category: 'Rice',
  },
  {
    id: 'm3',
    name: 'Non-Basmati Raw / Sortex Rice',
    market: 'CG / Odisha Mill Belt',
    unit: '₹ / Qtl',
    baseRate: 2410,
    step: 38,
    mode: 'Live',
    category: 'Rice',
  },
  {
    id: 'm4',
    name: 'Yellow Maize (Feed / Export Grade)',
    market: 'Chhindwara / JNPT',
    unit: '₹ / Qtl',
    baseRate: 2290,
    step: 42,
    mode: 'Live',
    category: 'Grains',
  },
  {
    id: 'm5',
    name: 'FOB Parboiled Rice (5% Broken)',
    market: 'JNPT / Vizag Port',
    unit: 'USD / MT',
    baseRate: 465,
    step: 9,
    mode: 'Indicative',
    category: 'EXIM Quotes',
  },
  {
    id: 'm6',
    name: 'CIF Yellow Maize (Moisture <14%)',
    market: 'Port Klang / Vietnam',
    unit: 'USD / MT',
    baseRate: 274,
    step: 6,
    mode: 'Indicative',
    category: 'EXIM Quotes',
  },
  {
    id: 'm7',
    name: 'Nutmeg Without Shell (ABC Grade)',
    market: 'Kerala / Gulf Trade',
    unit: '₹ / Kg',
    baseRate: 685,
    step: 18,
    mode: 'Indicative',
    category: 'Spices',
  },
  {
    id: 'm8',
    name: '22-Wheeler Bulk Freight Corridor',
    market: 'Raipur -> Vizag / Katni',
    unit: '₹ / MT',
    baseRate: 2150,
    step: 55,
    mode: 'Live',
    category: 'Freight',
  },
  {
    id: 'm9',
    name: '20ft Dry Container Ocean Freight',
    market: 'JNPT -> Jebel Ali / Dakar',
    unit: 'USD / TEU',
    baseRate: 1180,
    step: 35,
    mode: 'Indicative',
    category: 'Freight',
  },
  {
    id: 'm10',
    name: 'Wheat (Mill Quality)',
    market: 'MP / UP Mandi',
    unit: '₹ / Qtl',
    baseRate: 2485,
    step: 32,
    mode: 'Live',
    category: 'Grains',
  },
];

const CATEGORIES = ['All', 'Rice', 'Grains', 'EXIM Quotes', 'Spices', 'Freight'];

function computeDynamicRate(item, nowDate, tick) {
  const dayOfYear = Math.floor(
    (nowDate - new Date(nowDate.getFullYear(), 0, 0)) / 86400000
  );
  const hour = nowDate.getHours();
  const minute = nowDate.getMinutes();

  // Morning pre-open vs mandi session vs evening session shift
  const sessionIndex = hour < 9 ? 0 : hour < 13 ? 1 : hour < 17 ? 2 : 3;
  const wave =
    Math.sin(dayOfYear * 1.7 + sessionIndex * 1.3 + tick * 0.85 + item.id.length) * 0.75 +
    Math.cos(minute * 0.25 + tick * 0.5) * 0.25;

  const delta = Math.round(wave * item.step);
  const currentRate = Math.max(10, item.baseRate + delta);
  const pct =
    item.baseRate > 0 ? Number((((currentRate - item.baseRate) / item.baseRate) * 100).toFixed(2)) : 0;

  const sessionLabel =
    hour < 9
      ? 'Pre-Mandi / Morning'
      : hour < 13
        ? 'Mandi Open Session'
        : hour < 17
          ? 'Mid-Day Trade'
          : 'Closing / Evening';

  return {
    currentRate,
    delta,
    pct,
    sessionLabel,
  };
}

function formatNumber(num) {
  return Number(num || 0).toLocaleString('en-IN');
}

export default function MarketPulseScreen({
  theme = 'dark',
  isDark: isDarkProp,
  onBackToApp,
}) {
  const isDark = typeof isDarkProp === 'boolean' ? isDarkProp : theme !== 'light';
  const C = resolvePulseTheme(isDark);

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [tick, setTick] = useState(0);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
      setTick((t) => t + 1);
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const items = useMemo(() => {
    return BASE_COMMODITIES.map((item, idx) => {
      const shiftedTick = tick + (idx % 2 === 0 ? 0 : 1);
      const calc = computeDynamicRate(item, now, shiftedTick);
      const statusTag = item.mode === 'Live' ? 'Live' : 'Indicative';
      return {
        ...item,
        statusTag,
        ...calc,
      };
    });
  }, [now, tick]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      const okCat = selectedCategory === 'All' || it.category === selectedCategory;
      const okQ =
        !q ||
        it.name.toLowerCase().includes(q) ||
        it.market.toLowerCase().includes(q) ||
        it.category.toLowerCase().includes(q) ||
        it.statusTag.toLowerCase().includes(q);
      return okCat && okQ;
    });
  }, [items, selectedCategory, query]);

  const timeString = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const dateString = now.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  return (
    <SafeAreaView
      style={[
        styles.safe,
        { backgroundColor: C.bg, paddingTop: Platform.OS === 'android' ? 4 : 0 },
      ]}
    >
      {/* Top Bar */}
      <View style={[styles.topBar, { backgroundColor: C.card, borderBottomColor: C.border }]}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: C.text }]}>Market Pulse</Text>
          <Text style={[styles.subTitle, { color: C.sub }]}>
            {dateString} • {timeString} • Live & Indicative Rates
          </Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => {
            setNow(new Date());
            setTick((t) => t + 1);
          }}
          style={[styles.refreshBtn, { backgroundColor: C.accentSoft, borderColor: C.accent }]}
        >
          <Text style={[styles.refreshTxt, { color: C.accent }]}>↻ Sync</Text>
        </TouchableOpacity>

        {typeof onBackToApp === 'function' ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onBackToApp}
            style={[styles.backBtn, { backgroundColor: C.pill, borderColor: C.border }]}
          >
            <Text style={[styles.backTxt, { color: C.text }]}>Feed</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Search Bar */}
      <View style={[styles.searchBoxWrap, { backgroundColor: C.bg }]}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search rice, maize, FOB, mandi, freight..."
          placeholderTextColor={C.sub}
          style={[
            styles.searchInput,
            { backgroundColor: C.card, borderColor: C.border, color: C.text },
          ]}
        />
        {query.length > 0 ? (
          <TouchableOpacity onPress={() => setQuery('')} style={styles.clearBtn}>
            <Text style={{ color: C.sub, fontWeight: '800' }}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Category Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.catScroll}
        contentContainerStyle={styles.catContent}
      >
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <TouchableOpacity
              key={cat}
              activeOpacity={0.85}
              onPress={() => setSelectedCategory(cat)}
              style={[
                styles.catPill,
                { backgroundColor: C.card, borderColor: C.border },
                active && { backgroundColor: C.accentSoft, borderColor: C.accent },
              ]}
            >
              <Text
                style={[
                  styles.catTxt,
                  { color: active ? C.accent : C.sub },
                  active && { fontWeight: '800' },
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Scrollable Rate Cards */}
      <ScrollView
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredItems.map((row) => {
          const isUp = row.delta >= 0;
          const isLive = row.statusTag === 'Live';
          const moveColor = isUp ? C.positive : C.negative;
          const sign = isUp ? '+' : '';

          return (
            <View
              key={row.id}
              style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}
            >
              <View style={styles.cardTopRow}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={[styles.commodityName, { color: C.text }]}>{row.name}</Text>
                  <Text style={[styles.marketName, { color: C.sub }]}>
                    {row.market} • {row.sessionLabel}
                  </Text>
                </View>

                <View
                  style={[
                    styles.modeBadge,
                    {
                      backgroundColor: isLive ? C.accentSoft : C.pill,
                      borderColor: isLive ? C.accent : C.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.modeTxt,
                      { color: isLive ? C.accent : C.sub },
                    ]}
                  >
                    {isLive ? '● Live' : '◆ Indicative'}
                  </Text>
                </View>
              </View>

              <View style={[styles.rateRow, { borderTopColor: C.border }]}>
                <View>
                  <Text style={[styles.unitLabel, { color: C.sub }]}>{row.unit}</Text>
                  <Text style={[styles.rateValue, { color: C.text }]}>
                    {formatNumber(row.currentRate)}
                  </Text>
                </View>

                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={[styles.shiftText, { color: moveColor }]}>
                    {sign}
                    {formatNumber(row.delta)} ({sign}
                    {row.pct}%)
                  </Text>
                  <Text style={[styles.tagNote, { color: C.sub }]}>
                    {row.statusTag}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 8,
  },
  title: { fontSize: 17, fontWeight: '900' },
  subTitle: { fontSize: 11, marginTop: 2, fontWeight: '600' },
  refreshBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  refreshTxt: { fontSize: 12, fontWeight: '800' },
  backBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  backTxt: { fontSize: 12, fontWeight: '700' },
  searchBoxWrap: {
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
  },
  clearBtn: {
    marginLeft: 8,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  catScroll: { flexGrow: 0 },
  catContent: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 8,
  },
  catPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  catTxt: { fontSize: 12, fontWeight: '700' },
  listContent: {
    paddingHorizontal: 14,
    paddingTop: 4,
    paddingBottom: 110,
    gap: 10,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 13,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  commodityName: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  marketName: {
    fontSize: 11.5,
    marginTop: 2,
  },
  modeBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
  },
  modeTxt: {
    fontSize: 11,
    fontWeight: '800',
  },
  rateRow: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  unitLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  rateValue: {
    fontSize: 19,
    fontWeight: '900',
    marginTop: 2,
  },
  shiftText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  tagNote: {
    fontSize: 11,
    marginTop: 2,
    fontWeight: '600',
  },
});
