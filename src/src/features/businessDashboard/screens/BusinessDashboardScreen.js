/**
 * Trade SETUU — Business Dashboard Screen (v2.1)
 * File: src/src/features/businessDashboard/screens/BusinessDashboardScreen.js
 *
 * Connected Business Control Centre with two top toggles:
 * 1. Business Overview (DashboardOverviewPage)
 * 2. Operations & Activity (DashboardOperationsPage)
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
  StatusBar,
} from 'react-native';

function loadSafeSubComponent(loaderFn) {
  try {
    const mod = loaderFn();
    const candidate = mod?.default || mod;
    if (typeof candidate === 'function') return candidate;
    if (candidate && typeof candidate === 'object' && candidate.$$typeof) return candidate;
    return null;
  } catch (_e) {
    return null;
  }
}

const DashboardOverviewPage = loadSafeSubComponent(() =>
  require('../components/DashboardOverviewPage')
);

const DashboardOperationsPage = loadSafeSubComponent(() =>
  require('../components/DashboardOperationsPage')
);

const DATE_RANGES = ['Today', '7 Days', '30 Days', '90 Days', 'Custom'];

const DASHBOARD_STRINGS = {
  English: {
    screenTitle: 'Business Dashboard',
    screenSub: 'My Business Control Centre',
    tabOverview: 'Business Overview',
    tabOperations: 'Operations & Activity',
    verifiedBadge: 'Verified',
    unverifiedBadge: 'Verification Pending',
    profileStrengthLabel: 'Profile',
    pageMissingTitle: 'View component not ready yet',
    pageMissingSub:
      'Ensure DashboardOverviewPage and DashboardOperationsPage export a default function.',
  },
  हिन्दी: {
    screenTitle: 'बिज़नेस डैशबोर्ड',
    screenSub: 'मेरा बिज़नेस कंट्रोल सेंटर',
    tabOverview: 'बिज़नेस ओवरव्यू',
    tabOperations: 'ऑपरेशंस व एक्टिविटी',
    verifiedBadge: 'सत्यापित',
    unverifiedBadge: 'सत्यापन लंबित',
    profileStrengthLabel: 'प्रोफ़ाइल',
    pageMissingTitle: 'पेज कॉम्पोनेंट अभी उपलब्ध नहीं है',
    pageMissingSub:
      'जाँचें कि DashboardOverviewPage और DashboardOperationsPage डिफ़ॉल्ट फ़ंक्शन एक्सपोर्ट करते हों।',
  },
};

function getStrings(appLanguage) {
  return DASHBOARD_STRINGS[appLanguage] || DASHBOARD_STRINGS.English;
}

export default function BusinessDashboardScreen({
  profile = {},
  summaryData = null,
  isDark = true,
  themeColors = null,
  palette: incomingPalette = null,
  appLanguage = 'English',
  fontScale = 1,
  onNavigateModule,
  onOpenRecord,
  onRefresh,
  style,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const strings = useMemo(() => getStrings(appLanguage), [appLanguage]);

  const [activeToggle, setActiveToggle] = useState('overview'); // 'overview' | 'operations'
  const [selectedRange, setSelectedRange] = useState('30 Days');
  const [refreshing, setRefreshing] = useState(false);

  const palette = useMemo(() => {
    const ext = incomingPalette || themeColors || {};
    const base = isDark
      ? {
          bg: '#181C20',
          card: '#20262C',
          surface: '#283038',
          border: '#35404A',
          text: '#F1F4F7',
          subtext: '#A6B2BE',
          teal: '#17A99B',
          tealSoft: 'rgba(23, 169, 155, 0.16)',
          amber: '#E6B65C',
          amberSoft: 'rgba(230, 182, 92, 0.16)',
          danger: '#F87171',
          dangerSoft: 'rgba(248, 113, 113, 0.16)',
          btnText: '#071716',
          innerBg: '#20262C',
          innerBorder: 'rgba(230, 182, 92, 0.34)',
        }
      : {
          bg: '#E5E8EC',
          card: '#F7F9FA',
          surface: '#EEF1F4',
          border: '#CFD6DE',
          text: '#1B2229',
          subtext: '#52606E',
          teal: '#0E8A7E',
          tealSoft: 'rgba(14, 138, 126, 0.12)',
          amber: '#C48B24',
          amberSoft: 'rgba(196, 139, 36, 0.13)',
          danger: '#DC2626',
          dangerSoft: 'rgba(220, 38, 38, 0.12)',
          btnText: '#FFFFFF',
          innerBg: '#F7F9FA',
          innerBorder: 'rgba(196, 139, 36, 0.36)',
        };

    return {
      ...base,
      bg: ext.bg || base.bg,
      card: ext.cards?.default?.bg || ext.card || base.card,
      surface: ext.pill || ext.surface || base.surface,
      border: ext.cards?.default?.border || ext.border || base.border,
      text: ext.text || base.text,
      subtext: ext.sub || ext.subtext || base.subtext,
      teal: ext.button?.primaryBg || ext.accent || ext.teal || base.teal,
      tealSoft: ext.accentSoft || ext.tealSoft || base.tealSoft,
      amber: ext.amber || ext.gold || base.amber,
      amberSoft: ext.amberSoft || base.amberSoft,
      danger: ext.danger || base.danger,
      dangerSoft: ext.dangerSoft || base.dangerSoft,
      btnText: ext.button?.primaryText || base.btnText,
      innerBg: ext.cards?.inner?.bg || ext.innerScreenBg || base.innerBg,
      innerBorder: ext.cards?.inner?.border || base.innerBorder,
    };
  }, [isDark, themeColors, incomingPalette]);

  const business =
    profile?.business && typeof profile.business === 'object' ? profile.business : {};
  const personal =
    profile?.personal && typeof profile.personal === 'object' ? profile.personal : {};

  const businessName =
    business.companyName || personal.fullName || 'Business Profile';
  const businessRole =
    business.businessType || personal.designation || 'Business Account';
  const locationText = [business.city, business.state, business.country]
    .filter(Boolean)
    .join(', ');
  const isVerified = Boolean(
    profile?.verification?.isVerified ||
      profile?.verification?.basicVerified ||
      business.iecCode ||
      business.gstNumber
  );
  const profileCompletion =
    typeof profile?.profileStrength === 'number'
      ? `${Math.min(100, Math.max(0, Math.round(profile.profileStrength)))}%`
      : null;

  const safeSummary =
    summaryData && typeof summaryData === 'object' ? summaryData : {};

  const handleNavigate = useCallback(
    (moduleKey, payload = null) => {
      if (typeof onNavigateModule === 'function') {
        onNavigateModule(moduleKey, payload);
      }
    },
    [onNavigateModule]
  );

  const handleRefresh = useCallback(async () => {
    if (typeof onRefresh !== 'function') return;
    try {
      setRefreshing(true);
      await onRefresh(selectedRange);
    } finally {
      setRefreshing(false);
    }
  }, [onRefresh, selectedRange]);

  const ActivePageComponent =
    activeToggle === 'overview' ? DashboardOverviewPage : DashboardOperationsPage;

  const canRenderActivePage = Boolean(
    ActivePageComponent &&
      (typeof ActivePageComponent === 'function' ||
        (typeof ActivePageComponent === 'object' && ActivePageComponent.$$typeof))
  );

  return (
    <View style={[styles.root, { backgroundColor: palette.bg }, style]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={palette.bg}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={palette.teal}
            colors={[palette.teal]}
          />
        }
      >
        {/* Top Title + 2 Toggles + Date Filter */}
        <View style={styles.topHeaderBlock}>
          <View>
            <Text style={[styles.mainTitle, { color: palette.text, fontSize: fs(20) }]}>
              {strings.screenTitle}
            </Text>
            <Text style={[styles.mainSub, { color: palette.subtext, fontSize: fs(12) }]}>
              {strings.screenSub}
            </Text>
          </View>

          <View
            style={[
              styles.twoToggleBar,
              { backgroundColor: palette.card, borderColor: palette.border },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setActiveToggle('overview')}
              style={[
                styles.toggleBtn,
                activeToggle === 'overview' && { backgroundColor: palette.teal },
              ]}
            >
              <Text
                style={[
                  styles.toggleTxt,
                  {
                    color: activeToggle === 'overview' ? palette.btnText : palette.text,
                    fontSize: fs(12.5),
                  },
                ]}
                numberOfLines={1}
              >
                {strings.tabOverview}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setActiveToggle('operations')}
              style={[
                styles.toggleBtn,
                activeToggle === 'operations' && { backgroundColor: palette.teal },
              ]}
            >
              <Text
                style={[
                  styles.toggleTxt,
                  {
                    color: activeToggle === 'operations' ? palette.btnText : palette.text,
                    fontSize: fs(12.5),
                  },
                ]}
                numberOfLines={1}
              >
                {strings.tabOperations}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.rangeRow}
          >
            {DATE_RANGES.map((rng) => {
              const active = selectedRange === rng;
              return (
                <TouchableOpacity
                  key={rng}
                  onPress={() => setSelectedRange(rng)}
                  style={[
                    styles.rangeChip,
                    {
                      backgroundColor: active ? palette.tealSoft : palette.card,
                      borderColor: active ? palette.teal : palette.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.rangeTxt,
                      {
                        color: active ? palette.teal : palette.subtext,
                        fontSize: fs(11),
                      },
                    ]}
                  >
                    {rng}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Business Identity Card */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => handleNavigate('profile')}
          style={[
            styles.identityCard,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <View style={styles.identityNameRow}>
              <Text
                style={[styles.bizName, { color: palette.text, fontSize: fs(15.5) }]}
                numberOfLines={1}
              >
                {businessName}
              </Text>
              <View
                style={[
                  styles.verBadge,
                  {
                    backgroundColor: isVerified ? palette.tealSoft : palette.amberSoft,
                    borderColor: isVerified ? palette.teal : palette.amber,
                  },
                ]}
              >
                <Text
                  style={{
                    color: isVerified ? palette.teal : palette.amber,
                    fontSize: fs(10),
                    fontWeight: '800',
                  }}
                >
                  {isVerified ? `✓ ${strings.verifiedBadge}` : strings.unverifiedBadge}
                </Text>
              </View>
            </View>

            <Text
              style={[styles.bizRole, { color: palette.subtext, fontSize: fs(11.5) }]}
              numberOfLines={1}
            >
              {businessRole}
            </Text>

            {locationText ? (
              <Text
                style={[styles.bizLoc, { color: palette.subtext, fontSize: fs(11) }]}
                numberOfLines={1}
              >
                {`📍 ${locationText}`}
              </Text>
            ) : null}
          </View>

          {profileCompletion ? (
            <View
              style={[
                styles.strengthBox,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <Text
                style={{
                  color: palette.subtext,
                  fontSize: fs(9.5),
                  fontWeight: '700',
                }}
              >
                {strings.profileStrengthLabel}
              </Text>
              <Text style={{ color: palette.amber, fontSize: fs(13.5), fontWeight: '900' }}>
                {profileCompletion}
              </Text>
            </View>
          ) : null}
        </TouchableOpacity>

        {/* Active Toggle Page */}
        {canRenderActivePage ? (
          <ActivePageComponent
            summary={safeSummary}
            selectedRange={selectedRange}
            isDark={isDark}
            themeColors={palette}
            palette={palette}
            appLanguage={appLanguage}
            fontScale={scale}
            onNavigateModule={onNavigateModule}
            onOpenRecord={onOpenRecord}
          />
        ) : (
          <View
            style={[
              styles.fallbackCard,
              { backgroundColor: palette.innerBg, borderColor: palette.innerBorder },
            ]}
          >
            <Text style={[styles.fallbackTitle, { color: palette.text, fontSize: fs(14) }]}>
              {strings.pageMissingTitle}
            </Text>
            <Text style={[styles.fallbackSub, { color: palette.subtext, fontSize: fs(12) }]}>
              {strings.pageMissingSub}
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: {
    padding: 14,
    paddingBottom: 28,
    gap: 12,
  },
  topHeaderBlock: {
    gap: 10,
  },
  mainTitle: {
    fontWeight: '900',
  },
  mainSub: {
    fontWeight: '500',
    marginTop: 1,
  },
  twoToggleBar: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleTxt: {
    fontWeight: '800',
  },
  rangeRow: {
    gap: 6,
    paddingVertical: 2,
  },
  rangeChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  rangeTxt: {
    fontWeight: '700',
  },
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    borderWidth: 1,
    padding: 13,
    gap: 10,
  },
  identityNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  bizName: {
    fontWeight: '900',
  },
  verBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  bizRole: {
    fontWeight: '600',
  },
  bizLoc: {
    fontWeight: '500',
  },
  strengthBox: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  fallbackCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  fallbackTitle: {
    fontWeight: '800',
  },
  fallbackSub: {
    fontWeight: '500',
  },
});
