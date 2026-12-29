// src/src/features/settings/AnimatedToggle.js
import React, { useEffect, useRef } from 'react';
import { Animated, TouchableOpacity, StyleSheet } from 'react-native';

export function AnimatedToggle({
  value,
  disabled = false,
  accentColor = '#20BFAE',
  trackOffColor = '#243444',
  onValueChange,
}) {
  const progress = useRef(new Animated.Value(value ? 1 : 0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.spring(progress, {
      toValue: value ? 1 : 0,
      useNativeDriver: true,
      friction: 7,
      tension: 140,
    }).start();
  }, [value, progress]);

  const handlePress = () => {
    if (disabled) return;
    Animated.sequence([
      Animated.timing(pressScale, {
        toValue: 0.92,
        duration: 70,
        useNativeDriver: true,
      }),
      Animated.spring(pressScale, {
        toValue: 1,
        useNativeDriver: true,
        friction: 6,
        tension: 180,
      }),
    ]).start();
    onValueChange?.(!value);
  };

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [2, 22],
  });

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled}
      onPress={handlePress}
      accessibilityRole="switch"
      accessibilityState={{ checked: Boolean(value), disabled }}
      style={[
        styles.track,
        {
          backgroundColor: value ? accentColor : trackOffColor,
          opacity: disabled ? 0.45 : 1,
        },
      ]}
    >
      <Animated.View
        style={[
          styles.thumb,
          {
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
    backgroundColor: '#FFFFFF',
    elevation: 2,
  },
});

export default AnimatedToggle;
