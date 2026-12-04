/**
 * Trade SETUU — Profile Cover Component
 * File: src/src/features/profile/components/ProfileCover.js
 *
 * Displays editable business cover banner/image with fallback styling,
 * theme/language/fontScale support, and optional change action.
 */

import React, { useMemo, useCallback } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

const COVER_STRINGS = {
  English: {
    changeCover: 'Change Cover',
    defaultLabel: 'Business Cover',
    hint: 'Banner, facility, or trade showcase',
  },
  हिन्दी: {
    changeCover: 'कवर बदलें',
    defaultLabel: 'बिज़नेस कवर',
    hint: 'बैनर, फ़ैक्ट्री या ट्रेड शोकेस',
  },
};

function getCoverStrings(appLanguage) {
  return COVER_STRINGS[appLanguage] || COVER_STRINGS.English;
}

export default function ProfileCover({
  coverImageUrl = null,
  companyName = '',
  editable = false,
  onPressChangeCover,
  isDark = true,
  themeColors = null,
  appLanguage = 'English',
  fontScale = 1,
  style,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const strings = useMemo(() => getCoverStrings(appLanguage), [appLanguage]);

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
        }
      : {
          card: '#F2F4F7',
          surface: '#ECEFF2',
          pillBg: '#D9DFE5',
          border: '#C3CCD5',
          text: '#1F2933',
          subtext: '#52606D',
          accent: '#0F8A80',
        };
  }, [themeColors, isDark]);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
        },
        style,
      ]}
    >
      {coverImageUrl ? (
        <Image
          source={{ uri: coverImageUrl }}
          style={styles.coverImage}
          resizeMode="cover"
        />
      ) : (
        <View style={styles.placeholderWrap}>
          <Text style={[styles.placeholderTitle, { color: palette.text, fontSize: fs(14) }]}>
            {companyName || strings.defaultLabel}
          </Text>
          <Text style={[styles.placeholderHint, { color: palette.subtext, fontSize: fs(11.5) }]}>
            {strings.hint}
          </Text>
        </View>
      )}

      {editable && typeof onPressChangeCover === 'function' ? (
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onPressChangeCover}
          style={[
            styles.changeBtn,
            {
              backgroundColor: isDark ? 'rgba(12, 20, 29, 0.78)' : 'rgba(242, 244, 247, 0.88)',
              borderColor: palette.border,
            },
          ]}
        >
          <Text style={[styles.changeBtnTxt, { color: palette.text, fontSize: fs(11.5) }]}>
            {`✎ ${strings.changeCover}`}
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 148,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  placeholderWrap: {
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  placeholderTitle: {
    fontWeight: '800',
    textAlign: 'center',
  },
  placeholderHint: {
    fontWeight: '600',
    textAlign: 'center',
  },
  changeBtn: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
  },
  changeBtnTxt: {
    fontWeight: '800',
  },
});
