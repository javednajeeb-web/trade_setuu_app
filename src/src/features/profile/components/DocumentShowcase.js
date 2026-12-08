/**
 * Trade SETUU — Document Showcase Component
 * File: src/src/features/profile/components/DocumentShowcase.js
 */

import React, { useMemo, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { PROFILE_DOCUMENT_CATEGORIES } from '../data/profileSchema';

const DOC_STRINGS = {
  English: {
    title: 'Compliance & Business Documents',
    subtitle: 'Verified status shown safely; sensitive files stay protected',
    activeBadge: 'Active',
    verified: 'Verified',
    pending: 'Pending / Review',
    notAdded: 'Not Added',
    uploadOrManage: 'Upload / Manage',
    requestAccess: 'Request Access',
    shareSummary: 'Share Summary',
    sensitiveTag: 'Protected',
    publicTag: 'Shareable',
  },
  हिन्दी: {
    title: 'कम्प्लायंस और बिज़नेस डॉक्यूमेंट्स',
    subtitle: 'सत्यापन स्थिति सुरक्षित रूप से दिखती है; संवेदनशील फ़ाइलें सुरक्षित रहती हैं',
    activeBadge: 'एक्टिव',
    verified: 'सत्यापित',
    pending: 'लंबित / जाँच में',
    notAdded: 'नहीं जोड़ा गया',
    uploadOrManage: 'अपलोड / मैनेज करें',
    requestAccess: 'अनुमति माँगें',
    shareSummary: 'सारांश शेयर करें',
    sensitiveTag: 'सुरक्षित',
    publicTag: 'शेयर योग्य',
  },
};

function getDocStrings(appLanguage) {
  return DOC_STRINGS[appLanguage] || DOC_STRINGS.English;
}

export default function DocumentShowcase({
  documents = [],
  hasActivity = false,
  isVisitorView = false,
  canShareSummary = true,
  onSelectDocument,
  onUploadDocument,
  onRequestAccess,
  onShareSummary,
  isDark = true,
  themeColors = null,
  appLanguage = 'English',
  fontScale = 1,
  style,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const strings = useMemo(() => getDocStrings(appLanguage), [appLanguage]);

  const palette = useMemo(() => {
    const base = isDark
      ? {
          card: '#0C1E2C',
          surface: '#091722',
          border: '#1B3A4E',
          divider: '#173041',
          text: '#F0F6FA',
          subtext: '#95AEC0',
          teal: '#14B8A6',
          tealSoft: 'rgba(20, 184, 166, 0.16)',
          amber: '#F59E0B',
          amberSoft: 'rgba(245, 158, 11, 0.16)',
          accent: '#14B8A6',
          accentSoft: 'rgba(20, 184, 166, 0.16)',
          warnBg: 'rgba(245, 158, 11, 0.15)',
          warnTxt: '#FBBF24',
          okBg: 'rgba(20, 184, 166, 0.16)',
          okTxt: '#2DD4BF',
        }
      : {
          card: '#FFFFFF',
          surface: '#E9EEF3',
          border: '#CBD5E1',
          divider: '#D2D9E0',
          text: '#0F172A',
          subtext: '#475569',
          teal: '#0F8A80',
          tealSoft: 'rgba(15, 138, 128, 0.14)',
          amber: '#D97706',
          amberSoft: 'rgba(217, 119, 6, 0.14)',
          accent: '#0F8A80',
          accentSoft: 'rgba(15, 138, 128, 0.14)',
          warnBg: 'rgba(217, 119, 6, 0.14)',
          warnTxt: '#B45309',
          okBg: 'rgba(15, 138, 128, 0.14)',
          okTxt: '#0F766E',
        };

    if (!themeColors) return base;
    const mergedTeal = themeColors.teal || themeColors.accent || base.teal;
    const mergedAmber = themeColors.amber || themeColors.gold || base.amber;
    return {
      ...base,
      ...themeColors,
      teal: mergedTeal,
      tealSoft: themeColors.tealSoft || themeColors.accentSoft || base.tealSoft,
      amber: mergedAmber,
      amberSoft: themeColors.amberSoft || base.amberSoft,
      accent: mergedTeal,
      accentSoft: themeColors.accentSoft || base.accentSoft,
    };
  }, [themeColors, isDark]);

  const docMap = useMemo(() => {
    const map = {};
    if (Array.isArray(documents)) {
      documents.forEach((d) => {
        if (!d || typeof d !== 'object') return;
        const key = d.categoryId || d.id || d.category;
        if (key) {
          map[key] = d;
        }
      });
    }
    return map;
  }, [documents]);

  const categories =
    Array.isArray(PROFILE_DOCUMENT_CATEGORIES) && PROFILE_DOCUMENT_CATEGORIES.length > 0
      ? PROFILE_DOCUMENT_CATEGORIES
      : [
          { id: 'iec', label: 'IEC', sensitive: true },
          { id: 'gst', label: 'GST Registration', sensitive: true },
          { id: 'iso', label: 'ISO Certificate', sensitive: false },
        ];

  const hasUploadedDoc = useMemo(
    () =>
      Array.isArray(documents) &&
      documents.some((d) => d && d.status && d.status !== 'not_added'),
    [documents]
  );

  const showActiveBadge = hasUploadedDoc && Boolean(hasActivity);

  const handleRowPress = (cat, docRecord) => {
    if (isVisitorView) {
      if (docRecord?.status === 'verified' && typeof onSelectDocument === 'function') {
        onSelectDocument(cat, docRecord);
      } else if (typeof onRequestAccess === 'function') {
        onRequestAccess(cat, docRecord);
      } else if (typeof onSelectDocument === 'function') {
        onSelectDocument(cat, docRecord);
      }
      return;
    }

    if (docRecord && typeof onSelectDocument === 'function') {
      onSelectDocument(cat, docRecord);
    } else if (typeof onUploadDocument === 'function') {
      onUploadDocument(cat);
    }
  };

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: palette.card, borderColor: palette.border },
        style,
      ]}
    >
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <View style={styles.titleLine}>
            <Text style={[styles.title, { color: palette.amber, fontSize: fs(14.5) }]}>
              {strings.title}
            </Text>
            {showActiveBadge ? (
              <View
                style={[
                  styles.activePill,
                  { backgroundColor: palette.tealSoft, borderColor: palette.teal },
                ]}
              >
                <Text style={[styles.activeTxt, { color: palette.teal, fontSize: fs(10.5) }]}>
                  {`● ${strings.activeBadge}`}
                </Text>
              </View>
            ) : null}
          </View>
          <Text style={[styles.subtitle, { color: palette.subtext, fontSize: fs(11.5) }]}>
            {strings.subtitle}
          </Text>
        </View>

        {!isVisitorView && typeof onUploadDocument === 'function' ? (
          <TouchableOpacity
            activeOpacity={0.84}
            onPress={() => onUploadDocument(null)}
            style={[styles.uploadBtn, { backgroundColor: palette.teal }]}
          >
            <Text style={[styles.uploadBtnTxt, { fontSize: fs(11.5) }]}>
              {`+ ${strings.uploadOrManage}`}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.list}>
        {categories.map((cat) => {
          const rec = docMap[cat.id] || null;
          const isVerified = rec?.status === 'verified';
          const hasRecord = Boolean(rec && rec.status && rec.status !== 'not_added');

          const statusLabel = isVerified
            ? strings.verified
            : hasRecord
            ? strings.pending
            : strings.notAdded;

          const badgeBg = isVerified ? palette.okBg : palette.warnBg;
          const badgeColor = isVerified ? palette.okTxt : palette.warnTxt;

          return (
            <TouchableOpacity
              key={cat.id}
              activeOpacity={0.82}
              onPress={() => handleRowPress(cat, rec)}
              style={[
                styles.docRow,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.docLabel, { color: palette.text, fontSize: fs(13) }]}>
                  {cat.label}
                </Text>
                <Text style={[styles.docHint, { color: palette.subtext, fontSize: fs(10.5) }]}>
                  {cat.sensitive ? strings.sensitiveTag : strings.publicTag}
                </Text>
              </View>

              <View style={[styles.statusPill, { backgroundColor: badgeBg }]}>
                <Text style={[styles.statusTxt, { color: badgeColor, fontSize: fs(11) }]}>
                  {`${isVerified ? '✓ ' : ''}${statusLabel}`}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {canShareSummary && typeof onShareSummary === 'function' ? (
        <TouchableOpacity
          activeOpacity={0.84}
          onPress={onShareSummary}
          style={[
            styles.shareBtn,
            { backgroundColor: palette.amberSoft, borderColor: palette.amber },
          ]}
        >
          <Text style={[styles.shareBtnTxt, { color: palette.amber, fontSize: fs(12) }]}>
            {`⤴ ${strings.shareSummary}`}
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  title: {
    fontWeight: '800',
  },
  activePill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  activeTxt: {
    fontWeight: '800',
  },
  subtitle: {
    fontWeight: '500',
    marginTop: 2,
  },
  uploadBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
  },
  uploadBtnTxt: {
    color: '#061318',
    fontWeight: '900',
  },
  list: {
    gap: 8,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  docLabel: {
    fontWeight: '800',
  },
  docHint: {
    fontWeight: '600',
  },
  statusPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusTxt: {
    fontWeight: '800',
  },
  shareBtn: {
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 9,
    alignItems: 'center',
    marginTop: 2,
  },
  shareBtnTxt: {
    fontWeight: '800',
  },
});
