// src/screens/SetuAiFloatingTrigger.js

import React, { useState, useEffect, useRef, useMemo } from 'react';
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
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const DRAG_THRESHOLD = 9;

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
      tealSoft: 'rgba(32, 191, 174, 0.14)',
      amber: '#F59E0B',
      surface: '#0B151E',
      surfaceElev: '#11202E',
      text: '#E7EDF2',
      subtext: '#9AB0C2',
    };
  }
  return {
    isDark: false,
    teal: '#0F8A80',
    tealSoft: 'rgba(15, 138, 128, 0.12)',
    amber: '#D97706',
    surface: '#F7FAFC',
    surfaceElev: '#FFFFFF',
    text: '#13202C',
    subtext: '#4A5D6E',
  };
}

function SetuBrandedFallback({ palette, mode = 'square' }) {
  const isMini = mode === 'mini';
  const isCapsule = mode === 'capsule';

  if (isCapsule) {
    return (
      <View
        style={[
          styles.fallbackCapsule,
          { backgroundColor: palette.surfaceElev, borderColor: palette.teal },
        ]}
      >
        <View
          style={[
            styles.fallbackBadge,
            { backgroundColor: palette.tealSoft, borderColor: palette.teal },
          ]}
        >
          <View style={[styles.amberDot, { backgroundColor: palette.amber }]} />
          <Text style={[styles.fallbackBadgeText, { color: palette.teal }]} numberOfLines={1}>
            SETU
          </Text>
        </View>
        <Text style={[styles.fallbackCapsuleLabel, { color: palette.text }]} numberOfLines={1}>
          AI
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[
        styles.fallbackSquare,
        isMini && styles.fallbackMini,
        { backgroundColor: palette.surfaceElev, borderColor: palette.teal },
      ]}
    >
      <View style={styles.fallbackTopRow}>
        <View
          style={[
            styles.amberDot,
            isMini && styles.amberDotMini,
            { backgroundColor: palette.amber },
          ]}
        />
        <Text
          style={[
            styles.fallbackTopLabel,
            isMini && styles.fallbackMiniLabel,
            { color: palette.teal },
          ]}
          numberOfLines={1}
        >
          SETU
        </Text>
      </View>
      {!isMini ? (
        <Text style={[styles.fallbackBottomLabel, { color: palette.text }]} numberOfLines={1}>
          AI
        </Text>
      ) : null}
    </View>
  );
}

/**
 * mode: 'square' (main default) | 'capsule' (compact width) | 'mini' (tight space)
 */
