// src/screens/MarketPulseScreen.js

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
  SafeAreaView,
  Modal,
  StyleSheet,
  Platform,
  Alert,
} from 'react-native';
import { fetchAgmarknetMandis } from '../services/mandiRateService';

function safeRequire(paths) {
  for (let i = 0; i < paths.length; i += 1) {
    try {
      // eslint-disable-next-line import/no-dynamic-require, global-require
      const mod = require(paths[i]);
      if (mod) return mod?.default || mod;
    } catch (e) {
      // try next path
    }
  }
  return null;
}

const TradeSetuuHeader = safeRequire([
  '../src/components/TradeSetuuHeader',
  '../../src/src/components/TradeSetuuHeader',
  '../components/TradeSetuuHeader',
]);

const MarketShareCardModal = safeRequire([
  '../src/components/MarketShareCardModal',
  '../../src/src/components/MarketShareCardModal',
  '../components/MarketShareCardModal',
]);

const MarketAnalysisScreen = safeRequire([
  './MarketAnalysisScreen',
  '../screens/MarketAnalysisScreen',
  '../../src/screens/MarketAnalysisScreen',
]);

const ThemeMod = safeRequire([
  '../src/theme/tradeSetuuTheme',
  '../../src/src/theme/tradeSetuuTheme',
]);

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
    sub: raw.sub || raw.subtext || raw.muted || base.sub,
    accent: raw.accent || base.accent,
    accentSoft: raw.accentSoft || base.accentSoft,
    gold: raw.gold || base.gold,
    positive: raw.positive || base.positive,
    negative: raw.negative || base.negative,
  };
}

