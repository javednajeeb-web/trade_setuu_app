// src/screens/SettingsScreen.js
// Main Trade SETUU Account Control Center (Level 1 Home, Search & Level 2 Category Routing)

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  TextInput,
  Alert,
  BackHandler,
  StyleSheet,
  Platform,
} from 'react-native';
import * as ThemeMod from '../src/theme/tradeSetuuTheme';
import {
  SETTINGS_CATEGORIES,
  SETTING_CONTROL_TYPE,
  buildDefaultSettingsMap,
  searchSettingsCatalog,
} from '../src/src/features/settingsSchema';
import {
  loadSettingsSafe,
  saveSettingsSafe,
  resetSettingsSafe,
} from '../src/src/features/settingsStorage';
import SettingsCategoryView from '../src/src/features/SettingsCategoryView';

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

export default function SettingsScreen({
  isDark = true,
  themeMode = 'System',
  onChangeThemeMode,
  onClose,
  onOpenAiCopilot,
  onOpenNotifications,
  onOpenLegalDoc,
  onSettingsUpdated,
  onSignOut,
}) {
  const [values, setValues] = useState(() => ({
    ...buildDefaultSettingsMap(),
    themeMode: themeMode || 'System',
  }));
  const [activeCategoryId, setActiveCategoryId] = useState(null);
  const [focusSettingId, setFocusSettingId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Load persisted preferences safely on mount
  useEffect(() => {
    let mounted = true;
    loadSettingsSafe().then((res) => {
      if (!mounted || !res?.values) return;
      const merged = {
        ...res.values,
        themeMode: res.values.themeMode || themeMode || 'System',
      };
      setValues(merged);
      onSettingsUpdated?.(merged);
      if (merged.themeMode && typeof onChangeThemeMode === 'function') {
        onChangeThemeMode(merged.themeMode);
      }
    });
    return () => {
      mounted = false;
    };
  }, [onChangeThemeMode, onSettingsUpdated]);

  // Keep themeMode in sync if changed externally
  useEffect(() => {
    if (themeMode && themeMode !== values.themeMode) {
      setValues((prev) => ({ ...prev, themeMode }));
    }
  }, [themeMode]);

  // Hardware back button handling: Category sub-view -> Control Center Home -> Close
  useEffect(() => {
    const onBackPress = () => {
      if (activeCategoryId) {
        setActiveCategoryId(null);
        setFocusSettingId(null);
        return true;
      }
      if (typeof onClose === 'function') {
        onClose();
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [activeCategoryId, onClose]);

  const handleChangeValue = useCallback(
    (settingId, nextVal) => {
      setValues((prev) => {
        const next = { ...prev, [settingId]: nextVal };
        saveSettingsSafe(next).catch(() => {});
        onSettingsUpdated?.(next);
        if (settingId === 'themeMode' && typeof onChangeThemeMode === 'function') {
          onChangeThemeMode(nextVal);
        }
        return next;
      });
    },
    [onChangeThemeMode, onSettingsUpdated]
  );

  const handleResetAll = useCallback(() => {
    resetSettingsSafe().then((res) => {
      const clean = res?.values || buildDefaultSettingsMap();
      setValues(clean);
      onSettingsUpdated?.(clean);
      if (typeof onChangeThemeMode === 'function') {
        onChangeThemeMode(clean.themeMode || 'System');
      }
      Alert.alert('Preferences Reset', 'All preferences have been restored to defaults.');
    });
  }, [onChangeThemeMode, onSettingsUpdated]);

  const activeMode = values.themeMode || themeMode || 'System';
  const effectiveIsDark =
    activeMode === 'Dark' ? true : activeMode === 'Light' ? false : isDark;
  const C = resolveColors(effectiveIsDark);

  const searchResults = useMemo(() => {
    return searchSettingsCatalog(searchQuery);
  }, [searchQuery]);

  const selectedCategory = useMemo(() => {
    if (!activeCategoryId) return null;
    return SETTINGS_CATEGORIES.find((c) => c.id === activeCategoryId) || null;
  }, [activeCategoryId]);

  const openCategoryWithFocus = (categoryId, settingId = null) => {
    setActiveCategoryId(categoryId);
    setFocusSettingId(settingId);
    setSearchQuery('');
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

  if (selectedCategory) {
    return (
      <SafeAreaView
        style={[
          styles.safeArea,
          { backgroundColor: C.bg, paddingTop: Platform.OS === 'android' ? 4 : 0 },
        ]}
      >
        <SettingsCategoryView
          category={selectedCategory}
          values={values}
          focusSettingId={focusSettingId}
          themeColors={C}
          isDark={effectiveIsDark}
          onBack={() => {
            setActiveCategoryId(null);
            setFocusSettingId(null);
          }}
          onChangeValue={handleChangeValue}
          onResetAll={handleResetAll}
          onOpenAiCopilot={onOpenAiCopilot}
          onOpenNotifications={onOpenNotifications}
          onOpenLegalDoc={onOpenLegalDoc}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[
        styles.safeArea,
        { backgroundColor: C.bg, paddingTop: Platform.OS === 'android' ? 4 : 0 },
      ]}
    >
      {/* Top Header */}
      <View
        style={[
          styles.header,
          { backgroundColor: C.bg, borderBottomColor: C.divider },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={onClose}
          style={[
            styles.backBtn,
            { backgroundColor: C.card, borderColor: C.border },
          ]}
        >
          <Text style={[styles.backArrow, { color: C.accent }]}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerTitleCol}>
          <Text style={[styles.headerTitle, { color: C.text }]}>Settings</Text>
          <Text style={[styles.headerSub, { color: C.subtext }]}>
            Trade SETUU · Account Control Center
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Account & Trade Overview Summary */}
        <View
          style={[
            styles.overviewCard,
            { backgroundColor: C.card, borderColor: C.border },
          ]}
        >
          <View style={styles.overviewTop}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.overviewTag, { color: C.accent }]}>
                TRADE CONTROL CENTER · BETA
              </Text>
              <Text style={[styles.overviewTitle, { color: C.text }]}>
                Identity, Trade, Documents & Financial Controls
              </Text>
            </View>
            <View
              style={[
                styles.roleBadge,
                { backgroundColor: C.accentSoft, borderColor: C.accent },
              ]}
            >
              <Text style={[styles.roleBadgeTxt, { color: C.accent }]}>
                {values.businessRole || 'Exporter'}
              </Text>
            </View>
          </View>

          <Text style={[styles.overviewMeta, { color: C.subtext }]}>
            Theme: {activeMode} · Language: {values.appLanguage || 'English'} · Currency:{' '}
            {values.currencyDisplay || 'INR / USD'}
          </Text>
        </View>

        {/* Search Settings */}
        <View
          style={[
            styles.searchBox,
            { backgroundColor: C.card, borderColor: C.border },
          ]}
        >
          <Text style={[styles.searchIcon, { color: C.subtext }]}>⌕</Text>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search settings (e.g. Escrow, HSN, Document, 2FA, AI, Theme)..."
            placeholderTextColor={C.subtext}
            style={[styles.searchInput, { color: C.text }]}
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={[styles.clearSearchTxt, { color: C.accent }]}>Clear</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Search Results (Jump straight to category + setting) */}
        {searchQuery.trim().length > 0 ? (
          <View style={{ marginTop: 12 }}>
            <Text style={[styles.sectionLabel, { color: C.accent }]}>
              SEARCH MATCHES ({searchResults.length})
            </Text>
            <View
              style={[
                styles.card,
                { backgroundColor: C.card, borderColor: C.border },
              ]}
            >
              {searchResults.length === 0 ? (
                <View style={styles.emptySearch}>
                  <Text style={[styles.emptySearchTxt, { color: C.subtext }]}>
                    No matching setting found for "{searchQuery}".
                  </Text>
                </View>
              ) : (
                searchResults.map((item, idx) => {
                  const val =
                    item.type === SETTING_CONTROL_TYPE.SWITCH
                      ? Boolean(values[item.id])
                        ? 'ON'
                        : 'OFF'
                      : values[item.id] ?? item.defaultValue;

                  return (
                    <TouchableOpacity
                      key={item.id}
                      activeOpacity={0.75}
                      onPress={() => openCategoryWithFocus(item.categoryId, item.id)}
                      style={[
                        styles.searchResultRow,
                        idx < searchResults.length - 1 && {
                          borderBottomWidth: 1,
                          borderBottomColor: C.divider,
                        },
                      ]}
                    >
                      <View style={{ flex: 1, paddingRight: 10 }}>
                        <Text style={[styles.catRefTxt, { color: C.accent }]}>
                          {item.categoryNumber} · {item.categoryTitle}
                        </Text>
                        <Text style={[styles.resultTitle, { color: C.text }]}>
                          {item.title}
                        </Text>
                        {item.subtitle ? (
                          <Text
                            style={[styles.resultSub, { color: C.subtext }]}
                            numberOfLines={1}
                          >
                            {item.subtitle}
                          </Text>
                        ) : null}
                      </View>
                      <Text style={[styles.resultVal, { color: C.accent }]}>
                        {String(val)} ›
                      </Text>
                    </TouchableOpacity>
                  );
                })
              )}
            </View>
          </View>
        ) : null}

        {/* 9 Main Categories (Level 1) */}
        <Text style={[styles.sectionLabel, { color: C.accent, marginTop: 16 }]}>
          CONTROL CENTER SECTIONS (01 – 09)
        </Text>

        <View
          style={[
            styles.card,
            { backgroundColor: C.card, borderColor: C.border },
          ]}
        >
          {SETTINGS_CATEGORIES.map((cat, idx) => {
            const totalItems = (cat.groups || []).reduce(
              (acc, g) => acc + (g.settings?.length || 0),
              0
            );
            return (
              <TouchableOpacity
                key={cat.id}
                activeOpacity={0.75}
                onPress={() => openCategoryWithFocus(cat.id, null)}
                style={[
                  styles.categoryRow,
                  idx < SETTINGS_CATEGORIES.length - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: C.divider,
                  },
                ]}
              >
                <View
                  style={[
                    styles.numBox,
                    { backgroundColor: C.pillBg, borderColor: C.border },
                  ]}
                >
                  <Text style={[styles.numTxt, { color: C.accent }]}>{cat.number}</Text>
                </View>

                <View style={styles.catTextCol}>
                  <View style={styles.catTitleRow}>
                    <Text style={[styles.catTitle, { color: C.text }]}>{cat.title}</Text>
                    <Text style={[styles.scopeTag, { color: C.subtext }]}>
                      {cat.scope}
                    </Text>
                  </View>
                  <Text
                    style={[styles.catSub, { color: C.subtext }]}
                    numberOfLines={2}
                  >
                    {cat.subtitle}
                  </Text>
                </View>

                <View style={styles.catRightCol}>
                  <Text style={[styles.countTxt, { color: C.subtext }]}>
                    {totalItems}
                  </Text>
                  <Text style={[styles.chevron, { color: C.subtext }]}>›</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Sign Out Action */}
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={handleSignOutPress}
          style={[
            styles.signOutCard,
            { backgroundColor: C.card, borderColor: C.border },
          ]}
        >
          <Text style={[styles.signOutTxt, { color: C.danger }]}>Sign Out</Text>
        </TouchableOpacity>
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

  scrollContent: { padding: 14, paddingBottom: 34 },

  overviewCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  overviewTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  overviewTag: { fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  overviewTitle: { fontSize: 15, fontWeight: '900', marginTop: 3, lineHeight: 20 },
  roleBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
  },
  roleBadgeTxt: { fontSize: 10.5, fontWeight: '800' },
  overviewMeta: { fontSize: 11.5, marginTop: 8, fontWeight: '600' },

  searchBox: {
    marginTop: 12,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchIcon: { fontSize: 17, fontWeight: '800' },
  searchInput: { flex: 1, fontSize: 13, paddingVertical: 2 },
  clearSearchTxt: { fontSize: 12, fontWeight: '800' },

  sectionLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.65,
    marginBottom: 7,
    paddingHorizontal: 2,
  },

  card: { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },

  emptySearch: { padding: 16, alignItems: 'center' },
  emptySearchTxt: { fontSize: 12.5 },

  searchResultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  catRefTxt: { fontSize: 10, fontWeight: '800' },
  resultTitle: { fontSize: 13.5, fontWeight: '800', marginTop: 1 },
  resultSub: { fontSize: 11.5, marginTop: 1 },
  resultVal: { fontSize: 12, fontWeight: '800' },

  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 12,
    gap: 11,
  },
  numBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numTxt: { fontSize: 12, fontWeight: '900' },
  catTextCol: { flex: 1 },
  catTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  catTitle: { fontSize: 14, fontWeight: '800', flex: 1 },
  scopeTag: { fontSize: 10.5, fontWeight: '700' },
  catSub: { fontSize: 11.5, marginTop: 2, lineHeight: 16 },
  catRightCol: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  countTxt: { fontSize: 11, fontWeight: '700' },
  chevron: { fontSize: 20, fontWeight: '700', lineHeight: 22 },

  signOutCard: {
    marginTop: 16,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 14,
    alignItems: 'center',
  },
  signOutTxt: { fontSize: 14.5, fontWeight: '800' },
});
