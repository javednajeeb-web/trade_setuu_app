/**
 * Trade SETUU — Activity Stats Component
 * File: src/src/features/profile/components/ActivityStats.js
 *
 * Displays real business/profile activity statistics without fabricated metrics.
 * Supports theme, appLanguage, and fontScale.
 */

import React, { useMemo, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';

const ACTIVITY_STRINGS = {
  English: {
    title: 'Business Activity',
    subtitle: 'Recorded trade & profile metrics',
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
    if (themeColors) return themeColors;
    return isDark
      ? {
          card: '#151F29',
          surface: '#101923',
          border: '#243547',
          text: '#E7EDF2',
          subtext: '#9AA8B6',
          accent: '#1AB3A6',
        }
      : {
          card: '#F2F4F7',
          surface: '#ECEFF2',
          border: '#C3CCD5',
          text: '#1F2933',
          subtext: '#52606D',
          accent: '#0F8A80',
        };
  }, [themeColors, isDark]);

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
    },
    {
      key: 'products',
      label: strings.products,
      value: formatCount(stats?.productsCount),
    },
    {
      key: 'connections',
      label: strings.connections,
      value: formatCount(stats?.connectionsCount),
    },
    {
      key: 'responseRate',
      label: strings.responseRate,
      value: formatRate(
        responsePerformance?.responseRate ?? stats?.responseRate
      ),
    },
    {
      key: 'avgResponse',
      label: strings.avgResponse,
      value: formatCount(
        responsePerformance?.averageResponseTime ?? stats?.averageResponseTime
      ),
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
        <Text style={[styles.title, { color: palette.text, fontSize: fs(14.5) }]}>
          {strings.title}
        </Text>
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
              style={[styles.tileValue, { color: palette.accent, fontSize: fs(16) }]}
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
  title: {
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
