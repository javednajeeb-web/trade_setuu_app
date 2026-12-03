// src/screens/SetuAiFloatingTrigger.js

import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Keyboard,
  StyleSheet,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const TAP_COOLDOWN_MS = 250;

let COPILOT_SQUARE_ASSET = null;
try {
  COPILOT_SQUARE_ASSET = require('../../IMG_20261128_171240.png');
} catch (e) {}

let COPILOT_MINI_ASSET = null;
try {
  COPILOT_MINI_ASSET = require('../../IMG_20261128_171404.png');
} catch (e) {}

let COPILOT_CAPSULE_ASSET = null;
try {
  COPILOT_CAPSULE_ASSET = require('../../IMG_20261128_171321.png');
} catch (e) {}

export function SetuAiFloatingTrigger({
  isDark = true,
  mode = 'square',
  compactSquare,
  capsuleSource,
  squareSource,
  miniSource,
  onPress,
}) {
  const insets = useSafeAreaInsets();
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const tapLockRef = useRef(false);
  const timerRef = useRef(null);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const resolvedMode =
    compactSquare === true
      ? 'square'
      : compactSquare === false
      ? 'capsule'
      : mode || 'square';

  const isMini = resolvedMode === 'mini';
  const isCapsule = resolvedMode === 'capsule';

  const handlePress = useCallback(() => {
    if (tapLockRef.current) return;
    tapLockRef.current = true;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      tapLockRef.current = false;
    }, TAP_COOLDOWN_MS);

    if (typeof onPress === 'function') {
      onPress();
    }
  }, [onPress]);

  if (keyboardVisible) return null;

  const source = isMini
    ? miniSource || COPILOT_MINI_ASSET || squareSource || COPILOT_SQUARE_ASSET
    : isCapsule
    ? capsuleSource || COPILOT_CAPSULE_ASSET || squareSource || COPILOT_SQUARE_ASSET
    : squareSource || COPILOT_SQUARE_ASSET || miniSource || COPILOT_MINI_ASSET;

  const bottomOffset = Math.max(88, (insets.bottom || 0) + 84);
  const rightOffset = Math.max(14, (insets.right || 0) + 14);

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        {
          bottom: bottomOffset,
          right: rightOffset,
        },
      ]}
    >
      <TouchableOpacity
        activeOpacity={0.78}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        onPress={handlePress}
        style={[
          styles.button,
          isMini ? styles.miniBtn : isCapsule ? styles.capsuleBtn : styles.squareBtn,
          {
            backgroundColor: isDark ? '#11202E' : '#FFFFFF',
            borderColor: isDark ? '#20BFAE' : '#0F8A80',
          },
        ]}
      >
        {source && !imgFailed ? (
          <Image
            source={source}
            resizeMode="contain"
            onError={() => setImgFailed(true)}
            style={styles.image}
          />
        ) : (
          <View style={styles.fallbackBox}>
            <Text
              style={[
                styles.fallbackSetu,
                { color: isDark ? '#20BFAE' : '#0F8A80' },
              ]}
              numberOfLines={1}
            >
              SETU
            </Text>
            {!isMini ? (
              <Text
                style={[
                  styles.fallbackAi,
                  { color: isDark ? '#E7EDF2' : '#13202C' },
                ]}
                numberOfLines={1}
              >
                AI
              </Text>
            ) : null}
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

export default SetuAiFloatingTrigger;

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    zIndex: 90,
    elevation: 20,
  },
  button: {
    overflow: 'hidden',
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  squareBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
  },
  miniBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  capsuleBtn: {
    height: 40,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  fallbackBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  fallbackSetu: {
    fontSize: 9.5,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  fallbackAi: {
    fontSize: 12,
    fontWeight: '900',
    lineHeight: 14,
  },
});
