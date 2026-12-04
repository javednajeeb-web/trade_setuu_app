/**
 * Trade SETUU — Profile Bottom Navigation
 * File: src/src/features/profile/components/ProfileBottomNav.js
 *
 * 5-tab bottom bar without center '+' button:
 * Overview | Storefront | Documents | Activity | More
 */

import React, { useMemo, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

export const PROFILE_BOTTOM_TABS = [
  { id: 'overview', label: 'Overview', hiLabel: 'ओवरव्यू', icon: '⌂' },
  { id: 'storefront', label: 'Storefront', hiLabel: 'स्टोरफ़्रंट', icon: '❖' },
  { id: 'documents', label: 'Documents', hiLabel: 'डॉक्यूमेंट्स', icon: '▤' },
  { id: 'activity', label: 'Activity', hiLabel: 'एक्टिविटी', icon: '◔' },
  { id: 'more', label: 'More', hiLabel: 'अन्य', icon: '⋯' },
];

export default function ProfileBottomNav({
  activeTab = 'overview',
  onSelectTab,
  isDark = true,
  themeColors = null,
  appLanguage = 'English',
  fontScale = 1,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const isHi = appLanguage === 'हिन्दी';

  const palette = useMemo(() => {
    if (themeColors) {
      return {
        dockBg: themeColors.dockBg || (isDark ? '#081520' : '#E6ECF2'),
        border: themeColors.border || (isDark ? '#1B3A4E' : '#CBD5E1'),
        subtext: themeColors.subtext || (isDark ? '#95AEC0' : '#475569'),
        teal: themeColors.teal || themeColors.accent || (isDark ? '#14B8A6' : '#0F8A80'),
        amber: themeColors.amber || themeColors.gold || (isDark ? '#F59E0B' : '#D97706'),
        amberSoft: themeColors.amberSoft || 'rgba(245, 158, 11, 0.16)',
      };
    }
    return isDark
      ? {
          dockBg: '#081520',
          border: '#1B3A4E',
          subtext: '#95AEC0',
          teal: '#14B8A6',
          amber: '#F59E0B',
          amberSoft: 'rgba(245, 158, 11, 0.16)',
        }
      : {
          dockBg: '#E6ECF2',
          border: '#CBD5E1',
          subtext: '#475569',
          teal: '#0F8A80',
          amber: '#D97706',
          amberSoft: 'rgba(217, 119, 6, 0.14)',
        };
  }, [themeColors, isDark]);

  return (
    <View
      style={[
        styles.bottomDock,
        { backgroundColor: palette.dockBg, borderTopColor: palette.border },
      ]}
    >
      {PROFILE_BOTTOM_TABS.map((tab) => {
        const active = activeTab === tab.id;
        return (
          <TouchableOpacity
            key={tab.id}
            activeOpacity={0.82}
            onPress={() => onSelectTab?.(tab.id)}
            style={[
              styles.bottomTabItem,
              active && {
                backgroundColor: palette.amberSoft,
                borderColor: palette.amber,
              },
            ]}
          >
            <Text
              style={[
                styles.bottomTabIcon,
                {
                  color: active ? palette.amber : palette.teal,
                  fontSize: fs(15),
                },
              ]}
            >
              {tab.icon}
            </Text>
            <Text
              style={[
                styles.bottomTabLabel,
                {
                  color: active ? palette.amber : palette.subtext,
                  fontSize: fs(10.5),
                },
              ]}
              numberOfLines={1}
            >
              {isHi ? tab.hiLabel : tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bottomDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 7,
    borderTopWidth: 1,
    gap: 4,
  },
  bottomTabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
    gap: 2,
  },
  bottomTabIcon: {
    fontWeight: '800',
  },
  bottomTabLabel: {
    fontWeight: '800',
  },
});
