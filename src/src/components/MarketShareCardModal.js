// src/components/MarketShareCardModal.js

import React, { useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Share,
  Linking,
  Alert,
} from 'react-native';

function slugify(str) {
  return String(str || 'commodity')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function formatNum(n) {
  return Number(n || 0).toLocaleString('en-IN');
}

export default function MarketShareCardModal({
  visible,
  item,
  onClose,
  onOpenFullReport,
}) {
  const reportUrl = useMemo(() => {
    const slug = slugify(item?.name);
    const region = item?.scope === 'global' ? 'global' : 'india';
    return `https://tradesetuu.com/market/${slug}/${region}`;
  }, [item]);

  if (!visible || !item) return null;

  const isUp = Number(item.delta || 0) >= 0;
  const sign = isUp ? '+' : '';
  const moveColor = isUp ? '#22C55E' : '#F87171';

  const shareText = [
    `TRADE SETUU • MARKET WATCH`,
    `${item.name} (${item.market})`,
    `Rate: ${formatNum(item.currentRate)} ${item.unit} (${sign}${item.pct}%)`,
    `Insight: Watch price movement & verify local quality/terms before trading.`,
    `Full Report: ${reportUrl}`,
  ].join('\n');

  const handleSystemShare = () => {
    Share.share({ message: shareText }).catch(() => {});
  };

  const handleChannelShare = async (channel) => {
    const encoded = encodeURIComponent(shareText);
    const urlMap = {
      whatsapp: `https://wa.me/?text=${encoded}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(reportUrl)}`,
      x: `https://twitter.com/intent/tweet?text=${encoded}`,
    };
    const targetUrl = urlMap[channel];
    if (!targetUrl) {
      handleSystemShare();
      return;
    }
    try {
      await Linking.openURL(targetUrl);
    } catch (e) {
      Alert.alert('Share Fallback', 'Opening system share sheet.');
      handleSystemShare();
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <SafeAreaView style={styles.backdrop}>
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <View style={styles.brandDot}>
              <Text style={styles.brandDotTxt}>T</Text>
            </View>
            <View>
              <Text style={styles.brandTitle}>
                TRADE <Text style={{ color: '#14C8B8' }}>SETUU</Text>
              </Text>
              <Text style={styles.brandSub}>MARKET WATCH • SHARE CARD</Text>
            </View>
          </View>

          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeTxt}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          {/* Branded Share Card Preview */}
          <View style={styles.card}>
            <View style={styles.badgeRow}>
              <View style={styles.watchPill}>
                <Text style={styles.watchPillTxt}>MARKET WATCH</Text>
              </View>
              <Text style={styles.regionTxt}>
                {String(item.category || 'COMMODITY').toUpperCase()} • {item.statusTag || 'Indicative'}
              </Text>
            </View>

            <Text style={styles.commodityName}>{String(item.name || '').toUpperCase()}</Text>
            <Text style={styles.marketSub}>{item.market}</Text>

            <View style={styles.rateBoxRow}>
              <View style={styles.rateFrame}>
                <Text style={styles.rateMain}>
                  {formatNum(item.currentRate)}{' '}
                  <Text style={styles.rateUnit}>{item.unit}</Text>
                </Text>
              </View>

              <View style={[styles.chgBadge, { borderColor: moveColor }]}>
                <Text style={[styles.chgTxt, { color: moveColor }]}>
                  {isUp ? '▲' : '▼'} {sign}
                  {item.pct}%
                </Text>
              </View>
            </View>

            <View style={styles.insightBox}>
              <Text style={styles.insightTag}>MARKET INSIGHT</Text>
              <Text style={styles.insightCopy}>
                Discover latest movement, corridor signals, and trade factors. Verify spot quality
                and delivery terms before trading.
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => {
                onClose?.();
                onOpenFullReport?.(item);
              }}
              style={styles.fullReportCta}
            >
              <Text style={styles.fullReportTxt}>View Full Report →</Text>
            </TouchableOpacity>

            <View style={styles.socialBar}>
              <Text style={styles.shareLabel}>Share This Insight</Text>
              <View style={styles.socialBtns}>
                <TouchableOpacity
                  onPress={() => handleChannelShare('whatsapp')}
                  style={[styles.socialCircle, { backgroundColor: '#16A34A' }]}
                >
                  <Text style={styles.socialTxt}>WA</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleChannelShare('linkedin')}
                  style={[styles.socialCircle, { backgroundColor: '#0A66C2' }]}
                >
                  <Text style={styles.socialTxt}>in</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleChannelShare('x')}
                  style={[styles.socialCircle, { backgroundColor: '#1E293B' }]}
                >
                  <Text style={styles.socialTxt}>X</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleSystemShare}
                  style={[styles.socialCircle, { backgroundColor: '#14C8B8' }]}
                >
                  <Text style={[styles.socialTxt, { color: '#061318' }]}>↗</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.footerMeta}>
              <Text style={styles.footerTxt}>Sample / Indicative preview</Text>
              <Text style={styles.domainTxt}>TRADESETUU.COM</Text>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: '#071117',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1A3444',
    backgroundColor: '#0C1A24',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandDot: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: 'rgba(20, 200, 184, 0.16)',
    borderWidth: 1,
    borderColor: '#14C8B8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandDotTxt: { color: '#14C8B8', fontSize: 15, fontWeight: '900' },
  brandTitle: { color: '#EBF3F7', fontSize: 15, fontWeight: '900', letterSpacing: 0.4 },
  brandSub: { color: '#8FA8B8', fontSize: 9.5, fontWeight: '800', letterSpacing: 0.7 },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: '#142836',
    borderWidth: 1,
    borderColor: '#234257',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeTxt: { color: '#EBF3F7', fontSize: 13, fontWeight: '900' },
  scroll: { padding: 14, paddingBottom: 32 },
  card: {
    backgroundColor: '#0F202C',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#1E3C4F',
    padding: 16,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  watchPill: {
    backgroundColor: 'rgba(20, 200, 184, 0.18)',
    borderWidth: 1,
    borderColor: '#14C8B8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  watchPillTxt: { color: '#14C8B8', fontSize: 11, fontWeight: '900', letterSpacing: 0.5 },
  regionTxt: { color: '#94AAB8', fontSize: 10.5, fontWeight: '800' },
  commodityName: { color: '#F1F7FA', fontSize: 19, fontWeight: '900', marginTop: 12 },
  marketSub: { color: '#94AAB8', fontSize: 12, marginTop: 3, fontWeight: '600' },
  rateBoxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    gap: 10,
  },
  rateFrame: {
    flex: 1,
    backgroundColor: '#0A161E',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#14C8B8',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  rateMain: { color: '#14C8B8', fontSize: 20, fontWeight: '900' },
  rateUnit: { color: '#EBF3F7', fontSize: 12, fontWeight: '700' },
  chgBadge: {
    backgroundColor: '#0A161E',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 10,
  },
  chgTxt: { fontSize: 13, fontWeight: '900' },
  insightBox: {
    backgroundColor: '#0A161E',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#1B3647',
    padding: 12,
    marginTop: 14,
  },
  insightTag: { color: '#14C8B8', fontSize: 10.5, fontWeight: '900', letterSpacing: 0.5 },
  insightCopy: { color: '#C2D3DE', fontSize: 12, lineHeight: 18, marginTop: 4 },
  fullReportCta: {
    backgroundColor: '#14C8B8',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 14,
  },
  fullReportTxt: { color: '#061318', fontSize: 13.5, fontWeight: '900' },
  socialBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#1B3647',
  },
  shareLabel: { color: '#94AAB8', fontSize: 12, fontWeight: '800' },
  socialBtns: { flexDirection: 'row', gap: 8 },
  socialCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  socialTxt: { color: '#FFFFFF', fontSize: 11, fontWeight: '900' },
  footerMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#1B3647',
  },
  footerTxt: { color: '#7D95A6', fontSize: 11, fontWeight: '600' },
  domainTxt: { color: '#14C8B8', fontSize: 11.5, fontWeight: '900', letterSpacing: 0.6 },
});
