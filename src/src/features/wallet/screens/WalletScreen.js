/**
 * Trade SETUU — Wallet, Rewards & Platform Credits Screen (v2.1)
 * File: src/src/features/wallet/screens/WalletScreen.js
 *
 * Module: Account & Benefits
 * Features:
 * - Reference-aligned dark teal & amber wallet dashboard + Wallet Activity detail view
 * - Native Digital Membership Card section (reuses existing card container & theme; no duplicate ledger)
 * - Promotional Platform Credits vs. Escrow separation
 * - First Login Surprise Box modal (idempotent claim)
 * - Completed Logistics Order (₹25/MT in IN) simulator & Beta payment gateway lock notice
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Alert,
  TextInput,
} from 'react-native';
import {
  DEFAULT_GATEWAY_CONFIG,
  resolveRegionConfig,
} from '../config/walletConfig';
import {
  buildWelcomeRewardOffer,
  claimWelcomeRewardIdempotent,
  recordCompletedLogisticsOrderCharge,
  deriveWalletBalances,
  checkPaymentGatewayLock,
} from '../services/walletService';

const INITIAL_TRANSACTIONS = [
  {
    id: 'tx_seed_1',
    refCode: 'TS-CR-20261201-101',
    title: 'Welcome Promotional Credit',
    subtitle: '01 Dec 2026, 10:15 AM IST',
    merchantService: 'Trade SETUU – Welcome Reward',
    paymentMethod: 'Promotional Credit Ledger',
    category: 'rewards',
    direction: 'credit',
    amount: 500,
    currency: 'INR',
    status: 'Credited',
    environment: 'BETA',
  },
  {
    id: 'tx_seed_2',
    refCode: 'TS-AD-20261204-204',
    title: 'Ads campaign charge',
    subtitle: '04 Dec 2026, 04:12 PM IST',
    merchantService: 'Trade SETUU – Ads & Campaign Manager',
    paymentMethod: 'Promotional Credits',
    category: 'advertising',
    direction: 'debit',
    amount: 120,
    currency: 'INR',
    status: 'Paid',
    environment: 'BETA',
  },
];

function buildCardNumber(seedText = 'UA EXIM Overseas') {
  const src = String(seedText || 'TSU');
  let h = 2166136261;
  for (let i = 0; i < src.length; i += 1) {
    h ^= src.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const hex = (h >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `TSU-${hex.slice(0, 4)}-${hex.slice(4, 8)}-2026`;
}

export default function WalletScreen({
  profile = null,
  membershipCard = null,
  goldCoinsBalance = 0,
  onOpenRewards,
  onOpenEscrow,
  onOpenHelp,
  isDark = true,
  themeColors = null,
  palette = null,
  appLanguage = 'English',
  fontScale = 1,
}) {
  const isHi = appLanguage === 'हिन्दी';
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);

  const activeTheme = palette || themeColors || {};

  // Reference-inspired dark teal & amber palette with light mode support
  const T = useMemo(() => {
    if (isDark) {
      return {
        bg: activeTheme.bg || '#07171C',
        card: '#0C232B',
        cardAlt: '#091B22',
        pill: '#122E38',
        border: 'rgba(45, 212, 191, 0.22)',
        text: activeTheme.text || '#F1F5F9',
        sub: activeTheme.sub || activeTheme.subtext || '#94A3B8',
        teal: '#14B8A6',
        tealBright: '#2DD4BF',
        tealSoft: 'rgba(20, 184, 166, 0.16)',
        amber: '#F59E0B',
        amberSoft: 'rgba(245, 158, 11, 0.14)',
        amberBorder: 'rgba(245, 158, 11, 0.55)',
        greenBg: 'rgba(22, 163, 74, 0.22)',
        greenTxt: '#4ADE80',
        btnText: '#041215',
      };
    }
    return {
      bg: activeTheme.bg || '#E5E8EC',
      card: '#F8FAFC',
      cardAlt: '#EEF2F6',
      pill: '#E2E8F0',
      border: '#CBD5E1',
      text: '#0F172A',
      sub: '#475569',
      teal: '#0D9488',
      tealBright: '#0F766E',
      tealSoft: 'rgba(13, 148, 136, 0.12)',
      amber: '#D97706',
      amberSoft: 'rgba(217, 119, 6, 0.12)',
      amberBorder: 'rgba(217, 119, 6, 0.5)',
      greenBg: 'rgba(22, 163, 74, 0.14)',
      greenTxt: '#15803D',
      btnText: '#FFFFFF',
    };
  }, [isDark, activeTheme]);

  const businessName =
    profile?.business?.companyName || profile?.company || 'UA EXIM Overseas';
  const countryCode = profile?.business?.countryCode || 'IN';
  const businessCategory = profile?.business?.businessType || 'Exporter';
  const regionCfg = useMemo(() => resolveRegionConfig(countryCode), [countryCode]);
  const gatewayLock = useMemo(() => checkPaymentGatewayLock(DEFAULT_GATEWAY_CONFIG), []);

  const cardInfo = useMemo(
    () => ({
      cardNumber: membershipCard?.cardNumber || buildCardNumber(`${businessName}:${countryCode}`),
      status: membershipCard?.status || 'ACTIVE',
      tokenRef: membershipCard?.tokenRef || 'VERIFIED-TOKEN-ACTIVE',
      coins: Number(membershipCard?.availableCoins ?? goldCoinsBalance ?? 0),
    }),
    [membershipCard, businessName, countryCode, goldCoinsBalance]
  );

  const [walletState, setWalletState] = useState(() => ({
    welcomeClaimed: false,
    claimedKeys: [],
    processedEvents: [],
    ledger: INITIAL_TRANSACTIONS,
  }));

  const [viewMode, setViewMode] = useState('dashboard'); // 'dashboard' | 'activity'
  const [activityFilter, setActivityFilter] = useState('all'); // 'all' | 'payments' | 'refunds' | 'credits'
  const [selectedTxId, setSelectedTxId] = useState(INITIAL_TRANSACTIONS[0].id);

  // Membership QR Verify Modal (no PII or wallet balance in QR)
  const [cardQrOpen, setCardQrOpen] = useState(false);

  // Surprise Box Modal
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const [boxOpened, setBoxOpened] = useState(false);

  // Completed Logistics Order Test Modal (₹25/MT in IN)
  const [logisticsSimOpen, setLogisticsSimOpen] = useState(false);
  const [simOrderId, setSimOrderId] = useState('ORD-LOG-301');
  const [simMt, setSimMt] = useState('30');

  const balances = useMemo(
    () => deriveWalletBalances(walletState.ledger),
    [walletState.ledger]
  );

  const activeCurrency = regionCfg.currency || 'INR';
  const promoBalance = balances.promotionalCreditsByCurrency[activeCurrency] ?? 0;

  const welcomeOffer = useMemo(
    () =>
      buildWelcomeRewardOffer({
        countryCode,
        businessCategory,
      }),
    [countryCode, businessCategory]
  );

  const filteredActivityList = useMemo(() => {
    const list = Array.isArray(walletState.ledger) ? walletState.ledger : [];
    if (activityFilter === 'all') return list;
    if (activityFilter === 'credits') {
      return list.filter((t) => t.direction === 'credit' && t.category !== 'refunds');
    }
    if (activityFilter === 'refunds') {
      return list.filter((t) => t.category === 'refunds' || String(t.status).toLowerCase().includes('refund'));
    }
    if (activityFilter === 'payments') {
      return list.filter((t) => t.direction === 'debit');
    }
    return list;
  }, [walletState.ledger, activityFilter]);

  const selectedTx = useMemo(() => {
    const found = (walletState.ledger || []).find((t) => t.id === selectedTxId);
    return found || filteredActivityList[0] || walletState.ledger[0] || null;
  }, [walletState.ledger, selectedTxId, filteredActivityList]);

  const showBetaLockedAlert = useCallback(() => {
    Alert.alert(
      isHi ? 'पेमेंट सेवाएँ — Beta में लॉक' : 'Payment Services — Locked in Beta',
      isHi ? gatewayLock.noticeHi : gatewayLock.noticeEn
    );
  }, [isHi, gatewayLock]);

  const handleClaimSurpriseReward = useCallback(() => {
    setBoxOpened(true);
    const key = `first_login_${businessName}_${countryCode}_${businessCategory}`;
    const res = claimWelcomeRewardIdempotent({
      state: walletState,
      idempotencyKey: key,
      countryCode,
      businessCategory,
    });

    if (res.alreadyClaimed) {
      Alert.alert(
        isHi ? 'पहले ही क्लेम किया जा चुका है' : 'Already Claimed',
        isHi
          ? 'यह वेलकम रिवॉर्ड पहले ही आपके वॉलेट क्रेडिट लेज़र में जोड़ा जा चुका है।'
          : 'This welcome reward has already been credited to your promotional ledger.'
      );
      return;
    }

    setWalletState(res.nextState);
    if (res.claimedEntry?.id) {
      setSelectedTxId(res.claimedEntry.id);
    }
  }, [businessName, countryCode, businessCategory, walletState, isHi]);

  const handleSimulateCompletedLogistics = useCallback(() => {
    const mtNum = Number(simMt || 0);
    const res = recordCompletedLogisticsOrderCharge({
      state: walletState,
      orderId: simOrderId.trim() || `ORD-${Date.now()}`,
      completionEventId: `EVT-${simOrderId.trim()}-${mtNum}`,
      completedMt: mtNum,
      orderStatus: 'Completed',
      countryCode,
    });

    if (!res.charged) {
      Alert.alert(
        isHi ? 'चार्ज लागू नहीं हुआ' : 'Charge Not Applied',
        res.reason
      );
      return;
    }

    setWalletState(res.nextState);
    if (res.entry?.id) {
      setSelectedTxId(res.entry.id);
    }
    setLogisticsSimOpen(false);
    Alert.alert(
      isHi ? 'लॉजिस्टिक्स शुल्क दर्ज' : 'Logistics Usage Recorded',
      `${res.currency} ${res.feeAmount} recorded on completed order.`
    );
  }, [simMt, simOrderId, walletState, countryCode, isHi]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: T.bg }}
      contentContainerStyle={styles.scrollBody}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Compliance / Partner Strip */}
      <View style={[styles.infoBanner, { backgroundColor: T.card, borderColor: T.border }]}>
        <Text style={{ color: T.tealBright, fontSize: fs(13), fontWeight: '900' }}>🛡</Text>
        <Text style={{ color: T.text, fontSize: fs(11), fontWeight: '600', flex: 1 }}>
          {isHi
            ? 'पेमेंट सेवाएँ विनियमित बैंकिंग/पेमेंट पार्टनर्स के माध्यम से • Beta में वास्तविक पेमेंट बंद'
            : 'Payment services provided by regulated banking/payment partners • Real payments locked in Beta'}
        </Text>
        {typeof onOpenHelp === 'function' ? (
          <TouchableOpacity onPress={onOpenHelp}>
            <Text style={{ color: T.sub, fontSize: fs(12), fontWeight: '800' }}>ⓘ</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Native Digital Membership Card Section (Reuses Wallet container & theme; Rewards owns SP) */}
      <View style={[styles.membershipSection, { backgroundColor: T.cardAlt, borderColor: T.amberBorder }]}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={{ color: T.amber, fontSize: fs(9.5), fontWeight: '900', letterSpacing: 0.7 }}>
              GLOBAL TRADE OS • GOLD REWARDS
            </Text>
            <Text style={{ color: T.text, fontSize: fs(14), fontWeight: '900', marginTop: 2 }}>
              {businessName}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: T.tealSoft }]}>
            <Text style={{ color: T.tealBright, fontSize: fs(10), fontWeight: '800' }}>
              {cardInfo.status}
            </Text>
          </View>
        </View>

        <View style={styles.membershipMetaRow}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: T.sub, fontSize: fs(9.5), fontWeight: '700' }}>
              {isHi ? 'कार्ड नंबर' : 'CARD NUMBER'}
            </Text>
            <Text style={{ color: T.text, fontSize: fs(12.5), fontWeight: '800', marginTop: 1 }}>
              {cardInfo.cardNumber}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ color: T.sub, fontSize: fs(9.5), fontWeight: '700' }}>
              {isHi ? 'गोल्ड कॉइन्स (SP)' : 'GOLD COINS (SP)'}
            </Text>
            <Text style={{ color: T.amber, fontSize: fs(13), fontWeight: '900', marginTop: 1 }}>
              {`${cardInfo.coins} SP`}
            </Text>
          </View>
        </View>

        <View style={styles.membershipActionsRow}>
          <TouchableOpacity
            onPress={() => setCardQrOpen(true)}
            style={[styles.membershipBtn, { backgroundColor: T.pill, borderColor: T.border }]}
          >
            <Text style={{ color: T.text, fontSize: fs(11), fontWeight: '800' }}>
              {isHi ? '▦ सदस्यता QR' : '▦ Membership QR'}
            </Text>
          </TouchableOpacity>
          {typeof onOpenRewards === 'function' ? (
            <TouchableOpacity
              onPress={onOpenRewards}
              style={[styles.membershipBtn, { backgroundColor: T.tealSoft, borderColor: T.teal }]}
            >
              <Text style={{ color: T.tealBright, fontSize: fs(11), fontWeight: '800' }}>
                {isHi ? 'रिवॉर्ड्स देखें ›' : 'Open Rewards ›'}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {viewMode === 'dashboard' ? (
        <>
          {/* 1. Primary Balance Cards (Available Platform Credits + Payment Activity) */}
          <View style={styles.twoColRow}>
            <View style={[styles.metricCard, { backgroundColor: T.card, borderColor: T.border, flex: 1.15 }]}>
              <View style={styles.rowBetween}>
                <Text style={{ color: T.sub, fontSize: fs(11), fontWeight: '700' }}>
                  {isHi ? 'उपलब्ध प्लेटफॉर्म क्रेडिट्स' : 'Available Platform Credits'}
                </Text>
                <Text style={{ color: T.sub, fontSize: fs(11) }}>ⓘ</Text>
              </View>
              <Text style={{ color: T.tealBright, fontSize: fs(18), fontWeight: '900', marginTop: 6 }}>
                {`${activeCurrency} ${promoBalance.toFixed(2)}`}
              </Text>
              <Text style={{ color: T.sub, fontSize: fs(9.5), marginTop: 3 }}>
                {isHi ? 'प्रमोशनल क्रेडिट (नकद निकासी नहीं)' : 'Promotional Credits • Not Cash'}
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => setViewMode('activity')}
              activeOpacity={0.85}
              style={[styles.metricCard, { backgroundColor: T.card, borderColor: T.border, flex: 1 }]}
            >
              <View style={styles.rowBetween}>
                <Text style={{ color: T.sub, fontSize: fs(11), fontWeight: '700' }}>
                  {isHi ? 'क्रेडिट उपयोग' : 'Credit Usage'}
                </Text>
                <Text style={{ color: T.sub, fontSize: fs(12) }}>›</Text>
              </View>
              <Text style={{ color: T.amber, fontSize: fs(10), fontWeight: '700', marginTop: 2 }}>
                {isHi ? 'लेज़र के अनुसार' : 'From Ledger'}
              </Text>
              <Text style={{ color: T.text, fontSize: fs(17), fontWeight: '900', marginTop: 3 }}>
                {`${activeCurrency} ${balances.totalCreditsUsed.toFixed(2)}`}
              </Text>
            </TouchableOpacity>
          </View>

          {/* 2. Quick Action Tiles (Surprise Box, Logistics ₹25/MT, Transaction History) */}
          <View style={styles.threeColRow}>
            <TouchableOpacity
              onPress={() => {
                setBoxOpened(walletState.welcomeClaimed);
                setSurpriseOpen(true);
              }}
              style={[styles.tileCard, { backgroundColor: T.card, borderColor: T.border }]}
            >
              <Text style={{ color: T.tealBright, fontSize: fs(18), fontWeight: '900' }}>🎁</Text>
              <Text style={[styles.tileTitle, { color: T.text, fontSize: fs(11) }]}>
                {walletState.welcomeClaimed
                  ? isHi
                    ? 'वेलकम रिवॉर्ड क्लेमड'
                    : 'Welcome Claimed'
                  : isHi
                  ? 'सरप्राइज़ रिवॉर्ड क्लेम'
                  : 'Claim Surprise Reward'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setLogisticsSimOpen(true)}
              style={[styles.tileCard, { backgroundColor: T.card, borderColor: T.border }]}
            >
              <Text style={{ color: T.tealBright, fontSize: fs(18), fontWeight: '900' }}>🚚</Text>
              <Text style={[styles.tileTitle, { color: T.text, fontSize: fs(11) }]}>
                {isHi ? 'लॉजिस्टिक्स (₹25/MT)' : 'Logistics (₹25/MT)'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setViewMode('activity')}
              style={[styles.tileCard, { backgroundColor: T.card, borderColor: T.border }]}
            >
              <Text style={{ color: T.tealBright, fontSize: fs(18), fontWeight: '900' }}>🕒</Text>
              <Text style={[styles.tileTitle, { color: T.text, fontSize: fs(11) }]}>
                {isHi ? 'लेज़र व एक्टिविटी' : 'Wallet Activity'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* 3. Account Summary Breakdown */}
          <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
            <Text style={[styles.sectionHeading, { color: T.text, fontSize: fs(14) }]}>
              {isHi ? 'क्रेडिट व चार्ज समरी' : 'Credit & Usage Summary'}
            </Text>

            {[
              {
                icon: '📣',
                title: isHi ? 'विज्ञापन व कैंपेन (Ads/PPC)' : 'Ads & Campaigns',
                val: `${activeCurrency} ${balances.totalAdvertisingCharges.toFixed(2)}`,
                onPress: () => setViewMode('activity'),
              },
              {
                icon: '📦',
                title: isHi ? 'लॉजिस्टिक्स यूसेज शुल्क (Completed Order)' : 'Logistics Usage Fees',
                val: `${activeCurrency} ${balances.totalLogisticsCharges.toFixed(2)}`,
                onPress: () => setLogisticsSimOpen(true),
              },
              {
                icon: '🔒',
                title: isHi ? 'पेमेंट गेटवे (Beta में लॉक)' : 'Payment Gateway (Beta Lock)',
                val: isHi ? 'लॉक' : 'Locked',
                onPress: showBetaLockedAlert,
              },
            ].map((row, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={row.onPress}
                style={[styles.summaryRow, { backgroundColor: T.cardAlt, borderColor: T.border }]}
              >
                <Text style={{ fontSize: fs(15) }}>{row.icon}</Text>
                <Text style={{ color: T.text, fontSize: fs(12.5), fontWeight: '700', flex: 1 }}>
                  {row.title}
                </Text>
                <Text style={{ color: T.text, fontSize: fs(12.5), fontWeight: '900' }}>{row.val}</Text>
                <Text style={{ color: T.sub, fontSize: fs(14) }}>›</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* 4. Escrow & Settlements Separate Card */}
          <TouchableOpacity
            onPress={() => {
              if (typeof onOpenEscrow === 'function') onOpenEscrow();
              else showBetaLockedAlert();
            }}
            activeOpacity={0.85}
            style={[styles.escrowCard, { backgroundColor: T.card, borderColor: T.amberBorder }]}
          >
            <Text style={{ fontSize: fs(20) }}>🤝</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ color: T.text, fontSize: fs(13.5), fontWeight: '900' }}>
                {isHi ? 'एस्क्रो और सेटलमेंट्स' : 'Escrow & Settlements'}
              </Text>
              <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 1 }}>
                {isHi ? 'विनियमित पार्टनर द्वारा अलग से संचालित' : 'Managed separately via regulated partner'}
              </Text>
            </View>
            <Text style={{ color: T.sub, fontSize: fs(16) }}>›</Text>
          </TouchableOpacity>

          {/* 5. Recent Ledger Entries */}
          <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
            <View style={styles.rowBetween}>
              <Text style={[styles.sectionHeading, { color: T.text, fontSize: fs(14) }]}>
                {isHi ? 'हाल के लेज़र रिकॉर्ड' : 'Recent Ledger Entries'}
              </Text>
              <TouchableOpacity onPress={() => setViewMode('activity')}>
                <Text style={{ color: T.tealBright, fontSize: fs(11.5), fontWeight: '800' }}>
                  {isHi ? 'सभी देखें ›' : 'View All ›'}
                </Text>
              </TouchableOpacity>
            </View>

            {(walletState.ledger || []).slice(0, 4).map((tx) => {
              const isCredit = tx.direction === 'credit';
              return (
                <TouchableOpacity
                  key={tx.id}
                  onPress={() => {
                    setSelectedTxId(tx.id);
                    setViewMode('activity');
                  }}
                  style={[styles.txRow, { backgroundColor: T.cardAlt, borderColor: T.border }]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: T.text, fontSize: fs(12.5), fontWeight: '800' }}>
                      {tx.title}
                    </Text>
                    <Text style={{ color: T.sub, fontSize: fs(10.5), marginTop: 1 }}>
                      {`${tx.subtitle || ''} • ${tx.environment || 'BETA'}`}
                    </Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: T.greenBg }]}>
                    <Text style={{ color: T.greenTxt, fontSize: fs(10), fontWeight: '800' }}>
                      {tx.status}
                    </Text>
                  </View>
                  <Text
                    style={{
                      color: isCredit ? T.greenTxt : T.text,
                      fontSize: fs(12.5),
                      fontWeight: '900',
                      marginLeft: 6,
                    }}
                  >
                    {`${isCredit ? '+' : '-'} ${tx.currency} ${Number(tx.amount || 0).toFixed(2)}`}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Bottom Isolation Note */}
          <View style={[styles.footerNote, { backgroundColor: T.card, borderColor: T.border }]}>
            <Text style={{ color: T.sub, fontSize: fs(11), fontWeight: '600' }}>
              {isHi
                ? 'ⓘ एस्क्रो फ़ंड प्लेटफॉर्म क्रेडिट्स का हिस्सा नहीं हैं। गोल्ड कॉइन्स रिवॉर्ड्स लेज़र में अलग से दर्ज होते हैं।'
                : 'ⓘ Escrow funds are not part of platform credits. Gold Coins stay in the Rewards ledger.'}
            </Text>
          </View>
        </>
      ) : (
        /* WALLET ACTIVITY & PAYMENT METHODS DETAIL VIEW */
        <View style={{ gap: 11 }}>
          <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
            <View style={styles.rowBetween}>
              <TouchableOpacity onPress={() => setViewMode('dashboard')}>
                <Text style={{ color: T.text, fontSize: fs(15), fontWeight: '900' }}>
                  {isHi ? '← वॉलेट एक्टिविटी' : '← Wallet Activity'}
                </Text>
              </TouchableOpacity>
              <Text style={{ color: T.amber, fontSize: fs(10.5), fontWeight: '800' }}>
                BETA LOCK
              </Text>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
              {[
                { id: 'all', lbl: isHi ? 'सभी' : 'All' },
                { id: 'credits', lbl: isHi ? 'क्रेडिट्स' : 'Credits' },
                { id: 'payments', lbl: isHi ? 'डेबिट/पेमेंट' : 'Debits' },
                { id: 'refunds', lbl: isHi ? 'रिफ़ंड' : 'Refunds' },
              ].map((f) => {
                const active = activityFilter === f.id;
                return (
                  <TouchableOpacity
                    key={f.id}
                    onPress={() => setActivityFilter(f.id)}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: active ? T.teal : T.pill,
                        borderColor: active ? T.teal : T.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? T.btnText : T.text,
                        fontSize: fs(11),
                        fontWeight: '800',
                      }}
                    >
                      {f.lbl}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {selectedTx ? (
              <View style={[styles.detailBox, { backgroundColor: T.cardAlt, borderColor: T.border }]}>
                <View style={styles.rowBetween}>
                  <Text style={{ color: T.text, fontSize: fs(14), fontWeight: '900' }}>
                    {selectedTx.title}
                  </Text>
                  <View style={[styles.statusBadge, { backgroundColor: T.greenBg }]}>
                    <Text style={{ color: T.greenTxt, fontSize: fs(10.5), fontWeight: '800' }}>
                      {selectedTx.status}
                    </Text>
                  </View>
                </View>
                <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 3 }}>
                  {`Ref: ${selectedTx.refCode || selectedTx.id}`}
                </Text>
                <Text style={{ color: T.text, fontSize: fs(12), marginTop: 8 }}>
                  {`Merchant / Module : ${selectedTx.merchantService || selectedTx.sourceModule}`}
                </Text>
                <Text style={{ color: T.text, fontSize: fs(12), marginTop: 4 }}>
                  {`Amount           : ${selectedTx.currency} ${Number(selectedTx.amount || 0).toFixed(2)}`}
                </Text>
                <Text style={{ color: T.text, fontSize: fs(12), marginTop: 4 }}>
                  {`Environment      : ${selectedTx.environment || 'BETA'} (Not Cash)`}
                </Text>
              </View>
            ) : null}
          </View>

          {/* Payment Methods (Locked in Beta) */}
          <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
            <Text style={[styles.sectionHeading, { color: T.text, fontSize: fs(13.5) }]}>
              {isHi ? 'पेमेंट माध्यम (Play Store लॉन्च के बाद उपलब्ध)' : 'Payment Methods (After Play Store Launch)'}
            </Text>
            <View style={styles.pmGrid}>
              {['UPI', 'Cards', 'Net Banking', 'International'].map((pm) => (
                <TouchableOpacity
                  key={pm}
                  onPress={showBetaLockedAlert}
                  style={[styles.pmBox, { backgroundColor: T.cardAlt, borderColor: T.border }]}
                >
                  <Text style={{ color: T.text, fontSize: fs(11.5), fontWeight: '800' }}>{pm}</Text>
                  <Text style={{ color: T.amber, fontSize: fs(9.5), fontWeight: '700', marginTop: 2 }}>
                    {isHi ? 'Beta में लॉक' : 'Locked in Beta'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={[styles.amberNoticeBox, { backgroundColor: T.amberSoft, borderColor: T.amberBorder }]}>
              <Text style={{ color: T.amber, fontSize: fs(11), fontWeight: '700', lineHeight: 16 }}>
                {isHi ? gatewayLock.noticeHi : gatewayLock.noticeEn}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Membership QR Verification Modal (No PII / No Wallet Balance) */}
      <Modal
        visible={cardQrOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setCardQrOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: T.card, borderColor: T.amberBorder }]}>
            <Text style={{ color: T.amber, fontSize: fs(10.5), fontWeight: '900' }}>
              {isHi ? 'सदस्यता सत्यापन QR' : 'MEMBERSHIP VERIFICATION QR'}
            </Text>
            <Text style={{ color: T.text, fontSize: fs(16), fontWeight: '900', marginTop: 2 }}>
              {cardInfo.cardNumber}
            </Text>
            <Text style={{ color: T.sub, fontSize: fs(11.5) }}>
              {`${isHi ? 'स्थिति' : 'Status'}: ${cardInfo.status} • ${cardInfo.tokenRef}`}
            </Text>
            <View style={[styles.revealBox, { backgroundColor: T.cardAlt, borderColor: T.border }]}>
              <Text style={{ color: T.tealBright, fontSize: fs(38), fontWeight: '900' }}>▦</Text>
              <Text style={{ color: T.sub, fontSize: fs(10.5), marginTop: 4, textAlign: 'center' }}>
                {isHi
                  ? 'भुगतान या ट्रांसफ़र अधिकृत नहीं • केवल सदस्यता सत्यापन'
                  : 'Does not authorise payments or transfers • Verification only'}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setCardQrOpen(false)}
              style={[styles.primaryModalBtn, { backgroundColor: T.teal }]}
            >
              <Text style={{ color: T.btnText, fontSize: fs(12), fontWeight: '900' }}>
                {isHi ? 'बंद करें' : 'Close'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* First Login Surprise Box Modal */}
      <Modal
        visible={surpriseOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSurpriseOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: T.card, borderColor: T.amberBorder }]}>
            <Text style={{ color: T.amber, fontSize: fs(11), fontWeight: '900' }}>
              {isHi ? 'प्रोमोशनल प्लेटफॉर्म क्रेडिट्स — नकद नहीं' : 'PROMOTIONAL PLATFORM CREDITS — NOT CASH'}
            </Text>
            <Text style={{ color: T.text, fontSize: fs(17), fontWeight: '900', marginTop: 4 }}>
              {isHi ? 'Trade SETUU में आपका स्वागत है!' : 'Welcome to Trade SETUU!'}
            </Text>
            <Text style={{ color: T.sub, fontSize: fs(12), marginTop: 2 }}>
              {isHi
                ? 'आपकी ग्लोबल ट्रेड यात्रा यहाँ से शुरू होती है।'
                : 'Your Global Trade Journey Starts Here.'}
            </Text>

            <View style={[styles.revealBox, { backgroundColor: T.cardAlt, borderColor: T.border }]}>
              <Text style={{ fontSize: fs(34) }}>{boxOpened ? '🎉' : '🎁'}</Text>
              <Text style={{ color: T.tealBright, fontSize: fs(20), fontWeight: '900', marginTop: 4 }}>
                {`${welcomeOffer.symbol}${welcomeOffer.amount}`}
              </Text>
              <Text style={{ color: T.text, fontSize: fs(11.5), fontWeight: '700', marginTop: 2 }}>
                {`${welcomeOffer.rewardType} • ${welcomeOffer.validityDays} Days Validity`}
              </Text>
            </View>

            <Text style={{ color: T.sub, fontSize: fs(10.5), lineHeight: 15 }}>
              {isHi
                ? 'नकद निकासी या ट्रांसफ़र संभव नहीं। केवल योग्य Trade SETUU सेवाओं के लिए लागू।'
                : 'Cannot be withdrawn or transferred as cash. Usable only for eligible Trade SETUU services.'}
            </Text>

            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                onPress={handleClaimSurpriseReward}
                style={[styles.primaryModalBtn, { backgroundColor: T.teal }]}
              >
                <Text style={{ color: T.btnText, fontSize: fs(12), fontWeight: '900' }}>
                  {boxOpened
                    ? isHi
                      ? 'क्रेडिट जोड़ा गया'
                      : 'Claimed'
                    : isHi
                    ? 'रिवॉर्ड क्लेम करें'
                    : 'CLAIM YOUR REWARD'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setSurpriseOpen(false)}
                style={[styles.secondaryModalBtn, { backgroundColor: T.pill, borderColor: T.border }]}
              >
                <Text style={{ color: T.text, fontSize: fs(12), fontWeight: '800' }}>
                  {isHi ? 'बंद करें' : 'Close'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Completed Logistics Order Charge Simulator (₹25/MT in IN) */}
      <Modal
        visible={logisticsSimOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setLogisticsSimOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: T.card, borderColor: T.border }]}>
            <Text style={{ color: T.text, fontSize: fs(15.5), fontWeight: '900' }}>
              {isHi ? 'लॉजिस्टिक्स पूर्ण ऑर्डर शुल्क (₹25/MT)' : 'Completed Logistics Order Fee (₹25/MT)'}
            </Text>
            <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 3 }}>
              {isHi
                ? 'शुल्क केवल ऑर्डर Completed होने पर और डुप्लीकेट सुरक्षा के साथ लागू होता है।'
                : 'Charged once only when order is Completed (idempotent).'}
            </Text>

            <TextInput
              value={simOrderId}
              onChangeText={setSimOrderId}
              placeholder="Order ID (e.g., ORD-LOG-301)"
              placeholderTextColor={T.sub}
              style={[styles.modalInp, { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
            />
            <TextInput
              value={simMt}
              onChangeText={setSimMt}
              keyboardType="numeric"
              placeholder="Completed MT (e.g., 30)"
              placeholderTextColor={T.sub}
              style={[styles.modalInp, { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
            />

            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                onPress={handleSimulateCompletedLogistics}
                style={[styles.primaryModalBtn, { backgroundColor: T.teal }]}
              >
                <Text style={{ color: T.btnText, fontSize: fs(12), fontWeight: '900' }}>
                  {isHi ? 'पूर्ण ऑर्डर चार्ज दर्ज करें' : 'Record Completed Fee'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setLogisticsSimOpen(false)}
                style={[styles.secondaryModalBtn, { backgroundColor: T.pill, borderColor: T.border }]}
              >
                <Text style={{ color: T.text, fontSize: fs(12), fontWeight: '800' }}>
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollBody: {
    padding: 13,
    paddingBottom: 110,
    gap: 11,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  membershipSection: {
    borderRadius: 14,
    borderWidth: 1.2,
    padding: 12,
    gap: 9,
  },
  membershipMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  membershipActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  membershipBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 9,
  },
  metricCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
  },
  threeColRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tileCard: {
    flex: 1,
    borderRadius: 13,
    borderWidth: 1,
    paddingVertical: 11,
    paddingHorizontal: 7,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  tileTitle: {
    fontWeight: '800',
    textAlign: 'center',
  },
  sectionCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  sectionHeading: {
    fontWeight: '800',
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    padding: 10,
    borderRadius: 11,
    borderWidth: 1,
  },
  escrowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    padding: 10,
    borderRadius: 11,
    borderWidth: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  footerNote: {
    padding: 10,
    borderRadius: 11,
    borderWidth: 1,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  filterRow: {
    gap: 6,
    marginTop: 6,
  },
  filterChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  detailBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 11,
    marginTop: 4,
  },
  pmGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pmBox: {
    width: '48.5%',
    borderRadius: 11,
    borderWidth: 1,
    padding: 10,
    alignItems: 'center',
  },
  amberNoticeBox: {
    borderRadius: 11,
    borderWidth: 1,
    padding: 10,
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.82)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  revealBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
    marginVertical: 4,
  },
  modalInp: {
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 4,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  primaryModalBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },
  secondaryModalBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
