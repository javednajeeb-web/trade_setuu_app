// src/screens/MarketAnalysisScreen.js

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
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
  bg: '#08131A',
  surface: '#0D1C26',
  card: '#10222E',
  pill: '#152B3A',
  border: '#1E3C4F',
  text: '#EBF3F7',
  sub: '#92A8B8',
  accent: '#14C8B8',
  accentSoft: 'rgba(20, 200, 184, 0.16)',
  gold: '#D4B475',
  positive: '#22C55E',
  negative: '#F87171',
};

const FALLBACK_LIGHT = {
  bg: '#E6ECEF',
  surface: '#F1F5F7',
  card: '#FFFFFF',
  pill: '#DCE5EA',
  border: '#C2CFD7',
  text: '#16242E',
  sub: '#4E6270',
  accent: '#0D8F84',
  accentSoft: 'rgba(13, 143, 132, 0.14)',
  gold: '#9A7B3E',
  positive: '#15803D',
  negative: '#DC2626',
};

function resolveAnalysisTheme(isDark) {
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
    sub: raw.sub || raw.subtext || raw.muted || base.sub,
    accent: raw.accent || base.accent,
    accentSoft: raw.accentSoft || base.accentSoft,
    gold: raw.gold || base.gold,
    positive: raw.positive || base.positive,
    negative: raw.negative || base.negative,
  };
}

const TABS = ['Overview', 'Analysis', 'Global View', 'Export Opportunity'];
const RANGES = ['7D', '30D', '90D', '1Y'];

function formatNum(n) {
  return Number(n || 0).toLocaleString('en-IN');
}

function buildRangeSeries(item, range) {
  const base = Number(item?.currentRate || item?.baseRate || 2500);
  const step = Math.max(1, Number(item?.step || Math.round(base * 0.02)));

  const rangeConfig = {
    '7D': {
      labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Today'],
      factors: [-0.85, -0.45, -0.6, -0.15, 0.35, 0.1, 0],
    },
    '30D': {
      labels: ['Day 1', 'Day 5', 'Day 10', 'Day 15', 'Day 20', 'Day 25', 'Day 30'],
      factors: [-1.4, -0.8, -1.0, -0.35, 0.15, -0.25, 0],
    },
    '90D': {
      labels: ['W1', 'W3', 'W5', 'W7', 'W9', 'W11', 'Now'],
      factors: [-1.8, -1.2, -0.6, -0.9, 0.1, -0.3, 0],
    },
    '1Y': {
      labels: ['Q1', 'Q2', 'Q2 Mid', 'Q3', 'Q3 Mid', 'Q4', 'Now'],
      factors: [-2.2, -1.5, -1.7, -0.7, -0.2, -0.5, 0],
    },
  };

  const cfg = rangeConfig[range] || rangeConfig['30D'];
  const points = cfg.labels.map((label, idx) => {
    const val =
      idx === cfg.labels.length - 1
        ? base
        : Math.max(10, Math.round(base + cfg.factors[idx] * step));
    return { label, value: val };
  });

  const values = points.map((p) => p.value);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const avg = Math.round(values.reduce((a, b) => a + b, 0) / values.length);

  return { points, low, avg, high };
}

