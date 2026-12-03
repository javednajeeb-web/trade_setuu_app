// src/screens/SettingsScreen.js
// Main Trade SETUU Account Control Center (Level 1 Home, Search & Level 2 Category Routing)

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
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
} from '../src/features/settingsSchema';
import {
  loadSettingsSafe,
  saveSettingsSafe,
  resetSettingsSafe,
} from '../src/features/settingsStorage';
import SettingsCategoryView from '../src/features/SettingsCategoryView';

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

const BASE_UI_STRINGS = {
  settingsTitle: 'Settings',
  settingsSub: 'Trade SETUU · Account Control Center',
  centerTag: 'TRADE CONTROL CENTER · BETA',
  overviewTitle: 'Identity, Trade, Documents & Financial Controls',
  resetTitle: 'Preferences Reset',
  resetMsg: 'All preferences have been restored to defaults.',
  searchPlaceholder: 'Search settings (e.g. Escrow, HSN, Document, 2FA, AI, Theme)...',
  clear: 'Clear',
  searchMatchesPrefix: 'SEARCH MATCHES',
  noMatchPrefix: 'No matching setting found for',
  sectionsHeading: 'CONTROL CENTER SECTIONS (01 – 09)',
  signOut: 'Sign Out',
  signOutConfirm: 'Do you want to sign out of Trade SETUU?',
  cancel: 'Cancel',
  metaLine: ({ theme, lang, currency }) =>
    `Theme: ${theme} · Language: ${lang} · Currency: ${currency}`,
};

const LOCALIZED_UI_OVERRIDES = {
  हिन्दी: {
    settingsTitle: 'सेटिंग्स',
    settingsSub: 'Trade SETUU · अकाउंट कंट्रोल सेंटर',
    centerTag: 'ट्रेड कंट्रोल सेंटर · बीटा',
    overviewTitle: 'पहचान, ट्रेड, दस्तावेज़ और फ़ाइनेंशियल कंट्रोल्स',
    resetTitle: 'रीसेट पूरा हुआ',
    resetMsg: 'सभी प्राथमिकताएँ डिफ़ॉल्ट पर रीसेट कर दी गई हैं।',
    searchPlaceholder: 'सेटिंग्स खोजें (जैसे Escrow, HSN, Document, 2FA, AI, Theme)...',
    clear: 'साफ़ करें',
    searchMatchesPrefix: 'खोज परिणाम',
    noMatchPrefix: 'के लिए कोई सेटिंग नहीं मिली:',
    sectionsHeading: 'कंट्रोल सेंटर सेक्शंस (01 – 09)',
    signOut: 'साइन आउट',
    signOutConfirm: 'क्या आप Trade SETUU से साइन आउट करना चाहते हैं?',
    cancel: 'रद्द करें',
    metaLine: ({ theme, lang, currency }) =>
      `थीम: ${theme} · भाषा: ${lang} · मुद्रा: ${currency}`,
  },
  'বাংলা (Bengali - West Bengal / Tripura)': {
    settingsTitle: 'সেটিংস',
    settingsSub: 'Trade SETUU · অ্যাকাউন্ট কন্ট্রোল সেন্টার',
    centerTag: 'ট্রেড কন্ট্রোল সেন্টার · বিটা',
    overviewTitle: 'পরিচয়, ট্রেড, ডকুমেন্ট ও ফাইন্যান্সিয়াল কন্ট্রোল',
    resetTitle: 'রিসেট সম্পন্ন',
    resetMsg: 'সমস্ত পছন্দ ডিফল্টে ফিরিয়ে আনা হয়েছে।',
    searchPlaceholder: 'সেটিংস খুঁজুন (Escrow, HSN, Document, 2FA, AI, Theme)...',
    clear: 'মুছুন',
    searchMatchesPrefix: 'অনুসন্ধানের ফলাফল',
    noMatchPrefix: 'এর জন্য কোনো সেটিং পাওয়া যায়নি:',
    sectionsHeading: 'কন্ট্রোল সেন্টার সেকশন (01 – 09)',
    signOut: 'সাইন আউট',
    signOutConfirm: 'আপনি কি Trade SETUU থেকে সাইন আউট করতে চান?',
    cancel: 'বাতিল',
    metaLine: ({ theme, lang, currency }) =>
      `থিম: ${theme} · ভাষা: ${lang} · মুদ্রা: ${currency}`,
  },
  'Français (French)': {
    settingsTitle: 'Paramètres',
    settingsSub: 'Trade SETUU · Centre de contrôle du compte',
    centerTag: 'CENTRE DE CONTRÔLE TRADE · BÊTA',
    overviewTitle: 'Identité, commerce, documents et contrôles financiers',
    resetTitle: 'Préférences réinitialisées',
    resetMsg: 'Toutes les préférences ont été rétablies par défaut.',
    searchPlaceholder: 'Rechercher (Escrow, HSN, Document, 2FA, AI, Theme)...',
    clear: 'Effacer',
    searchMatchesPrefix: 'RÉSULTATS',
    noMatchPrefix: 'Aucun paramètre trouvé pour',
    sectionsHeading: 'SECTIONS DU CENTRE DE CONTRÔLE (01 – 09)',
    signOut: 'Déconnexion',
    signOutConfirm: 'Voulez-vous vous déconnecter de Trade SETUU ?',
    cancel: 'Annuler',
    metaLine: ({ theme, lang, currency }) =>
      `Thème : ${theme} · Langue : ${lang} · Devise : ${currency}`,
  },
  'العربية (Arabic)': {
    settingsTitle: 'الإعدادات',
    settingsSub: 'Trade SETUU · مركز التحكم بالحساب',
    centerTag: 'مركز التحكم التجاري · تجريبي',
    overviewTitle: 'الهوية والتجارة والمستندات والضوابط المالية',
    resetTitle: 'تمت إعادة الضبط',
    resetMsg: 'تمت استعادة جميع التفضيلات إلى الوضع الافتراضي.',
    searchPlaceholder: 'ابحث في الإعدادات (Escrow, HSN, Document, 2FA, AI)...',
    clear: 'مسح',
    searchMatchesPrefix: 'نتائج البحث',
    noMatchPrefix: 'لا توجد إعدادات مطابقة لـ',
    sectionsHeading: 'أقسام مركز التحكم (01 – 09)',
    signOut: 'تسجيل الخروج',
    signOutConfirm: 'هل تريد تسجيل الخروج من Trade SETUU؟',
    cancel: 'إلغاء',
    metaLine: ({ theme, lang, currency }) =>
      `السمة: ${theme} · اللغة: ${lang} · العملة: ${currency}`,
  },
};

