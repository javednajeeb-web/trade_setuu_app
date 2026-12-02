// src/screens/SetuAiFloatingTrigger.js

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  Animated,
  Easing,
  Keyboard,
  PanResponder,
  Dimensions,
  StyleSheet,
} from 'react-native';

function safeRequireImage(loader) {
  try {
    return loader();
  } catch (e) {
    return null;
  }
}

const COPILOT_CAPSULE_ASSET = safeRequireImage(() =>
  require('../../IMG_20261128_171321.png')
);
const COPILOT_SQUARE_ASSET = safeRequireImage(() =>
  require('../../IMG_20261128_171240.png')
);
const COPILOT_MINI_ASSET = safeRequireImage(() =>
  require('../../IMG_20261128_171404.png')
);

function getTriggerPalette(isDark) {
  if (isDark) {
    return {
      isDark: true,
      teal: '#20BFAE',
      amber: '#F59E0B',
      markBg: '#0B151E',
      text: '#E7EDF2',
    };
  }
  return {
    isDark: false,
    teal: '#168F88',
    amber: '#D97706',
    markBg: '#E7F3F2',
    text: '#16202A',
  };
}

function SetuBrandMark({ palette, mode = 'square' }) {
  const isMini = mode === 'mini';
  const isCapsule = mode === 'capsule';

  return (
    <View
      style={[
        styles.brandMarkBox,
        (isMini || !isCapsule) && styles.brandMarkCompact,
        {
          backgroundColor: palette.markBg,
          borderColor: palette.teal,
        },
      ]}
    >
      <View style={styles.brandMarkRow}>
        <View style={[styles.amberSpark, { backgroundColor: palette.amber }]} />
        <Text
          style={[
            styles.brandMarkLabel,
            (isMini || !isCapsule) && styles.brandMarkLabelCompact,
            { color: palette.teal },
          ]}
          numberOfLines={1}
        >
          {isMini ? 'AI' : isCapsule ? 'SETU AI' : 'AI'}
        </Text>
      </View>
      {!isMini && !isCapsule ? (
        <Text style={[styles.squareSubLabel, { color: palette.text }]} numberOfLines={1}>
          SETU
        </Text>
      ) : null}
    </View>
  );
}

/**
 * mode: 'square' (main default) | 'capsule' (adjustable width) | 'mini' (compact space)
 */
