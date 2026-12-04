/**
 * Trade SETUU — Profile Identity Component
 * File: src/src/features/profile/components/ProfileIdentity.js
 *
 * Displays Personal Photo + Company Logo according to identityMode & visibility,
 * Gold Ring for active paid subscription, and Yellow/Blue verification ticks.
 */

import React, { useMemo, useCallback } from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { PROFILE_IDENTITY_MODES } from '../data/profileSchema';
import { VerificationInlineTicks, deriveBadgeStates } from './ProfileBadges';

function getInitials(nameOrCompany = '') {
  const parts = String(nameOrCompany || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'TS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
}

export default function ProfileIdentity({
  profile = {},
  isDark = true,
  themeColors = null,
  appLanguage = 'English',
  fontScale = 1,
  style,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);

  const personal = profile?.personal || {};
  const business = profile?.business || {};
  const verification = profile?.verification || null;
  const subscription = profile?.subscription || null;
  const responsePerformance = profile?.responsePerformance || null;

  const mode = profile?.identityMode || PROFILE_IDENTITY_MODES.BOTH;
  const canShowPersonalPhoto =
    Boolean(personal.photoUrl) &&
    personal.showPersonalPhoto !== false &&
    personal.professionalPhotoStatus !== 'hidden' &&
    mode !== PROFILE_IDENTITY_MODES.BUSINESS;

  const hasCompanyLogo = Boolean(business.logoUrl);

  const { hasGoldRing } = useMemo(
    () =>
      deriveBadgeStates({
        verification,
        subscription,
        responsePerformance,
      }),
    [verification, subscription, responsePerformance]
  );

  const primaryName =
    mode === PROFILE_IDENTITY_MODES.BUSINESS
      ? business.companyName || personal.fullName || 'Business Profile'
      : personal.fullName || business.companyName || 'Trade Member';

  const secondaryLine =
    mode === PROFILE_IDENTITY_MODES.BUSINESS
      ? [business.businessType, business.city, business.country]
          .filter(Boolean)
          .join(' · ')
      : [personal.designation, business.companyName]
          .filter(Boolean)
          .join(' · ');

  const locationLine =
    mode !== PROFILE_IDENTITY_MODES.BUSINESS && (business.city || business.country)
      ? [business.city, business.state, business.country].filter(Boolean).join(', ')
      : '';

  const palette = useMemo(() => {
    if (themeColors) return themeColors;
    return isDark
      ? {
          card: '#151F29',
          surface: '#101923',
          border: '#243547',
          text: '#E7EDF2',
          subtext: '#9AA8B6',
          accent: '#1AB3A6',
        }
      : {
          card: '#F2F4F7',
          surface: '#ECEFF2',
          border: '#C3CCD5',
          text: '#1F2933',
          subtext: '#52606D',
          accent: '#0F8A80',
        };
  }, [themeColors, isDark]);

  const goldRingStyle = hasGoldRing ? styles.goldRingBorder : null;
  const avatarInitials = getInitials(primaryName);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: palette.card, borderColor: palette.border },
        style,
      ]}
    >
      <View style={styles.topRow}>
        {/* Primary Avatar (Personal Portrait or Company Logo) */}
        <View style={[styles.avatarOuter, goldRingStyle]}>
          <View style={[styles.avatarInner, { backgroundColor: palette.surface }]}>
            {canShowPersonalPhoto ? (
              <Image
                source={{ uri: personal.photoUrl }}
                style={styles.avatarImage}
                resizeMode="cover"
              />
            ) : hasCompanyLogo && mode === PROFILE_IDENTITY_MODES.BUSINESS ? (
              <Image
                source={{ uri: business.logoUrl }}
                style={styles.avatarImage}
                resizeMode="cover"
              />
            ) : (
              <Text style={[styles.initialsTxt, { color: palette.text, fontSize: fs(18) }]}>
                {avatarInitials}
              </Text>
            )}
          </View>
        </View>

        {/* Secondary Company Logo Badge when Personal + Business are shown */}
        {hasCompanyLogo && mode !== PROFILE_IDENTITY_MODES.BUSINESS ? (
          <View
            style={[
              styles.logoBadgeWrap,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Image
              source={{ uri: business.logoUrl }}
              style={styles.logoBadgeImage}
              resizeMode="cover"
            />
          </View>
        ) : null}

        <View style={styles.nameBlock}>
          <View style={styles.nameRow}>
            <Text
              style={[styles.primaryName, { color: palette.text, fontSize: fs(17) }]}
              numberOfLines={1}
            >
              {primaryName}
            </Text>
            <VerificationInlineTicks
              verification={verification}
              subscription={subscription}
              fontScale={scale}
            />
          </View>

          {secondaryLine ? (
            <Text
              style={[styles.secondaryTxt, { color: palette.subtext, fontSize: fs(12.5) }]}
              numberOfLines={2}
            >
              {secondaryLine}
            </Text>
          ) : null}

          {locationLine ? (
            <Text
              style={[styles.locationTxt, { color: palette.subtext, fontSize: fs(11.5) }]}
              numberOfLines={1}
            >
              {`📍 ${locationLine}`}
            </Text>
          ) : null}

          {business.tagline ? (
            <Text
              style={[styles.taglineTxt, { color: palette.accent, fontSize: fs(12) }]}
              numberOfLines={2}
            >
              {business.tagline}
            </Text>
          ) : null}
        </View>
      </View>

      {appLanguage === 'हिन्दी' && mode === PROFILE_IDENTITY_MODES.BOTH ? (
        <View style={[styles.modeHintBar, { borderTopColor: palette.border }]}>
          <Text style={[styles.modeHintTxt, { color: palette.subtext, fontSize: fs(11) }]}>
            व्यक्तिगत और बिज़नेस पहचान सक्रिय
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarOuter: {
    width: 68,
    height: 68,
    borderRadius: 34,
    padding: 3,
    borderWidth: 2,
    borderColor: 'rgba(26, 179, 166, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goldRingBorder: {
    borderColor: '#EAB308',
    borderWidth: 2.5,
  },
  avatarInner: {
    width: '100%',
    height: '100%',
    borderRadius: 999,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  initialsTxt: {
    fontWeight: '900',
  },
  logoBadgeWrap: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBadgeImage: {
    width: '100%',
    height: '100%',
  },
  nameBlock: {
    flex: 1,
    gap: 3,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  primaryName: {
    fontWeight: '900',
  },
  secondaryTxt: {
    fontWeight: '600',
  },
  locationTxt: {
    fontWeight: '500',
  },
  taglineTxt: {
    fontWeight: '700',
    marginTop: 2,
  },
  modeHintBar: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  modeHintTxt: {
    fontWeight: '600',
  },
});
