// src/features/settings/SettingsCategoryView.js
// Level 2 Detailed Category Screen for Trade SETUU Account Control Center

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
} from 'react-native';
import {
  ControlSectionHeader,
  ControlSettingRow,
  OptionPickerModal,
} from './SettingsComponents';

let AnimatedToggle = null;
try {
  const m = require('./AnimatedToggle');
  AnimatedToggle = m?.AnimatedToggle || m?.default || null;
} catch (_e) {
  AnimatedToggle = null;
}

const DEFAULT_AMBER_DARK = '#E6B65C';
const DEFAULT_AMBER_DARK_SOFT = 'rgba(230, 182, 92, 0.16)';
const DEFAULT_AMBER_LIGHT = '#C98A1A';
const DEFAULT_AMBER_LIGHT_SOFT = 'rgba(201, 138, 26, 0.14)';

const CATEGORY_UI_STRINGS = {
  English: {
    sectionPrefix: 'SECTION',
    controlSuffix: 'CONTROL',
    saveBtn: (title) => `Save ${title}`,
    savingBtn: 'Saving...',
    savedTitle: 'Section Saved',
    savedMsg: (title) => `${title} preferences have been saved.`,
  },
  हिन्दी: {
    sectionPrefix: 'विभाग',
    controlSuffix: 'कंट्रोल',
    saveBtn: (title) => `${title} सेव करें`,
    savingBtn: 'सेव हो रहा है...',
    savedTitle: 'विभाग सेव हुआ',
    savedMsg: (title) => `${title} की सेटिंग्स सेव हो गई हैं।`,
  },
  'বাংলা (Bengali - West Bengal / Tripura)': {
    sectionPrefix: 'সেকশন',
    controlSuffix: 'কন্ট্রোল',
    saveBtn: (title) => `${title} সেভ করুন`,
    savingBtn: 'সেভ হচ্ছে...',
    savedTitle: 'সেকশন সেভ হয়েছে',
    savedMsg: (title) => `${title} সেটিংস সেভ করা হয়েছে।`,
  },
  'Français (French)': {
    sectionPrefix: 'SECTION',
    controlSuffix: 'CONTRÔLE',
    saveBtn: (title) => `Enregistrer · ${title}`,
    savingBtn: 'Enregistrement...',
    savedTitle: 'Section enregistrée',
    savedMsg: (title) => `Les préférences de ${title} ont été enregistrées.`,
  },
  'العربية (Arabic)': {
    sectionPrefix: 'القسم',
    controlSuffix: 'تحكم',
    saveBtn: (title) => `حفظ · ${title}`,
    savingBtn: 'جارٍ الحفظ...',
    savedTitle: 'تم حفظ القسم',
    savedMsg: (title) => `تم حفظ إعدادات ${title}.`,
  },
};

function getCategoryStrings(appLanguage) {
  return CATEGORY_UI_STRINGS[appLanguage] || CATEGORY_UI_STRINGS.English;
}

