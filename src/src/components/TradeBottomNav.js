// src/components/TradeBottomNav.js

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';

const TABS = [
  { key: 'feed', label: 'Trade Feed', icon: '⌂' },
  { key: 'mandi', label: 'Market\nPulse', icon: '▥' },
  { key: 'create', label: 'Create', icon: '+', isCenter: true },
  { key: 'logistics', label: 'Global\nLogistics Hub', icon: '⛴' },
  { key: 'services', label: 'Service\nHub', icon: '⊞' },
];

function getNavPalette(isDark) {
  if (isDark) {
    return {
      outerBg: '#0C141D',
      pillBg: '#131F2C',
      pillBorder: '#24384B',
      topGloss: 'rgba(255, 255, 255, 0.06)',
      bottomShade: 'rgba(4, 9, 14, 0.55)',
      icon: '#9AA8B6',
      label: '#9AA8B6',
      activeColor: '#1AB3A6',
      activeBg: 'rgba(26, 179, 166, 0.13)',
      activeBorder: 'rgba(26, 179, 166, 0.38)',
      divider: 'rgba(154, 168, 182, 0.14)',
      centerOuterGlow: 'rgba(26, 179, 166, 0.22)',
      centerBg: '#129E92',
      centerBorder: '#34D4C6',
      centerHighlight: 'rgba(255, 255, 255, 0.22)',
      centerPlus: '#E7EDF2',
    };
  }

  return {
    outerBg: '#E4E8EC',
    pillBg: '#EDF0F3',
    pillBorder: '#C3CCD5',
    topGloss: 'rgba(255, 255, 255, 0.65)',
    bottomShade: 'rgba(30, 41, 59, 0.10)',
    icon: '#25313A',
    label: '#25313A',
    activeColor: '#0F8A80',
    activeBg: 'rgba(15, 138, 128, 0.12)',
    activeBorder: 'rgba(15, 138, 128, 0.34)',
    divider: 'rgba(71, 85, 105, 0.16)',
    centerOuterGlow: 'rgba(15, 138, 128, 0.18)',
    centerBg: '#0F8A80',
    centerBorder: '#28A89D',
    centerHighlight: 'rgba(255, 255, 255, 0.28)',
    centerPlus: '#F2F4F7',
  };
}

function CenterCreateButton({ tab, palette, onPress }) {
  return (
    <View style={styles.centerWrapper}>
      <View style={[styles.centerHalo, { backgroundColor: palette.centerOuterGlow }]}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onPress}
          style={[
            styles.centerBtn,
            {
              backgroundColor: palette.centerBg,
              borderColor: palette.centerBorder,
            },
          ]}
        >
          <View
            pointerEvents="none"
            style={[styles.centerDomeGloss, { backgroundColor: palette.centerHighlight }]}
          />
          <Text style={[styles.centerPlus, { color: palette.centerPlus }]}>
            {tab.icon}
          </Text>
        </TouchableOpacity>
      </View>

      <Text
        numberOfLines={1}
        style={[styles.centerLabel, { color: palette.label }]}
      >
        {tab.label}
      </Text>
    </View>
  );
}

function NavTabItem({ tab, isActive, palette, onPress }) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      style={[
        styles.tabItem,
        isActive && {
          backgroundColor: palette.activeBg,
          borderColor: palette.activeBorder,
          borderWidth: 1,
        },
      ]}
    >
      <Text
        style={[
          styles.tabIcon,
          { color: isActive ? palette.activeColor : palette.icon },
        ]}
      >
        {tab.icon}
      </Text>

      <Text
        numberOfLines={2}
        style={[
          styles.tabLabel,
          {
            color: isActive ? palette.activeColor : palette.label,
            fontWeight: isActive ? '800' : '600',
          },
        ]}
      >
        {tab.label}
      </Text>

      <View
        style={[
          styles.activeIndicator,
          {
            backgroundColor: isActive ? palette.activeColor : 'transparent',
          },
        ]}
      />
    </TouchableOpacity>
  );
}

export default function TradeBottomNav({
  activeTab = 'feed',
  isDark = true,
  onSelectTab,
}) {
  const palette = getNavPalette(isDark);

  const handleSelect = (key) => {
    if (typeof onSelectTab === 'function') {
      onSelectTab(key);
    }
  };

  return (
    <View style={[styles.outer, { backgroundColor: palette.outerBg }]}>
      <View
        style={[
          styles.pillBar,
          {
            backgroundColor: palette.pillBg,
            borderColor: palette.pillBorder,
          },
        ]}
      >
        <View
          pointerEvents="none"
          style={[styles.topGlossBand, { backgroundColor: palette.topGloss }]}
        />
        <View
          pointerEvents="none"
          style={[styles.bottomShadeBand, { backgroundColor: palette.bottomShade }]}
        />

        {TABS.map((tab, index) => {
          if (tab.isCenter) {
            return (
              <CenterCreateButton
                key={tab.key}
                tab={tab}
                palette={palette}
                onPress={() => handleSelect(tab.key)}
              />
            );
          }

          const isActive = activeTab === tab.key;
          const showDivider = index === 1 || index === 4;

          return (
            <React.Fragment key={tab.key}>
              {showDivider ? (
                <View style={[styles.divider, { backgroundColor: palette.divider }]} />
              ) : null}

              <NavTabItem
                tab={tab}
                isActive={isActive}
                palette={palette}
                onPress={() => handleSelect(tab.key)}
              />
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 18 : 10,
  },
  pillBar: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 28,
    borderWidth: 1.2,
    paddingHorizontal: 6,
    paddingVertical: 6,
    minHeight: 68,
    overflow: 'visible',
    elevation: 5,
  },
  topGlossBand: {
    position: 'absolute',
    top: 1,
    left: 18,
    right: 18,
    height: 9,
    borderRadius: 9,
  },
  bottomShadeBand: {
    position: 'absolute',
    bottom: 0,
    left: 16,
    right: 16,
    height: 5,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },
  divider: {
    width: 1,
    height: 30,
  },
  tabItem: {
    flex: 1,
    minHeight: 54,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
    paddingTop: 3,
  },
  tabIcon: {
    fontSize: 17,
    lineHeight: 20,
    marginBottom: 2,
  },
  tabLabel: {
    fontSize: 10,
    lineHeight: 12,
    textAlign: 'center',
  },
  activeIndicator: {
    width: 26,
    height: 3,
    borderRadius: 2,
    marginTop: 4,
  },
  centerWrapper: {
    width: 68,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -16,
  },
  centerHalo: {
    width: 62,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerBtn: {
    position: 'relative',
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    elevation: 6,
  },
  centerDomeGloss: {
    position: 'absolute',
    top: 3,
    left: 10,
    right: 10,
    height: 14,
    borderRadius: 10,
  },
  centerPlus: {
    fontSize: 29,
    fontWeight: '400',
    lineHeight: 31,
  },
  centerLabel: {
    fontSize: 10.5,
    fontWeight: '700',
    marginTop: 2,
  },
});
