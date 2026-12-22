import React from 'react';
import {
  View,
  Text,
  ImageBackground,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

const GOLD_CARD_IMAGE = require('../../../../../IMG_20261221_171327.png');

export default function DigitalMembershipCard({
  onPressQr,
  cardImageSource = GOLD_CARD_IMAGE,
  isDark = true,
}) {
  return (
    <View style={[styles.shadowWrap, isDark ? styles.shadowDark : styles.shadowLight]}>
      <ImageBackground
        source={cardImageSource}
        resizeMode="cover"
        imageStyle={styles.bgImage}
        style={styles.card}
      >
        {typeof onPressQr === 'function' ? (
          <TouchableOpacity
            onPress={onPressQr}
            style={styles.qrHitArea}
            activeOpacity={0.85}
            accessibilityLabel="Verify Membership QR"
          >
            <View style={styles.qrPill}>
              <Text style={styles.qrIcon}>▦</Text>
              <Text style={styles.qrTxt}>VERIFY</Text>
            </View>
          </TouchableOpacity>
        ) : null}
      </ImageBackground>
    </View>
  );
}

const styles = StyleSheet.create({
  shadowWrap: {
    borderRadius: 20,
    elevation: 10,
    shadowColor: '#000000',
    shadowOpacity: 0.45,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
  },
  shadowDark: {
    shadowOpacity: 0.5,
  },
  shadowLight: {
    shadowOpacity: 0.25,
  },
  card: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 20,
    aspectRatio: 1.586,
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(246, 223, 154, 0.55)',
  },
  bgImage: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
  },
  qrHitArea: {
    position: 'absolute',
    bottom: '10%',
    right: '4%',
    zIndex: 3,
  },
  qrPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(13, 23, 27, 0.88)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#F6DF9A',
  },
  qrIcon: {
    color: '#F6DF9A',
    fontSize: 12,
    fontWeight: '900',
  },
  qrTxt: {
    color: '#FFF7D6',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
});