export function SetuAiFloatingTrigger({
  isDark = true,
  mode = 'square',
  compactSquare,
  capsuleWidth,
  capsuleSource,
  squareSource,
  onPress,
}) {
  const { width: winW, height: winH } = Dimensions.get('window');
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  const resolvedMode =
    compactSquare === true
      ? 'square'
      : compactSquare === false
      ? 'capsule'
      : mode || 'square';

  const isSquare = resolvedMode === 'square';
  const isMini = resolvedMode === 'mini';

  const maxAllowedCapsuleW = Math.max(92, Math.min(124, winW - 48));
  const targetCapsuleW =
    typeof capsuleWidth === 'number' && capsuleWidth > 0
      ? Math.max(84, Math.min(capsuleWidth, maxAllowedCapsuleW))
      : maxAllowedCapsuleW;

  const btnW = isMini ? 36 : isSquare ? 44 : targetCapsuleW;
  const btnH = isMini ? 36 : isSquare ? 44 : 38;

  // Keep above bottom navigation and below top header
  const minX = 10;
  const minY = 72;
  const maxXDefault = Math.max(minX, winW - btnW - 12);
  const maxYDefault = Math.max(minY, winH - btnH - 88);

  const defaultX = maxXDefault;
  const defaultY = Math.min(
    maxYDefault,
    Math.max(minY, Math.round(winH * 0.66))
  );

  const pan = useRef(new Animated.ValueXY({ x: defaultX, y: defaultY })).current;
  const offsetRef = useRef({ x: defaultX, y: defaultY });
  const movedDistRef = useRef(0);
  const onPressRef = useRef(onPress);

  useEffect(() => {
    onPressRef.current = onPress;
  }, [onPress]);

  const pulseAnim = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  useEffect(() => {
    const clampedX = Math.min(Math.max(minX, offsetRef.current.x), maxXDefault);
    const clampedY = Math.min(Math.max(minY, offsetRef.current.y), maxYDefault);
    offsetRef.current = { x: clampedX, y: clampedY };
    pan.setValue({ x: clampedX, y: clampedY });
  }, [minX, minY, maxXDefault, maxYDefault, pan]);

  const triggerPulseAndOpen = () => {
    pulseAnim.setValue(0);
    Animated.parallel([
      Animated.sequence([
        Animated.timing(pressScale, { toValue: 0.92, duration: 80, useNativeDriver: true }),
        Animated.spring(pressScale, { toValue: 1, friction: 5, tension: 190, useNativeDriver: true }),
      ]),
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 360,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();

    if (typeof onPressRef.current === 'function') {
      onPressRef.current();
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 5 || Math.abs(g.dy) > 5,
      onPanResponderGrant: () => {
        movedDistRef.current = 0;
        pan.setOffset({ x: offsetRef.current.x, y: offsetRef.current.y });
        pan.setValue({ x: 0, y: 0 });
      },
      onPanResponderMove: (_, g) => {
        movedDistRef.current = Math.max(movedDistRef.current, Math.hypot(g.dx, g.dy));
        pan.setValue({ x: g.dx, y: g.dy });
      },
      onPanResponderRelease: (_, g) => {
        pan.flattenOffset();
        const nextX = Math.min(Math.max(minX, offsetRef.current.x + g.dx), maxXDefault);
        const nextY = Math.min(Math.max(minY, offsetRef.current.y + g.dy), maxYDefault);
        offsetRef.current = { x: nextX, y: nextY };
        pan.setValue({ x: nextX, y: nextY });

        if (movedDistRef.current < 8) {
          triggerPulseAndOpen();
        }
      },
      onPanResponderTerminate: () => {
        pan.flattenOffset();
        if (movedDistRef.current < 8) {
          triggerPulseAndOpen();
        }
      },
    })
  ).current;

  if (keyboardVisible) return null;

  const palette = getTriggerPalette(isDark);

  const rippleScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.28],
  });
  const rippleOpacity = pulseAnim.interpolate({
    inputRange: [0, 0.25, 1],
    outputRange: [0, 0.4, 0],
  });

  const frameStyle = isMini
    ? styles.miniFrame
    : isSquare
    ? styles.squareFrame
    : [styles.capsuleFrame, { width: btnW, height: btnH, borderRadius: btnH / 2 }];

  const activeSource = isMini
    ? COPILOT_MINI_ASSET || squareSource || COPILOT_SQUARE_ASSET
    : isSquare
    ? squareSource || COPILOT_SQUARE_ASSET || COPILOT_MINI_ASSET
    : capsuleSource || COPILOT_CAPSULE_ASSET || COPILOT_SQUARE_ASSET;

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.floatingMover,
        {
          transform: [
            { translateX: pan.x },
            { translateY: pan.y },
            { scale: pressScale },
          ],
        },
      ]}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.pulseRing,
          frameStyle,
          {
            borderColor: palette.teal,
            opacity: rippleOpacity,
            transform: [{ scale: rippleScale }],
          },
        ]}
      />

      <View
        style={[
          styles.mergedFrame,
          frameStyle,
          {
            backgroundColor: palette.markBg,
            borderColor: palette.teal,
          },
        ]}
      >
        {activeSource ? (
          <Image
            source={activeSource}
            resizeMode="cover"
            style={[
              styles.assetImage,
              isSquare || isMini ? styles.squareImage : styles.capsuleImage,
            ]}
          />
        ) : (
          <SetuBrandMark palette={palette} mode={resolvedMode} />
        )}
      </View>
    </Animated.View>
  );
}

export default SetuAiFloatingTrigger;

const styles = StyleSheet.create({
  floatingMover: {
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 60,
    elevation: 16,
  },
  pulseRing: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderWidth: 1.5,
  },
  mergedFrame: {
    overflow: 'hidden',
    borderWidth: 1.3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  capsuleFrame: {
    height: 38,
    width: 118,
    borderRadius: 19,
  },
  squareFrame: {
    width: 44,
    height: 44,
    borderRadius: 14,
  },
  miniFrame: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  assetImage: {
    width: '100%',
    height: '100%',
  },
  capsuleImage: {
    transform: [{ scale: 1.06 }],
  },
  squareImage: {
    transform: [{ scale: 1.05 }],
  },
  brandMarkBox: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  brandMarkCompact: {
    paddingHorizontal: 3,
  },
  brandMarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  amberSpark: {
    width: 6.5,
    height: 6.5,
    borderRadius: 3.25,
  },
  brandMarkLabel: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  brandMarkLabelCompact: {
    fontSize: 10.5,
    letterSpacing: 0,
  },
  squareSubLabel: {
    fontSize: 8,
    fontWeight: '800',
    marginTop: 1,
    opacity: 0.88,
  },
});