const SEED_COMMODITIES = [
  {
    id: 'm1',
    name: 'Paddy (Fine/Superfine/Grade A)',
    market: 'Maddipadu APMC • Local Mandi',
    scope: 'local',
    category: 'Grains',
    unit: '₹ / Qtl',
    baseRate: 2800,
    step: 65,
    mode: 'Live',
    sourceNote: 'Mandi Desk',
  },
  {
    id: 'm2',
    name: '1121 Sella Basmati Rice',
    market: 'Karnal Mandi • Local / Export',
    scope: 'local',
    category: 'Grains',
    unit: '₹ / Qtl',
    baseRate: 7450,
    step: 110,
    mode: 'Live',
    sourceNote: 'Mandi Desk',
  },
  {
    id: 'm3',
    name: 'IR-64 Parboiled Rice (5% Broken)',
    market: 'Raipur Mill Belt • Local Mandi',
    scope: 'local',
    category: 'Grains',
    unit: '₹ / Qtl',
    baseRate: 2540,
    step: 55,
    mode: 'Live',
    sourceNote: 'Mill & Mandi Desk',
  },
  {
    id: 'm4',
    name: 'Yellow Maize (Feed Grade)',
    market: 'Chhindwara APMC • Local Mandi',
    scope: 'local',
    category: 'Grains',
    unit: '₹ / Qtl',
    baseRate: 2290,
    step: 50,
    mode: 'Live',
    sourceNote: 'Mandi Desk',
  },
  {
    id: 'm5',
    name: 'Chana / Chickpeas (FAQ)',
    market: 'Indore / Akola Mandi',
    scope: 'local',
    category: 'Pulses',
    unit: '₹ / Qtl',
    baseRate: 5820,
    step: 85,
    mode: 'Live',
    sourceNote: 'Mandi Desk',
  },
  {
    id: 'm6',
    name: 'Soybean (Fair Average Quality)',
    market: 'Latur / Ujjain Mandi',
    scope: 'local',
    category: 'Oilseeds',
    unit: '₹ / Qtl',
    baseRate: 4680,
    step: 75,
    mode: 'Live',
    sourceNote: 'Mandi Desk',
  },
  {
    id: 'm7',
    name: 'Black Pepper (Ungrabaled)',
    market: 'Mananthavady Market',
    scope: 'local',
    category: 'Spices',
    unit: '₹ / Qtl',
    baseRate: 74000,
    step: 1100,
    mode: 'Live',
    sourceNote: 'Spice Market Desk',
  },
  {
    id: 'm8',
    name: 'Cabbage (Fresh Lot)',
    market: 'Baripada APMC',
    scope: 'local',
    category: 'Vegetables',
    unit: '₹ / Qtl',
    baseRate: 1800,
    step: 70,
    mode: 'Live',
    sourceNote: 'Mandi Desk',
  },
  {
    id: 'm9',
    name: 'Fresh Bananas (Export Grade)',
    market: 'Jalgaon / Bhusaval Belt',
    scope: 'local',
    category: 'Fruits',
    unit: '₹ / Qtl',
    baseRate: 1650,
    step: 55,
    mode: 'Indicative',
    sourceNote: 'Agro Trade Desk',
  },
  {
    id: 'g1',
    name: 'FOB Parboiled Rice (5% Broken)',
    market: 'JNPT / Vizag Port',
    scope: 'global',
    category: 'Grains',
    unit: 'USD / MT',
    baseRate: 465,
    step: 11,
    mode: 'Indicative',
    sourceNote: 'EXIM Export Quote',
  },
  {
    id: 'g2',
    name: 'CIF Yellow Maize (Moisture <14%)',
    market: 'Port Klang / Vietnam',
    scope: 'global',
    category: 'Grains',
    unit: 'USD / MT',
    baseRate: 274,
    step: 8,
    mode: 'Indicative',
    sourceNote: 'Global Grain Desk',
  },
  {
    id: 'g3',
    name: 'FOB 1121 Steam Basmati Rice',
    market: 'Mundra / Kandla Port',
    scope: 'global',
    category: 'Grains',
    unit: 'USD / MT',
    baseRate: 940,
    step: 16,
    mode: 'Indicative',
    sourceNote: 'EXIM Export Quote',
  },
  {
    id: 'g4',
    name: 'Nutmeg Without Shell (ABC Grade)',
    market: 'Jebel Ali / Gulf Trade',
    scope: 'global',
    category: 'Spices',
    unit: 'USD / MT',
    baseRate: 8150,
    step: 140,
    mode: 'Indicative',
    sourceNote: 'Global Spice Desk',
  },
  {
    id: 'g5',
    name: 'CIF Cavendish / Export Bananas',
    market: 'Jebel Ali Port',
    scope: 'global',
    category: 'Fruits',
    unit: 'USD / MT',
    baseRate: 690,
    step: 18,
    mode: 'Indicative',
    sourceNote: 'Reefer Trade Desk',
  },
  {
    id: 'lme1',
    name: 'LME Copper (Grade A)',
    market: 'London Metal Exchange',
    scope: 'global',
    category: 'Metals',
    unit: 'USD / MT',
    baseRate: 9120,
    step: 95,
    mode: 'Indicative',
    sourceNote: 'LME / Metal Desk',
  },
  {
    id: 'lme2',
    name: 'LME Aluminium (High Grade)',
    market: 'London Metal Exchange',
    scope: 'global',
    category: 'Metals',
    unit: 'USD / MT',
    baseRate: 2540,
    step: 38,
    mode: 'Indicative',
    sourceNote: 'LME / Metal Desk',
  },
  {
    id: 'lme3',
    name: 'LME Zinc (Special High Grade)',
    market: 'London Metal Exchange',
    scope: 'global',
    category: 'Metals',
    unit: 'USD / MT',
    baseRate: 2890,
    step: 45,
    mode: 'Indicative',
    sourceNote: 'LME / Metal Desk',
  },
];

const CATEGORIES = [
  'All',
  'Grains',
  'Pulses',
  'Oilseeds',
  'Spices',
  'Fruits',
  'Vegetables',
  'Metals',
];

function getSessionSlot(hour) {
  if (hour < 8) return { idx: 0, label: 'Early Morning' };
  if (hour < 10) return { idx: 1, label: '8:00–10:00 AM Window' };
  if (hour < 12) return { idx: 2, label: '10:00 AM–12:00 PM Mandi Open' };
  if (hour < 15) return { idx: 3, label: 'Afternoon Trade' };
  return { idx: 4, label: 'Evening Session' };
}

