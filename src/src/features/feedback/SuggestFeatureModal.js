import React, { useState, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import {
  SUGGESTION_CATEGORIES,
  SUGGESTION_TYPES,
  SUGGESTION_LIMITS,
  FEEDBACK_DARK_FALLBACK,
  FEEDBACK_LIGHT_FALLBACK,
} from './featureSuggestionConstants';
import { submitFeatureSuggestion } from './featureSuggestionService';

export default function SuggestFeatureModal({
  visible,
  onClose,
  supabaseClient,
  themeColors,
  isDark = true,
  appVersion = '1.0.0-beta',
}) {
  const [category, setCategory] = useState(SUGGESTION_CATEGORIES[0]);
  const [suggestionType, setSuggestionType] = useState(SUGGESTION_TYPES[0]);
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const submittingRef = useRef(false);

  const fallback = isDark ? FEEDBACK_DARK_FALLBACK : FEEDBACK_LIGHT_FALLBACK;
  const C = {
    bg: themeColors?.bg || fallback.bg,
    card: themeColors?.card || fallback.card,
    secondary: themeColors?.pillBg || themeColors?.surface || fallback.secondary,
    border: themeColors?.border || fallback.border,
    text: themeColors?.text || fallback.text,
    subtext: themeColors?.subtext || fallback.subtext,
    accent: themeColors?.accent || fallback.accent,
    amber: themeColors?.amber || fallback.amber,
  };

  const resetAndClose = () => {
    setErrorMsg('');
    setSubmittedRecord(null);
    onClose?.();
  };

  const handleSubmit = async () => {
    if (submittingRef.current) return;
    setErrorMsg('');

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const record = await submitFeatureSuggestion({
        supabaseClient,
        category,
        suggestionType,
        title,
        details,
        appVersion,
      });
      setTitle('');
      setDetails('');
      setSubmittedRecord(record);
    } catch (err) {
      setErrorMsg(err?.message || 'Submission failed. Please try again.');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible={Boolean(visible)}
      transparent
      animationType="fade"
      onRequestClose={resetAndClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <View style={[styles.sheet, { backgroundColor: C.card, borderColor: C.border }]}>
          {submittedRecord ? (
            <View style={styles.successWrap}>
              <Text style={[styles.successTitle, { color: C.accent }]}>
                Suggestion Submitted Successfully
              </Text>
              <View style={[styles.codeBox, { backgroundColor: C.secondary, borderColor: C.border }]}>
                <Text style={[styles.codeLabel, { color: C.subtext }]}>SUGGESTION ID</Text>
                <Text style={[styles.codeValue, { color: C.text }]}>
                  {submittedRecord.suggestion_code}
                </Text>
              </View>
              <Text style={[styles.successSub, { color: C.subtext }]}>
                Thank you for helping us improve Trade SETUU. Your feedback has been received by our team.
              </Text>
              <TouchableOpacity
                onPress={resetAndClose}
                style={[styles.primaryBtn, { backgroundColor: C.accent }]}
              >
                <Text style={styles.primaryBtnTxt}>Done</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.scrollBody}
            >
              <View style={styles.headerRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.heading, { color: C.text }]}>Suggest a Feature</Text>
                  <Text style={[styles.sub, { color: C.subtext }]}>
                    Your ideas help us build a better Global Trade OS.
                  </Text>
                </View>
                <TouchableOpacity onPress={resetAndClose} disabled={submitting}>
                  <Text style={[styles.closeTxt, { color: C.subtext }]}>✕</Text>
                </TouchableOpacity>
              </View>

              <Text style={[styles.supportTxt, { color: C.subtext }]}>
                Tell us which feature, tool or improvement would make your trading experience easier.
              </Text>

              <Text style={[styles.label, { color: C.text }]}>Category *</Text>
              <View style={styles.chipsWrap}>
                {SUGGESTION_CATEGORIES.map((item) => {
                  const active = item === category;
                  return (
                    <TouchableOpacity
                      key={item}
                      onPress={() => setCategory(item)}
                      disabled={submitting}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: active ? C.accent : C.secondary,
                          borderColor: active ? C.accent : C.border,
                        },
                      ]}
                    >
                      <Text style={[styles.chipTxt, { color: active ? '#061318' : C.text }]}>
                        {item}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.label, { color: C.text }]}>Suggestion Type *</Text>
              <View style={styles.chipsWrap}>
                {SUGGESTION_TYPES.map((item) => {
                  const active = item === suggestionType;
                  return (
                    <TouchableOpacity
                      key={item}
                      onPress={() => setSuggestionType(item)}
                      disabled={submitting}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: active ? C.accent : C.secondary,
                          borderColor: active ? C.accent : C.border,
                        },
                      ]}
                    >
                      <Text style={[styles.chipTxt, { color: active ? '#061318' : C.text }]}>
                        {item}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.label, { color: C.text }]}>
                Feature Title * ({title.trim().length}/{SUGGESTION_LIMITS.TITLE_MAX})
              </Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="e.g. Automatic Freight Comparison Tool"
                placeholderTextColor={C.subtext}
                maxLength={SUGGESTION_LIMITS.TITLE_MAX}
                editable={!submitting}
                style={[styles.input, { color: C.text, backgroundColor: C.bg, borderColor: C.border }]}
              />

              <Text style={[styles.label, { color: C.text }]}>
                Details (Optional) ({details.length}/{SUGGESTION_LIMITS.DETAILS_MAX})
              </Text>
              <TextInput
                value={details}
                onChangeText={setDetails}
                placeholder="Explain what you need and how it would help your business."
                placeholderTextColor={C.subtext}
                multiline
                numberOfLines={4}
                maxLength={SUGGESTION_LIMITS.DETAILS_MAX}
                editable={!submitting}
                style={[
                  styles.input,
                  styles.textArea,
                  { color: C.text, backgroundColor: C.bg, borderColor: C.border },
                ]}
              />

              <Text style={[styles.privacyNote, { color: C.amber }]}>
                Please do not include passwords, OTPs, bank details, or confidential documents.
              </Text>

              {errorMsg ? <Text style={styles.errorTxt}>{errorMsg}</Text> : null}

              <View style={styles.actions}>
                <TouchableOpacity onPress={resetAndClose} disabled={submitting} style={styles.cancelBtn}>
                  <Text style={{ color: C.subtext, fontWeight: '700' }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSubmit}
                  disabled={submitting}
                  style={[styles.primaryBtn, { backgroundColor: C.accent, opacity: submitting ? 0.7 : 1 }]}
                >
                  {submitting ? (
                    <ActivityIndicator size="small" color="#061318" />
                  ) : (
                    <Text style={styles.primaryBtnTxt}>Submit Suggestion</Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.62)',
    justifyContent: 'center',
    padding: 16,
  },
  sheet: {
    borderRadius: 16,
    borderWidth: 1,
    maxHeight: '88%',
    overflow: 'hidden',
  },
  scrollBody: { padding: 16 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  heading: { fontSize: 18, fontWeight: '900' },
  sub: { fontSize: 12.5, marginTop: 2 },
  closeTxt: { fontSize: 18, fontWeight: '700', paddingHorizontal: 4 },
  supportTxt: { fontSize: 12, marginTop: 8, lineHeight: 17 },
  label: { fontSize: 12.5, fontWeight: '800', marginTop: 14, marginBottom: 6 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  chip: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  chipTxt: { fontSize: 11.5, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13.5,
  },
  textArea: { minHeight: 88, textAlignVertical: 'top' },
  privacyNote: { fontSize: 11, marginTop: 10, lineHeight: 15, fontWeight: '600' },
  errorTxt: { color: '#F87171', fontSize: 12, marginTop: 8, fontWeight: '700' },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
  },
  cancelBtn: { paddingHorizontal: 12, paddingVertical: 10 },
  primaryBtn: { paddingHorizontal: 18, paddingVertical: 11, borderRadius: 10, alignItems: 'center' },
  primaryBtnTxt: { color: '#061318', fontWeight: '900', fontSize: 13.5 },
  successWrap: { padding: 20, alignItems: 'center' },
  successTitle: { fontSize: 17, fontWeight: '900', textAlign: 'center' },
  codeBox: {
    marginTop: 14,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  codeLabel: { fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  codeValue: { fontSize: 18, fontWeight: '900', marginTop: 3, letterSpacing: 1 },
  successSub: { fontSize: 12.5, textAlign: 'center', marginTop: 12, lineHeight: 18, marginBottom: 16 },
});
