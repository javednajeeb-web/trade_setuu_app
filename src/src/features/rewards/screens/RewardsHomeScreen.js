import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Share,
  Alert,
} from 'react-native';
import DigitalMembershipCard from '../components/DigitalMembershipCard';

const SECTIONS = [
  { id: 'overview', en: 'Overview', hi: 'ओवरव्यू' },
  { id: 'earn', en: 'Earn SP', hi: 'SP कमाएँ' },
  { id: 'redeem', en: 'Redeem & Offers', hi: 'रिडीम व ऑफ़र्स' },
  { id: 'refer', en: 'Refer & History', hi: 'रेफ़रल व हिस्ट्री' },
];

const INITIAL_EARN_RULES = [
  { id: 'daily', titleEn: 'Daily Meaningful Activity', titleHi: 'दैनिक एक्टिविटी', pts: 5, cap: 'Max 5 SP/day', done: true },
  { id: 'quick_resp', titleEn: 'Quick Response (<15 min)', titleHi: 'त्वरित जवाब (<15 मिनट)', pts: 5, cap: 'Max 10 SP/day', done: false },
  { id: 'quality_post', titleEn: 'Quality Business Post', titleHi: 'क्वालिटी बिज़नेस पोस्ट', pts: 10, cap: 'Max 15 SP/day', done: false },
  { id: 'profile_verify', titleEn: 'Verified Profile Completion', titleHi: 'वेरिफ़ाइड प्रोफ़ाइल', pts: 50, cap: 'One-time', done: false },
];

