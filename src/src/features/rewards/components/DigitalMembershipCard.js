import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

export default function DigitalMembershipCard({
  logoSource,
  businessName,
  cardNumber,
  status = 'ACTIVE',
  goldCoins = 0,
  onPressQr,
  isDark = true,
}) {
  const displayNumber = cardNumber || 'PENDING-ISSUE';

  return (
    <View style={[styles.card, isDark ? styles.cardDark : styles.cardLight]}>
      <View style={styles.topRow}>
        <View style={styles.brandRow}>
          {logoSource ? <Image source={logoSource} style={styles.logo} /> : null}
          <View>
            <Text style={styles.brandTitle}>Trade SETUU</Text>
            <Text style={styles.brandSub}>GLOBAL TRADE OS • GOLD REWARDS</Text>
          </View>
        </View>
        <View style={styles.coinsBox}>
          <Text style={styles.coinsLabel}>GOLD COINS</Text>
          <Text style={styles.coinsValue}>{`${Number(goldCoins || 0).toLocaleString()} SP`}</Text>
        </View>
      </View>

      <View style={styles.midRow}>
        <View style={styles.chip} />
        {typeof onPressQr === 'function' ? (
          <TouchableOpacity onPress={onPressQr} style={styles.qrBadge}>
            <Text style={styles.qrIcon}>▦</Text>
            <Text style={styles.qrTxt}>VERIFY</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.bottomRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.holderName} numberOfLines={1}>
            {businessName || 'Trade SETUU Member'}
          </Text>
          <Text style={styles.cardNumber}>{displayNumber}</Text>
        </View>
        <View style={styles.statusPill}>
          <Text style={styles.statusTxt}>{status}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    gap: 14,
  },
  cardDark: {
    backgroundColor: '#9E7423',
    borderColor: '#E6B65C',
  },
  cardLight: {
    backgroundColor: '#C89B3C',
    borderColor: '#0E8A7E',
  },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#0D171B' },
  brandTitle: { color: '#0D171B', fontSize: 15, fontWeight: '900' },
  brandSub: { color: '#172329', fontSize: 9.5, fontWeight: '800', letterSpacing: 0.5 },
  coinsBox: { alignItems: 'flex-end' },
  coinsLabel: { color: '#172329', fontSize: 9, fontWeight: '800' },
  coinsValue: { color: '#0D171B', fontSize: 15, fontWeight: '900' },
  midRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chip: {
    width: 44,
    height: 32,
    borderRadius: 7,
    backgroundColor: '#F5D78E',
    borderWidth: 1,
    borderColor: '#5B400E',
  },
  qrBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(13, 23, 27, 0.85)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#17A99B',
  },
  qrIcon: { color: '#17A99B', fontSize: 13, fontWeight: '900' },
  qrTxt: { color: '#F1F5F6', fontSize: 10, fontWeight: '800' },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  holderName: { color: '#0D171B', fontSize: 14, fontWeight: '900' },
  cardNumber: { color: '#172329', fontSize: 12, fontWeight: '800', letterSpacing: 1, marginTop: 2 },
  statusPill: {
    backgroundColor: '#0D171B',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusTxt: { color: '#17A99B', fontSize: 10, fontWeight: '900' },
});
