/**
 * Trade SETUU — Profile Quick Actions Component
 * File: src/src/features/profile/components/ProfileQuickActions.js
 *
 * Provides quick actions for Profile & Business:
 * - Edit Profile
 * - Share Profile / Storefront link
 * - Preview as Visitor (toggle/open visitor view)
 */

import React, { useMemo, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const QUICK_ACTION_STRINGS = {
  English: {
    editProfile: 'Edit Profile',
    shareProfile: 'Share Profile',
    visitorPreview: 'Preview as Visitor',
    exitPreview: 'Exit Preview',
  },
  हिन्दी: {
    editProfile: 'प्रोफ़ाइल एडिट करें',
    shareProfile: 'प्रोफ़ाइल शेयर करें',
    visitorPreview: 'विज़िटर प्रीव्यू',
    exitPreview: 'प्रीव्यू बंद करें',
  },
};

function getQuickActionStrings(appLanguage) {
  return QUICK_ACTION_STRINGS[appLanguage] || QUICK_ACTION_STRINGS.English;
}

export default function ProfileQuickActions({
  onEditProfile,
  onShareProfile,
  onToggleVisitorPreview,
  isVisitorPreview = false,
  canEdit = true,
  isDark = true,
  themeColors = null,
  appLanguage = 'English',
  fontScale = 1,
  style,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const strings = useMemo(() => getQuickActionStrings(appLanguage), [appLanguage]);

  const palette = useMemo(() => {
    if (themeColors) return themeColors;
    return isDark
      ? {
          card: '#151F29',
          surface: '#101923',
          pillBg: '#1C2936',
          border: '#243547',
          text: '#E7EDF2',
          subtext: '#9AA8B6',
          accent: '#1AB3A6',
          accentSoft: 'rgba(26, 179, 166, 0.16)',
        }
      : {
          card: '#F2F4F7',
          surface: '#ECEFF2',
          pillBg: '#D9DFE5',
          border: '#C3CCD5',
          text: '#1F2933',
          subtext: '#52606D',
          accent: '#0F8A80',
          accentSoft: 'rgba(15, 138, 128, 0.14)',
        };
  }, [themeColors, isDark]);

  return (
    <View style={[styles.row, style]}>
      {canEdit && typeof onEditProfile === 'function' ? (
        <TouchableOpacity
          activeOpacity={0.82}
          onPress={onEditProfile}
          style={[
            styles.primaryBtn,
            { backgroundColor: palette.accent, borderColor: palette.accent },
          ]}
        >
          <Text style={[styles.primaryBtnTxt, { fontSize: fs(12) }]} numberOfLines={1}>
            {`✎ ${strings.editProfile}`}
          </Text>
        </TouchableOpacity>
      ) : null}

      {typeof onShareProfile === 'function' ? (
        <TouchableOpacity
          activeOpacity={0.82}
          onPress={onShareProfile}
          style={[
            styles.secondaryBtn,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <Text
            style={[styles.secondaryBtnTxt, { color: palette.text, fontSize: fs(12) }]}
            numberOfLines={1}
          >
            {`⤴ ${strings.shareProfile}`}
          </Text>
        </TouchableOpacity>
      ) : null}

      {typeof onToggleVisitorPreview === 'function' ? (
        <TouchableOpacity
          activeOpacity={0.82}
          onPress={onToggleVisitorPreview}
          style={[
            styles.secondaryBtn,
            {
              backgroundColor: isVisitorPreview ? palette.accentSoft : palette.card,
              borderColor: isVisitorPreview ? palette.accent : palette.border,
            },
          ]}
        >
          <Text
            style={[
              styles.secondaryBtnTxt,
              {
                color: isVisitorPreview ? palette.accent : palette.text,
                fontSize: fs(12),
              },
            ]}
            numberOfLines={1}
          >
            {`👁 ${isVisitorPreview ? strings.exitPreview : strings.visitorPreview}`}
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  primaryBtn: {
    flex: 1,
    minWidth: 105,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnTxt: {
    color: '#061318',
    fontWeight: '900',
  },
  secondaryBtn: {
    flex: 1,
    minWidth: 105,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnTxt: {
    fontWeight: '800',
  },
});
