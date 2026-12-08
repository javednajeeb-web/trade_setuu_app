/**
 * Trade SETUU — Profile Badges Component
 * File: src/src/features/profile/components/ProfileBadges.js
 *
 * Pure UI presentation of independent signals:
 * - Gold Ring / Premium badge (from paid subscription)
 * - Yellow Tick (from document verification & positive reviews)
 * - Blue Tick (from earned trust / enhanced verification)
 * - Fast Responder indicator (from measured response performance)
 */

import React, { useMemo, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';

const BADGE_STRINGS = {
  English: {
    premium: 'Premium',
    yellowTick: 'Verified',
    blueTick: 'Earned Trust',
    fastResponder: 'Fast Responder',
  },
  हिन्दी: {
    premium: 'प्रीमियम',
    yellowTick: 'सत्यापित',
    blueTick: 'अर्जित विश्वास',
    fastResponder: 'फ़ास्ट रेस्पॉन्डर',
  },
};

function getBadgeStrings(appLanguage) {
  return BADGE_STRINGS[appLanguage] || BADGE_STRINGS.English;
}

export function deriveBadgeStates({
  verification,
  subscription,
  responsePerformance,
  hasGoldRingProp,
  hasYellowTickProp,
  hasBlueTickProp,
  isFastResponderProp,
}) {
  const hasGoldRing =
    typeof hasGoldRingProp === 'boolean'
      ? hasGoldRingProp
      : subscription?.status === 'active' &&
        Boolean(subscription?.plan) &&
        String(subscription.plan).toLowerCase() !== 'free';

  const hasBlueTick =
    typeof hasBlueTickProp === 'boolean'
      ? hasBlueTickProp
      : Boolean(verification?.earnedTrust) ||
        (verification?.status === 'verified' && verification?.level === 'enhanced');

  const hasYellowTick =
    typeof hasYellowTickProp === 'boolean'
      ? hasYellowTickProp
      : Boolean(verification?.documentsVerified) ||
        (verification?.status === 'verified' && verification?.level === 'basic');

  const isFastResponder =
    typeof isFastResponderProp === 'boolean'
      ? isFastResponderProp
      : Boolean(responsePerformance?.highResponse) ||
        responsePerformance?.badgeStatus === 'eligible' ||
        responsePerformance?.badgeStatus === 'active';

  return {
    hasGoldRing,
    hasYellowTick,
    hasBlueTick,
    isFastResponder,
  };
}

/**
 * Compact inline ticks next to profile / business name
 */
export function VerificationInlineTicks({
  verification = null,
  subscription = null,
  hasGoldRing,
  hasYellowTick,
  hasBlueTick,
  fontScale = 1,
  style,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);

  const states = useMemo(
    () =>
      deriveBadgeStates({
        verification,
        subscription,
        hasGoldRingProp: hasGoldRing,
        hasYellowTickProp: hasYellowTick,
        hasBlueTickProp: hasBlueTick,
      }),
    [verification, subscription, hasGoldRing, hasYellowTick, hasBlueTick]
  );

  if (!states.hasBlueTick && !states.hasYellowTick && !states.hasGoldRing) {
    return null;
  }

  return (
    <View style={[styles.inlineRow, style]}>
      {states.hasBlueTick ? (
        <View
          accessibilityLabel="Earned Trust Verified"
          style={[styles.tickPill, styles.blueTickPill]}
        >
          <Text style={[styles.tickIconTxt, { fontSize: fs(11) }]}>✓</Text>
        </View>
      ) : null}

      {states.hasYellowTick ? (
        <View
          accessibilityLabel="Document Verified"
          style={[styles.tickPill, styles.yellowTickPill]}
        >
          <Text style={[styles.darkTickIconTxt, { fontSize: fs(11) }]}>✓</Text>
        </View>
      ) : null}

      {states.hasGoldRing ? (
        <View
          accessibilityLabel="Subscription Ring"
          style={[styles.tickPill, styles.goldTickPill]}
        >
          <Text style={[styles.darkTickIconTxt, { fontSize: fs(10.5) }]}>♛</Text>
        </View>
      ) : null}
    </View>
  );
}

/**
 * Badge chips for profile header / summary card
 */
export default function ProfileBadges({
  verification = null,
  subscription = null,
  responsePerformance = null,
  hasGoldRing,
  hasYellowTick,
  hasBlueTick,
  isFastResponder,
  appLanguage = 'English',
  fontScale = 1,
  style,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const strings = useMemo(() => getBadgeStrings(appLanguage), [appLanguage]);

  const states = useMemo(
    () =>
      deriveBadgeStates({
        verification,
        subscription,
        responsePerformance,
        hasGoldRingProp: hasGoldRing,
        hasYellowTickProp: hasYellowTick,
        hasBlueTickProp: hasBlueTick,
        isFastResponderProp: isFastResponder,
      }),
    [
      verification,
      subscription,
      responsePerformance,
      hasGoldRing,
      hasYellowTick,
      hasBlueTick,
      isFastResponder,
    ]
  );

  const badges = [];

  if (states.hasGoldRing) {
    badges.push({
      key: 'gold_ring',
      icon: '♛',
      label: strings.premium,
      chipStyle: styles.goldChip,
      textStyle: styles.goldChipTxt,
    });
  }

  if (states.hasBlueTick) {
    badges.push({
      key: 'blue_tick',
      icon: '✓',
      label: strings.blueTick,
      chipStyle: styles.blueChip,
      textStyle: styles.blueChipTxt,
    });
  }

  if (states.hasYellowTick) {
    badges.push({
      key: 'yellow_tick',
      icon: '✓',
      label: strings.yellowTick,
      chipStyle: styles.yellowChip,
      textStyle: styles.yellowChipTxt,
    });
  }

  if (states.isFastResponder) {
    badges.push({
      key: 'fast_responder',
      icon: '⚡',
      label: strings.fastResponder,
      chipStyle: styles.tealChip,
      textStyle: styles.tealChipTxt,
    });
  }

  if (badges.length === 0) {
    return null;
  }

  return (
    <View style={[styles.chipsWrap, style]}>
      {badges.map((b) => (
        <View key={b.key} style={[styles.badgeChip, b.chipStyle]}>
          <Text style={[b.textStyle, { fontSize: fs(11) }]}>
            {`${b.icon} ${b.label}`}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  tickPill: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blueTickPill: {
    backgroundColor: '#2563EB',
  },
  yellowTickPill: {
    backgroundColor: '#F59E0B',
  },
  goldTickPill: {
    backgroundColor: '#EAB308',
  },
  tickIconTxt: {
    color: '#FFFFFF',
    fontWeight: '900',
    lineHeight: 13,
  },
  darkTickIconTxt: {
    color: '#09131A',
    fontWeight: '900',
    lineHeight: 13,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 7,
  },
  badgeChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  goldChip: {
    backgroundColor: 'rgba(234, 179, 8, 0.14)',
    borderColor: 'rgba(234, 179, 8, 0.55)',
  },
  goldChipTxt: {
    color: '#FACC15',
    fontWeight: '800',
  },
  blueChip: {
    backgroundColor: 'rgba(37, 99, 235, 0.16)',
    borderColor: 'rgba(59, 130, 246, 0.55)',
  },
  blueChipTxt: {
    color: '#60A5FA',
    fontWeight: '800',
  },
  yellowChip: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    borderColor: 'rgba(245, 158, 11, 0.55)',
  },
  yellowChipTxt: {
    color: '#FBBF24',
    fontWeight: '800',
  },
  tealChip: {
    backgroundColor: 'rgba(26, 179, 166, 0.15)',
    borderColor: 'rgba(26, 179, 166, 0.55)',
  },
  tealChipTxt: {
    color: '#2DD4BF',
    fontWeight: '800',
  },
});
