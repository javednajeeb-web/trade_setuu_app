// src/screens/SettingsScreen.js

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  SafeAreaView,
  StyleSheet,
  Platform,
  Alert,
} from 'react-native';
import { DARK_THEME, LIGHT_THEME } from '../theme/tradeSetuuTheme';

const THEME_OPTIONS = ['System', 'Dark', 'Light'];
const LANGUAGE_OPTIONS = ['English', 'हिंदी', 'Hinglish'];
const AI_STYLES = ['Professional Trade', 'Short & Direct'];

export default function SettingsScreen({
  isDark = true,
  themeMode = 'Dark',
  onChangeThemeMode,
  onClose,
  onSignOut,
}) {
  const T = isDark ? DARK_THEME : LIGHT_THEME;

  const [language, setLanguage] = useState('English');
  const [askAiContextFirst, setAskAiContextFirst] = useState(true);
  const [manualDraftApproval, setManualDraftApproval] = useState(true);
  const [aiStyle, setAiStyle] = useState('Professional Trade');
  const [hideContactUntilApproved, setHideContactUntilApproved] = useState(true);
  const [blockUnsafeLinks, setBlockUnsafeLinks] = useState(true);

  const handleThemeSelect = (mode) => {
    if (typeof onChangeThemeMode === 'function') {
      onChangeThemeMode(mode);
    }
  };

  return (
    <SafeAreaView
      style={[
        styles.safe,
        { backgroundColor: T.bg, paddingTop: Platform.OS === 'android' ? 6 : 0 },
      ]}
    >
      {/* Top Bar */}
      <View style={[styles.header, { backgroundColor: T.card, borderBottomColor: T.border }]}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onClose}
          style={[styles.backBtn, { backgroundColor: T.pill, borderColor: T.border }]}
        >
          <Text style={[styles.backBtnTxt, { color: T.text }]}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: T.text }]}>Settings</Text>
        <View style={{ width: 64 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* 1. Appearance & Language */}
        <View style={[styles.card, { backgroundColor: T.card, borderColor: T.border }]}>
          <Text style={[styles.secTitle, { color: T.text }]}>Appearance & Theme</Text>
          <Text style={[styles.secSub, { color: T.subtext }]}>
            Choose consistent theme across Trade SETUU screens.
          </Text>

          <View style={styles.rowWrap}>
            {THEME_OPTIONS.map((opt) => {
              const active = themeMode === opt;
              return (
                <TouchableOpacity
                  key={opt}
                  activeOpacity={0.85}
                  onPress={() => handleThemeSelect(opt)}
                  style={[
                    styles.choiceChip,
                    { backgroundColor: T.pill, borderColor: T.border },
                    active && { backgroundColor: T.accentSoft, borderColor: T.accent },
                  ]}
                >
                  <Text
                    style={[
                      styles.choiceTxt,
                      { color: T.text },
                      active && { color: T.accent, fontWeight: '800' },
                    ]}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.labelGap, { color: T.text }]}>App Language</Text>
          <View style={styles.rowWrap}>
            {LANGUAGE_OPTIONS.map((lang) => {
              const active = language === lang;
              return (
                <TouchableOpacity
                  key={lang}
                  activeOpacity={0.85}
                  onPress={() => setLanguage(lang)}
                  style={[
                    styles.choiceChip,
                    { backgroundColor: T.pill, borderColor: T.border },
                    active && { backgroundColor: T.accentSoft, borderColor: T.accent },
                  ]}
                >
                  <Text
                    style={[
                      styles.choiceTxt,
                      { color: T.text },
                      active && { color: T.accent, fontWeight: '800' },
                    ]}
                  >
                    {lang}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* 2. Account & Security */}
        <View style={[styles.card, { backgroundColor: T.card, borderColor: T.border }]}>
          <Text style={[styles.secTitle, { color: T.text }]}>Account & Security</Text>

          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.rowItem, { borderBottomColor: T.border }]}
            onPress={() =>
              Alert.alert('KYC & Trade Credentials', 'IEC, GSTIN & LUT verification status is active.')
            }
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.itemTitle, { color: T.text }]}>Trade Credentials & KYC</Text>
              <Text style={[styles.itemSub, { color: T.subtext }]}>
                Manage IEC, GSTIN and company verification details
              </Text>
            </View>
            <Text style={{ color: T.accent, fontWeight: '800' }}>→</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            style={styles.rowItem}
            onPress={() =>
              Alert.alert('Active Sessions', 'Current mobile session is protected.')
            }
          >
            <View style={{ flex: 1 }}>
              <Text style={[styles.itemTitle, { color: T.text }]}>Login & Session Security</Text>
              <Text style={[styles.itemSub, { color: T.subtext }]}>
                Review sign-in alerts and device access
              </Text>
            </View>
            <Text style={{ color: T.accent, fontWeight: '800' }}>→</Text>
          </TouchableOpacity>
        </View>

        {/* 3. Security & Privacy */}
        <View style={[styles.card, { backgroundColor: T.card, borderColor: T.border }]}>
          <Text style={[styles.secTitle, { color: T.text }]}>Security & Privacy</Text>

          <View style={[styles.switchRow, { borderBottomColor: T.border }]}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={[styles.itemTitle, { color: T.text }]}>Protect Direct Contact Info</Text>
              <Text style={[styles.itemSub, { color: T.subtext }]}>
                Keep phone/enquiry details controlled during initial trade leads
              </Text>
            </View>
            <Switch
              value={hideContactUntilApproved}
              onValueChange={setHideContactUntilApproved}
              trackColor={{ false: T.pill, true: T.accent }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.switchRow}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={[styles.itemTitle, { color: T.text }]}>External Link Safety Filter</Text>
              <Text style={[styles.itemSub, { color: T.subtext }]}>
                Warn or block suspicious or shortened links in posts
              </Text>
            </View>
            <Switch
              value={blockUnsafeLinks}
              onValueChange={setBlockUnsafeLinks}
              trackColor={{ false: T.pill, true: T.accent }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* 4. SETU AI Context Permission & AI Preferences */}
        <View style={[styles.card, { backgroundColor: T.card, borderColor: T.border }]}>
          <Text style={[styles.secTitle, { color: T.text }]}>
            SETU AI Context & Preferences
          </Text>

          <View style={[styles.switchRow, { borderBottomColor: T.border }]}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={[styles.itemTitle, { color: T.text }]}>Ask Before Attaching Screen Context</Text>
              <Text style={[styles.itemSub, { color: T.subtext }]}>
                SETU AI asks permission before reading active screen context
              </Text>
            </View>
            <Switch
              value={askAiContextFirst}
              onValueChange={setAskAiContextFirst}
              trackColor={{ false: T.pill, true: T.accent }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.switchRow, { borderBottomColor: T.border }]}>
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={[styles.itemTitle, { color: T.text }]}>Manual Approval Before Using Drafts</Text>
              <Text style={[styles.itemSub, { color: T.subtext }]}>
                AI never posts or sends messages automatically
              </Text>
            </View>
            <Switch
              value={manualDraftApproval}
              onValueChange={setManualDraftApproval}
              trackColor={{ false: T.pill, true: T.accent }}
              thumbColor="#FFFFFF"
            />
          </View>

          <Text style={[styles.labelGap, { color: T.text }]}>Drafting Style</Text>
          <View style={styles.rowWrap}>
            {AI_STYLES.map((st) => {
              const active = aiStyle === st;
              return (
                <TouchableOpacity
                  key={st}
                  activeOpacity={0.85}
                  onPress={() => setAiStyle(st)}
                  style={[
                    styles.choiceChip,
                    { backgroundColor: T.pill, borderColor: T.border },
                    active && { backgroundColor: T.accentSoft, borderColor: T.accent },
                  ]}
                >
                  <Text
                    style={[
                      styles.choiceTxt,
                      { color: T.text },
                      active && { color: T.accent, fontWeight: '800' },
                    ]}
                  >
                    {st}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Sign Out */}
        {typeof onSignOut === 'function' ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={onSignOut}
            style={[styles.signOutBtn, { backgroundColor: T.card, borderColor: T.danger }]}
          >
            <Text style={[styles.signOutTxt, { color: T.danger }]}>Sign Out</Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  backBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  backBtnTxt: { fontSize: 12.5, fontWeight: '700' },
  headerTitle: { fontSize: 16, fontWeight: '900' },
  scroll: { padding: 12, paddingBottom: 32, gap: 12 },
  card: { borderRadius: 14, borderWidth: 1, padding: 14 },
  secTitle: { fontSize: 15, fontWeight: '900' },
  secSub: { fontSize: 12, marginTop: 3, marginBottom: 10 },
  labelGap: { fontSize: 12.5, fontWeight: '800', marginTop: 12, marginBottom: 8 },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choiceChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  choiceTxt: { fontSize: 12, fontWeight: '600' },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  itemTitle: { fontSize: 13.5, fontWeight: '800' },
  itemSub: { fontSize: 11.5, marginTop: 2, lineHeight: 16 },
  signOutBtn: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  signOutTxt: { fontSize: 13.5, fontWeight: '800' },
});