function computeDynamicRate(item, nowDate, tick) {
  const dayOfYear = Math.floor(
    (nowDate - new Date(nowDate.getFullYear(), 0, 0)) / 86400000
  );
  const hour = nowDate.getHours();
  const minute = nowDate.getMinutes();
  const second = nowDate.getSeconds();
  const session = getSessionSlot(hour);

  const wave =
    Math.sin(
      dayOfYear * 1.9 +
        session.idx * 2.1 +
        hour * 0.7 +
        minute * 0.15 +
        tick * 1.15 +
        item.id.length
    ) * 0.72 +
    Math.cos(second * 0.35 + tick * 0.9 + item.baseRate * 0.01) * 0.28;

  const delta = Math.round(wave * item.step);
  const currentRate = Math.max(10, item.baseRate + delta);
  const pct =
    item.baseRate > 0
      ? Number((((currentRate - item.baseRate) / item.baseRate) * 100).toFixed(2))
      : 0;

  return {
    currentRate,
    delta,
    pct,
    sessionLabel: session.label,
  };
}

function formatNumber(num) {
  return Number(num || 0).toLocaleString('en-IN');
}

export default function MarketPulseScreen({
  theme = 'dark',
  isDark: isDarkProp,
}) {
  const isDark = typeof isDarkProp === 'boolean' ? isDarkProp : theme !== 'light';
  const C = resolvePulseTheme(isDark);

  const [marketScope, setMarketScope] = useState('local');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [watchlist, setWatchlist] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [apiLocalRecords, setApiLocalRecords] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [tick, setTick] = useState(0);
  const [now, setNow] = useState(() => new Date());

  const [detailItem, setDetailItem] = useState(null);
  const [shareTarget, setShareTarget] = useState(null);
  const [alertTarget, setAlertTarget] = useState(null);
  const [alertPriceInput, setAlertPriceInput] = useState('');
  const [alertDirection, setAlertDirection] = useState('above');

  const runSync = useCallback(async () => {
    setSyncing(true);
    setNow(new Date());
    setTick((t) => t + 1);
    const res = await fetchAgmarknetMandis({ limit: 150 });
    if (res?.isLiveApi && Array.isArray(res.records) && res.records.length > 0) {
      setApiLocalRecords(res.records);
    }
    setSyncing(false);
  }, []);

  useEffect(() => {
    runSync();
    const timer = setInterval(() => {
      setNow(new Date());
      setTick((t) => t + 1);
    }, 5000);
    return () => clearInterval(timer);
  }, [runSync]);

  const toggleWatch = (id) => {
    setWatchlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const items = useMemo(() => {
    const globalItems = SEED_COMMODITIES.filter((it) => it.scope === 'global').map(
      (item, idx) => {
        const calc = computeDynamicRate(item, now, tick + idx);
        return {
          ...item,
          statusTag: 'Indicative',
          ...calc,
        };
      }
    );

    const localSeed = SEED_COMMODITIES.filter((it) => it.scope === 'local').map(
      (item, idx) => {
        const calc = computeDynamicRate(item, now, tick + idx);
        const statusTag = item.mode === 'Live' ? 'Live' : 'Indicative';
        return {
          ...item,
          statusTag,
          ...calc,
        };
      }
    );

    const localCombined =
      apiLocalRecords.length > 0 ? [...apiLocalRecords, ...localSeed] : localSeed;

    return [...localCombined, ...globalItems];
  }, [apiLocalRecords, now, tick]);

  const triggeredAlerts = useMemo(() => {
    return alerts.filter((al) => {
      const liveItem = items.find((it) => it.id === al.itemId);
      if (!liveItem) return false;
      return al.direction === 'above'
        ? liveItem.currentRate >= al.targetPrice
        : liveItem.currentRate <= al.targetPrice;
    });
  }, [alerts, items]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((it) => {
      const okScope =
        marketScope === 'watch'
          ? watchlist.includes(it.id)
          : marketScope === 'alerts'
            ? alerts.some((a) => a.itemId === it.id)
            : it.scope === marketScope;
      const okCat = selectedCategory === 'All' || it.category === selectedCategory;
      const okQ =
        !q ||
        it.name.toLowerCase().includes(q) ||
        it.market.toLowerCase().includes(q) ||
        it.category.toLowerCase().includes(q) ||
        it.statusTag.toLowerCase().includes(q);
      return okScope && okCat && okQ;
    });
  }, [items, marketScope, watchlist, alerts, selectedCategory, query]);

  const openAlertModal = (row) => {
    setAlertTarget(row);
    setAlertDirection('above');
    setAlertPriceInput(String(row.currentRate || ''));
  };

  const savePriceAlert = () => {
    const targetNum = Number(String(alertPriceInput || '').replace(/[^0-9.]/g, ''));
    if (!alertTarget || !Number.isFinite(targetNum) || targetNum <= 0) {
      Alert.alert('Invalid Target', 'Please enter a valid target price.');
      return;
    }

    setAlerts((prev) => {
      const withoutDup = prev.filter((a) => a.itemId !== alertTarget.id);
      return [
        {
          id: `al-${alertTarget.id}-${Date.now()}`,
          itemId: alertTarget.id,
          name: alertTarget.name,
          market: alertTarget.market,
          unit: alertTarget.unit,
          direction: alertDirection,
          targetPrice: targetNum,
        },
        ...withoutDup,
      ];
    });
    setAlertTarget(null);
    setAlertPriceInput('');
  };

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
      {TradeSetuuHeader ? (
        <TradeSetuuHeader
          title="Market Pulse"
          subtitle={`${dateString} • ${timeString} • ${filteredItems.length} items${
            triggeredAlerts.length > 0 ? ` • ${triggeredAlerts.length} Alert Hit` : ''
          }`}
          theme={theme}
          isDark={isDark}
          onRefresh={runSync}
          syncing={syncing}
        />
      ) : (
        <View style={[styles.topBar, { backgroundColor: C.card, borderBottomColor: C.border }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.title, { color: C.text }]}>Market Pulse</Text>
            <Text style={[styles.subTitle, { color: C.sub }]}>
              {dateString} • {timeString} • {filteredItems.length} items
              {triggeredAlerts.length > 0 ? ` • ${triggeredAlerts.length} Alert Hit` : ''}
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={runSync}
            style={[styles.refreshBtn, { backgroundColor: C.accentSoft, borderColor: C.accent }]}
          >
            <Text style={[styles.refreshTxt, { color: C.accent }]}>
              {syncing ? '↻ Syncing...' : '↻ Sync'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={[styles.searchBoxWrap, { backgroundColor: C.bg }]}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search commodity, mandi, FOB, LME, or category..."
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

      <View style={styles.scopeRow}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setMarketScope('local')}
          style={[
            styles.scopeBtn,
            { backgroundColor: C.card, borderColor: C.border },
            marketScope === 'local' && { backgroundColor: C.accent, borderColor: C.accent },
          ]}
        >
          <Text
            style={[
              styles.scopeTxt,
              { color: marketScope === 'local' ? '#F2F4F7' : C.text },
            ]}
          >
            Local
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setMarketScope('global')}
          style={[
            styles.scopeBtn,
            { backgroundColor: C.card, borderColor: C.border },
            marketScope === 'global' && { backgroundColor: C.accent, borderColor: C.accent },
          ]}
        >
          <Text
            style={[
              styles.scopeTxt,
              { color: marketScope === 'global' ? '#F2F4F7' : C.text },
            ]}
          >
            Global & LME
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setMarketScope('watch')}
          style={[
            styles.miniScopeBtn,
            { backgroundColor: C.card, borderColor: C.border },
            marketScope === 'watch' && { backgroundColor: C.accentSoft, borderColor: C.accent },
          ]}
        >
          <Text
            style={[
              styles.scopeTxt,
              { color: marketScope === 'watch' ? C.accent : C.text },
            ]}
          >
            ★ ({watchlist.length})
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setMarketScope('alerts')}
          style={[
            styles.miniScopeBtn,
            { backgroundColor: C.card, borderColor: C.border },
            marketScope === 'alerts' && { backgroundColor: C.accentSoft, borderColor: C.accent },
          ]}
        >
          <Text
            style={[
              styles.scopeTxt,
              { color: marketScope === 'alerts' ? C.accent : C.text },
            ]}
          >
            🔔 ({alerts.length})
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.catBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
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
      </View>

      <ScrollView
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {marketScope === 'alerts' && alerts.length > 0 ? (
          <View style={[styles.alertSummaryCard, { backgroundColor: C.card, borderColor: C.border }]}>
            <Text style={[styles.alertSummaryTitle, { color: C.text }]}>Active Price Alerts</Text>
            {alerts.map((al) => {
              const liveItem = items.find((i) => i.id === al.itemId);
              const isHit = liveItem
                ? al.direction === 'above'
                  ? liveItem.currentRate >= al.targetPrice
                  : liveItem.currentRate <= al.targetPrice
                : false;

              return (
                <View key={al.id} style={[styles.alertRow, { borderTopColor: C.border }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.alertItemName, { color: C.text }]}>{al.name}</Text>
                    <Text style={[styles.alertMeta, { color: isHit ? C.positive : C.sub }]}>
                      Target {al.direction === 'above' ? '≥' : '≤'} {formatNumber(al.targetPrice)} {al.unit}
                      {liveItem ? ` • Now ${formatNumber(liveItem.currentRate)}` : ''}
                      {isHit ? ' • TRIGGERED' : ''}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => setAlerts((prev) => prev.filter((x) => x.id !== al.id))}
                  >
                    <Text style={{ color: C.negative, fontSize: 12, fontWeight: '800' }}>Remove</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        ) : null}

        {filteredItems.map((row) => {
          const isUp = row.delta >= 0;
          const isLive = row.statusTag === 'Live';
          const isWatched = watchlist.includes(row.id);
          const hasAlert = alerts.some((a) => a.itemId === row.id);
          const moveColor = isUp ? C.positive : C.negative;
          const sign = isUp ? '+' : '';

          return (
            <View
              key={row.id}
              style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}
            >
              <View style={styles.cardTopRow}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={[styles.catMeta, { color: C.accent }]}>
                    {row.category.toUpperCase()} • {row.statusTag}
                  </Text>
                  <Text style={[styles.commodityName, { color: C.text }]}>{row.name}</Text>
                  <Text style={[styles.marketName, { color: C.sub }]}>
                    {row.market} • {row.sessionLabel}
                  </Text>
                </View>

                <View style={{ alignItems: 'flex-end' }}>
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

                  <Text style={[styles.rateValue, { color: C.text }]}>
                    {formatNumber(row.currentRate)}
                  </Text>
                  <Text style={[styles.unitLabel, { color: C.sub }]}>{row.unit}</Text>
                </View>
              </View>

              <View style={[styles.rateRow, { borderTopColor: C.border }]}>
                <Text style={[styles.sourceMeta, { color: C.sub }]}>
                  {row.sourceNote} • {row.statusTag}
                </Text>

                <Text style={[styles.shiftText, { color: moveColor }]}>
                  {sign}
                  {formatNumber(row.delta)} ({sign}
                  {row.pct}%)
                </Text>
              </View>

              <View style={styles.actionRow}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setDetailItem(row)}
                >
                  <Text style={[styles.linkAction, { color: C.accent }]}>Details & Chart ›</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => toggleWatch(row.id)}
                >
                  <Text style={[styles.actionTxt, { color: isWatched ? C.accent : C.sub }]}>
                    {isWatched ? '★ Watched' : '☆ Watch'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => openAlertModal(row)}
                >
                  <Text style={[styles.actionTxt, { color: hasAlert ? C.gold : C.sub }]}>
                    {hasAlert ? '🔔 Alert Set' : '🔔 Alert'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setShareTarget(row)}
                >
                  <Text style={[styles.actionTxt, { color: C.sub }]}>Share ↗</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        {filteredItems.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: C.card, borderColor: C.border }]}>
            <Text style={[styles.emptyTxt, { color: C.sub }]}>
              {marketScope === 'watch'
                ? 'Watchlist is empty. Tap ☆ Watch on any commodity card.'
                : marketScope === 'alerts'
                  ? 'No active alerts yet. Tap 🔔 Alert on any commodity card.'
                  : 'No commodities match the current filter.'}
            </Text>
          </View>
        ) : null}
      </ScrollView>

      {/* Details / Full Analysis Modal */}
      <Modal visible={!!detailItem} animationType="slide">
        {MarketAnalysisScreen ? (
          <MarketAnalysisScreen
            item={detailItem}
            theme={theme}
            isDark={isDark}
            onClose={() => setDetailItem(null)}
            onOpenShare={(target) => {
              setDetailItem(null);
              setShareTarget(target);
            }}
            onOpenAlert={(target) => {
              setDetailItem(null);
              openAlertModal(target);
            }}
          />
        ) : null}
      </Modal>

      {/* Market Watch Share Card Modal */}
      {MarketShareCardModal ? (
        <MarketShareCardModal
          visible={!!shareTarget}
          item={shareTarget}
          onClose={() => setShareTarget(null)}
          onOpenFullReport={(target) => setDetailItem(target)}
        />
      ) : null}

      {/* Alert Modal */}
      <Modal visible={!!alertTarget} transparent animationType="fade">
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: C.card, borderColor: C.border }]}>
            <Text style={[styles.modalTitle, { color: C.text }]}>Price Alert — {alertTarget?.name}</Text>
            <Text style={[styles.marketName, { color: C.sub, marginBottom: 10 }]}>
              Current: {formatNumber(alertTarget?.currentRate)} {alertTarget?.unit}
            </Text>

            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
              {[
                { key: 'above', label: 'Rate Goes Above (≥)' },
                { key: 'below', label: 'Rate Drops Below (≤)' },
              ].map((opt) => {
                const active = alertDirection === opt.key;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    onPress={() => setAlertDirection(opt.key)}
                    style={[
                      styles.dirBtn,
                      { backgroundColor: C.pill, borderColor: C.border },
                      active && { backgroundColor: C.accentSoft, borderColor: C.accent },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? C.accent : C.sub,
                        fontSize: 11.5,
                        fontWeight: '800',
                      }}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <TextInput
              value={alertPriceInput}
              onChangeText={setAlertPriceInput}
              keyboardType="numeric"
              placeholder={`Target price (${alertTarget?.unit || '₹ / Qtl'})`}
              placeholderTextColor={C.sub}
              style={[
                styles.searchInput,
                { backgroundColor: C.pill, borderColor: C.border, color: C.text, marginBottom: 12 },
              ]}
            />

            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                style={[styles.secondaryBtn, { backgroundColor: C.pill, borderColor: C.border }]}
                onPress={() => setAlertTarget(null)}
              >
                <Text style={{ color: C.text, fontWeight: '800', fontSize: 12.5 }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.primaryBtn, { backgroundColor: C.accent }]}
                onPress={savePriceAlert}
              >
                <Text style={{ color: '#F2F4F7', fontWeight: '800', fontSize: 12.5 }}>Save Alert</Text>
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
  scopeRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingTop: 8,
    gap: 6,
  },
  scopeBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
  },
  miniScopeBtn: {
    paddingHorizontal: 9,
    paddingVertical: 8,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
  },
  scopeTxt: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  catBar: {
    minHeight: 46,
    justifyContent: 'center',
  },
  catContent: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    gap: 8,
    alignItems: 'center',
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
  alertSummaryCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    marginBottom: 4,
  },
  alertSummaryTitle: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 4,
  },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    marginTop: 8,
    borderTopWidth: 1,
  },
  alertItemName: { fontSize: 13, fontWeight: '800' },
  alertMeta: { fontSize: 11, marginTop: 2, fontWeight: '700' },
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
  catMeta: {
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  commodityName: {
    fontSize: 14.5,
    fontWeight: '800',
    marginTop: 2,
  },
  marketName: {
    fontSize: 11.5,
    marginTop: 2,
  },
  modeBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 1,
  },
  modeTxt: {
    fontSize: 10.5,
    fontWeight: '800',
  },
  rateValue: {
    fontSize: 18,
    fontWeight: '900',
    marginTop: 4,
  },
  unitLabel: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  rateRow: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sourceMeta: {
    fontSize: 11,
    fontWeight: '600',
  },
  shiftText: {
    fontSize: 12,
    fontWeight: '800',
  },
  actionRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  linkAction: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  actionTxt: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  emptyCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 20,
    alignItems: 'center',
  },
  emptyTxt: {
    fontSize: 13,
    textAlign: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
  },
  modalTitle: { fontSize: 16, fontWeight: '900' },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  secondaryBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  primaryBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  dirBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
});
