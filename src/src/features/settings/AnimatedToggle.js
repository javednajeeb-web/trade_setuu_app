// src/src/features/settings/AnimatedToggle.js
import React, { useEffect, useRef } from 'react';
import { Animated, TouchableOpacity, View, Text, StyleSheet } from 'react-native';

export function AnimatedToggle({
  value = false,
  disabled = false,
  isDark = true,
  accentColor,
  trackOffColor,
  thumbColor = '#FFFFFF',
  onValueChange,

  // Optional Liquid Upload mode props (same file, backward-compatible)
  variant = 'toggle', // 'toggle' | 'liquid'
  progress = 0, // 0 to 1 (or 0 to 100 handled below)
  status = 'idle', // 'idle' | 'uploading' | 'done' | 'error'
  idleLabel = 'Upload',
  doneLabel = 'Done',
  errorLabel = 'Retry',
  onPressUpload,
}) {
  const slideProgress = useRef(new Animated.Value(value ? 1 : 0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;
  const fillAnim = useRef(new Animated.Value(0)).current;

  const resolvedAccent = accentColor || (isDark ? '#17A99B' : '#0F766E');
  const resolvedAmber = isDark ? '#E6B65C' : '#C98A1A';
  const resolvedTrackOff = trackOffColor || (isDark ? '#263852' : '#D4CCC0');
  const resolvedContainerBg = isDark ? '#111C2D' : '#FFFDF8';
  const resolvedBorder = isDark ? '#263852' : '#DDD4C2';
  const resolvedText = isDark ? '#F1F5F9' : '#122628';

  // Toggle spring animation
  useEffect(() => {
    if (variant !== 'toggle') return;
    Animated.spring(slideProgress, {
      toValue: value ? 1 : 0,
      useNativeDriver: true,
      friction: 7,
      tension: 140,
    }).start();
  }, [value, variant, slideProgress]);

  // Liquid fill animation (0..1)
  useEffect(() => {
    if (variant !== 'liquid') return;
    const normalized = progress > 1 ? Math.min(progress / 100, 1) : Math.max(0, Math.min(progress, 1));
    Animated.timing(fillAnim, {
      toValue: status === 'done' ? 1 : normalized,
      duration: 180,
      useNativeDriver: false,
    }).start();
  }, [progress, status, variant, fillAnim]);

  const animatePress = () => {
    Animated.sequence([
      Animated.timing(pressScale, {
        toValue: 0.92,
        duration: 65,
        useNativeDriver: true,
      }),
      Animated.spring(pressScale, {
        toValue: 1,
        useNativeDriver: true,
        friction: 6,
        tension: 180,
      }),
    ]).start();
  };

  if (variant === 'liquid') {
    const pct = Math.round(
      (progress > 1 ? Math.min(progress, 100) : Math.max(0, Math.min(progress, 1)) * 100)
    );

    const fillWidth = fillAnim.interpolate({
      inputRange: [0, 1],
      outputRange: ['0%', '100%'],
    });

    const liquidColor =
      status === 'error' ? resolvedAmber : resolvedAccent;

    const label =
      status === 'done'
        ? `✓ ${doneLabel}`
        : status === 'error'
          ? `↻ ${errorLabel}`
          : status === 'uploading'
            ? `${pct}%`
            : idleLabel;

    const handleLiquidPress = () => {
      if (disabled) return;
      animatePress();
      onPressUpload?.();
    };

    return (
      <Animated.View style={{ transform: [{ scale: pressScale }] }}>
        <TouchableOpacity
          activeOpacity={0.88}
          disabled={disabled}
          onPress={handleLiquidPress}
          accessibilityRole="button"
          accessibilityLabel={label}
          style={[
            styles.liquidTrack,
            {
              backgroundColor: resolvedContainerBg,
              borderColor: status === 'error' ? resolvedAmber : resolvedBorder,
              opacity: disabled ? 0.5 : 1,
            },
          ]}
        >
          <Animated.View
            style={[
              styles.liquidFill,
              {
                width: status === 'idle' ? '0%' : fillWidth,
                backgroundColor: liquidColor,
              },
            ]}
          />
          <Text
            style={[
              styles.liquidLabel,
              {
                color:
                  status === 'done' || status === 'uploading'
                    ? '#FFFFFF'
                    : resolvedText,
              },
            ]}
          >
            {label}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  const handleTogglePress = () => {
    if (disabled) return;
    animatePress();
    onValueChange?.(!value);
  };

  const translateX = slideProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 22],
  });

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled}
      onPress={handleTogglePress}
      accessibilityRole="switch"
      accessibilityState={{ checked: Boolean(value), disabled }}
      style={[
        styles.track,
        {
          backgroundColor: value ? resolvedAccent : resolvedTrackOff,
          opacity: disabled ? 0.45 : 1,
        },
      ]}
    >
      <Animated.View
        style={[
          styles.thumb,
          {
            backgroundColor: thumbColor,
            transform: [{ translateX }, { scale: pressScale }],
          },
        ]}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  track: {
    width: 48,
    height: 28,
    borderRadius: 999,
    justifyContent: 'center',
  },
  thumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#09111E',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.5,
  },
  liquidTrack: {
    minWidth: 108,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  liquidFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    opacity: 0.92,
  },
  liquidLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    zIndex: 1,
  },
});

export default AnimatedToggle;