export default function SettingsCategoryView({
  category,
  values = {},
  focusSettingId = null,
  themeColors,
  isDark = true,
  fontScale = 1,
  onBack,
  onChangeValue,
  onSaveCategory,
  onResetAll,
  onOpenAiCopilot,
  onOpenNotifications,
  onOpenLegalDoc,
}) {
  const [pickerState, setPickerState] = useState({
    visible: false,
    settingId: null,
    title: '',
    subtitle: '',
    options: [],
    selectedValue: '',
  });

  const [highlightedId, setHighlightedId] = useState(focusSettingId);
  const [savingSection, setSavingSection] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  useEffect(() => {
    setHighlightedId(focusSettingId);
    if (!focusSettingId) return;
    const timer = setTimeout(() => {
      setHighlightedId(null);
    }, 2600);
    return () => clearTimeout(timer);
  }, [focusSettingId, category?.id]);

  const strings = useMemo(
    () => getCategoryStrings(values?.appLanguage),
    [values?.appLanguage]
  );

  if (!category || !themeColors) return null;

  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = (sz) => Math.round(sz * scale);

  const amber =
    themeColors?.amber || (isDark ? DEFAULT_AMBER_DARK : DEFAULT_AMBER_LIGHT);
  const amberSoft =
    themeColors?.amberSoft ||
    (isDark ? DEFAULT_AMBER_DARK_SOFT : DEFAULT_AMBER_LIGHT_SOFT);
  const textOnAccent =
    themeColors?.textOnAccent || (isDark ? '#071716' : '#FFFFFF');

  const openOptionsForSetting = (item, currentVal) => {
    setPickerState({
      visible: true,
      settingId: item.id,
      title: item.title,
      subtitle: item.subtitle || '',
      options: item.options || [],
      selectedValue: currentVal,
    });
  };

  const closePicker = () => {
    setPickerState((prev) => ({ ...prev, visible: false }));
  };

  const handleToggleSwitch = useCallback(
    async (settingId, nextVal) => {
      if (!settingId || typeof onChangeValue !== 'function') return;
      setTogglingId(settingId);
      try {
        await Promise.resolve(onChangeValue(settingId, nextVal));
      } finally {
        setTogglingId((curr) => (curr === settingId ? null : curr));
      }
    },
    [onChangeValue]
  );

  const handleSaveSection = async () => {
    if (savingSection) return;
    setSavingSection(true);
    try {
      if (typeof onSaveCategory === 'function') {
        await Promise.resolve(onSaveCategory(category.id, values));
      } else if (typeof onChangeValue === 'function') {
        const allSettings = (category?.groups || []).flatMap(
          (g) => g.settings || []
        );
        for (const s of allSettings) {
          if (s?.id && Object.prototype.hasOwnProperty.call(values, s.id)) {
            await Promise.resolve(onChangeValue(s.id, values[s.id]));
          }
        }
      }

      Alert.alert(strings.savedTitle, strings.savedMsg(category.title));
    } finally {
      setSavingSection(false);
    }
  };

  const handleActionItem = (item) => {
    const key = item.actionKey;

    if (key === 'open_notifications_screen' || key === 'open_radar_watchlist') {
      if (typeof onOpenNotifications === 'function') {
        onOpenNotifications();
      } else {
        Alert.alert(
          'Notifications & HSN Radar',
          'Open Notifications (bell icon) and tap ⚙ to configure HSN codes, target countries, and policy siren alerts.'
        );
      }
      return;
    }

    if (key === 'open_ai_copilot') {
      if (typeof onOpenAiCopilot === 'function') {
        onOpenAiCopilot();
      } else {
        Alert.alert('SETU AI Co-Pilot', 'Open SETU AI from the header or drawer.');
      }
      return;
    }

    if (key === 'manage_sessions') {
      Alert.alert(
        'Active Sessions',
        '1 active session: This device (Current Beta Session).'
      );
      return;
    }

    if (key === 'reset_all_settings') {
      Alert.alert(
        'Reset Preferences',
        'Restore all saved preferences back to default values?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Reset',
            style: 'destructive',
            onPress: () => onResetAll?.(),
          },
        ]
      );
      return;
    }

    if (key === 'open_legal_terms') {
      if (typeof onOpenLegalDoc === 'function') {
        onOpenLegalDoc('terms', 'Terms of Use');
      } else {
        Alert.alert('Terms of Use', 'Standard Trade SETUU Beta platform terms apply.');
      }
      return;
    }

    if (key === 'open_legal_privacy') {
      if (typeof onOpenLegalDoc === 'function') {
        onOpenLegalDoc('privacy', 'Privacy Policy & Data Consent');
      } else {
        Alert.alert(
          'Privacy Policy & Data Consent',
          'Only non-sensitive preferences are saved locally. Sensitive business/KYC/financial data requires explicit user consent and server-side security controls.'
        );
      }
      return;
    }

    if (key === 'open_legal_disclaimer') {
      if (typeof onOpenLegalDoc === 'function') {
        onOpenLegalDoc('disclaimer', 'Trade, Verification & Escrow Disclaimer');
      } else {
        Alert.alert(
          'Trade & Escrow Disclaimer',
          'Trade SETUU is currently in Beta. Users should conduct independent counterparty due diligence. Live Razorpay & Escrow fund settlement activates at public launch.'
        );
      }
      return;
    }

    if (key === 'open_support') {
      Alert.alert(
        'Help & Trade Support',
        'For verification, trade, or technical support, reach out via official Trade SETUU support channels.'
      );
      return;
    }

    if (key === 'request_account_hold') {
      Alert.alert(
        'Temporary Account Hold / Freeze',
        'To place a temporary security hold on your account, contact Trade SETUU Support with your registered business details.'
      );
      return;
    }

    if (key === 'request_account_deletion') {
      Alert.alert(
        'Account Closure & Data Request',
        'Account closure requests are processed after clearing any active trade obligations and applicable legal retention requirements.'
      );
      return;
    }

    if (
      key === 'edit_focus_corridors' ||
      key === 'edit_focus_hsn' ||
      key === 'edit_default_ports' ||
      key === 'open_saved_searches'
    ) {
      Alert.alert(
        item.title,
        `Current default: ${item.defaultValue}\n\nYou can also manage live HSN codes and target countries directly inside Notifications → ⚙ Radar Preferences.`
      );
    }
  };

  return (
    <View style={[styles.wrap, { backgroundColor: themeColors.bg }]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: themeColors.bg,
            borderBottomColor: themeColors.divider,
          },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={onBack}
          style={[
            styles.backBtn,
            {
              backgroundColor: themeColors.card,
              borderColor: amber,
            },
          ]}
        >
          <Text style={[styles.backArrow, { color: amber, fontSize: fs(19) }]}>←</Text>
        </TouchableOpacity>

        <View style={styles.headerCol}>
          <Text style={[styles.catCode, { color: amber, fontSize: fs(10.5) }]}>
            {`${strings.sectionPrefix} ${category.number} · ${
              category.scope?.toUpperCase() || ''
            } ${strings.controlSuffix}`}
          </Text>
          <Text style={[styles.catTitle, { color: themeColors.text, fontSize: fs(17.5) }]}>
            {category.title}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.bannerBox,
            {
              backgroundColor: amberSoft,
              borderColor: amber,
            },
          ]}
        >
          <Text
            style={[
              styles.bannerText,
              {
                color: themeColors.text,
                fontSize: fs(12),
                lineHeight: Math.round(fs(12) * 1.42),
              },
            ]}
          >
            {category.subtitle}
          </Text>
        </View>

        {(category.groups || []).map((group) => (
          <View key={group.id}>
            <ControlSectionHeader
              number={category.number}
              title={group.title.toUpperCase()}
              scope={category.scope}
              accentColor={themeColors.accent}
              subtextColor={themeColors.subtext}
              isInnerDepth={true}
              amberColor={amber}
            />

            <View
              style={[
                styles.card,
                {
                  backgroundColor: themeColors.card,
                  borderColor: themeColors.border,
                },
              ]}
            >
              {(group.settings || []).map((item, idx) => (
                <ControlSettingRow
                  key={item.id}
                  item={item}
                  value={values[item.id]}
                  isSaving={togglingId === item.id}
                  AnimatedToggleComponent={AnimatedToggle}
                  themeColors={themeColors}
                  isDark={isDark}
                  isLast={idx === group.settings.length - 1}
                  isHighlighted={highlightedId === item.id}
                  onToggleSwitch={handleToggleSwitch}
                  onOpenOptions={openOptionsForSetting}
                  onTriggerAction={handleActionItem}
                />
              ))}
            </View>
          </View>
        ))}

        <TouchableOpacity
          activeOpacity={0.82}
          disabled={savingSection}
          onPress={handleSaveSection}
          style={[
            styles.saveSectionBtn,
            {
              backgroundColor: themeColors.accent,
              opacity: savingSection ? 0.7 : 1,
            },
          ]}
        >
          <Text
            style={[
              styles.saveSectionBtnTxt,
              { color: textOnAccent, fontSize: fs(14) },
            ]}
          >
            {savingSection ? strings.savingBtn : strings.saveBtn(category.title)}
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <OptionPickerModal
        visible={pickerState.visible}
        title={pickerState.title}
        subtitle={pickerState.subtitle}
        options={pickerState.options}
        selectedValue={pickerState.selectedValue}
        themeColors={themeColors}
        isDark={isDark}
        onSelectOption={(chosen) => {
          if (pickerState.settingId) {
            handleToggleSwitch(pickerState.settingId, chosen);
          }
        }}
        onClose={closePicker}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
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
  headerCol: { marginLeft: 12, flex: 1 },
  catCode: { fontSize: 10.5, fontWeight: '800', letterSpacing: 0.7 },
  catTitle: { fontSize: 17.5, fontWeight: '900', marginTop: 1 },
  scrollContent: { padding: 14, paddingBottom: 36 },
  bannerBox: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  bannerText: { fontSize: 12, lineHeight: 17 },
  card: { borderRadius: 14, borderWidth: 1, overflow: 'hidden' },
  saveSectionBtn: {
    marginTop: 18,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveSectionBtnTxt: {
    fontSize: 14,
    fontWeight: '900',
  },
});
