/**
 * Trade SETUU — Profile Completeness Component
 * File: src/src/features/profile/components/ProfileCompleteness.js
 *
 * Calculates and displays profile completion percentage and actionable
 * missing items without fabricating verification or scores.
 */

import React, { useMemo, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const COMPLETENESS_STRINGS = {
  English: {
    title: 'Profile Completeness',
    completeLabel: 'Complete',
    missingTitle: 'Suggested Next Steps',
    allDone: 'Core profile sections are filled in.',
    itemName: 'Company / Trade Name',
    itemOverview: 'Business Overview',
    itemLogo: 'Company Logo',
    itemCover: 'Cover Banner',
    itemProducts: 'Products / Catalog',
    itemDocs: 'Compliance Documents',
  },
  हिन्दी: {
    title: 'प्रोफ़ाइल पूर्णता',
    completeLabel: 'पूर्ण',
    missingTitle: 'अगले सुझावित कदम',
    allDone: 'प्रोफ़ाइल के मुख्य हिस्से पूरे हो चुके हैं।',
    itemName: 'कंपनी / ट्रेड नाम',
    itemOverview: 'बिज़नेस परिचय',
    itemLogo: 'कंपनी लोगो',
    itemCover: 'कवर बैनर',
    itemProducts: 'प्रोडक्ट्स / कैटलॉग',
    itemDocs: 'कम्प्लायंस डॉक्यूमेंट्स',
  },
};

function getCompletenessStrings(appLanguage) {
  return COMPLETENESS_STRINGS[appLanguage] || COMPLETENESS_STRINGS.English;
}

export default function ProfileCompleteness({
  profile = {},
  products = [],
  documents = [],
  onPressMissingItem,
  isDark = true,
  themeColors = null,
  appLanguage = 'English',
  fontScale = 1,
  style,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const strings = useMemo(() => getCompletenessStrings(appLanguage), [appLanguage]);

  const palette = useMemo(() => {
    if (themeColors) return themeColors;
    return isDark
      ? {
          card: '#151F29',
          surface: '#101923',
          border: '#243547',
          track: '#223242',
          text: '#E7EDF2',
          subtext: '#9AA8B6',
          accent: '#1AB3A6',
          accentSoft: 'rgba(26, 179, 166, 0.16)',
        }
      : {
          card: '#F2F4F7',
          surface: '#ECEFF2',
          border: '#C3CCD5',
          track: '#D4DBE2',
          text: '#1F2933',
          subtext: '#52606D',
          accent: '#0F8A80',
          accentSoft: 'rgba(15, 138, 128, 0.14)',
        };
  }, [themeColors, isDark]);

  const business = profile?.business || {};
  const personal = profile?.personal || {};

  const checks = useMemo(() => {
    const hasName = Boolean(
      (business.companyName && String(business.companyName).trim()) ||
        (personal.fullName && String(personal.fullName).trim())
    );
    const hasOverview = Boolean(
      business.description && String(business.description).trim()
    );
    const hasLogo = Boolean(business.logoUrl);
    const hasCover = Boolean(business.coverImageUrl);
    const hasProducts = Array.isArray(products) && products.length > 0;
    const hasDocs =
      Array.isArray(documents) &&
      documents.some((d) => d && d.status && d.status !== 'not_added');

    return [
      { key: 'name', label: strings.itemName, done: hasName, targetTab: 'overview' },
      { key: 'overview', label: strings.itemOverview, done: hasOverview, targetTab: 'overview' },
      { key: 'logo', label: strings.itemLogo, done: hasLogo, targetTab: 'overview' },
      { key: 'cover', label: strings.itemCover, done: hasCover, targetTab: 'overview' },
      { key: 'products', label: strings.itemProducts, done: hasProducts, targetTab: 'products' },
      { key: 'docs', label: strings.itemDocs, done: hasDocs, targetTab: 'documents' },
    ];
  }, [business, personal, products, documents, strings]);

  const completedCount = checks.filter((c) => c.done).length;
  const percentage = Math.round((completedCount / checks.length) * 100);
  const missingItems = checks.filter((c) => !c.done);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: palette.card, borderColor: palette.border },
        style,
      ]}
    >
      <View style={styles.topRow}>
        <Text style={[styles.title, { color: palette.text, fontSize: fs(14.5) }]}>
          {strings.title}
        </Text>
        <Text style={[styles.percentTxt, { color: palette.accent, fontSize: fs(14) }]}>
          {`${percentage}% ${strings.completeLabel}`}
        </Text>
      </View>

      <View style={[styles.track, { backgroundColor: palette.track }]}>
        <View
          style={[
            styles.fill,
            {
              width: `${percentage}%`,
              backgroundColor: palette.accent,
            },
          ]}
        />
      </View>

      {missingItems.length === 0 ? (
        <Text style={[styles.doneTxt, { color: palette.subtext, fontSize: fs(12) }]}>
          {strings.allDone}
        </Text>
      ) : (
        <View style={styles.missingWrap}>
          <Text style={[styles.missingLabel, { color: palette.subtext, fontSize: fs(11.5) }]}>
            {strings.missingTitle}
          </Text>
          <View style={styles.chipsRow}>
            {missingItems.map((item) => (
              <TouchableOpacity
                key={item.key}
                activeOpacity={0.82}
                onPress={() => {
                  if (typeof onPressMissingItem === 'function') {
                    onPressMissingItem(item);
                  }
                }}
                style={[
                  styles.chip,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                  },
                ]}
              >
                <Text style={[styles.chipTxt, { color: palette.text, fontSize: fs(11.5) }]}>
                  {`+ ${item.label}`}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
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
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    fontWeight: '800',
  },
  percentTxt: {
    fontWeight: '900',
  },
  track: {
    height: 8,
    borderRadius: 999,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
  doneTxt: {
    fontWeight: '600',
  },
  missingWrap: {
    gap: 6,
  },
  missingLabel: {
    fontWeight: '700',
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  chipTxt: {
    fontWeight: '700',
  },
});
