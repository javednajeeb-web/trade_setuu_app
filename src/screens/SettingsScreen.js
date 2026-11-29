// src/screens/SettingsScreen.js

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  SafeAreaView,
  Alert,
  BackHandler,
  StyleSheet,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ThemeMod from '../src/theme/tradeSetuuTheme';

const STORAGE_KEY = '@tradesetuu_settings_v1';

const THEME_MODES = ['System', 'Dark', 'Light'];
const LANGUAGES = ['English', 'हिन्दी', 'Hinglish'];
const AI_STYLES = ['Professional Trade', 'Short & Direct', 'Detailed Brief'];
const ALERT_SENSITIVITIES = ['Significant Changes Only', 'All Market Updates'];
const QUIET_WINDOWS = ['10:00 PM – 07:00 AM', '11:00 PM – 06:30 AM', '09:30 PM – 07:30 AM'];

const FALLBACK_DARK = {
  bg: '#0C141D',
  surface: '#101923',
  card: '#151F29',
  pillBg: '#1C2936',
  border: '#243444',
  divider: '#1F2D3B',
  text: '#E7EDF2',
  subtext: '#93A3B3',
  accent: '#20BFAE',
  accentSoft: 'rgba(32, 191, 174, 0.16)',
  danger: '#F87171',
};

const FALLBACK_LIGHT = {
  bg: '#E4E8EC',
  surface: '#ECEFF2',
  card: '#F2F4F7',
  pillBg: '#D9DFE5',
  border: '#C3CCD5',
  divider: '#D2D9E0',
  text: '#1F2933',
  subtext: '#52606D',
  accent: '#0F8A80',
  accentSoft: 'rgba(15, 138, 128, 0.14)',
  danger: '#DC2626',
};

function resolveColors(effectiveIsDark) {
  const base = effectiveIsDark ? FALLBACK_DARK : FALLBACK_LIGHT;
  const raw = effectiveIsDark
    ? ThemeMod?.DARK_THEME || ThemeMod?.darkTheme
    : ThemeMod?.LIGHT_THEME || ThemeMod?.lightTheme;

  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    ...raw,
    bg: raw.bg || base.bg,
    card: raw.card || raw.surface || base.card,
    pillBg: raw.pillBg || raw.pill || base.pillBg,
    border: raw.border || base.border,
    divider: raw.divider || raw.border || base.divider,
    text: raw.text || base.text,
    subtext: raw.subtext || raw.sub || base.subtext,
    accent: raw.accent || base.accent,
    accentSoft: raw.accentSoft || base.accentSoft,
    danger: raw.danger || base.danger,
  };
}

function SectionHeader({ number, title, color }) {
  return (
    <View style={styles.sectionHeaderWrap}>
      <Text style={[styles.sectionHeaderText, { color }]}>
        {number} · {title}
      </Text>
    </View>
  );
}

function SettingRow({
  title,
  subtitle,
  valueText,
  onPress,
  rightComponent,
  themeColors,
  isLast = false,
}) {
  const RowContent = (
    <View
      style={[
        styles.rowContainer,
        !isLast && { borderBottomWidth: 1, borderBottomColor: themeColors.divider },
      ]}
    >
      <View style={styles.rowTextCol}>
        <Text style={[styles.rowTitle, { color: themeColors.text }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.rowSubtitle, { color: themeColors.subtext }]}>{subtitle}</Text>
        ) : null}
      </View>

      <View style={styles.rowRightCol}>
        {valueText ? (
          <Text style={[styles.rowValue, { color: themeColors.accent }]} numberOfLines={1}>
            {valueText}
          </Text>
        ) : null}
        {rightComponent ? (
          rightComponent
        ) : onPress ? (
          <Text style={[styles.chevron, { color: themeColors.subtext }]}>›</Text>
        ) : null}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.72} onPress={onPress}>
        {RowContent}
      </TouchableOpacity>
    );
  }
  return RowContent;
}