export default function MarketAnalysisScreen({
  item,
  theme = 'dark',
  isDark: isDarkProp,
  onClose,
  onOpenShare,
  onOpenAlert,
}) {
  const isDark = typeof isDarkProp === 'boolean' ? isDarkProp : theme !== 'light';
  const C = resolveAnalysisTheme(isDark);

  const [activeTab, setActiveTab] = useState('Overview');
  const [range, setRange] = useState('30D');

  const series = useMemo(() => buildRangeSeries(item, range), [item, range]);
  const maxVal = useMemo(
    () => Math.max(...series.points.map((p) => p.value), 1),
    [series]
  );

  if (!item) return null;

  const isUp = Number(item.delta || 0) >= 0;
  const sign = isUp ? '+' : '';
  const moveColor = isUp ? C.positive : C.negative;
  const isGlobal = item.scope === 'global';

  return (
    <SafeAreaView
      style={[
        styles.safe,
        { backgroundColor: C.bg, paddingTop: Platform.OS === 'android' ? 4 : 0 },
      ]}
    >
      {/* Top TRADE SETUU Brand Header */}
      <View style={[styles.topHeader, { backgroundColor: C.surface, borderBottomColor: C.border }]}>
        <TouchableOpacity
          onPress={onClose}
          style={[styles.iconBtn, { backgroundColor: C.pill, borderColor: C.border }]}
        >
          <Text style={[styles.iconBtnTxt, { color: C.text }]}>←</Text>
        </TouchableOpacity>

        <View style={styles.brandCenter}>
          <View style={[styles.logoBadge, { backgroundColor: C.accentSoft, borderColor: C.accent }]}>
            <Text style={[styles.logoMark, { color: C.accent }]}>T</Text>
          </View>
          <View>
            <Text style={[styles.brandName, { color: C.text }]}>
              TRADE <Text style={{ color: C.accent }}>SETUU</Text>
            </Text>
            <Text style={[styles.brandSub, { color: C.sub }]}>MARKET INTELLIGENCE</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => onOpenShare?.(item)}
          style={[styles.iconBtn, { backgroundColor: C.pill, borderColor: C.border }]}
        >
          <Text style={[styles.iconBtnTxt, { color: C.accent }]}>↗</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Commodity Hero Card */}
        <View style={[styles.heroCard, { backgroundColor: C.card, borderColor: C.border }]}>
          <View style={styles.heroTopRow}>
            <View style={[styles.thumbBox, { backgroundColor: C.accentSoft, borderColor: C.accent }]}>
              <Text style={[styles.thumbCode, { color: C.accent }]}>
                {String(item.category || 'AGRI').slice(0, 4).toUpperCase()}
              </Text>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={[styles.commodityTitle, { color: C.text }]}>{item.name}</Text>
              <View style={styles.metaChipsRow}>
                <View style={[styles.metaChip, { backgroundColor: C.pill, borderColor: C.border }]}>
                  <Text style={[styles.metaChipTxt, { color: C.text }]}>{item.market}</Text>
                </View>
                <View style={[styles.metaChip, { backgroundColor: C.accentSoft, borderColor: C.accent }]}>
                  <Text style={[styles.metaChipTxt, { color: C.accent }]}>
                    {item.statusTag || 'Indicative'}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.priceRow}>
            <View>
              <Text style={[styles.priceLabel, { color: C.sub }]}>Current Reference Rate</Text>
              <Text style={[styles.priceBig, { color: C.accent }]}>
                {formatNum(item.currentRate)}{' '}
                <Text style={[styles.priceUnit, { color: C.text }]}>{item.unit}</Text>
              </Text>
            </View>

            <View style={[styles.deltaPill, { backgroundColor: C.pill, borderColor: moveColor }]}>
              <Text style={[styles.deltaTxt, { color: moveColor }]}>
                {isUp ? '▲' : '▼'} {sign}
                {formatNum(item.delta)} ({sign}
                {item.pct}%)
              </Text>
            </View>
          </View>

          <Text style={[styles.disclaimerLine, { color: C.sub }]}>
            {range} movement view • {item.sourceNote || 'Market Desk'} (Indicative / Feed dependent)
          </Text>
        </View>

        {/* 4 Section Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsRow}
        >
          {TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={[
                  styles.tabPill,
                  { backgroundColor: C.card, borderColor: C.border },
                  active && { backgroundColor: C.accent, borderColor: C.accent },
                ]}
              >
                <Text
                  style={[
                    styles.tabTxt,
                    { color: active ? '#061318' : C.sub },
                    active && { fontWeight: '900' },
                  ]}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {activeTab === 'Overview' ? (
          <>
            {/* Trend Chart Card */}
            <View style={[styles.sectionCard, { backgroundColor: C.card, borderColor: C.border }]}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: C.text }]}>Price Trend</Text>
                <Text style={[styles.sectionHint, { color: C.sub }]}>{item.unit}</Text>
              </View>

              <View style={styles.rangeRow}>
                {RANGES.map((r) => {
                  const active = range === r;
                  return (
                    <TouchableOpacity
                      key={r}
                      onPress={() => setRange(r)}
                      style={[
                        styles.rangeBtn,
                        { backgroundColor: C.pill, borderColor: C.border },
                        active && { backgroundColor: C.accentSoft, borderColor: C.accent },
                      ]}
                    >
                      <Text
                        style={[
                          styles.rangeTxt,
                          { color: active ? C.accent : C.sub },
                          active && { fontWeight: '800' },
                        ]}
                      >
                        {r}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <View style={[styles.chartArea, { backgroundColor: C.surface, borderColor: C.border }]}>
                {series.points.map((pt) => {
                  const pctH = Math.max(16, Math.round((pt.value / maxVal) * 100));
                  return (
                    <View key={pt.label} style={styles.colItem}>
                      <Text style={[styles.ptVal, { color: C.sub }]} numberOfLines={1}>
                        {formatNum(pt.value)}
                      </Text>
                      <View style={styles.trackBox}>
                        <View
                          style={[
                            styles.barShape,
                            { height: `${pctH}%`, backgroundColor: C.accent },
                          ]}
                        />
                      </View>
                      <Text style={[styles.ptLbl, { color: C.text }]}>{pt.label}</Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Low / Average / High Row */}
            <View style={styles.statsTripleRow}>
              <View style={[styles.statBox, { backgroundColor: C.card, borderColor: C.border }]}>
                <Text style={[styles.statLbl, { color: C.sub }]}>{range} Low</Text>
                <Text style={[styles.statVal, { color: C.negative }]}>
                  {formatNum(series.low)}
                </Text>
              </View>
              <View style={[styles.statBox, { backgroundColor: C.card, borderColor: C.border }]}>
                <Text style={[styles.statLbl, { color: C.sub }]}>{range} Average</Text>
                <Text style={[styles.statVal, { color: C.accent }]}>
                  {formatNum(series.avg)}
                </Text>
              </View>
              <View style={[styles.statBox, { backgroundColor: C.card, borderColor: C.border }]}>
                <Text style={[styles.statLbl, { color: C.sub }]}>{range} High</Text>
                <Text style={[styles.statVal, { color: C.positive }]}>
                  {formatNum(series.high)}
                </Text>
              </View>
            </View>

            {/* Market Intelligence Summary */}
            <View style={[styles.sectionCard, { backgroundColor: C.card, borderColor: C.border }]}>
              <Text style={[styles.sectionTitle, { color: C.text }]}>Market Intelligence</Text>
              <Text style={[styles.bodyCopy, { color: C.sub }]}>
                {item.name} is trading around {formatNum(item.currentRate)} {item.unit} ({sign}
                {item.pct}%). Always verify local arrivals, quality specs, moisture/grade, and
                incoterms before locking commercial quotes.
              </Text>
            </View>
          </>
        ) : null}

        {activeTab === 'Analysis' ? (
          <View style={[styles.sectionCard, { backgroundColor: C.card, borderColor: C.border }]}>
            <Text style={[styles.sectionTitle, { color: C.text }]}>
              Demand, Supply & Market Drivers
            </Text>
            <Text style={[styles.bulletCopy, { color: C.sub }]}>
              • Trend Direction: {isUp ? 'Firm / Upward bias' : 'Soft / Pullback bias'} ({sign}
              {item.pct}%).
            </Text>
            <Text style={[styles.bulletCopy, { color: C.sub }]}>
              • Session Window: {item.sessionLabel || 'Active Market Session'}.
            </Text>
            <Text style={[styles.bulletCopy, { color: C.sub }]}>
              • Key Watchpoints: Mandi arrivals, mill/port freight, currency movement, and buyer
              stocking cycles.
            </Text>
          </View>
        ) : null}

        {activeTab === 'Global View' ? (
          <View style={[styles.sectionCard, { backgroundColor: C.card, borderColor: C.border }]}>
            <Text style={[styles.sectionTitle, { color: C.text }]}>
              Market & Corridor Comparison
            </Text>
            <View style={[styles.compRow, { borderBottomColor: C.border }]}>
              <Text style={[styles.compMarket, { color: C.text }]}>{item.market}</Text>
              <Text style={[styles.compRate, { color: C.accent }]}>
                {formatNum(item.currentRate)} {item.unit}
              </Text>
            </View>
            <View style={[styles.compRow, { borderBottomColor: C.border }]}>
              <Text style={[styles.compMarket, { color: C.text }]}>Gulf / Middle East Hub</Text>
              <Text style={[styles.compRate, { color: C.sub }]}>
                {isGlobal ? 'Corridor Quote' : 'Feed / Quote Required'}
              </Text>
            </View>
            <View style={styles.compRow}>
              <Text style={[styles.compMarket, { color: C.text }]}>Southeast / South Asia Hub</Text>
              <Text style={[styles.compRate, { color: C.sub }]}>Feed / Quote Required</Text>
            </View>
          </View>
        ) : null}

        {activeTab === 'Export Opportunity' ? (
          <View style={[styles.sectionCard, { backgroundColor: C.card, borderColor: C.border }]}>
            <Text style={[styles.sectionTitle, { color: C.text }]}>
              Export Opportunity & Market Outlook
            </Text>
            <Text style={[styles.bodyCopy, { color: C.sub }]}>
              Evaluate destination import demand, container/freight availability, and quality
              certification before committing volume. Indicative signals help shortlist markets—confirm
              live buyer LC/payment and port rates independently.
            </Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Bottom Share Report & Price Alert Actions */}
      <View style={[styles.bottomBar, { backgroundColor: C.surface, borderTopColor: C.border }]}>
        <TouchableOpacity
          onPress={() => onOpenShare?.(item)}
          style={[styles.shareBtn, { backgroundColor: C.card, borderColor: C.accent }]}
        >
          <Text style={[styles.shareBtnTxt, { color: C.accent }]}>Share Report</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => onOpenAlert?.(item)}
          style={[styles.alertBtn, { backgroundColor: C.accent }]}
        >
          <Text style={styles.alertBtnTxt}>Price Alert</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnTxt: { fontSize: 15, fontWeight: '900' },
  brandCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoMark: { fontSize: 14, fontWeight: '900' },
  brandName: { fontSize: 14.5, fontWeight: '900', letterSpacing: 0.4 },
  brandSub: { fontSize: 9.5, fontWeight: '800', letterSpacing: 0.8 },
  scroll: { padding: 12, paddingBottom: 24, gap: 10 },
  heroCard: { borderRadius: 16, borderWidth: 1, padding: 14 },
  heroTopRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  thumbBox: {
    width: 56,
    height: 56,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbCode: { fontSize: 11, fontWeight: '900' },
  commodityTitle: { fontSize: 16.5, fontWeight: '900' },
  metaChipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  metaChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    borderWidth: 1,
  },
  metaChipTxt: { fontSize: 10.5, fontWeight: '800' },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    gap: 8,
  },
  priceLabel: { fontSize: 11, fontWeight: '700' },
  priceBig: { fontSize: 22, fontWeight: '900', marginTop: 2 },
  priceUnit: { fontSize: 12, fontWeight: '700' },
  deltaPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  deltaTxt: { fontSize: 12, fontWeight: '900' },
  disclaimerLine: { fontSize: 11, marginTop: 10, fontWeight: '600' },
  tabsRow: { gap: 8, paddingVertical: 2 },
  tabPill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
  },
  tabTxt: { fontSize: 12, fontWeight: '800' },
  sectionCard: { borderRadius: 15, borderWidth: 1, padding: 14 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: { fontSize: 14.5, fontWeight: '900' },
  sectionHint: { fontSize: 11, fontWeight: '700' },
  rangeRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  rangeBtn: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
  },
  rangeTxt: { fontSize: 11.5, fontWeight: '700' },
  chartArea: {
    height: 165,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 10,
    paddingHorizontal: 8,
    paddingTop: 10,
    paddingBottom: 8,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
  },
  colItem: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  ptVal: { fontSize: 8.5, fontWeight: '700', marginBottom: 3 },
  trackBox: { width: '70%', height: 92, justifyContent: 'flex-end', alignItems: 'center' },
  barShape: { width: '100%', borderRadius: 4 },
  ptLbl: { fontSize: 9.5, fontWeight: '700', marginTop: 4 },
  statsTripleRow: { flexDirection: 'row', gap: 8 },
  statBox: {
    flex: 1,
    borderRadius: 13,
    borderWidth: 1,
    padding: 10,
    alignItems: 'center',
  },
  statLbl: { fontSize: 10.5, fontWeight: '700' },
  statVal: { fontSize: 13.5, fontWeight: '900', marginTop: 3 },
  bodyCopy: { fontSize: 12.5, lineHeight: 19, marginTop: 8 },
  bulletCopy: { fontSize: 12.5, lineHeight: 19, marginTop: 8 },
  compRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: 1,
  },
  compMarket: { fontSize: 12.5, fontWeight: '700', flex: 1, paddingRight: 8 },
  compRate: { fontSize: 12, fontWeight: '800' },
  bottomBar: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  shareBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
  },
  shareBtnTxt: { fontSize: 13, fontWeight: '900' },
  alertBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 11,
    alignItems: 'center',
  },
  alertBtnTxt: { color: '#061318', fontSize: 13, fontWeight: '900' },
});
