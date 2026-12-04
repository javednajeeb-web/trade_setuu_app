/**
 * Trade SETUU — Profile Overview Component
 * File: src/src/features/profile/components/ProfileOverview.js
 *
 * Displays business/personal summary ("About") and key business details
 * with theme, language, and fontScale support.
 */

import React, { useMemo, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PROFILE_IDENTITY_MODES } from '../data/profileSchema';

const OVERVIEW_STRINGS = {
  English: {
    aboutTitle: 'About',
    noAbout: 'No summary added yet.',
    detailsTitle: 'Business Details',
    businessType: 'Business Type',
    established: 'Established',
    teamSize: 'Team Size',
    location: 'Location',
    website: 'Website',
    email: 'Email',
    phone: 'Phone',
    notSpecified: 'Not specified',
  },
  हिन्दी: {
    aboutTitle: 'परिचय',
    noAbout: 'अभी कोई विवरण नहीं जोड़ा गया है।',
    detailsTitle: 'बिज़नेस विवरण',
    businessType: 'बिज़नेस प्रकार',
    established: 'स्थापना वर्ष',
    teamSize: 'टीम साइज़',
    location: 'लोकेशन',
    website: 'वेबसाइट',
    email: 'ईमेल',
    phone: 'फ़ोन',
    notSpecified: 'निर्दिष्ट नहीं',
  },
};

function getOverviewStrings(appLanguage) {
  return OVERVIEW_STRINGS[appLanguage] || OVERVIEW_STRINGS.English;
}

export default function ProfileOverview({
  profile = {},
  isDark = true,
  themeColors = null,
  appLanguage = 'English',
  fontScale = 1,
  style,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const strings = useMemo(() => getOverviewStrings(appLanguage), [appLanguage]);

  const business = profile?.business || {};
  const personal = profile?.personal || {};
  const visibility = profile?.visibility || {};
  const mode = profile?.identityMode || PROFILE_IDENTITY_MODES.BOTH;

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
        }
      : {
          card: '#F2F4F7',
          surface: '#ECEFF2',
          border: '#C3CCD5',
          divider: '#D2D9E0',
          text: '#1F2933',
          subtext: '#52606D',
          accent: '#0F8A80',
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
      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.cardTitle, { color: palette.text, fontSize: fs(14.5) }]}>
          {strings.aboutTitle}
        </Text>
        <Text
          style={[
            styles.aboutBody,
            {
              color: aboutText ? palette.subtext : palette.subtext,
              fontSize: fs(13),
              lineHeight: Math.round(fs(13) * 1.45),
            },
          ]}
        >
          {aboutText || strings.noAbout}
        </Text>
      </View>

      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.cardTitle, { color: palette.text, fontSize: fs(14.5) }]}>
          {strings.detailsTitle}
        </Text>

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
              <Text style={[styles.detailLabel, { color: palette.subtext, fontSize: fs(12) }]}>
                {r.label}
              </Text>
              <Text
                style={[styles.detailValue, { color: palette.text, fontSize: fs(12.5) }]}
                numberOfLines={2}
              >
                {r.value}
              </Text>
            </View>
          ))}
        </View>
      </View>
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
  rowsWrap: {
    marginTop: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
    gap: 12,
  },
  detailLabel: {
    fontWeight: '600',
  },
  detailValue: {
    fontWeight: '700',
    flex: 1,
    textAlign: 'right',
  },
});
