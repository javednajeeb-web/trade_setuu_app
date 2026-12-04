/**
 * Trade SETUU — Profile Tabs Component
 * File: src/src/features/profile/components/ProfileTabs.js
 *
 * Horizontal tab bar for ProfileBusinessScreen:
 * Overview, Storefront, Products, Documents, Activity, More.
 */

import React, { useMemo, useCallback } from 'react';
import { ScrollView, TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { PROFILE_TABS } from '../data/profileSchema';

const TAB_LABELS_HI = {
  overview: 'ओवरव्यू',
  storefront: 'स्टोरफ़्रंट',
  products: 'प्रोडक्ट्स',
  documents: 'डॉक्यूमेंट्स',
  activity: 'एक्टिविटी',
  more: 'और',
};

const TAB_ICONS = {
  overview: '◉',
  storefront: '◈',
  products: '❖',
  documents: '▤',
  activity: '▥',
  more: '•••',
};

export default function ProfileTabs({
  activeTab = 'overview',
  onSelectTab,
  tabs = PROFILE_TABS,
  isDark = true,
  themeColors = null,
  appLanguage = 'English',
  fontScale = 1,
  style,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const isHindi = appLanguage === 'हिन्दी';

  const palette = useMemo(() => {
    if (themeColors) return themeColors;
    return isDark
      ? {
          card: '#151F29',
          surface: '#101923',
          pillBg: '#1C2936',
          border: '#243547',
          text: '#E7EDF2',
          subtext: '#9AA8B6',
          accent: '#1AB3A6',
          accentSoft: 'rgba(26, 179, 166, 0.16)',
        }
      : {
          card: '#F2F4F7',
          surface: '#ECEFF2',
          pillBg: '#D9DFE5',
          border: '#C3CCD5',
          text: '#1F2933',
          subtext: '#52606D',
          accent: '#0F8A80',
          accentSoft: 'rgba(15, 138, 128, 0.14)',
        };
  }, [themeColors, isDark]);

  const tabList = Array.isArray(tabs) && tabs.length > 0 ? tabs : PROFILE_TABS;

  return (
    <View
      style={[
        styles.wrapper,
        { backgroundColor: palette.surface, borderColor: palette.border },
        style,
      ]}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {tabList.map((tab) => {
          const isActive = activeTab === tab.id;
          const label =
            isHindi && TAB_LABELS_HI[tab.id]
              ? TAB_LABELS_HI[tab.id]
              : tab.label || tab.id;
          const icon = TAB_ICONS[tab.id] || '•';

          return (
            <TouchableOpacity
              key={tab.id}
              activeOpacity={0.82}
              onPress={() => {
                if (typeof onSelectTab === 'function') {
                  onSelectTab(tab.id, tab);
                }
              }}
              style={[
                styles.tabBtn,
                {
                  backgroundColor: isActive ? palette.accentSoft : 'transparent',
                  borderColor: isActive ? palette.accent : 'transparent',
                },
              ]}
            >
              <Text
                style={[
                  styles.tabIcon,
                  {
                    color: isActive ? palette.accent : palette.subtext,
                    fontSize: fs(12),
                  },
                ]}
              >
                {icon}
              </Text>
              <Text
                style={[
                  styles.tabTxt,
                  {
                    color: isActive ? palette.accent : palette.text,
                    fontSize: fs(12.5),
                    fontWeight: isActive ? '800' : '700',
                  },
                ]}
                numberOfLines={1}
              >
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 6,
  },
  scrollContent: {
    paddingHorizontal: 8,
    alignItems: 'center',
    gap: 6,
  },
  tabBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  tabIcon: {
    fontWeight: '800',
  },
  tabTxt: {},
});
