/**
 * Trade SETUU — Profile Overview Component
 * File: src/src/features/profile/components/ProfileOverview.js
 *
 * Displays business/personal summary ("About"), Profile Strength,
 * key business details, and Storefront shortcut with Teal + Soft Amber palette.
 */

import React, { useMemo, useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { PROFILE_IDENTITY_MODES } from '../data/profileSchema';

const OVERVIEW_STRINGS = {
  English: {
    aboutTitle: 'About the Company',
    noAbout: 'No summary added yet.',
    readMore: 'Read More',
    showLess: 'Show Less',
    detailsTitle: 'Business at a Glance',
    businessType: 'Business Type',
    established: 'Established',
    teamSize: 'Team Size',
    location: 'Location',
    website: 'Website',
    email: 'Email',
    phone: 'Phone',
    notSpecified: 'Not specified',
    strengthTitle: 'Profile Strength',
    improveBtn: '↑ Improve',
    storefrontJumpTitle: 'Storefront · Catalog & 2-Page PDF',
    storefrontJumpSub: 'Open Storefront tab to share store URL, catalog & PDFs',
  },
  हिन्दी: {
    aboutTitle: 'कंपनी का परिचय',
    noAbout: 'अभी कोई विवरण नहीं जोड़ा गया है।',
    readMore: 'और पढ़ें',
    showLess: 'कम दिखाएँ',
    detailsTitle: 'बिज़नेस एक नज़र में',
    businessType: 'बिज़नेस प्रकार',
    established: 'स्थापना वर्ष',
    teamSize: 'टीम साइज़',
    location: 'लोकेशन',
    website: 'वेबसाइट',
    email: 'ईमेल',
    phone: 'फ़ोन',
    notSpecified: 'निर्दिष्ट नहीं',
    strengthTitle: 'प्रोफ़ाइल स्ट्रेंथ',
    improveBtn: '↑ सुधारें',
    storefrontJumpTitle: 'स्टोरफ़्रंट · कैटलॉग व 2-पेज PDF',
    storefrontJumpSub: 'स्टोर URL, कैटलॉग और PDF के लिए स्टोरफ़्रंट टैब खोलें',
  },
};

function getOverviewStrings(appLanguage) {
  return OVERVIEW_STRINGS[appLanguage] || OVERVIEW_STRINGS.English;
}

export default function ProfileOverview({
  profile = {},
  productsCount = 0,
  canEdit = false,
  onImproveProfile,
  onOpenStorefront,
  isDark = true,
  themeColors = null,
  appLanguage = 'English',
  fontScale = 1,
  style,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const strings = useMemo(() => getOverviewStrings(appLanguage), [appLanguage]);
  const [expanded, setExpanded] = useState(false);

  const business = profile?.business || {};
  const personal = profile?.personal || {};
  const visibility = profile?.visibility || {};
  const mode = profile?.identityMode || PROFILE_IDENTITY_MODES.BOTH;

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

  const aboutText =
    business.description ||
    business.tagline ||
    (mode === PROFILE_IDENTITY_MODES.PERSONAL && personal.designation
      ? `${personal.fullName || ''} — ${personal.designation}`.trim()
      : '');

  const locationText = [business.city, business.state, business.country]
    .filter(Boolean)
    .join(', ');

  const strengthPercent = useMemo(() => {
    let score = 25;
    if (personal.fullName) score += 15;
    if (business.companyName) score += 15;
    if (personal.photoUrl) score += 10;
    if (business.coverImageUrl || business.logoUrl) score += 10;
    if (business.description) score += 10;
    if (Number(productsCount) > 0) score += 15;
    return Math.min(100, score);
  }, [personal, business, productsCount]);

  const rows = [
    {
      key: 'type',
      label: strings.businessType,
      value: business.businessType || strings.notSpecified,
    },
    {
      key: 'est',
      label: strings.established,
      value: business.establishedYear ? String(business.establishedYear) : strings.notSpecified,
    },
    {
      key: 'team',
      label: strings.teamSize,
      value: business.teamSize || strings.notSpecified,
    },
    {
      key: 'loc',
      label: strings.location,
      value: locationText || strings.notSpecified,
    },
    {
      key: 'web',
      label: strings.website,
      value: business.website || strings.notSpecified,
    },
  ];

  if (visibility.businessEmail === 'public' && business.businessEmail) {
    rows.push({
      key: 'email',
      label: strings.email,
      value: business.businessEmail,
    });
  }

  if (visibility.businessPhone === 'public' && business.businessPhone) {
    rows.push({
      key: 'phone',
      label: strings.phone,
      value: business.businessPhone,
    });
  }

  return (
    <View style={[styles.wrap, style]}>
      {/* About Card */}
      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.cardTitle, { color: palette.amber, fontSize: fs(14.5) }]}>
          {strings.aboutTitle}
        </Text>
        <Text
          numberOfLines={expanded ? undefined : 3}
          style={[
            styles.aboutBody,
            {
              color: palette.subtext,
              fontSize: fs(13),
              lineHeight: Math.round(fs(13) * 1.45),
            },
          ]}
        >
          {aboutText || strings.noAbout}
        </Text>
        {aboutText && aboutText.length > 110 ? (
          <TouchableOpacity onPress={() => setExpanded((e) => !e)} style={styles.moreBtn}>
            <Text style={[styles.moreTxt, { color: palette.teal, fontSize: fs(12) }]}>
              {expanded ? strings.showLess : strings.readMore}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Business at a Glance + Profile Strength */}
      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.cardTitle, { color: palette.amber, fontSize: fs(14.5) }]}>
          {strings.detailsTitle}
        </Text>

        <View style={styles.glanceRow}>
          <View style={styles.rowsWrap}>
            {rows.map((r, idx) => (
              <View
                key={r.key}
                style={[
                  styles.detailRow,
                  idx < rows.length - 1 && {
                    borderBottomWidth: 1,
                    borderBottomColor: palette.divider,
                  },
                ]}
              >
                <Text style={[styles.detailLabel, { color: palette.subtext, fontSize: fs(11.5) }]}>
                  {r.label}
                </Text>
                <Text
                  style={[styles.detailValue, { color: palette.text, fontSize: fs(12) }]}
                  numberOfLines={2}
                >
                  {r.value}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.strengthBox}>
            <View
              style={[
                styles.strengthRing,
                { borderColor: palette.teal, backgroundColor: palette.surface },
              ]}
            >
              <Text style={[styles.strengthLabel, { color: palette.subtext, fontSize: fs(9.5) }]}>
                {strings.strengthTitle}
              </Text>
              <Text style={[styles.strengthPct, { color: palette.teal, fontSize: fs(16.5) }]}>
                {`${strengthPercent}%`}
              </Text>
            </View>

            {canEdit && typeof onImproveProfile === 'function' ? (
              <TouchableOpacity
                onPress={onImproveProfile}
                style={[styles.improveBtn, { backgroundColor: palette.amber }]}
              >
                <Text style={[styles.improveTxt, { fontSize: fs(11) }]}>
                  {strings.improveBtn}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </View>

      {/* Storefront Shortcut */}
      {typeof onOpenStorefront === 'function' ? (
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onOpenStorefront}
          style={[
            styles.storeCard,
            { backgroundColor: palette.amberSoft, borderColor: palette.amber },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={[styles.storeTitle, { color: palette.amber, fontSize: fs(13) }]}>
              {strings.storefrontJumpTitle}
            </Text>
            <Text style={[styles.storeSub, { color: palette.text, fontSize: fs(11.5) }]} numberOfLines={1}>
              {strings.storefrontJumpSub}
            </Text>
          </View>
          <Text style={{ color: palette.amber, fontSize: fs(17), fontWeight: '900' }}>→</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  cardTitle: {
    fontWeight: '800',
  },
  aboutBody: {
    marginTop: 8,
    fontWeight: '500',
  },
  moreBtn: {
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  moreTxt: {
    fontWeight: '800',
  },
  glanceRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginTop: 8,
  },
  rowsWrap: {
    flex: 1,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    gap: 10,
  },
  detailLabel: {
    fontWeight: '600',
  },
  detailValue: {
    fontWeight: '700',
    flex: 1,
    textAlign: 'right',
  },
  strengthBox: {
    alignItems: 'center',
    gap: 7,
    paddingTop: 4,
  },
  strengthRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  strengthLabel: {
    fontWeight: '700',
  },
  strengthPct: {
    fontWeight: '900',
  },
  improveBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  improveTxt: {
    color: '#06121C',
    fontWeight: '900',
  },
  storeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 13,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  storeTitle: {
    fontWeight: '800',
  },
  storeSub: {
    fontWeight: '500',
    marginTop: 2,
  },
});
