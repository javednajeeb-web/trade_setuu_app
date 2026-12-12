/**
 * Trade SETUU — World Clock Screen (v1.0)
 * File: src/src/features/world-clock/screens/WorldClockScreen.js
 *
 * Module: Smart Utilities
 * Features:
 * - Live local time & business hours indicator across major trade zones/ports
 * - Pinned Watchlist, Search & Region Filter
 * - Custom Reference Hour Converter
 * - Business Hours Overlap summary
 * - Clean hand-off option to Trade Calendar (no duplicate calendar logic)
 */

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { WORLD_CLOCK_ZONES } from '../config/worldClockConfig';
import {
  formatZoneClock,
  convertReferenceHour,
  computeBusinessOverlapHours,
  togglePinnedZone,
} from '../services/worldClockService';

export default function WorldClockScreen({
  onOpenTradeCalendar,
  isDark = true,
  themeColors = null,
  palette = null,
  appLanguage = 'English',
  fontScale = 1,
}) {
  const isHi = appLanguage === 'हिन्दी';
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);

  const activeTheme = palette || themeColors || {};

  const T = useMemo(() => {
    if (isDark) {
      return {
        bg: activeTheme.bg || '#181C20',
        card: activeTheme.cards?.default?.bg || activeTheme.card || '#20262C',
        innerCard: activeTheme.cards?.inner?.bg || activeTheme.surface || '#20262C',
        innerBorder: activeTheme.cards?.inner?.border || 'rgba(230, 182, 92, 0.34)',
        pill: activeTheme.pill || '#283038',
        border: activeTheme.border || '#35404A',
        text: activeTheme.text || '#F1F4F7',
        sub: activeTheme.sub || activeTheme.subtext || '#A6B2BE',
        teal: activeTheme.accent || activeTheme.teal || '#17A99B',
        tealSoft: activeTheme.accentSoft || activeTheme.tealSoft || 'rgba(23, 169, 155, 0.16)',
        amber: activeTheme.amber || activeTheme.gold || '#E6B65C',
        amberSoft: activeTheme.amberSoft || activeTheme.amberSoft || 'rgba(230, 182, 92, 0.16)',
        btnText: activeTheme.button?.primaryText || '#071716',
      };
    }
    return {
      bg: activeTheme.bg || '#E5E8EC',
      card: activeTheme.cards?.default?.bg || activeTheme.card || '#F7F9FA',
      innerCard: activeTheme.cards?.inner?.bg || activeTheme.surface || '#F7F9FA',
      innerBorder: activeTheme.cards?.inner?.border || 'rgba(196, 139, 36, 0.36)',
      pill: activeTheme.pill || '#EEF1F4',
      border: activeTheme.border || '#CFD6DE',
      text: activeTheme.text || '#1B2229',
      sub: activeTheme.sub || activeTheme.subtext || '#52606E',
      teal: activeTheme.accent || activeTheme.teal || '#0E8A7E',
      tealSoft: activeTheme.accentSoft || activeTheme.tealSoft || 'rgba(14, 138, 126, 0.12)',
      amber: activeTheme.amber || activeTheme.gold || '#C48B24',
      amberSoft: activeTheme.amberSoft || activeTheme.amberSoft || 'rgba(196, 139, 36, 0.13)',
      btnText: activeTheme.button?.primaryText || '#FFFFFF',
    };
  }, [isDark, activeTheme]);

  const [nowDate, setNowDate] = useState(() => new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [pinnedIds, setPinnedIds] = useState(() =>
    WORLD_CLOCK_ZONES.filter((z) => z.defaultPinned).map((z) => z.id)
  );
  const [baseHour24, setBaseHour24] = useState(14); // default 14:00 (2 PM)
  const [baseZoneId, setBaseZoneId] = useState('wc_in_rpr');
  const [converterOpen, setConverterOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setNowDate(new Date());
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const handleTogglePin = useCallback((zoneId) => {
    setPinnedIds((prev) => togglePinnedZone(prev, zoneId));
  }, []);

  const filteredZones = useMemo(() => {
    const q = String(searchQuery || '').trim().toLowerCase();
    const list = WORLD_CLOCK_ZONES.filter((z) => {
      if (!q) return true;
      const hay = [
        z.cityEn,
        z.cityHi,
        z.countryEn,
        z.countryHi,
        z.regionEn,
        z.regionHi,
        z.portTag,
        z.timeZone,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });

    // Pinned zones first
    return [...list].sort((a, b) => {
      const aPin = pinnedIds.includes(a.id) ? 0 : 1;
      const bPin = pinnedIds.includes(b.id) ? 0 : 1;
      return aPin - bPin;
    });
  }, [searchQuery, pinnedIds]);

  const pinnedZones = useMemo(
    () => WORLD_CLOCK_ZONES.filter((z) => pinnedIds.includes(z.id)),
    [pinnedIds]
  );

  const overlapInfo = useMemo(
    () => computeBusinessOverlapHours(pinnedZones),
    [pinnedZones]
  );

  const baseZone = useMemo(
    () => WORLD_CLOCK_ZONES.find((z) => z.id === baseZoneId) || WORLD_CLOCK_ZONES[0],
    [baseZoneId]
  );

  const locale = isHi ? 'hi-IN' : 'en-IN';

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: T.bg }}
      contentContainerStyle={styles.scrollBody}
      showsVerticalScrollIndicator={false}
    >
      {/* Header & Search */}
      <View style={[styles.topCard, { backgroundColor: T.card, borderColor: T.border }]}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.screenTitle, { color: T.text, fontSize: fs(20) }]}>
              {isHi ? 'वर्ल्ड क्लॉक' : 'World Clock'}
            </Text>
            <Text style={[styles.screenSub, { color: T.sub, fontSize: fs(11.5) }]}>
              {isHi
                ? 'प्रमुख व्यापारिक शहरों, पोर्ट्स व टाइम ज़ोन का समय'
                : 'Live trade hub clocks, time conversion & overlap'}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => setConverterOpen((v) => !v)}
            style={[
              styles.actionChip,
              {
                backgroundColor: converterOpen ? T.tealSoft : T.pill,
                borderColor: converterOpen ? T.teal : T.border,
              },
            ]}
          >
            <Text style={{ color: converterOpen ? T.teal : T.text, fontSize: fs(11), fontWeight: '800' }}>
              {isHi ? 'टाइम कन्वर्टर' : 'Converter'}
            </Text>
          </TouchableOpacity>
        </View>

        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={
            isHi
              ? 'शहर, देश (UAE, Singapore) या पोर्ट खोजें...'
              : 'Search city, country (UAE, Singapore) or port...'
          }
          placeholderTextColor={T.sub}
          style={[
            styles.searchInp,
            { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12) },
          ]}
        />
      </View>

      {/* Business Hours Overlap Card (Pinned Zones) */}
      <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
        <View style={styles.rowBetween}>
          <Text style={[styles.sectionTitle, { color: T.text, fontSize: fs(14) }]}>
            {isHi
              ? `पिन किए गए ज़ोन का वर्किंग ओवरलैप (${pinnedZones.length})`
              : `Pinned Zones Working Overlap (${pinnedZones.length})`}
          </Text>
          {typeof onOpenTradeCalendar === 'function' ? (
            <TouchableOpacity onPress={onOpenTradeCalendar}>
              <Text style={{ color: T.teal, fontSize: fs(11), fontWeight: '800' }}>
                {isHi ? 'ट्रेड कैलेंडर →' : 'Trade Calendar →'}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <Text style={{ color: T.amber, fontSize: fs(11.5), fontWeight: '700', lineHeight: 16 }}>
          {overlapInfo.summaryText}
        </Text>
      </View>

      {/* Optional Custom Time Converter */}
      {converterOpen ? (
        <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.innerBorder }]}>
          <Text style={[styles.sectionTitle, { color: T.teal, fontSize: fs(14) }]}>
            {isHi ? 'कस्टम समय रूपांतरण (Reference Hour)' : 'Custom Reference Hour Converter'}
          </Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
            {WORLD_CLOCK_ZONES.slice(0, 6).map((z) => {
              const active = z.id === baseZoneId;
              return (
                <TouchableOpacity
                  key={z.id}
                  onPress={() => setBaseZoneId(z.id)}
                  style={[
                    styles.smallChip,
                    { backgroundColor: active ? T.tealSoft : T.pill, borderColor: active ? T.teal : T.border },
                  ]}
                >
                  <Text style={{ color: active ? T.teal : T.text, fontSize: fs(10.5), fontWeight: '800' }}>
                    {isHi ? z.cityHi : z.cityEn}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.hourSelectorRow}>
            {[9, 11, 14, 16, 18, 21].map((hr) => {
              const active = baseHour24 === hr;
              return (
                <TouchableOpacity
                  key={hr}
                  onPress={() => setBaseHour24(hr)}
                  style={[
                    styles.hourChip,
                    { backgroundColor: active ? T.amberSoft : T.pill, borderColor: active ? T.amber : T.border },
                  ]}
                >
                  <Text style={{ color: active ? T.amber : T.text, fontSize: fs(11), fontWeight: '800' }}>
                    {`${String(hr).padStart(2, '0')}:00`}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.listGap}>
            {pinnedZones.map((pz) => (
              <View
                key={`conv_${pz.id}`}
                style={[styles.convRow, { backgroundColor: T.pill, borderColor: T.border }]}
              >
                <Text style={{ color: T.text, fontSize: fs(12), fontWeight: '700', flex: 1 }}>
                  {isHi ? pz.cityHi : pz.cityEn}
                </Text>
                <Text style={{ color: T.teal, fontSize: fs(12), fontWeight: '900' }}>
                  {convertReferenceHour(baseHour24, baseZone.timeZone, pz.timeZone, nowDate)}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {/* Zone & Port Clock Cards */}
      <View style={styles.listGap}>
        {filteredZones.map((zone) => {
          const clock = formatZoneClock(zone, nowDate, locale);
          const isPinned = pinnedIds.includes(zone.id);
          return (
            <View
              key={zone.id}
              style={[
                styles.zoneCard,
                {
                  backgroundColor: T.card,
                  borderColor: isPinned ? T.innerBorder : T.border,
                },
              ]}
            >
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: T.text, fontSize: fs(14), fontWeight: '900' }}>
                    {isHi ? zone.cityHi : zone.cityEn}
                  </Text>
                  <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 1 }}>
                    {`${isHi ? zone.countryHi : zone.countryEn} • ${
                      isHi ? zone.regionHi : zone.regionEn
                    } • ${zone.portTag}`}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => handleTogglePin(zone.id)}
                  style={[
                    styles.pinBtn,
                    {
                      backgroundColor: isPinned ? T.amberSoft : T.pill,
                      borderColor: isPinned ? T.amber : T.border,
                    },
                  ]}
                >
                  <Text style={{ color: isPinned ? T.amber : T.sub, fontSize: fs(11), fontWeight: '800' }}>
                    {isPinned ? '📌 Pinned' : '+ Pin'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={[styles.clockBottomRow, { marginTop: 8 }]}>
                <View>
                  <Text style={{ color: T.teal, fontSize: fs(17), fontWeight: '900' }}>
                    {clock.timeStr}
                  </Text>
                  <Text style={{ color: T.sub, fontSize: fs(10.5) }}>
                    {`${clock.dateStr} • ${zone.timeZone}`}
                  </Text>
                </View>

                <View
                  style={[
                    styles.statusTag,
                    {
                      backgroundColor: clock.isBusinessOpen ? T.tealSoft : T.pill,
                      borderColor: clock.isBusinessOpen ? T.teal : T.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: clock.isBusinessOpen ? T.teal : T.sub,
                      fontSize: fs(10),
                      fontWeight: '800',
                    }}
                  >
                    {clock.isBusinessOpen
                      ? isHi
                        ? 'कारोबारी समय खुला'
                        : 'Business Hours'
                      : isHi
                      ? 'ऑफ-ऑवर्स'
                      : 'Off-Hours'}
                  </Text>
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollBody: {
    padding: 13,
    paddingBottom: 110,
    gap: 11,
  },
  topCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  sectionCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  screenTitle: {
    fontWeight: '900',
  },
  screenSub: {
    marginTop: 2,
    fontWeight: '500',
  },
  sectionTitle: {
    fontWeight: '800',
  },
  actionChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  searchInp: {
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  chipRow: {
    gap: 6,
  },
  smallChip: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  hourSelectorRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  hourChip: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 7,
    borderWidth: 1,
  },
  listGap: {
    gap: 8,
  },
  convRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
  },
  zoneCard: {
    borderRadius: 13,
    borderWidth: 1,
    padding: 11,
  },
  pinBtn: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  clockBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
});
