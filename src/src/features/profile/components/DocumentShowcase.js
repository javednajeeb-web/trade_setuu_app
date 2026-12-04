/**
 * Trade SETUU — Document Showcase Component
 * File: src/src/features/profile/components/DocumentShowcase.js
 *
 * Displays business/compliance documents & verification status safely:
 * - Shows document category & status without exposing sensitive raw files by default
 * - Supports owner upload/manage tap, visitor status/request-access tap, and controlled share
 */

import React, { useMemo, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { PROFILE_DOCUMENT_CATEGORIES } from '../data/profileSchema';

const DOC_STRINGS = {
  English: {
    title: 'Compliance & Business Documents',
    subtitle: 'Verified status shown safely; sensitive files stay protected',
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
    if (themeColors) return themeColors;
    return isDark
      ? {
          card: '#151F29',
          surface: '#101923',
          border: '#243547',
          divider: '#1F2D3B',
          text: '#E7EDF2',
          subtext: '#9AA8B6',
          accent: '#1AB3A6',
          accentSoft: 'rgba(26, 179, 166, 0.16)',
          warnBg: 'rgba(245, 158, 11, 0.14)',
          warnTxt: '#FBBF24',
          okBg: 'rgba(34, 197, 94, 0.14)',
          okTxt: '#4ADE80',
        }
      : {
          card: '#F2F4F7',
          surface: '#ECEFF2',
          border: '#C3CCD5',
          divider: '#D2D9E0',
          text: '#1F2933',
          subtext: '#52606D',
          accent: '#0F8A80',
          accentSoft: 'rgba(15, 138, 128, 0.14)',
          warnBg: 'rgba(217, 119, 6, 0.12)',
          warnTxt: '#B45309',
          okBg: 'rgba(22, 163, 74, 0.12)',
          okTxt: '#15803D',
        };
  }, [themeColors, isDark]);

  const docMap = useMemo(() => {
    const map = {};
    if (Array.isArray(documents)) {
      documents.forEach((d) => {
        if (d && d.categoryId) {
          map[d.categoryId] = d;
        } else if (d && d.id) {
          map[d.id] = d;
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

  const handleRowPress = (cat, docRecord) => {
    if (isVisitorView) {
      if (docRecord?.status === 'verified' && typeof onSelectDocument === 'function') {
        onSelectDocument(cat, docRecord);
      } else if (typeof onRequestAccess === 'function') {
        onRequestAccess(cat, docRecord);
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
          <Text style={[styles.title, { color: palette.text, fontSize: fs(14.5) }]}>
            {strings.title}
          </Text>
          <Text style={[styles.subtitle, { color: palette.subtext, fontSize: fs(11.5) }]}>
            {strings.subtitle}
          </Text>
        </View>

        {!isVisitorView && typeof onUploadDocument === 'function' ? (
          <TouchableOpacity
            activeOpacity={0.84}
            onPress={() => onUploadDocument(null)}
            style={[styles.uploadBtn, { backgroundColor: palette.accent }]}
          >
            <Text style={[styles.uploadBtnTxt, { fontSize: fs(11.5) }]}>
              {`+ ${strings.uploadOrManage}`}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.list}>
        {categories.map((cat, idx) => {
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
                idx === categories.length - 1 && { marginBottom: 0 },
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
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.shareBtnTxt, { color: palette.accent, fontSize: fs(12) }]}>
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
  title: {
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