export default function RewardsHomeScreen({
  profile = null,
  logoSource = null,
  card = null,
  balance = { available: 0, earned: 0, redeemed: 0, pending: 0 },
  offers = [],
  ledgerHistory = [],
  onClaimActivity,
  onRedeemAdCredit,
  onOpenWallet,
  isDark = true,
  palette = null,
  themeColors = null,
  appLanguage = 'English',
  fontScale = 1,
}) {
  const isHi = appLanguage === 'हिन्दी';
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((n) => Math.round(n * scale), [scale]);

  const T = useMemo(() => {
    const base = palette || themeColors || {};
    return {
      bg: base.bg || (isDark ? '#0D171B' : '#E5E8EC'),
      card: base.card || base.surface || (isDark ? '#172329' : '#F8FAFC'),
      pill: base.pill || (isDark ? '#203038' : '#E2E8F0'),
      border: base.border || (isDark ? '#2D414B' : '#CBD5E1'),
      text: base.text || (isDark ? '#F1F5F6' : '#0F172A'),
      sub: base.sub || base.subtext || (isDark ? '#A7B4B8' : '#475569'),
      accent: base.accent || '#17A99B',
      accentSoft: base.accentSoft || 'rgba(23, 169, 155, 0.16)',
      gold: base.gold || base.amber || '#E6B65C',
      btnText: base.button?.primaryText || '#071716',
    };
  }, [palette, themeColors, isDark]);

  const [activeSection, setActiveSection] = useState('overview');
  const [offerFilter, setOfferFilter] = useState('ALL'); // ALL | INTERNAL_CREDIT | PARTNER_PROMO | AFFILIATE_DEAL
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [claimingId, setClaimingId] = useState(null);

  const businessName =
    profile?.business?.companyName || profile?.company || 'UA EXIM Overseas';
  const planTier = (profile?.subscription?.plan || 'free').toUpperCase();

  const loyaltyTier = useMemo(() => {
    const earned = Number(balance?.earned || 0);
    if (earned >= 5000) return isHi ? 'एलीट (Elite)' : 'Elite';
    if (earned >= 1500) return isHi ? 'प्रेफ़र्ड (Preferred)' : 'Preferred';
    if (earned >= 300) return isHi ? 'एक्टिव (Active)' : 'Active';
    return isHi ? 'स्टार्टर (Starter)' : 'Starter';
  }, [balance?.earned, isHi]);

  const filteredOffers = useMemo(() => {
    const list = Array.isArray(offers) ? offers : [];
    if (offerFilter === 'ALL') return list;
    return list.filter((o) => o?.source_type === offerFilter);
  }, [offers, offerFilter]);

  const referralCode = useMemo(() => {
    const clean = String(businessName || 'TSU')
      .replace(/[^A-Za-z0-9]/g, '')
      .toUpperCase()
      .slice(0, 6);
    return `TSU-${clean || 'MEMBER'}-26`;
  }, [businessName]);

  const handleShareReferral = useCallback(() => {
    Share.share({
      message: isHi
        ? `Trade SETUU पर जुड़ें और रेफ़रल कोड ${referralCode} का उपयोग करें (योग्य एक्टिविटी पर Gold Coins रिवॉर्ड)।`
        : `Join Trade SETUU with referral code ${referralCode} to earn Gold Coins on eligible activity.`,
    }).catch(() => {});
  }, [isHi, referralCode]);

  const handleClaimRule = useCallback(
    async (rule) => {
      if (typeof onClaimActivity !== 'function') {
        Alert.alert(isHi ? 'जानकारी' : 'Info', isHi ? 'क्लेम हैंडलर तैयार नहीं है।' : 'Claim handler not wired.');
        return;
      }
      setClaimingId(rule.id);
      try {
        await onClaimActivity({
          source_event_id: `${rule.id}_${new Date().toISOString().slice(0, 10)}`,
          source_module: 'rewards_home',
          points: rule.pts,
          meta: { rule_id: rule.id },
        });
      } finally {
        setClaimingId(null);
      }
    },
    [onClaimActivity, isHi]
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: T.bg }}
      contentContainerStyle={styles.body}
      showsVerticalScrollIndicator={false}
    >
      {/* Metallic Gold Debit-Style Membership Card */}
      <DigitalMembershipCard
        logoSource={logoSource}
        businessName={businessName}
        cardNumber={card?.card_number}
        status={card?.status || 'ACTIVE'}
        goldCoins={balance?.available || 0}
        onPressQr={() => setQrModalOpen(true)}
        isDark={isDark}
      />

      {/* Compact Metrics Strip */}
      <View style={[styles.metricsRow, { backgroundColor: T.card, borderColor: T.border }]}>
        <View style={styles.metricCell}>
          <Text style={{ color: T.sub, fontSize: fs(10) }}>{isHi ? 'उपलब्ध SP' : 'Available'}</Text>
          <Text style={{ color: T.gold, fontSize: fs(14), fontWeight: '900' }}>
            {Number(balance?.available || 0).toLocaleString()}
          </Text>
        </View>
        <View style={styles.metricCell}>
          <Text style={{ color: T.sub, fontSize: fs(10) }}>{isHi ? 'लॉयल्टी' : 'Loyalty'}</Text>
          <Text style={{ color: T.accent, fontSize: fs(13), fontWeight: '900' }}>{loyaltyTier}</Text>
        </View>
        <View style={styles.metricCell}>
          <Text style={{ color: T.sub, fontSize: fs(10) }}>{isHi ? 'प्लान' : 'Plan Access'}</Text>
          <Text style={{ color: T.text, fontSize: fs(13), fontWeight: '900' }}>{planTier}</Text>
        </View>
      </View>

      {/* Section Switcher */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
        {SECTIONS.map((s) => {
          const active = activeSection === s.id;
          return (
            <TouchableOpacity
              key={s.id}
              onPress={() => setActiveSection(s.id)}
              style={[
                styles.tabChip,
                {
                  backgroundColor: active ? T.accent : T.card,
                  borderColor: active ? T.accent : T.border,
                },
              ]}
            >
              <Text style={{ color: active ? T.btnText : T.text, fontSize: fs(12), fontWeight: '800' }}>
                {isHi ? s.hi : s.en}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {activeSection === 'overview' && (
        <View style={{ gap: 10 }}>
          <View style={[styles.box, { backgroundColor: T.card, borderColor: T.border }]}>
            <Text style={{ color: T.text, fontSize: fs(14), fontWeight: '900' }}>
              {isHi ? 'SP बैलेंस ब्रेकअप (Rewards Ledger)' : 'SP Balance Breakdown (Rewards Ledger)'}
            </Text>
            <Text style={{ color: T.sub, fontSize: fs(12), marginTop: 6 }}>
              {`${isHi ? 'कुल अर्जित' : 'Total Earned'}: ${balance?.earned || 0} SP  •  ${
                isHi ? 'रिडीम' : 'Redeemed'
              }: ${balance?.redeemed || 0} SP  •  ${isHi ? 'पेंडिंग' : 'Pending'}: ${balance?.pending || 0} SP`}
            </Text>
            {typeof onOpenWallet === 'function' ? (
              <TouchableOpacity
                onPress={onOpenWallet}
                style={[styles.secondaryBtn, { backgroundColor: T.pill, borderColor: T.border, marginTop: 10 }]}
              >
                <Text style={{ color: T.text, fontSize: fs(12), fontWeight: '800' }}>
                  {isHi ? 'Wallet क्रेडिट्स व लेज़र देखें ›' : 'Open Wallet Credits & Ledger ›'}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      )}

      {activeSection === 'earn' && (
        <View style={{ gap: 9 }}>
          {INITIAL_EARN_RULES.map((rule) => (
            <View key={rule.id} style={[styles.box, { backgroundColor: T.card, borderColor: T.border }]}>
              <View style={styles.rowBetween}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: T.text, fontSize: fs(13.5), fontWeight: '800' }}>
                    {isHi ? rule.titleHi : rule.titleEn}
                  </Text>
                  <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 2 }}>{rule.cap}</Text>
                </View>
                <TouchableOpacity
                  disabled={claimingId === rule.id}
                  onPress={() => handleClaimRule(rule)}
                  style={[styles.primaryBtn, { backgroundColor: T.accent }]}
                >
                  <Text style={{ color: T.btnText, fontSize: fs(11.5), fontWeight: '900' }}>
                    {claimingId === rule.id ? '...' : `+${rule.pts} SP`}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>
      )}

      {activeSection === 'redeem' && (
        <View style={{ gap: 9 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
            {[
              { id: 'ALL', lbl: isHi ? 'सभी' : 'All' },
              { id: 'INTERNAL_CREDIT', lbl: 'Ad Credits' },
              { id: 'PARTNER_PROMO', lbl: isHi ? 'पार्टनर प्रोमो' : 'Partner Promo' },
              { id: 'AFFILIATE_DEAL', lbl: isHi ? 'अफ़िलिएट डील्स' : 'Affiliate Deals' },
            ].map((f) => {
              const active = offerFilter === f.id;
              return (
                <TouchableOpacity
                  key={f.id}
                  onPress={() => setOfferFilter(f.id)}
                  style={[
                    styles.tabChip,
                    { backgroundColor: active ? T.gold : T.card, borderColor: active ? T.gold : T.border },
                  ]}
                >
                  <Text style={{ color: active ? '#0D171B' : T.text, fontSize: fs(11), fontWeight: '800' }}>
                    {f.lbl}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* First-party Ad Credit benchmark (1,000 SP = ₹100) */}
          <View style={[styles.box, { backgroundColor: T.card, borderColor: T.gold }]}>
            <View style={styles.rowBetween}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: T.gold, fontSize: fs(10), fontWeight: '900' }}>INTERNAL_CREDIT</Text>
                <Text style={{ color: T.text, fontSize: fs(13.5), fontWeight: '900', marginTop: 2 }}>
                  {isHi ? 'Ad Credit — 1,000 SP = ₹100' : 'Ad Credit — 1,000 SP = ₹100'}
                </Text>
                <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 2 }}>
                  {isHi ? 'Wallet प्रमोशनल लेज़र में जुड़ता है' : 'Credits Wallet promotional ledger separately'}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() =>
                  typeof onRedeemAdCredit === 'function'
                    ? onRedeemAdCredit(1000)
                    : Alert.alert('Beta', 'Ad credit redemption will connect to backend.')
                }
                style={[styles.primaryBtn, { backgroundColor: T.gold }]}
              >
                <Text style={{ color: '#0D171B', fontSize: fs(11.5), fontWeight: '900' }}>
                  {isHi ? 'रिडीम' : 'Redeem'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {filteredOffers.length === 0 ? (
            <View style={[styles.box, { backgroundColor: T.card, borderColor: T.border }]}>
              <Text style={{ color: T.sub, fontSize: fs(12) }}>
                {isHi
                  ? 'अभी कोई लाइव पार्टनर/अफ़िलिएट ऑफ़र सक्रिय नहीं है (अनुमोदन के बाद यहाँ दिखेगा)।'
                  : 'No live partner or affiliate offers active yet (approved partners appear here).'}
              </Text>
            </View>
          ) : (
            filteredOffers.map((off) => (
              <View key={off.id} style={[styles.box, { backgroundColor: T.card, borderColor: T.border }]}>
                <Text style={{ color: T.accent, fontSize: fs(10), fontWeight: '800' }}>
                  {`${off.source_type}${off.is_demo ? ' • DEMO' : ''}`}
                </Text>
                <Text style={{ color: T.text, fontSize: fs(13.5), fontWeight: '800', marginTop: 2 }}>
                  {off.title}
                </Text>
                <Text style={{ color: T.sub, fontSize: fs(11.5), marginTop: 2 }}>{off.benefit_label}</Text>
              </View>
            ))
          )}
        </View>
      )}

      {activeSection === 'refer' && (
        <View style={{ gap: 10 }}>
          <View style={[styles.box, { backgroundColor: T.card, borderColor: T.border }]}>
            <Text style={{ color: T.text, fontSize: fs(14), fontWeight: '900' }}>
              {isHi ? 'रेफ़र और कमाएँ' : 'Refer & Earn'}
            </Text>
            <Text style={{ color: T.gold, fontSize: fs(15), fontWeight: '900', marginTop: 6 }}>
              {referralCode}
            </Text>
            <TouchableOpacity
              onPress={handleShareReferral}
              style={[styles.primaryBtn, { backgroundColor: T.accent, marginTop: 10, alignSelf: 'flex-start' }]}
            >
              <Text style={{ color: T.btnText, fontSize: fs(12), fontWeight: '900' }}>
                {isHi ? 'कोड शेयर करें' : 'Share Code'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.box, { backgroundColor: T.card, borderColor: T.border }]}>
            <Text style={{ color: T.text, fontSize: fs(13.5), fontWeight: '900', marginBottom: 6 }}>
              {isHi ? 'रिवॉर्ड लेज़र हिस्ट्री' : 'Reward Ledger History'}
            </Text>
            {(ledgerHistory || []).length === 0 ? (
              <Text style={{ color: T.sub, fontSize: fs(12) }}>
                {isHi ? 'अभी कोई लेज़र एंट्री नहीं है।' : 'No ledger entries recorded yet.'}
              </Text>
            ) : (
              ledgerHistory.slice(0, 10).map((row, i) => (
                <Text key={row.id || i} style={{ color: T.sub, fontSize: fs(11.5), marginBottom: 4 }}>
                  {`${row.entry_type} • ${row.points_delta > 0 ? '+' : ''}${row.points_delta} SP • ${row.status}`}
                </Text>
              ))
            )}
          </View>
        </View>
      )}

      {/* QR Verification Modal (No PII / No Wallet Balance) */}
      <Modal visible={qrModalOpen} transparent animationType="fade" onRequestClose={() => setQrModalOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.box, { backgroundColor: T.card, borderColor: T.gold, padding: 18 }]}>
            <Text style={{ color: T.gold, fontSize: fs(11), fontWeight: '900' }}>
              {isHi ? 'सदस्यता सत्यापन' : 'MEMBERSHIP VERIFICATION'}
            </Text>
            <Text style={{ color: T.text, fontSize: fs(16), fontWeight: '900', marginTop: 4 }}>
              {card?.card_number || 'PENDING-ISSUE'}
            </Text>
            <Text style={{ color: T.sub, fontSize: fs(11.5), marginTop: 6 }}>
              {isHi
                ? 'केवल सदस्यता सत्यापन के लिए • भुगतान या ट्रांसफ़र अधिकृत नहीं।'
                : 'Verification token only • Does not authorise payments or transfers.'}
            </Text>
            <TouchableOpacity
              onPress={() => setQrModalOpen(false)}
              style={[styles.primaryBtn, { backgroundColor: T.accent, marginTop: 14, alignItems: 'center' }]}
            >
              <Text style={{ color: T.btnText, fontSize: fs(12.5), fontWeight: '900' }}>
                {isHi ? 'बंद करें' : 'Close'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { padding: 14, paddingBottom: 110, gap: 12 },
  metricsRow: { flexDirection: 'row', borderRadius: 14, borderWidth: 1, paddingVertical: 10 },
  metricCell: { flex: 1, alignItems: 'center', gap: 2 },
  tabsRow: { gap: 8 },
  tabChip: { paddingHorizontal: 13, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  box: { borderRadius: 14, borderWidth: 1, padding: 13 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  primaryBtn: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 10 },
  secondaryBtn: { paddingHorizontal: 12, paddingVertical: 9, borderRadius: 10, borderWidth: 1, alignItems: 'center' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.82)', justifyContent: 'center', padding: 18 },
});