function getUiStrings(appLanguage) {
  const override = LOCALIZED_UI_OVERRIDES[appLanguage];
  return override ? { ...BASE_UI_STRINGS, ...override } : BASE_UI_STRINGS;
}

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

  const valuesRef = useRef(values);
  valuesRef.current = values;

  const onChangeThemeModeRef = useRef(onChangeThemeMode);
  onChangeThemeModeRef.current = onChangeThemeMode;

  const onSettingsUpdatedRef = useRef(onSettingsUpdated);
  onSettingsUpdatedRef.current = onSettingsUpdated;

  useEffect(() => {
    let mounted = true;
    loadSettingsSafe()
      .then((res) => {
        if (!mounted || !res?.values) return;
        const defaults = buildDefaultSettingsMap();
        const merged = {
          ...defaults,
          ...res.values,
          themeMode: res.values.themeMode || themeMode || 'System',
        };
        valuesRef.current = merged;
        setValues(merged);
        onSettingsUpdatedRef.current?.(merged);
        if (merged.themeMode && typeof onChangeThemeModeRef.current === 'function') {
          onChangeThemeModeRef.current(merged.themeMode);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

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

  const handleChangeValue = useCallback((settingId, nextVal) => {
    if (!settingId) return;
    const next = {
      ...valuesRef.current,
      [settingId]: nextVal,
    };
    valuesRef.current = next;
    setValues(next);

    Promise.resolve(saveSettingsSafe(next)).catch(() => {});
    onSettingsUpdatedRef.current?.(next);

    if (settingId === 'themeMode' && typeof onChangeThemeModeRef.current === 'function') {
      onChangeThemeModeRef.current(nextVal);
    }
  }, []);

  const handleSaveCategory = useCallback(async (_categoryId, latestSectionValues) => {
    const merged = {
      ...buildDefaultSettingsMap(),
      ...valuesRef.current,
      ...(latestSectionValues && typeof latestSectionValues === 'object'
        ? latestSectionValues
        : {}),
    };
    const res = await Promise.resolve(saveSettingsSafe(merged));
    const clean = {
      ...merged,
      ...(res?.values || {}),
    };
    valuesRef.current = clean;
    setValues(clean);
    onSettingsUpdatedRef.current?.(clean);

    if (clean.themeMode && typeof onChangeThemeModeRef.current === 'function') {
      onChangeThemeModeRef.current(clean.themeMode);
    }
  }, []);

  const handleResetAll = useCallback(() => {
    Promise.resolve(resetSettingsSafe())
      .then((res) => {
        const clean = {
          ...buildDefaultSettingsMap(),
          ...(res?.values || {}),
        };
        valuesRef.current = clean;
        setValues(clean);
        onSettingsUpdatedRef.current?.(clean);
        if (typeof onChangeThemeModeRef.current === 'function') {
          onChangeThemeModeRef.current(clean.themeMode || 'System');
        }
        const strings = getUiStrings(clean.appLanguage);
        Alert.alert(strings.resetTitle, strings.resetMsg);
      })
      .catch(() => {});
  }, []);

  const activeMode = values.themeMode || themeMode || 'System';
  const effectiveIsDark =
    activeMode === 'Dark' ? true : activeMode === 'Light' ? false : isDark;
  const C = resolveColors(effectiveIsDark);
  const currentLang = values.appLanguage || 'English';
  const strings = useMemo(() => getUiStrings(currentLang), [currentLang]);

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
    Alert.alert(strings.signOut, strings.signOutConfirm, [
      { text: strings.cancel, style: 'cancel' },
      {
        text: strings.signOut,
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
          onSaveCategory={handleSaveCategory}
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
          <Text style={[styles.headerTitle, { color: C.text }]}>
            {strings.settingsTitle}
          </Text>
          <Text style={[styles.headerSub, { color: C.subtext }]}>
            {strings.settingsSub}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.overviewCard,
            { backgroundColor: C.card, borderColor: C.border },
          ]}
        >
          <View style={styles.overviewTop}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.overviewTag, { color: C.accent }]}>
                {strings.centerTag}
              </Text>
              <Text style={[styles.overviewTitle, { color: C.text }]}>
                {strings.overviewTitle}
              </Text>
            </View>
            <View
              style={[
                styles.roleBadge,
                { backgroundColor: C.accentSoft, borderColor: C.accent },
              ]}
            >
              <Text style={[styles.roleBadgeTxt, { color: C.accent }]}>
                {values.tradeDirection || 'Both (Buy & Sell)'}
              </Text>
            </View>
          </View>

          <Text style={[styles.overviewMeta, { color: C.subtext }]}>
            {strings.metaLine({
              theme: activeMode,
              lang: currentLang,
              currency: values.currencyDisplay || 'INR / USD',
            })}
          </Text>
        </View>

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
            placeholder={strings.searchPlaceholder}
            placeholderTextColor={C.subtext}
            style={[styles.searchInput, { color: C.text }]}
          />
          {searchQuery.length > 0 ? (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={[styles.clearSearchTxt, { color: C.accent }]}>
                {strings.clear}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {searchQuery.trim().length > 0 ? (
          <View style={{ marginTop: 12 }}>
            <Text style={[styles.sectionLabel, { color: C.accent }]}>
              {`${strings.searchMatchesPrefix} (${searchResults.length})`}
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
                    {`${strings.noMatchPrefix} "${searchQuery}".`}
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

        <Text style={[styles.sectionLabel, { color: C.accent, marginTop: 16 }]}>
          {strings.sectionsHeading}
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

        <TouchableOpacity
          activeOpacity={0.75}
          onPress={handleSignOutPress}
          style={[
            styles.signOutCard,
            { backgroundColor: C.card, borderColor: C.border },
          ]}
        >
          <Text style={[styles.signOutTxt, { color: C.danger }]}>
            {strings.signOut}
          </Text>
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
