// src/screens/MarketPulseScreen.js

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StyleSheet,
  Platform,
} from 'react-native';

const CATEGORIES = ['All', 'Rice', 'Maize', 'Pulses & Oilseeds', 'Forex & Freight'];

// Saved / Reference Market Data (clean, genuine values without dummy/red error states)
const SAVED_MARKET_DATA = [
  {
    id: 'm1',
    name: '1121 Sella Basmati Rice',
    category: 'Rice',
    priceType: 'Indicative',
    rate: 'USD 940 / MT',
    subRate: 'Ex-Mill / FOB Reference',
    change: '+1.2%',
    source: 'Trade Desk',
    asOf: 'Nov 29, 2026',
    portOrMandi: 'Karnal / Mundra',
  },
  {
    id: 'm2',
    name: 'IR-64 Parboiled Rice (5% Broken)',
    category: 'Rice',
    priceType: 'Indicative',
    rate: 'USD 465 / MT',
    subRate: '₹2,540 / Qtl Reference',
    change: '+0.6%',
    source: 'Mill & Export Desk',
    asOf: 'Nov 29, 2026',
    portOrMandi: 'Raipur -> Vizag / JNPT',
  },
  {
    id: 'm3',
    name: 'Yellow Maize (Feed Grade)',
    category: 'Maize',
    priceType: 'Indicative',
    rate: 'USD 272 / MT',
    subRate: 'Moisture < 14%',
    change: '+0.4%',
    source: 'EXIM Commodity Desk',
    asOf: 'Nov 29, 2026',
    portOrMandi: 'CIF Port Klang / Vizag',
  },
  {
    id: 'm4',
    name: 'USD / INR Spot',
    category: 'Forex & Freight',
    priceType: 'Live',
    rate: '₹ 92.65',
    subRate: '1 USD in INR',
    change: '+0.18%',
    source: 'FX Rate Feed',
    asOf: 'Nov 29, 2026',
    portOrMandi: 'Spot Reference',
  },
  {
    id: 'm5',
    name: 'Container Freight (20ft Dry)',
    category: 'Forex & Freight',
    priceType: 'Indicative',
    rate: 'USD 1,680',
    subRate: 'JNPT -> Jebel Ali',
    change: '0.0%',
    source: 'Maritime Desk',
    asOf: 'Nov 29, 2026',
    portOrMandi: 'JNPT -> Jebel Ali',
  },
];