function SegmentedPills({ options, selected, onSelect, themeColors, activeTextColor }) {
  return (
    <View style={styles.pillsWrap}>
      {options.map((opt) => {
        const active = selected === opt;
        return (
          <TouchableOpacity
            key={opt}
            activeOpacity={0.8}
            onPress={() => onSelect(opt)}
            style={[
              styles.pill,
              {
                backgroundColor: active ? themeColors.accent : themeColors.pillBg,
                borderColor: active ? themeColors.accent : themeColors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.pillText,
                { color: active ? activeTextColor : themeColors.text },
              ]}
            >
              {opt}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function SettingsScreen({
  isDark = true,
  themeMode = 'System',
  onChangeThemeMode,
  onClose,
  onOpenAiCopilot,
  onOpenLegalDoc,
  onSignOut,
}) {
  const [localThemeMode, setLocalThemeMode] = useState(themeMode);

  // 01 · APPEARANCE & LANGUAGE
  const [language, setLanguage] = useState('Hinglish');

  // 02 · ACCOUNT & SECURITY
  const [twoFactorAuth, setTwoFactorAuth] = useState(true);
  const [blockedUsersCount, setBlockedUsersCount] = useState(2);
  const [activeSessionsCount, setActiveSessionsCount] = useState(2);

  // 03 · SECURITY & PRIVACY
  const [hideContactUntilApproved, setHideContactUntilApproved] = useState(true);
  const [blockUnsafeLinks, setBlockUnsafeLinks] = useState(true);

  // 04 · SETU AI CONTEXT PERMISSION & PREFERENCES
  const [aiAskFirstContext, setAiAskFirstContext] = useState(true);
  const [aiManualApproval, setAiManualApproval] = useState(true);
  const [aiWritingStyle, setAiWritingStyle] = useState('Professional Trade');

  // 05 · MARKET ALERTS & NOTIFICATIONS
  const [marketAlerts, setMarketAlerts] = useState(true);
  const [alertSensitivity, setAlertSensitivity] = useState('Significant Changes Only');
  const [corridorAlerts, setCorridorAlerts] = useState(true);
  const [currencyDisplay, setCurrencyDisplay] = useState('INR / USD');
  const [pushEnabled, setPushEnabled] = useState(true);
  const [quietHours, setQuietHours] = useState(true);
  const [quietWindow, setQuietWindow] = useState('10:00 PM – 07:00 AM');

  // 06 · PAYMENTS, WALLET & ESCROW
  const [escrowAlerts, setEscrowAlerts] = useState(true);
  const [autoDeductScope, setAutoDeductScope] = useState('Manual Approval Only');

  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setLocalThemeMode(themeMode);
  }, [themeMode]);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!mounted) return;
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            if (THEME_MODES.includes(parsed.themeMode)) {
              setLocalThemeMode(parsed.themeMode);
              if (typeof onChangeThemeMode === 'function') {
                onChangeThemeMode(parsed.themeMode);
              }
            }
            if (LANGUAGES.includes(parsed.language)) setLanguage(parsed.language);
            if (typeof parsed.twoFactorAuth === 'boolean') setTwoFactorAuth(parsed.twoFactorAuth);
            if (typeof parsed.blockedUsersCount === 'number') setBlockedUsersCount(parsed.blockedUsersCount);
            if (typeof parsed.activeSessionsCount === 'number') setActiveSessionsCount(parsed.activeSessionsCount);
            if (typeof parsed.hideContactUntilApproved === 'boolean') setHideContactUntilApproved(parsed.hideContactUntilApproved);
            if (typeof parsed.blockUnsafeLinks === 'boolean') setBlockUnsafeLinks(parsed.blockUnsafeLinks);
            if (typeof parsed.aiAskFirstContext === 'boolean') setAiAskFirstContext(parsed.aiAskFirstContext);
            if (typeof parsed.aiManualApproval === 'boolean') setAiManualApproval(parsed.aiManualApproval);
            if (AI_STYLES.includes(parsed.aiWritingStyle)) setAiWritingStyle(parsed.aiWritingStyle);
            if (typeof parsed.marketAlerts === 'boolean') setMarketAlerts(parsed.marketAlerts);
            if (ALERT_SENSITIVITIES.includes(parsed.alertSensitivity)) setAlertSensitivity(parsed.alertSensitivity);
            if (typeof parsed.corridorAlerts === 'boolean') setCorridorAlerts(parsed.corridorAlerts);
            if (parsed.currencyDisplay) setCurrencyDisplay(parsed.currencyDisplay);
            if (typeof parsed.pushEnabled === 'boolean') setPushEnabled(parsed.pushEnabled);
            if (typeof parsed.quietHours === 'boolean') setQuietHours(parsed.quietHours);
            if (QUIET_WINDOWS.includes(parsed.quietWindow)) setQuietWindow(parsed.quietWindow);
            if (typeof parsed.escrowAlerts === 'boolean') setEscrowAlerts(parsed.escrowAlerts);
            if (parsed.autoDeductScope) setAutoDeductScope(parsed.autoDeductScope);
          }
        }
        setHydrated(true);
      })
      .catch(() => {
        if (mounted) setHydrated(true);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const payload = {
      themeMode: localThemeMode,
      language,
      twoFactorAuth,
      blockedUsersCount,
      activeSessionsCount,
      hideContactUntilApproved,
      blockUnsafeLinks,
      aiAskFirstContext,
      aiManualApproval,
      aiWritingStyle,
      marketAlerts,
      alertSensitivity,
      corridorAlerts,
      currencyDisplay,
      pushEnabled,
      quietHours,
      quietWindow,
      escrowAlerts,
      autoDeductScope,
    };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => {});
  }, [
    hydrated,
    localThemeMode,
    language,
    twoFactorAuth,
    blockedUsersCount,
    activeSessionsCount,
    hideContactUntilApproved,
    blockUnsafeLinks,
    aiAskFirstContext,
    aiManualApproval,
    aiWritingStyle,
    marketAlerts,
    alertSensitivity,
    corridorAlerts,
    currencyDisplay,
    pushEnabled,
    quietHours,
    quietWindow,
    escrowAlerts,
    autoDeductScope,
  ]);

  useEffect(() => {
    const onBackPress = () => {
      if (typeof onClose === 'function') {
        onClose();
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [onClose]);

  const activeMode = localThemeMode || themeMode;
  const effectiveIsDark =
    activeMode === 'Dark' ? true : activeMode === 'Light' ? false : isDark;
  const C = resolveColors(effectiveIsDark);
  const thumbTint = effectiveIsDark ? '#E7EDF2' : '#F2F4F7';
  const activePillText = effectiveIsDark ? '#E7EDF2' : '#F2F4F7';

  const handleSelectTheme = (mode) => {
    setLocalThemeMode(mode);
    if (typeof onChangeThemeMode === 'function') {
      onChangeThemeMode(mode);
    }
  };

  const cycleAlertSensitivity = () => {
    const next =
      ALERT_SENSITIVITIES[
        (ALERT_SENSITIVITIES.indexOf(alertSensitivity) + 1) % ALERT_SENSITIVITIES.length
      ];
    setAlertSensitivity(next);
  };

  const cycleQuietWindow = () => {
    const next =
      QUIET_WINDOWS[(QUIET_WINDOWS.indexOf(quietWindow) + 1) % QUIET_WINDOWS.length];
    setQuietWindow(next);
  };

  const cycleCurrency = () => {
    const list = ['INR / USD', 'INR Only', 'USD Only'];
    setCurrencyDisplay(list[(list.indexOf(currencyDisplay) + 1) % list.length]);
  };

  const cycleAutoDeduct = () => {
    const list = ['Manual Approval Only', 'Verified Escrow Milestones'];
    setAutoDeductScope(list[(list.indexOf(autoDeductScope) + 1) % list.length]);
  };

  const handleManageBlockedUsers = () => {
    Alert.alert(
      'Blocked / Restricted Users',
      `Currently ${blockedUsersCount} restricted/blocked account(s) on your trade feed.`,
      [
        {
          text: 'Clear 1 Restriction',
          onPress: () => setBlockedUsersCount((c) => Math.max(0, c - 1)),
        },
        { text: 'OK', style: 'cancel' },
      ]
    );
  };

  const handleManageSessions = () => {
    Alert.alert(
      'Active Sessions',
      `Current device + ${Math.max(0, activeSessionsCount - 1)} other active session(s).`,
      [
        {
          text: 'Sign Out Other Sessions',
          onPress: () => {
            setActiveSessionsCount(1);
            Alert.alert('Sessions Updated', 'Other sessions have been signed out.');
          },
        },
        { text: 'Keep Active', style: 'cancel' },
      ]
    );
  };

  const handleOpenLegal = (docKey, title) => {
    if (typeof onOpenLegalDoc === 'function') {
      onOpenLegalDoc(docKey, title);
    } else {
      Alert.alert(title, `${title} for Trade SETUU.`);
    }
  };

  const handleSignOutPress = () => {
    Alert.alert('Sign Out', 'Do you want to sign out of Trade SETUU?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: () => {
          if (typeof onSignOut === 'function') onSignOut();
        },
      },
    ]);
  };

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: C.bg, paddingTop: Platform.OS === 'android' ? 4 : 0 },
      ]}
    >
      {/* Top Header */}
      <View style={[styles.header, { backgroundColor: C.bg, borderBottomColor: C.divider }]}>
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={onClose}
          style={[styles.backBtn, { backgroundColor: C.card, borderColor: C.border }]}
        >
          <Text style={[styles.backArrow, { color: C.accent }]}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerTitleCol}>
          <Text style={[styles.headerTitle, { color: C.text }]}>Settings</Text>
          <Text style={[styles.headerSub, { color: C.subtext }]}>
            Trade SETUU · Preferences & Controls
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 01 · APPEARANCE & LANGUAGE */}
        <SectionHeader number="01" title="APPEARANCE & LANGUAGE" color={C.accent} />
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <View style={[styles.blockPad, { borderBottomWidth: 1, borderBottomColor: C.divider }]}>
            <Text style={[styles.rowTitle, { color: C.text }]}>Theme Mode</Text>
            <Text style={[styles.rowSubtitle, { color: C.subtext, marginBottom: 10 }]}>
              System follows device theme; Dark or Light overrides manually
            </Text>
            <SegmentedPills
              options={THEME_MODES}
              selected={activeMode}
              onSelect={handleSelectTheme}
              themeColors={C}
              activeTextColor={activePillText}
            />
          </View>

          <View style={styles.blockPad}>
            <Text style={[styles.rowTitle, { color: C.text }]}>App & Feed Language</Text>
            <Text style={[styles.rowSubtitle, { color: C.subtext, marginBottom: 10 }]}>
              Choose preferred language for labels and trade summaries
            </Text>
            <SegmentedPills
              options={LANGUAGES}
              selected={language}
              onSelect={setLanguage}
              themeColors={C}
              activeTextColor={activePillText}
            />
          </View>
        </View>

        {/* 02 · ACCOUNT & SECURITY */}
        <SectionHeader number="02" title="ACCOUNT & SECURITY" color={C.accent} />
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <SettingRow
            title="Two-Factor Protection"
            subtitle="Extra verification for sensitive account changes"
            themeColors={C}
            rightComponent={
              <Switch
                value={twoFactorAuth}
                onValueChange={setTwoFactorAuth}
                trackColor={{ false: C.border, true: C.accent }}
                thumbColor={thumbTint}
              />
            }
          />
          <SettingRow
            title="Blocked / Restricted Users"
            subtitle="Manage restricted counterparties on your feed"
            valueText={`${blockedUsersCount} Active`}
            themeColors={C}
            onPress={handleManageBlockedUsers}
          />
          <SettingRow
            title="Active Sessions"
            subtitle="Review devices currently signed in"
            valueText={`${activeSessionsCount} Device(s)`}
            themeColors={C}
            onPress={handleManageSessions}
            isLast
          />
        </View>

        {/* 03 · SECURITY & PRIVACY */}
        <SectionHeader number="03" title="SECURITY & PRIVACY" color={C.accent} />
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <SettingRow
            title="Protect Direct Contact Info"
            subtitle="Keep contact details controlled until inquiry approval"
            themeColors={C}
            rightComponent={
              <Switch
                value={hideContactUntilApproved}
                onValueChange={setHideContactUntilApproved}
                trackColor={{ false: C.border, true: C.accent }}
                thumbColor={thumbTint}
              />
            }
          />
          <SettingRow
            title="External Link Safety Filter"
            subtitle="Warn or block suspicious or shortened links in posts"
            themeColors={C}
            rightComponent={
              <Switch
                value={blockUnsafeLinks}
                onValueChange={setBlockUnsafeLinks}
                trackColor={{ false: C.border, true: C.accent }}
                thumbColor={thumbTint}
              />
            }
            isLast
          />
        </View>

        {/* 04 · SETU AI CONTEXT PERMISSION & PREFERENCES */}
        <SectionHeader number="04" title="SETU AI CONTEXT & PREFERENCES" color={C.accent} />
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <SettingRow
            title="Ask Before Attaching Context"
            subtitle="Always ask permission before reading active screen/item"
            themeColors={C}
            rightComponent={
              <Switch
                value={aiAskFirstContext}
                onValueChange={setAiAskFirstContext}
                trackColor={{ false: C.border, true: C.accent }}
                thumbColor={thumbTint}
              />
            }
          />
          <SettingRow
            title="Manual Approval Before Using Drafts"
            subtitle="AI never posts or sends messages automatically"
            themeColors={C}
            rightComponent={
              <Switch
                value={aiManualApproval}
                onValueChange={setAiManualApproval}
                trackColor={{ false: C.border, true: C.accent }}
                thumbColor={thumbTint}
              />
            }
          />
          <SettingRow
            title="SETU AI · Draft Tone"
            subtitle="Default style for trade replies & summaries"
            valueText={aiWritingStyle}
            themeColors={C}
            onPress={() => {
              const next =
                AI_STYLES[(AI_STYLES.indexOf(aiWritingStyle) + 1) % AI_STYLES.length];
              setAiWritingStyle(next);
            }}
          />
          <SettingRow
            title="Open SETU AI Co-Pilot"
            subtitle="Launch central trade co-pilot workspace"
            valueText="Open"
            themeColors={C}
            onPress={() => {
              if (typeof onOpenAiCopilot === 'function') onOpenAiCopilot();
            }}
            isLast
          />
        </View>

        {/* 05 · MARKET INTELLIGENCE & NOTIFICATIONS */}
        <SectionHeader number="05" title="MARKET & NOTIFICATIONS" color={C.accent} />
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <SettingRow
            title="Market & Commodity Alerts"
            subtitle="Price & trade updates on tracked commodities"
            themeColors={C}
            rightComponent={
              <Switch
                value={marketAlerts}
                onValueChange={setMarketAlerts}
                trackColor={{ false: C.border, true: C.accent }}
                thumbColor={thumbTint}
              />
            }
          />
          <SettingRow
            title="Alert Sensitivity"
            subtitle="Control how frequently market updates notify you"
            valueText={alertSensitivity}
            themeColors={C}
            onPress={cycleAlertSensitivity}
          />
          <SettingRow
            title="Corridor & Freight Updates"
            subtitle="Route & logistics movement notifications"
            themeColors={C}
            rightComponent={
              <Switch
                value={corridorAlerts}
                onValueChange={setCorridorAlerts}
                trackColor={{ false: C.border, true: C.accent }}
                thumbColor={thumbTint}
              />
            }
          />
          <SettingRow
            title="Display Currency"
            subtitle="Preferred rate & quote display format"
            valueText={currencyDisplay}
            themeColors={C}
            onPress={cycleCurrency}
          />
          <SettingRow
            title="Push Notifications"
            subtitle="Inquiries, trade activity & system alerts"
            themeColors={C}
            rightComponent={
              <Switch
                value={pushEnabled}
                onValueChange={setPushEnabled}
                trackColor={{ false: C.border, true: C.accent }}
                thumbColor={thumbTint}
              />
            }
          />
          <SettingRow
            title="Quiet Hours"
            subtitle={
              quietHours
                ? `Muted during ${quietWindow} (tap to change time)`
                : 'Off — alerts allowed anytime'
            }
            valueText={quietHours ? quietWindow : 'Off'}
            themeColors={C}
            onPress={cycleQuietWindow}
            rightComponent={
              <Switch
                value={quietHours}
                onValueChange={setQuietHours}
                trackColor={{ false: C.border, true: C.accent }}
                thumbColor={thumbTint}
              />
            }
            isLast
          />
        </View>

        {/* 06 · PAYMENTS, WALLET & ESCROW */}
        <SectionHeader number="06" title="PAYMENTS, WALLET & ESCROW" color={C.accent} />
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <SettingRow
            title="Escrow Status & Release Alerts"
            subtitle="Notify on milestone lock, verification & release"
            themeColors={C}
            rightComponent={
              <Switch
                value={escrowAlerts}
                onValueChange={setEscrowAlerts}
                trackColor={{ false: C.border, true: C.accent }}
                thumbColor={thumbTint}
              />
            }
          />
          <SettingRow
            title="Payment & Deduction Approval"
            subtitle="Manual confirmation required before fund actions"
            valueText={autoDeductScope}
            themeColors={C}
            onPress={cycleAutoDeduct}
            isLast
          />
        </View>

        {/* 07 · LEGAL, SUPPORT & ACCOUNT ACTIONS */}
        <SectionHeader number="07" title="LEGAL, SUPPORT & ACCOUNT ACTIONS" color={C.accent} />
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}>
          <SettingRow
            title="Terms of Use"
            themeColors={C}
            onPress={() => handleOpenLegal('terms', 'Terms of Use')}
          />
          <SettingRow
            title="Privacy Policy"
            themeColors={C}
            onPress={() => handleOpenLegal('privacy', 'Privacy Policy')}
          />
          <SettingRow
            title="Trade & Escrow Disclaimer"
            themeColors={C}
            onPress={() => handleOpenLegal('disclaimer', 'Trade & Escrow Disclaimer')}
          />
          <SettingRow
            title="Help & Support"
            subtitle="Contact Trade SETUU support"
            themeColors={C}
            onPress={() =>
              Alert.alert(
                'Help & Support',
                'For trade, verification, or app assistance, reach out via official Trade SETUU support channels.'
              )
            }
          />
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={handleSignOutPress}
            style={styles.signOutRow}
          >
            <Text style={[styles.signOutText, { color: C.danger }]}>Sign Out</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: { fontSize: 19, fontWeight: '800' },
  headerTitleCol: { marginLeft: 12, flex: 1 },
  headerTitle: { fontSize: 18, fontWeight: '900' },
  headerSub: { fontSize: 12, marginTop: 1 },
  scrollContent: { padding: 14, paddingBottom: 32 },
  sectionHeaderWrap: { marginTop: 14, marginBottom: 7, paddingHorizontal: 2 },
  sectionHeaderText: { fontSize: 11.5, fontWeight: '800', letterSpacing: 0.7 },
  card: { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  blockPad: { padding: 14 },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 13,
    minHeight: 54,
  },
  rowTextCol: { flex: 1, paddingRight: 10 },
  rowTitle: { fontSize: 14.5, fontWeight: '700' },
  rowSubtitle: { fontSize: 12, marginTop: 2, lineHeight: 17 },
  rowRightCol: { flexDirection: 'row', alignItems: 'center', maxWidth: '46%' },
  rowValue: { fontSize: 12.5, fontWeight: '700', marginRight: 6 },
  chevron: { fontSize: 20, fontWeight: '600', lineHeight: 22 },
  pillsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  pillText: { fontSize: 12.5, fontWeight: '700' },
  signOutRow: { paddingHorizontal: 14, paddingVertical: 15, alignItems: 'center' },
  signOutText: { fontSize: 14.5, fontWeight: '800' },
});
