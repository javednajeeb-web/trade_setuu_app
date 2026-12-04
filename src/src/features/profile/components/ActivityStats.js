/**
 * Trade SETUU — Activity Stats Component
 * File: src/src/features/profile/components/ActivityStats.js
 *
 * Displays real business/profile activity statistics without fabricated metrics.
 * Supports Teal + Soft Amber palette, Active status indicator, theme,
 * appLanguage, and fontScale.
 */

import React, { useMemo, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';

const ACTIVITY_STRINGS = {
  English: {
    title: 'Business Activity',
    subtitle: 'Recorded trade & profile metrics',
    activeBadge: 'Active',
    posts: 'Posts & Listings',
    products: 'Products',
    connections: 'Connections',
    responseRate: 'Response Rate',
    avgResponse: 'Avg. Response',
    notAvailable: '—',
  },
  हिन्दी: {
    title: 'बिज़नेस एक्टिविटी',
    subtitle: 'दर्ज ट्रेड और प्रोफ़ाइल आँकड़े',
    activeBadge: 'एक्टिव',
    posts: 'पोस्ट्स व लिस्टिंग्स',
    products: 'प्रोडक्ट्स',
    connections: 'कनेक्शन्स',
    responseRate: 'रेस्पॉन्स रेट',
    avgResponse: 'औसत जवाब समय',
    notAvailable: '—',
  },
};

function getActivityStrings(appLanguage) {
  return ACTIVITY_STRINGS[appLanguage] || ACTIVITY_STRINGS.English;
}

export default function ActivityStats({
  stats = null,
  responsePerformance = null,
  hasUploadedDocuments = false,
  isDark = true,
  themeColors = null,
  appLanguage = 'English',
  fontScale = 1,
  style,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const strings = useMemo(() => getActivityStrings(appLanguage), [appLanguage]);

  const palette = useMemo(() => {
    const base = isDark
      ? {
          card: '#0C1E2C',
          surface: '#091722',
          border: '#1B3A4E',
          text: '#F0F6FA',
          subtext: '#95AEC0',
          teal: '#14B8A6',
          tealSoft: 'rgba(20, 184, 166, 0.16)',
          amber: '#F59E0B',
          amberSoft: 'rgba(245, 158, 11, 0.16)',
          accent: '#14B8A6',
          accentSoft: 'rgba(20, 184, 166, 0.16)',
        }
      : {
          card: '#FFFFFF',
          surface: '#E9EEF3',
          border: '#CBD5E1',
          text: '#0F172A',
          subtext: '#475569',
          teal: '#0F8A80',
          tealSoft: 'rgba(15, 138, 128, 0.14)',
          amber: '#D97706',
          amberSoft: 'rgba(217, 119, 6, 0.14)',
          accent: '#0F8A80',
          accentSoft: 'rgba(15, 138, 128, 0.14)',
        };

    if (!themeColors) return base;
    const mergedTeal = themeColors.teal || themeColors.accent || base.teal;
    const mergedAmber = themeColors.amber || themeColors.gold || base.amber;
    return {
      ...base,
      ...themeColors,
      teal: mergedTeal,
      tealSoft: themeColors.tealSoft || themeColors.accentSoft || base.tealSoft,
      amber: mergedAmber,
      amberSoft: themeColors.amberSoft || base.amberSoft,
      accent: mergedTeal,
      accentSoft: themeColors.accentSoft || base.accentSoft,
    };
  }, [themeColors, isDark]);

  const hasRecordedActivity = useMemo(() => {
    const posts = Number(stats?.postsCount) || 0;
    const prods = Number(stats?.productsCount) || 0;
    const conns = Number(stats?.connectionsCount) || 0;
    const rate = responsePerformance?.responseRate ?? stats?.responseRate;
    return posts > 0 || prods > 0 || conns > 0 || Boolean(rate);
  }, [stats, responsePerformance]);

  const showActiveBadge = Boolean(hasUploadedDocuments && hasRecordedActivity);

  const formatCount = (val) => {
    if (typeof val === 'number' && !Number.isNaN(val)) {
      return String(val);
    }
    if (typeof val === 'string' && val.trim() !== '') {
      return val.trim();
    }
    return strings.notAvailable;
  };

  const formatRate = (val) => {
    if (typeof val === 'number' && !Number.isNaN(val)) {
      return `${val}%`;
    }
    if (typeof val === 'string' && val.trim() !== '') {
      return val.trim();
    }
    return strings.notAvailable;
  };

  const tiles = [
    {
      key: 'posts',
      label: strings.posts,
      value: formatCount(stats?.postsCount),
      color: palette.teal,
    },
    {
      key: 'products',
      label: strings.products,
      value: formatCount(stats?.productsCount),
      color: palette.amber,
    },
    {
      key: 'connections',
      label: strings.connections,
      value: formatCount(stats?.connectionsCount),
      color: palette.teal,
    },
    {
      key: 'responseRate',
      label: strings.responseRate,
      value: formatRate(
        responsePerformance?.responseRate ?? stats?.responseRate
      ),
      color: palette.amber,
    },
    {
      key: 'avgResponse',
      label: strings.avgResponse,
      value: formatCount(
        responsePerformance?.averageResponseTime ?? stats?.averageResponseTime
      ),
      color: palette.teal,
    },
  ];

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: palette.card, borderColor: palette.border },
        style,
      ]}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: palette.amber, fontSize: fs(14.5) }]}>
            {strings.title}
          </Text>
          {showActiveBadge ? (
            <View
              style={[
                styles.activePill,
                { backgroundColor: palette.tealSoft, borderColor: palette.teal },
              ]}
            >
              <Text style={[styles.activeTxt, { color: palette.teal, fontSize: fs(10.5) }]}>
                {`● ${strings.activeBadge}`}
              </Text>
            </View>
          ) : null}
        </View>
        <Text style={[styles.subtitle, { color: palette.subtext, fontSize: fs(11.5) }]}>
          {strings.subtitle}
        </Text>
      </View>

      <View style={styles.grid}>
        {tiles.map((tile) => (
          <View
            key={tile.key}
            style={[
              styles.tile,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Text
              style={[styles.tileValue, { color: tile.color, fontSize: fs(16) }]}
              numberOfLines={1}
            >
              {tile.value}
            </Text>
            <Text
              style={[styles.tileLabel, { color: palette.subtext, fontSize: fs(11) }]}
              numberOfLines={1}
            >
              {tile.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  header: {
    gap: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    fontWeight: '800',
  },
  activePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  activeTxt: {
    fontWeight: '800',
  },
  subtitle: {
    fontWeight: '500',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tile: {
    minWidth: '30.5%',
    flexGrow: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tileValue: {
    fontWeight: '900',
  },
  tileLabel: {
    fontWeight: '600',
  },
});
