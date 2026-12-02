// src/screens/SetuAiFloatingTrigger.js

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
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
const TAP_DEBOUNCE_MS = 250;

function logAssetDiagnostic(level, detail) {
  try {
    if (level === 'error') {
      console.error(`[SetuAiFloatingTrigger] ${detail}`);
    } else {
      console.warn(`[SetuAiFloatingTrigger] ${detail}`);
    }
  } catch (e) {}
}

function safeRequireImage(loader, assetName) {
  try {
    const resolved = loader();
    if (!resolved) {
      logAssetDiagnostic('warn', `Asset "${assetName}" resolved to empty/null`);
      return null;
    }
    return resolved;
  } catch (e) {
    logAssetDiagnostic(
      'warn',
      `Failed to require asset "${assetName}": ${String(e?.message || e)}`
    );
    return null;
  }
}

const COPILOT_CAPSULE_ASSET = safeRequireImage(
  () => require('../../IMG_20261128_171321.png'),
  'IMG_20261128_171321.png (capsule)'
);
const COPILOT_SQUARE_ASSET = safeRequireImage(
  () => require('../../IMG_20261128_171240.png'),
  'IMG_20261128_171240.png (square)'
);
const COPILOT_MINI_ASSET = safeRequireImage(
  () => require('../../IMG_20261128_171404.png'),
  'IMG_20261128_171404.png (mini)'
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
 * mode: 'square' (main default) | 'capsule' (adjustable width) | 'mini' (tight space)
 */
export function SetuAiFloatingTrigger({
  isDark = true,
  mode = 'square',
  compactSquare,
  capsuleWidth,
  capsuleSource,
  squareSource,
  miniSource,
  initialPosition,
  onPositionChange,
  onPress,
}) {
  const insets = useSafeAreaInsets();
  const [dims, setDims] = useState(() => Dimensions.get('window'));
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [imageErrorMap, setImageErrorMap] = useState({});

  useEffect(() => {
    const sub = Dimensions.addEventListener('change', ({ window }) => {
      if (window && typeof window.width === 'number' && typeof window.height === 'number') {
        setDims(window);
      }
    });
    return () => sub?.remove?.();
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
    Math.min(128, winW - ((insets.left || 0) + (insets.right || 0) + 32))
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
    const maxY = Math.max(minY, winH - btnH - Math.max(84, (insets.bottom || 0) + 82));
    const defaultX = maxX;
    const defaultY = Math.min(maxY, Math.max(minY, Math.round(winH * 0.56)));
    return { minX, minY, maxX, maxY, defaultX, defaultY };
  }, [winW, winH, btnW, btnH, insets.left, insets.right, insets.top, insets.bottom]);

  const boundsRef = useRef(bounds);
  boundsRef.current = bounds;

  const seedX =
    typeof initialPosition?.x === 'number' ? initialPosition.x : bounds.defaultX;
  const seedY =
    typeof initialPosition?.y === 'number' ? initialPosition.y : bounds.defaultY;

  const clampedSeed = {
    x: Math.min(Math.max(bounds.minX, seedX), bounds.maxX),
    y: Math.min(Math.max(bounds.minY, seedY), bounds.maxY),
  };

  const pan = useRef(new Animated.ValueXY(clampedSeed)).current;
  const gestureStartPositionRef = useRef(clampedSeed);
  const lastValidPositionRef = useRef(clampedSeed);

  const isDraggingRef = useRef(false);
  const hasDraggedRef = useRef(false);
  const pendingTapCandidateRef = useRef(false);
  const tapLockRef = useRef(false);
  const tapLockTimeoutRef = useRef(null);

  const onPressRef = useRef(onPress);
  onPressRef.current = onPress;

  const onPositionChangeRef = useRef(onPositionChange);
  onPositionChangeRef.current = onPositionChange;

  const pulseAnim = useRef(new Animated.Value(0)).current;
  const pressScale = useRef(new Animated.Value(1)).current;

  const clampToBounds = useCallback((rawX, rawY) => {
    const { minX, minY, maxX, maxY } = boundsRef.current;
    return {
      x: Math.min(Math.max(minX, rawX), maxX),
      y: Math.min(Math.max(minY, rawY), maxY),
    };
  }, []);

  const commitPosition = useCallback((pos) => {
    lastValidPositionRef.current = pos;
    gestureStartPositionRef.current = pos;
    if (typeof onPositionChangeRef.current === 'function') {
      try {
        onPositionChangeRef.current(pos);
      } catch (e) {}
    }
  }, []);

  // Preserve last valid position across keyboard open/close without resetting
  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => {
      const preserved = clampToBounds(
        lastValidPositionRef.current.x,
        lastValidPositionRef.current.y
      );
      isDraggingRef.current = false;
      hasDraggedRef.current = false;
      pendingTapCandidateRef.current = false;
      commitPosition(preserved);
      pan.flattenOffset();
      pan.setValue(preserved);
      setKeyboardVisible(true);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      const restored = clampToBounds(
        lastValidPositionRef.current.x,
        lastValidPositionRef.current.y
      );
      commitPosition(restored);
      pan.setOffset({ x: 0, y: 0 });
      pan.setValue(restored);
      setKeyboardVisible(false);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [clampToBounds, commitPosition, pan]);

  useEffect(() => {
    return () => {
      if (tapLockTimeoutRef.current) {
        clearTimeout(tapLockTimeoutRef.current);
        tapLockTimeoutRef.current = null;
      }
    };
  }, []);

  // Honor external initialPosition updates when not mid-drag
  useEffect(() => {
    if (isDraggingRef.current) return;
    if (
      typeof initialPosition?.x === 'number' &&
      typeof initialPosition?.y === 'number'
    ) {
      const nextPos = clampToBounds(initialPosition.x, initialPosition.y);
      lastValidPositionRef.current = nextPos;
      gestureStartPositionRef.current = nextPos;
      pan.setOffset({ x: 0, y: 0 });
      pan.setValue(nextPos);
    }
  }, [initialPosition?.x, initialPosition?.y, clampToBounds, pan]);

  // Sync and clamp saved position when screen dimensions, insets, or mode change
  useEffect(() => {
    if (isDraggingRef.current) return;
    const synced = clampToBounds(
      lastValidPositionRef.current.x,
      lastValidPositionRef.current.y
    );
    commitPosition(synced);
    pan.setOffset({ x: 0, y: 0 });
    pan.setValue(synced);
  }, [bounds, resolvedMode, keyboardVisible, pan, clampToBounds, commitPosition]);

  // Single authoritative tap handler (invoked once on clean tap release or non-drag termination)
  const fireSingleTap = useCallback(() => {
    if (tapLockRef.current) return;
    tapLockRef.current = true;

    if (tapLockTimeoutRef.current) {
      clearTimeout(tapLockTimeoutRef.current);
    }
    tapLockTimeoutRef.current = setTimeout(() => {
      tapLockRef.current = false;
      tapLockTimeoutRef.current = null;
    }, TAP_DEBOUNCE_MS);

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
  }, [pulseAnim, pressScale]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => false,
      onMoveShouldSetPanResponder: (_, g) =>
        Math.hypot(g?.dx || 0, g?.dy || 0) > DRAG_THRESHOLD,
      onMoveShouldSetPanResponderCapture: (_, g) =>
        Math.hypot(g?.dx || 0, g?.dy || 0) > DRAG_THRESHOLD,
      onPanResponderTerminationRequest: () => !isDraggingRef.current,
      onPanResponderGrant: () => {
        const startPos = clampToBounds(
          lastValidPositionRef.current.x,
          lastValidPositionRef.current.y
        );
        gestureStartPositionRef.current = startPos;
        lastValidPositionRef.current = startPos;
        isDraggingRef.current = false;
        hasDraggedRef.current = false;
        pendingTapCandidateRef.current = true;

        // Keep offset at (0, 0) so pan.x and pan.y always represent exact coordinates
        pan.setOffset({ x: 0, y: 0 });
        pan.setValue(startPos);
      },
      onPanResponderMove: (_, g) => {
        const dx = g?.dx || 0;
        const dy = g?.dy || 0;
        const dist = Math.hypot(dx, dy);

        // Do not shift button or update lastValidPositionRef until movement exceeds DRAG_THRESHOLD
        if (dist <= DRAG_THRESHOLD && !hasDraggedRef.current) {
          return;
        }

        isDraggingRef.current = true;
        hasDraggedRef.current = true;
        pendingTapCandidateRef.current = false;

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
        const shouldFireTap = !didDrag && pendingTapCandidateRef.current;

        if (!didDrag) {
          const stablePos = clampToBounds(
            lastValidPositionRef.current.x,
            lastValidPositionRef.current.y
          );
          commitPosition(stablePos);
          pan.flattenOffset();
          pan.setValue(stablePos);
          isDraggingRef.current = false;
          hasDraggedRef.current = false;
          pendingTapCandidateRef.current = false;
          if (shouldFireTap) {
            fireSingleTap();
          }
          return;
        }

        const finalized = clampToBounds(
          gestureStartPositionRef.current.x + dx,
          gestureStartPositionRef.current.y + dy
        );

        commitPosition(finalized);
        pan.flattenOffset();
        pan.setValue(finalized);

        isDraggingRef.current = false;
        hasDraggedRef.current = false;
        pendingTapCandidateRef.current = false;
      },
      onPanResponderTerminate: () => {
        // Primary state flags determine whether a clean tap was pending or a drag was active
        const wasDragging = isDraggingRef.current || hasDraggedRef.current;
        const rescueCleanTap = !wasDragging && pendingTapCandidateRef.current;

        // Preserve lastValidPositionRef without restoring original position or trusting terminated dx/dy
        const preserved = clampToBounds(
          lastValidPositionRef.current.x,
          lastValidPositionRef.current.y
        );

        commitPosition(preserved);
        pan.flattenOffset();
        pan.setValue(preserved);

        isDraggingRef.current = false;
        hasDraggedRef.current = false;
        pendingTapCandidateRef.current = false;

        if (rescueCleanTap) {
          fireSingleTap();
        }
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
            onError={(e) => {
              logAssetDiagnostic(
                'warn',
                `Image render failed for mode="${assetKey}": ${String(
                  e?.nativeEvent?.error || 'unknown error'
                )}`
              );
              setImageErrorMap((prev) => ({ ...prev, [assetKey]: true }));
            }}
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