export function SetuAiFloatingTrigger({
  isDark = true,
  mode = 'square',
  compactSquare,
  capsuleWidth,
  capsuleSource,
  squareSource,
  miniSource,
  onPress,
}) {
  const insets = useSafeAreaInsets();
  const [dims, setDims] = useState(() => Dimensions.get('window'));
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [imageErrorMap, setImageErrorMap] = useState({});

  useEffect(() => {
    const sub = Dimensions.addEventListener('change', ({ window }) => {
      if (window) setDims(window);
    });
    return () => sub?.remove();
  }, []);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const winW = dims.width || 360;
  const winH = dims.height || 640;

  const resolvedMode =
    compactSquare === true
      ? 'square'
      : compactSquare === false
      ? 'capsule'
      : mode || 'square';

  const isSquare = resolvedMode === 'square';
  const isMini = resolvedMode === 'mini';

  const maxAllowedCapsuleW = Math.max(
    92,
    Math.min(124, winW - ((insets.left || 0) + (insets.right || 0) + 32))
  );
  const targetCapsuleW =
    typeof capsuleWidth === 'number' && capsuleWidth > 0
      ? Math.max(84, Math.min(capsuleWidth, maxAllowedCapsuleW))
      : maxAllowedCapsuleW;

  const btnW = isMini ? 44 : isSquare ? 56 : targetCapsuleW;
  const btnH = isMini ? 44 : isSquare ? 56 : 42;

  const bounds = useMemo(() => {
    const minX = Math.max(10, (insets.left || 0) + 10);
    const minY = Math.max(68, (insets.top || 0) + 64);
    const maxX = Math.max(minX, winW - btnW - Math.max(10, (insets.right || 0) + 10));
    const maxY = Math.max(minY, winH - btnH - Math.max(76, (insets.bottom || 0) + 74));
    const defaultX = maxX;
    const defaultY = Math.min(maxY, Math.max(minY, Math.round(winH * 0.56)));
    return { minX, minY, maxX, maxY, defaultX, defaultY };
  }, [winW, winH, btnW, btnH, insets.left, insets.right, insets.top, insets.bottom]);

  const boundsRef = useRef(bounds);
  boundsRef.current = bounds;

  const pan = useRef(
    new Animated.ValueXY({ x: bounds.defaultX, y: bounds.defaultY })
  ).current;

  // Initial coordinates at the start of the active drag gesture
  const gestureStartPositionRef = useRef({
    x: bounds.defaultX,
    y: bounds.defaultY,
  });

  // Last clamped/confirmed position on screen (used for sync, release, and terminate)
  const lastValidPositionRef = useRef({
    x: bounds.defaultX,
    y: bounds.defaultY,
  });

  const isDraggingRef = useRef(false);
  const hasDraggedRef = useRef(false);
  const tapLockRef = useRef(false);
  const tapLockTimeoutRef = useRef(null);

  const onPressRef = useRef(onPress);
  onPressRef.current = onPress;

  const pulseAnim = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    return () => {
      if (tapLockTimeoutRef.current) {
        clearTimeout(tapLockTimeoutRef.current);
        tapLockTimeoutRef.current = null;
      }
    };
  }, []);

  const clampToBounds = (rawX, rawY) => {
    const { minX, minY, maxX, maxY } = boundsRef.current;
    return {
      x: Math.min(Math.max(minX, rawX), maxX),
      y: Math.min(Math.max(minY, rawY), maxY),
    };
  };

  // Sync position when screen dimensions/insets/mode change, without interrupting active drag
  useEffect(() => {
    if (isDraggingRef.current) return;
    const synced = clampToBounds(
      lastValidPositionRef.current.x,
      lastValidPositionRef.current.y
    );
    lastValidPositionRef.current = synced;
    gestureStartPositionRef.current = synced;
    pan.setOffset({ x: 0, y: 0 });
    pan.setValue(synced);
  }, [bounds, pan]);

  // Single source of truth for tap execution (invoked strictly on clean release)
  const fireSingleTap = () => {
    if (tapLockRef.current) return;
    tapLockRef.current = true;

    if (tapLockTimeoutRef.current) {
      clearTimeout(tapLockTimeoutRef.current);
    }
    tapLockTimeoutRef.current = setTimeout(() => {
      tapLockRef.current = false;
      tapLockTimeoutRef.current = null;
    }, 250);

    pulseAnim.setValue(0);
    Animated.parallel([
      Animated.sequence([
        Animated.timing(pressScale, {
          toValue: 0.92,
          duration: 75,
          useNativeDriver: true,
        }),
        Animated.spring(pressScale, {
          toValue: 1,
          friction: 6,
          tension: 210,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 320,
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
      onStartShouldSetPanResponderCapture: () => false,
      onMoveShouldSetPanResponder: (_, g) =>
        Math.hypot(g.dx, g.dy) > DRAG_THRESHOLD,
      onMoveShouldSetPanResponderCapture: (_, g) =>
        Math.hypot(g.dx, g.dy) > DRAG_THRESHOLD,
      onPanResponderGrant: () => {
        const startPos = clampToBounds(
          lastValidPositionRef.current.x,
          lastValidPositionRef.current.y
        );
        gestureStartPositionRef.current = startPos;
        lastValidPositionRef.current = startPos;
        isDraggingRef.current = true;
        hasDraggedRef.current = false;

        // Keep offset at (0, 0) so pan.x and pan.y always represent exact coordinates
        pan.setOffset({ x: 0, y: 0 });
        pan.setValue(startPos);
      },
      onPanResponderMove: (_, g) => {
        const dx = g?.dx || 0;
        const dy = g?.dy || 0;
        const dist = Math.hypot(dx, dy);

        if (dist > DRAG_THRESHOLD) {
          hasDraggedRef.current = true;
        }

        const candidate = clampToBounds(
          gestureStartPositionRef.current.x + dx,
          gestureStartPositionRef.current.y + dy
        );
        lastValidPositionRef.current = candidate;
        pan.setValue(candidate);
      },
      onPanResponderRelease: (_, g) => {
        const dx = g?.dx || 0;
        const dy = g?.dy || 0;
        const dist = Math.hypot(dx, dy);
        const didDrag = hasDraggedRef.current || dist > DRAG_THRESHOLD;

        const finalized = didDrag
          ? clampToBounds(
              gestureStartPositionRef.current.x + dx,
              gestureStartPositionRef.current.y + dy
            )
          : clampToBounds(
              lastValidPositionRef.current.x,
              lastValidPositionRef.current.y
            );

        lastValidPositionRef.current = finalized;
        gestureStartPositionRef.current = finalized;
        pan.flattenOffset();
        pan.setValue(finalized);

        isDraggingRef.current = false;
        hasDraggedRef.current = false;

        if (!didDrag) {
          fireSingleTap();
        }
      },
      onPanResponderTerminate: () => {
        // Preserve lastValidPositionRef.current without calculating from interrupted dx/dy
        const preserved = clampToBounds(
          lastValidPositionRef.current.x,
          lastValidPositionRef.current.y
        );

        lastValidPositionRef.current = preserved;
        gestureStartPositionRef.current = preserved;
        pan.flattenOffset();
        pan.setValue(preserved);

        isDraggingRef.current = false;
        hasDraggedRef.current = false;
      },
      onShouldBlockNativeResponder: () => false,
    })
  ).current;

  if (keyboardVisible) return null;

  const palette = getTriggerPalette(isDark);

  const assetKey = resolvedMode;
  const rawSource = isMini
    ? miniSource || COPILOT_MINI_ASSET || squareSource || COPILOT_SQUARE_ASSET
    : isSquare
    ? squareSource || COPILOT_SQUARE_ASSET || miniSource || COPILOT_MINI_ASSET
    : capsuleSource || COPILOT_CAPSULE_ASSET || squareSource || COPILOT_SQUARE_ASSET;

  const showImage = Boolean(rawSource) && !imageErrorMap[assetKey];

  const rippleScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.24],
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

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[
        styles.floatingMover,
        {
          width: btnW,
          height: btnH,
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
            backgroundColor: palette.surface,
            borderColor: palette.teal,
          },
        ]}
      >
        {showImage ? (
          <Image
            source={rawSource}
            resizeMode="contain"
            onError={() =>
              setImageErrorMap((prev) => ({ ...prev, [assetKey]: true }))
            }
            style={styles.assetImage}
          />
        ) : (
          <SetuBrandedFallback palette={palette} mode={resolvedMode} />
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
    zIndex: 90,
    elevation: 24,
  },
  pulseRing: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderWidth: 1.5,
  },
  mergedFrame: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  capsuleFrame: {
    height: 42,
    borderRadius: 21,
  },
  squareFrame: {
    width: 56,
    height: 56,
    borderRadius: 15,
  },
  miniFrame: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  assetImage: {
    width: '100%',
    height: '100%',
  },
  fallbackSquare: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  fallbackMini: {
    paddingHorizontal: 2,
  },
  fallbackCapsule: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    gap: 6,
  },
  fallbackBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
    gap: 4,
  },
  fallbackBadgeText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  fallbackCapsuleLabel: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  fallbackTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  amberDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  amberDotMini: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  fallbackTopLabel: {
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  fallbackMiniLabel: {
    fontSize: 8.5,
    letterSpacing: 0,
  },
  fallbackBottomLabel: {
    fontSize: 13,
    fontWeight: '900',
    lineHeight: 15,
    marginTop: 1,
  },
});
