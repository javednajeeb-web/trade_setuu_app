/**
 * Trade SETUU — Company Details Component
 * File: src/src/features/profile/components/CompanyDetails.js
 *
 * Displays detailed business & compliance summary fields while respecting
 * visibility rules and avoiding fabricated metrics or credentials.
 */

import React, { useMemo, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';

const COMPANY_DETAIL_STRINGS = {
  English: {
    title: 'Company & Compliance Overview',
    address: 'Registered Address',
    iecStatus: 'IEC Status',
    gstStatus: 'GST Status',
    verificationStatus: 'Verification Status',
    notAvailable: 'Not provided',
    privateHidden: 'Restricted by privacy setting',
    notVerifiedYet: 'Pending / Not verified',
  },
  हिन्दी: {
    title: 'कंपनी और कम्प्लायंस विवरण',
    address: 'पंजीकृत पता',
    iecStatus: 'IEC स्थिति',
    gstStatus: 'GST स्थिति',
    verificationStatus: 'सत्यापन स्थिति',
    notAvailable: 'उपलब्ध नहीं',
    privateHidden: 'प्राइवेसी सेटिंग के अनुसार सीमित',
    notVerifiedYet: 'लंबित / सत्यापित नहीं',
  },
};

function getCompanyDetailStrings(appLanguage) {
  return COMPANY_DETAIL_STRINGS[appLanguage] || COMPANY_DETAIL_STRINGS.English;
}

export default function CompanyDetails({
  profile = {},
  isDark = true,
  themeColors = null,
  appLanguage = 'English',
  fontScale = 1,
  style,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const strings = useMemo(() => getCompanyDetailStrings(appLanguage), [appLanguage]);

  const business = profile?.business || {};
  const visibility = profile?.visibility || {};
  const verification = profile?.verification || {};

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

  const addressValue = useMemo(() => {
    if (visibility.address === 'private') {
      return strings.privateHidden;
    }
    return business.address || strings.notAvailable;
  }, [visibility.address, business.address, strings]);

  const verStatusValue = useMemo(() => {
    if (verification?.status === 'verified') {
      return verification?.level
        ? `${verification.status} (${verification.level})`
        : verification.status;
    }
    return verification?.status || strings.notVerifiedYet;
  }, [verification, strings.notVerifiedYet]);

  const rows = [
    {
      key: 'ver',
      label: strings.verificationStatus,
      value: verStatusValue,
    },
    {
      key: 'iec',
      label: strings.iecStatus,
      value: business.iecStatus || strings.notAvailable,
    },
    {
      key: 'gst',
      label: strings.gstStatus,
      value: business.gstStatus || strings.notAvailable,
    },
    {
      key: 'addr',
      label: strings.address,
      value: addressValue,
    },
  ];

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: palette.card, borderColor: palette.border },
        style,
      ]}
    >
      <Text style={[styles.title, { color: palette.text, fontSize: fs(14.5) }]}>
        {strings.title}
      </Text>

      <View style={styles.list}>
        {rows.map((item, idx) => (
          <View
            key={item.key}
            style={[
              styles.row,
              idx < rows.length - 1 && {
                borderBottomWidth: 1,
                borderBottomColor: palette.divider,
              },
            ]}
          >
            <Text style={[styles.label, { color: palette.subtext, fontSize: fs(12) }]}>
              {item.label}
            </Text>
            <Text
              style={[styles.value, { color: palette.text, fontSize: fs(12.5) }]}
              numberOfLines={2}
            >
              {item.value}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  title: {
    fontWeight: '800',
  },
  list: {
    marginTop: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
    gap: 12,
  },
  label: {
    fontWeight: '600',
  },
  value: {
    fontWeight: '700',
    flex: 1,
    textAlign: 'right',
  },
});