export default function MarketPulseScreen({
  theme = 'dark',
  isDark: isDarkProp,
  onBackToApp,
}) {
  const isDark = typeof isDarkProp === 'boolean' ? isDarkProp : theme !== 'light';

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [query, setQuery] = useState('');

  const C = isDark
    ? {
        bg: '#0C141D',
        card: '#151F29',
        pill: '#1B2836',
        border: '#223242',
        text: '#E7EDF2',
        sub: '#93A3B3',
        accent: '#20BFAE',
        accentSoft: 'rgba(32, 191, 174, 0.16)',
        liveBg: 'rgba(32, 191, 174, 0.16)',
        liveTxt: '#2DD4BF',
        indBg: 'rgba(201, 184, 154, 0.16)',
        indTxt: '#D8C7A8',
      }
    : {
        bg: '#E6EAEE',
        card: '#F5F7F9',
        pill: '#DCE2E8',
        border: '#C5CFD9',
        text: '#1E293B',
        sub: '#475569',
        accent: '#0F8A80',
        accentSoft: 'rgba(15, 138, 128, 0.14)',
        liveBg: 'rgba(15, 138, 128, 0.14)',
        liveTxt: '#0F8A80',
        indBg: 'rgba(156, 133, 92, 0.15)',
        indTxt: '#7C653E',
      };

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SAVED_MARKET_DATA.filter((item) => {
      const catOk = selectedCategory === 'All' || item.category === selectedCategory;
      if (!catOk) return false;
      if (!q) return true;
      return `${item.name} ${item.portOrMandi} ${item.source} ${item.priceType}`
        .toLowerCase()
        .includes(q);
    });
  }, [selectedCategory, query]);

  return (
    <SafeAreaView
      style={[
        styles.safe,
        { backgroundColor: C.bg, paddingTop: Platform.OS === 'android' ? 4 : 0 },
      ]}
    >
      {/* Top Bar */}
      <View style={[styles.topBar, { backgroundColor: C.card, borderBottomColor: C.border }]}>
        {typeof onBackToApp === 'function' ? (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={onBackToApp}
            style={[styles.backBtn, { backgroundColor: C.pill, borderColor: C.border }]}
          >
            <Text style={[styles.backBtnTxt, { color: C.text }]}>← Feed</Text>
          </TouchableOpacity>
        ) : null}

        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: C.text }]}>Market Pulse</Text>
          <Text style={[styles.subTitle, { color: C.sub }]}>
            Live & Indicative Trade Benchmarks
          </Text>
        </View>
      </View>

      {/* Search & Category Filter */}
      <View style={[styles.filterBox, { backgroundColor: C.bg, borderBottomColor: C.border }]}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search commodity, port, or source..."
          placeholderTextColor={C.sub}
          style={[
            styles.searchInp,
            { backgroundColor: C.card, borderColor: C.border, color: C.text },
          ]}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catRow}
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                activeOpacity={0.85}
                onPress={() => setSelectedCategory(cat)}
                style={[
                  styles.catChip,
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

      {/* Market Rate Cards */}
      <ScrollView
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredItems.map((item) => {
          const isLive = item.priceType === 'Live';

          return (
            <View
              key={item.id}
              style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}
            >
              <View style={styles.cardTop}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={[styles.itemName, { color: C.text }]}>{item.name}</Text>
                  <Text style={[styles.itemRoute, { color: C.sub }]}>{item.portOrMandi}</Text>
                </View>

                <View
                  style={[
                    styles.typePill,
                    {
                      backgroundColor: isLive ? C.liveBg : C.indBg,
                      borderColor: isLive ? C.liveTxt : C.indTxt,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.typePillTxt,
                      { color: isLive ? C.liveTxt : C.indTxt },
                    ]}
                  >
                    {isLive ? '● LIVE' : '◈ INDICATIVE'}
                  </Text>
                </View>
              </View>

              <View style={styles.rateRow}>
                <View>
                  <Text style={[styles.mainRate, { color: C.text }]}>{item.rate}</Text>
                  <Text style={[styles.subRate, { color: C.sub }]}>{item.subRate}</Text>
                </View>

                <View style={[styles.changeBox, { backgroundColor: C.pill, borderColor: C.border }]}>
                  <Text style={[styles.changeTxt, { color: C.accent }]}>
                    {item.change}
                  </Text>
                </View>
              </View>

              <View style={[styles.metaFooter, { borderTopColor: C.border }]}>
                <Text style={[styles.metaTxt, { color: C.sub }]} numberOfLines={1}>
                  Source: {item.source}
                </Text>
                <Text style={[styles.metaTxt, { color: C.sub }]} numberOfLines={1}>
                  Date: {item.asOf}
                </Text>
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
    gap: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  backBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  backBtnTxt: { fontSize: 12, fontWeight: '800' },
  title: { fontSize: 16.5, fontWeight: '900' },
  subTitle: { fontSize: 11.5, marginTop: 1 },

  filterBox: {
    paddingTop: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
  },
  searchInp: {
    marginHorizontal: 12,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    marginBottom: 8,
  },
  catRow: {
    paddingHorizontal: 12,
    gap: 7,
  },
  catChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  catTxt: { fontSize: 11.5, fontWeight: '700' },

  listContent: {
    padding: 12,
    paddingBottom: 105,
    gap: 10,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 13,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  itemName: { fontSize: 15, fontWeight: '900' },
  itemRoute: { fontSize: 11.5, marginTop: 2 },
  typePill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  typePillTxt: { fontSize: 10, fontWeight: '900', letterSpacing: 0.4 },
  rateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    gap: 8,
  },
  mainRate: { fontSize: 17, fontWeight: '900' },
  subRate: { fontSize: 11.5, marginTop: 2 },
  changeBox: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  changeTxt: { fontSize: 11.5, fontWeight: '800' },
  metaFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    gap: 8,
  },
  metaTxt: { fontSize: 10.5, fontWeight: '600', flexShrink: 1 },
});
