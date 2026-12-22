import React from 'react';
import {
  View,
  Text,
  Image,
  ImageBackground,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';

const GOLD_CARD_IMAGE = require('../../../../IMG_20261221_171327.png');

export default function DigitalMembershipCard({
  logoSource,
  businessName,
  cardNumber,
  status = 'ACTIVE',
  goldCoins = 0,
  onPressQr,
  cardImageSource = GOLD_CARD_IMAGE,
  isDark = true,
}) {
  const displayNumber = cardNumber || 'PENDING-ISSUE';

  return (
    <View style={[styles.shadowWrap, isDark ? styles.shadowDark : styles.shadowLight]}>
      <ImageBackground
        source={cardImageSource}
        resizeMode="cover"
        imageStyle={styles.bgImage}
        style={styles.card}
      >
        {/* Subtle dark edge scrim so live props stay crisp over the card art */}
        <View pointerEvents="none" style={styles.topScrim} />
        <View pointerEvents="none" style={styles.bottomScrim} />

        <View style={styles.topRow}>
          <View style={styles.brandRow}>
            {logoSource ? <Image source={logoSource} style={styles.logo} /> : null}
            <View>
              <Text style={styles.brandTitle}>Trade SETUU</Text>
              <Text style={styles.brandSub}>GLOBAL TRADE OS • GOLD REWARDS</Text>
            </View>
          </View>
          <View style={styles.coinsBadge}>
            <Text style={styles.coinsText}>
              {`${Number(goldCoins || 0).toLocaleString()} SP`}
            </Text>
          </View>
        </View>

        <View style={styles.bottomRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.holderName} numberOfLines={1}>
              {businessName || 'Trade SETUU Member'}
            </Text>
            <Text style={styles.cardNumber}>{displayNumber}</Text>
          </View>

          {typeof onPressQr === 'function' ? (
            <TouchableOpacity onPress={onPressQr} style={styles.qrBadge} activeOpacity={0.85}>
              <Text style={styles.qrIcon}>▦</Text>
              <Text style={styles.qrTxt}>VERIFY</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.statusBadge}>
              <Text style={styles.statusTxt}>{status}</Text>
            </View>
          )}
        </View>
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
    minHeight: 196,
    padding: 16,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: 'rgba(246, 223, 154, 0.55)',
  },
  bgImage: {
    borderRadius: 20,
  },
  topScrim: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 68,
    backgroundColor: 'rgba(10, 14, 18, 0.28)',
  },
  bottomScrim: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 76,
    backgroundColor: 'rgba(10, 14, 18, 0.34)',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 2,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  logo: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#0D171B',
    borderWidth: 1,
    borderColor: 'rgba(246, 223, 154, 0.7)',
  },
  brandTitle: {
    color: '#FFF7D6',
    fontSize: 15,
    fontWeight: '900',
  },
  brandSub: {
    color: 'rgba(255, 247, 214, 0.85)',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  coinsBadge: {
    backgroundColor: 'rgba(13, 23, 27, 0.82)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(246, 223, 154, 0.45)',
  },
  coinsText: {
    color: '#F6DF9A',
    fontSize: 12.5,
    fontWeight: '900',
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 10,
    zIndex: 2,
  },
  holderName: {
    color: '#FFF7D6',
    fontSize: 14,
    fontWeight: '900',
  },
  cardNumber: {
    color: '#F6DF9A',
    fontSize: 12.5,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginTop: 2,
  },
  qrBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(13, 23, 27, 0.88)',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#F6DF9A',
  },
  qrIcon: { color: '#F6DF9A', fontSize: 13, fontWeight: '900' },
  qrTxt: { color: '#FFF7D6', fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
  statusBadge: {
    backgroundColor: 'rgba(13, 23, 27, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  statusTxt: { color: '#4ADE80', fontSize: 10, fontWeight: '900' },
});
