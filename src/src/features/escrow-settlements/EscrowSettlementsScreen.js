/**
 * Trade SETUU — Escrow & Settlements Screen (v1.0)
 * File: src/src/features/escrow-settlements/EscrowSettlementsScreen.js
 *
 * Module: Escrow & Settlements (Buyer + Seller Workflow)
 * Features:
 * - Beta Preview – Real Payments Disabled banner & backend-enforced lock rules
 * - Overview KPIs, Quick Actions, Buyer & Seller role views on canonical transactions
 * - Create Payment Request (Demo) with arrangement, release conditions & fee breakdown
 * - Transaction Details modal with vertical milestone timeline & document references
 * - Dispute Centre (Demo workflow & evidence tracking)
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Alert,
} from 'react-native';
import {
  ESCROW_BETA_LOCK_CONFIG,
  ESCROW_SECTIONS,
  ESCROW_STATUS_FILTERS,
  PAYMENT_ARRANGEMENTS,
  RELEASE_CONDITIONS_LIST,
  DISPUTE_CATEGORIES,
  MILESTONE_STEPS_TEMPLATE,
  buildInitialEscrowTransactions,
  calculateEscrowFeesAndSettlement,
  buildEscrowSummaryCounts,
  filterEscrowTransactions,
  createDemoEscrowTransaction,
  advanceEscrowTransactionDemo,
  raiseDemoDisputeRecord,
} from './escrowDataAndEngine';

export default function EscrowSettlementsScreen({
  profile = null,
  onOpenWallet,
  onOpenDocForge,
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

  // Spec-aligned Teal + Charcoal (Dark) & Clean Slate (Light) tokens
  const T = useMemo(() => {
    if (isDark) {
      return {
        bg: activeTheme.bg || '#0D171B',
        card: activeTheme.cards?.default?.bg || activeTheme.card || '#172329',
        surface: activeTheme.cards?.inner?.bg || activeTheme.surface || '#202D32',
        border: activeTheme.border || '#304047',
        teal: activeTheme.accent || '#17A99B',
        tealSoft: 'rgba(23, 169, 155, 0.16)',
        amber: activeTheme.amber || '#E6B65C',
        amberSoft: 'rgba(230, 182, 92, 0.16)',
        amberBorder: 'rgba(230, 182, 92, 0.48)',
        green: '#4ADE80',
        greenSoft: 'rgba(74, 222, 128, 0.16)',
        danger: '#F87171',
        dangerSoft: 'rgba(248, 113, 113, 0.16)',
        text: activeTheme.text || '#F1F5F6',
        sub: activeTheme.sub || activeTheme.subtext || '#A7B4B8',
        btnText: '#061517',
      };
    }
    return {
      bg: activeTheme.bg || '#F3F6F7',
      card: activeTheme.cards?.default?.bg || activeTheme.card || '#FFFFFF',
      surface: activeTheme.cards?.inner?.bg || activeTheme.surface || '#E9EFF0',
      border: activeTheme.border || '#D6E0E2',
      teal: activeTheme.accent || '#17A99B',
      tealSoft: 'rgba(23, 169, 155, 0.13)',
      amber: activeTheme.amber || '#C48B24',
      amberSoft: 'rgba(196, 139, 36, 0.14)',
      amberBorder: 'rgba(196, 139, 36, 0.45)',
      green: '#15803D',
      greenSoft: 'rgba(21, 128, 61, 0.12)',
      danger: '#DC2626',
      dangerSoft: 'rgba(220, 38, 38, 0.12)',
      text: activeTheme.text || '#172329',
      sub: activeTheme.sub || activeTheme.subtext || '#66777D',
      btnText: '#FFFFFF',
    };
  }, [isDark, activeTheme]);

  const companyName =
    profile?.business?.companyName || profile?.company || 'UA EXIM Overseas';

  const [transactions, setTransactions] = useState(() =>
    buildInitialEscrowTransactions(companyName)
  );
  const [disputes, setDisputes] = useState([]);

  const [activeSection, setActiveSection] = useState('overview'); // 'overview' | 'buyer' | 'seller' | 'create' | 'disputes'
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTx, setSelectedTx] = useState(null);

  // Create Payment Request (Demo) State
  const [reqRole, setReqRole] = useState('seller');
  const [reqDealRef, setReqDealRef] = useState('DEAL-EXIM-910');
  const [reqCounterparty, setReqCounterparty] = useState('');
  const [reqCommodity, setReqCommodity] = useState('');
  const [reqHsCode, setReqHsCode] = useState('');
  const [reqQty, setReqQty] = useState('100');
  const [reqUnit, setReqUnit] = useState('MT');
  const [reqUnitPrice, setReqUnitPrice] = useState('450');
  const [reqCurrency, setReqCurrency] = useState('USD');
  const [reqOrigin, setReqOrigin] = useState('India');
  const [reqDest, setReqDest] = useState('UAE');
  const [reqArrangement, setReqArrangement] = useState('Advance + Balance Payment');
  const [reqConditions, setReqConditions] = useState([
    'Buyer confirmation',
    'Shipping document verification',
  ]);
  const [reqAllocation, setReqAllocation] = useState('shared');
  const [termsAgreed, setTermsAgreed] = useState(false);

  // Dispute Form State
  const [dispTxId, setDispTxId] = useState('ESW-DEMO-1001');
  const [dispCategory, setDispCategory] = useState(DISPUTE_CATEGORIES[0]);
  const [dispDesc, setDispDesc] = useState('');
  const [dispEvidence, setDispEvidence] = useState('');

  const summary = useMemo(
    () => buildEscrowSummaryCounts(transactions),
    [transactions]
  );

  const roleFilter =
    activeSection === 'buyer'
      ? 'buyer'
      : activeSection === 'seller'
      ? 'seller'
      : null;

  const visibleTransactions = useMemo(
    () =>
      filterEscrowTransactions(transactions, {
        status: statusFilter,
        roleFilter,
        query: searchQuery,
      }),
    [transactions, statusFilter, roleFilter, searchQuery]
  );

  const previewFees = useMemo(
    () =>
      calculateEscrowFeesAndSettlement({
        quantity: Number(reqQty || 0),
        unitPrice: Number(reqUnitPrice || 0),
        providerFee: 65,
        setuuFixedFee: 25,
        setuuPercentRate: 0.5,
        feeAllocation: reqAllocation,
      }),
    [reqQty, reqUnitPrice, reqAllocation]
  );

  const showBetaRealMoneyAlert = useCallback(() => {
    Alert.alert(
      isHi ? 'Beta Preview — वास्तविक पेमेंट बंद' : 'Beta Preview – Real Payments Disabled',
      isHi
        ? ESCROW_BETA_LOCK_CONFIG.bannerBodyHi
        : ESCROW_BETA_LOCK_CONFIG.bannerBodyEn
    );
  }, [isHi]);

  const toggleReleaseCondition = useCallback((cond) => {
    setReqConditions((prev) => {
      if (prev.includes(cond)) {
        return prev.length > 1 ? prev.filter((c) => c !== cond) : prev;
      }
      return [...prev, cond];
    });
  }, []);

  const handleCreateDemoRequest = useCallback(() => {
    if (!reqCommodity.trim()) {
      Alert.alert(
        isHi ? 'विवरण अधूरा है' : 'Missing Commodity',
        isHi ? 'कृपया कमोडिटी का नाम दर्ज करें।' : 'Please enter the commodity name.'
      );
      return;
    }
    if (!termsAgreed) {
      Alert.alert(
        isHi ? 'शर्तों की पुष्टि करें' : 'Accept Conditions',
        isHi
          ? 'आगे बढ़ने से पहले पेमेंट व रिलीज़ शर्तों की पुष्टि करें।'
          : 'Please confirm payment and release conditions before creating the demo request.'
      );
      return;
    }

    const created = createDemoEscrowTransaction(
      {
        dealRef: reqDealRef,
        rolePerspective: reqRole,
        buyerName: reqRole === 'buyer' ? companyName : reqCounterparty || 'Global Buyer (Demo)',
        sellerName: reqRole === 'seller' ? companyName : reqCounterparty || 'Verified Seller (Demo)',
        commodity: reqCommodity,
        hsCode: reqHsCode,
        quantity: Number(reqQty || 1),
        unit: reqUnit,
        unitPrice: Number(reqUnitPrice || 1),
        currency: reqCurrency,
        originCountry: reqOrigin,
        destinationCountry: reqDest,
        arrangement: reqArrangement,
        releaseConditions: reqConditions,
        feeAllocation: reqAllocation,
      },
      companyName
    );

    setTransactions((prev) => [created, ...prev]);
    setReqCommodity('');
    setReqHsCode('');
    setTermsAgreed(false);
    setActiveSection('overview');
    Alert.alert(
      isHi ? 'Demo पेमेंट अनुरोध तैयार' : 'Demo Payment Request Created',
      `${created.id} (${created.currency} ${previewFees.totalTradeValue.toFixed(2)} • Demo)`
    );
  }, [
    reqCommodity,
    termsAgreed,
    reqDealRef,
    reqRole,
    companyName,
    reqCounterparty,
    reqHsCode,
    reqQty,
    reqUnit,
    reqUnitPrice,
    reqCurrency,
    reqOrigin,
    reqDest,
    reqArrangement,
    reqConditions,
    reqAllocation,
    previewFees.totalTradeValue,
    isHi,
  ]);

  const handleAdvanceDemoMilestone = useCallback((txId) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === txId ? advanceEscrowTransactionDemo(t) : t))
    );
    setSelectedTx((prev) =>
      prev && prev.id === txId ? advanceEscrowTransactionDemo(prev) : prev
    );
  }, []);

  const handleRaiseDemoDispute = useCallback(() => {
    if (!dispDesc.trim()) {
      Alert.alert(
        isHi ? 'विवरण आवश्यक' : 'Description Required',
        isHi ? 'कृपया डिस्प्यूट का विवरण लिखें।' : 'Please enter dispute details.'
      );
      return;
    }

    const record = raiseDemoDisputeRecord({
      transactionId: dispTxId,
      category: dispCategory,
      description: dispDesc,
      evidenceNote: dispEvidence,
    });

    setDisputes((prev) => [record, ...prev]);
    setTransactions((prev) =>
      prev.map((t) =>
        t.id === dispTxId
          ? { ...t, status: 'disputed', updatedAt: 'Demo • Dispute Raised' }
          : t
      )
    );
    setDispDesc('');
    setDispEvidence('');
    Alert.alert(
      isHi ? 'Demo डिस्प्यूट दर्ज' : 'Demo Dispute Submitted',
      `${record.id} • ${record.category}`
    );
  }, [dispDesc, dispTxId, dispCategory, dispEvidence, isHi]);

  const getStatusStyle = (status) => {
    if (status === 'settled' || status === 'funds_secured') {
      return { bg: T.greenSoft, txt: T.green };
    }
    if (status === 'disputed') {
      return { bg: T.dangerSoft, txt: T.danger };
    }
    return { bg: T.amberSoft, txt: T.amber };
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: T.bg }}
      contentContainerStyle={styles.scrollBody}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. Header & Beta Mode Banner */}
      <View style={[styles.topCard, { backgroundColor: T.card, borderColor: T.border }]}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.screenTitle, { color: T.text, fontSize: fs(20) }]}>
              {isHi ? 'एस्क्रो और सेटलमेंट्स' : 'Escrow & Settlements'}
            </Text>
            <Text style={[styles.screenSub, { color: T.sub, fontSize: fs(11.5) }]}>
              {isHi
                ? 'ट्रेड पेमेंट्स, माइलस्टोन और सेटलमेंट विज़िबिलिटी प्रबंधित करें'
                : 'Manage trade payments, milestones & settlement visibility'}
            </Text>
          </View>
          {typeof onOpenHelp === 'function' ? (
            <TouchableOpacity
              onPress={onOpenHelp}
              style={[styles.helpBtn, { backgroundColor: T.surface, borderColor: T.border }]}
            >
              <Text style={{ color: T.teal, fontSize: fs(12), fontWeight: '900' }}>?</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Beta Preview Banner */}
        <View style={[styles.betaBanner, { backgroundColor: T.amberSoft, borderColor: T.amberBorder }]}>
          <Text style={{ color: T.amber, fontSize: fs(12), fontWeight: '900' }}>
            {isHi ? ESCROW_BETA_LOCK_CONFIG.bannerTitleHi : ESCROW_BETA_LOCK_CONFIG.bannerTitleEn}
          </Text>
          <Text style={{ color: T.text, fontSize: fs(11), marginTop: 3, lineHeight: 16 }}>
            {isHi ? ESCROW_BETA_LOCK_CONFIG.bannerBodyHi : ESCROW_BETA_LOCK_CONFIG.bannerBodyEn}
          </Text>
        </View>

        {/* Main Section Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabRow}>
          {ESCROW_SECTIONS.map((sec) => {
            const active = activeSection === sec.id;
            return (
              <TouchableOpacity
                key={sec.id}
                onPress={() => setActiveSection(sec.id)}
                style={[
                  styles.sectionTab,
                  {
                    backgroundColor: active ? T.teal : T.surface,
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
                  {isHi ? sec.labelHi : sec.labelEn}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* 2. Summary Cards (6 KPIs) */}
      {activeSection === 'overview' || activeSection === 'buyer' || activeSection === 'seller' ? (
        <>
          <View style={styles.kpiGrid}>
            {[
              { lbl: isHi ? 'सक्रिय डील्स' : 'Active Deals', val: summary.activeDeals, tone: T.text },
              { lbl: isHi ? 'पेमेंट लंबित' : 'Awaiting Payment', val: summary.awaitingPayment, tone: T.amber },
              { lbl: isHi ? 'फ़ंड सुरक्षित' : 'Funds Secured', val: summary.fundsSecured, tone: T.teal },
              { lbl: isHi ? 'रिलीज़ लंबित' : 'Awaiting Release', val: summary.awaitingRelease, tone: T.amber },
              { lbl: isHi ? 'सेटल पूर्ण' : 'Settled', val: summary.settlementsCompleted, tone: T.green },
              { lbl: isHi ? 'डिस्प्यूट' : 'Disputed', val: summary.disputedTransactions, tone: T.danger },
            ].map((k, idx) => (
              <View
                key={idx}
                style={[styles.kpiBox, { backgroundColor: T.card, borderColor: T.border }]}
              >
                <Text style={{ color: T.sub, fontSize: fs(10), fontWeight: '700' }} numberOfLines={1}>
                  {k.lbl}
                </Text>
                <Text style={{ color: k.tone, fontSize: fs(15), fontWeight: '900', marginTop: 2 }}>
                  {String(k.val)}
                </Text>
              </View>
            ))}
          </View>

          {/* Quick Actions */}
          <View style={styles.quickActionRow}>
            <TouchableOpacity
              onPress={() => setActiveSection('create')}
              style={[styles.quickBtn, { backgroundColor: T.teal }]}
            >
              <Text style={{ color: T.btnText, fontSize: fs(11), fontWeight: '900', textAlign: 'center' }}>
                {isHi ? '+ पेमेंट अनुरोध (Demo)' : '+ Payment Request (Demo)'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setActiveSection('disputes')}
              style={[styles.quickBtn, { backgroundColor: T.card, borderWidth: 1, borderColor: T.border }]}
            >
              <Text style={{ color: T.amber, fontSize: fs(11), fontWeight: '800', textAlign: 'center' }}>
                {isHi ? 'Dispute Centre' : 'Dispute Centre'}
              </Text>
            </TouchableOpacity>

            {typeof onOpenWallet === 'function' ? (
              <TouchableOpacity
                onPress={onOpenWallet}
                style={[styles.quickBtn, { backgroundColor: T.card, borderWidth: 1, borderColor: T.border }]}
              >
                <Text style={{ color: T.teal, fontSize: fs(11), fontWeight: '800', textAlign: 'center' }}>
                  {isHi ? 'वॉलेट (अलग)' : 'Wallet (Separate)'}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>

          {/* Search & Status Filters */}
          <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder={
                isHi
                  ? 'Transaction ID, डील, काउंटरपार्टी या कमोडिटी खोजें...'
                  : 'Search Transaction ID, deal, counterparty or commodity...'
              }
              placeholderTextColor={T.sub}
              style={[
                styles.searchInp,
                { backgroundColor: T.surface, color: T.text, borderColor: T.border, fontSize: fs(12) },
              ]}
            />

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
              {ESCROW_STATUS_FILTERS.map((st) => {
                const active = statusFilter === st.id;
                return (
                  <TouchableOpacity
                    key={st.id}
                    onPress={() => setStatusFilter(st.id)}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: active ? T.tealSoft : T.surface,
                        borderColor: active ? T.teal : T.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? T.teal : T.text,
                        fontSize: fs(10.5),
                        fontWeight: '800',
                      }}
                    >
                      {isHi ? st.labelHi : st.labelEn}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Canonical Transactions List */}
            {visibleTransactions.length === 0 ? (
              <View style={[styles.emptyBox, { backgroundColor: T.surface, borderColor: T.border }]}>
                <Text style={{ color: T.text, fontSize: fs(12.5), fontWeight: '800' }}>
                  {isHi ? 'कोई ट्रांज़ैक्शन नहीं मिला' : 'No transactions match this filter'}
                </Text>
              </View>
            ) : (
              <View style={styles.listGap}>
                {visibleTransactions.map((tx) => {
                  const fees = calculateEscrowFeesAndSettlement(tx);
                  const stStyle = getStatusStyle(tx.status);
                  const counterparty =
                    tx.rolePerspective === 'buyer' ? tx.sellerName : tx.buyerName;

                  return (
                    <TouchableOpacity
                      key={tx.id}
                      activeOpacity={0.85}
                      onPress={() => setSelectedTx(tx)}
                      style={[styles.txCard, { backgroundColor: T.surface, borderColor: T.border }]}
                    >
                      <View style={styles.rowBetween}>
                        <Text style={{ color: T.teal, fontSize: fs(11), fontWeight: '900' }}>
                          {`${tx.id} • ${tx.rolePerspective.toUpperCase()} VIEW`}
                        </Text>
                        <View style={[styles.statusBadge, { backgroundColor: stStyle.bg }]}>
                          <Text style={{ color: stStyle.txt, fontSize: fs(9.5), fontWeight: '800' }}>
                            {String(tx.status || '').replace(/_/g, ' ').toUpperCase()}
                          </Text>
                        </View>
                      </View>

                      <Text style={{ color: T.text, fontSize: fs(13.5), fontWeight: '900', marginTop: 4 }}>
                        {tx.commodity}
                      </Text>
                      <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 2 }}>
                        {`${counterparty} • ${tx.quantity} ${tx.unit} • ${tx.arrangement}`}
                      </Text>

                      <View style={[styles.rowBetween, { marginTop: 7 }]}>
                        <Text style={{ color: T.amber, fontSize: fs(12), fontWeight: '900' }}>
                          {`${tx.currency} ${fees.totalTradeValue.toFixed(2)} (Demo)`}
                        </Text>
                        <Text style={{ color: T.sub, fontSize: fs(10.5) }}>{tx.updatedAt}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        </>
      ) : null}

      {/* 3. CREATE PAYMENT REQUEST SECTION (DEMO) */}
      {activeSection === 'create' ? (
        <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
          <Text style={[styles.sectionTitle, { color: T.text, fontSize: fs(15) }]}>
            {isHi ? 'पेमेंट अनुरोध बनाएँ (Demo Workflow)' : 'Create Payment Request (Demo Workflow)'}
          </Text>

          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[
              { id: 'seller', label: 'I am Seller' },
              { id: 'buyer', label: 'I am Buyer' },
            ].map((r) => {
              const active = reqRole === r.id;
              return (
                <TouchableOpacity
                  key={r.id}
                  onPress={() => setReqRole(r.id)}
                  style={[
                    styles.roleToggle,
                    {
                      backgroundColor: active ? T.tealSoft : T.surface,
                      borderColor: active ? T.teal : T.border,
                    },
                  ]}
                >
                  <Text style={{ color: active ? T.teal : T.text, fontSize: fs(11.5), fontWeight: '800' }}>
                    {r.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TextInput
            value={reqDealRef}
            onChangeText={setReqDealRef}
            placeholder="Linked Trade Deal Ref (e.g., DEAL-EXIM-910)"
            placeholderTextColor={T.sub}
            style={[styles.inp, { backgroundColor: T.surface, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
          />
          <TextInput
            value={reqCounterparty}
            onChangeText={setReqCounterparty}
            placeholder={reqRole === 'seller' ? 'Buyer Company Name' : 'Seller Company Name'}
            placeholderTextColor={T.sub}
            style={[styles.inp, { backgroundColor: T.surface, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
          />
          <TextInput
            value={reqCommodity}
            onChangeText={setReqCommodity}
            placeholder="Commodity (e.g., 1121 Basmati Rice)"
            placeholderTextColor={T.sub}
            style={[styles.inp, { backgroundColor: T.surface, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
          />

          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TextInput
              value={reqQty}
              onChangeText={setReqQty}
              keyboardType="numeric"
              placeholder="Quantity"
              placeholderTextColor={T.sub}
              style={[styles.inp, { flex: 1, backgroundColor: T.surface, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
            />
            <TextInput
              value={reqUnitPrice}
              onChangeText={setReqUnitPrice}
              keyboardType="numeric"
              placeholder="Unit Price"
              placeholderTextColor={T.sub}
              style={[styles.inp, { flex: 1, backgroundColor: T.surface, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
            />
            <TextInput
              value={reqCurrency}
              onChangeText={setReqCurrency}
              placeholder="USD / INR"
              placeholderTextColor={T.sub}
              style={[styles.inp, { width: 78, backgroundColor: T.surface, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
            />
          </View>

          <Text style={{ color: T.teal, fontSize: fs(11.5), fontWeight: '800' }}>
            {isHi ? 'पेमेंट व्यवस्था (Payment Arrangement)' : 'Payment Arrangement'}
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            {PAYMENT_ARRANGEMENTS.map((arr) => {
              const active = reqArrangement === arr.label;
              return (
                <TouchableOpacity
                  key={arr.id}
                  onPress={() => setReqArrangement(arr.label)}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active ? T.tealSoft : T.surface,
                      borderColor: active ? T.teal : T.border,
                    },
                  ]}
                >
                  <Text style={{ color: active ? T.teal : T.text, fontSize: fs(10.5), fontWeight: '800' }}>
                    {arr.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <Text style={{ color: T.amber, fontSize: fs(11.5), fontWeight: '800', marginTop: 4 }}>
            {isHi ? 'रिलीज़ शर्तें (Release Conditions)' : 'Release Conditions'}
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>
            {RELEASE_CONDITIONS_LIST.map((cond) => {
              const active = reqConditions.includes(cond);
              return (
                <TouchableOpacity
                  key={cond}
                  onPress={() => toggleReleaseCondition(cond)}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active ? T.amberSoft : T.surface,
                      borderColor: active ? T.amber : T.border,
                    },
                  ]}
                >
                  <Text style={{ color: active ? T.amber : T.text, fontSize: fs(10), fontWeight: '800' }}>
                    {cond}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Fee & Settlement Breakdown Preview */}
          <View style={[styles.feeBox, { backgroundColor: T.surface, borderColor: T.border }]}>
            <Text style={{ color: T.text, fontSize: fs(12), fontWeight: '900' }}>
              {isHi ? 'फ़ी और सेटेलमेंट अनुमान (Demo)' : 'Fee & Settlement Breakdown (Demo)'}
            </Text>
            <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 3 }}>
              {`Trade Value: ${reqCurrency} ${previewFees.totalTradeValue.toFixed(2)}`}
            </Text>
            <Text style={{ color: T.sub, fontSize: fs(11) }}>
              {`Provider Fee: ${reqCurrency} ${previewFees.providerFee.toFixed(2)} | SETUU Fee (Fixed + %): ${reqCurrency} ${previewFees.setuuTotalFee.toFixed(2)}`}
            </Text>
            <Text style={{ color: T.teal, fontSize: fs(11.5), fontWeight: '800', marginTop: 3 }}>
              {`Expected Seller Settlement: ${reqCurrency} ${previewFees.expectedSellerSettlement.toFixed(2)}`}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => setTermsAgreed((v) => !v)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}
          >
            <Text style={{ color: termsAgreed ? T.teal : T.amber, fontSize: fs(14), fontWeight: '900' }}>
              {termsAgreed ? '☑' : '☐'}
            </Text>
            <Text style={{ color: T.text, fontSize: fs(11), flex: 1 }}>
              {isHi
                ? 'मैं समझता/समझती हूँ कि फ़ंड कस्टडी अधिकृत पार्टनर द्वारा होगी और Beta में वास्तविक भुगतान बंद है।'
                : 'I confirm regulated partner custody rules and understand real payments are disabled in Beta.'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleCreateDemoRequest}
            style={[styles.primaryFullBtn, { backgroundColor: T.teal }]}
          >
            <Text style={{ color: T.btnText, fontSize: fs(12.5), fontWeight: '900' }}>
              {isHi ? 'Demo पेमेंट अनुरोध सबमिट करें' : 'Create Demo Payment Request'}
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* 4. DISPUTE CENTRE SECTION */}
      {activeSection === 'disputes' ? (
        <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
          <Text style={[styles.sectionTitle, { color: T.text, fontSize: fs(15) }]}>
            {isHi ? 'डिस्प्यूट सेंटर (Evidence & Workflow)' : 'Dispute Centre (Evidence & Workflow)'}
          </Text>
          <Text style={{ color: T.sub, fontSize: fs(11) }}>
            {isHi
              ? 'Trade SETUU साक्ष्य और वर्कफ़्लो प्रदान करता है; अंतिम निर्णय अधिकृत पार्टनर/समझौते के अनुसार होता है।'
              : 'Trade SETUU manages dispute workflow & evidence; decisions follow authorised partner/contract rules.'}
          </Text>

          <TextInput
            value={dispTxId}
            onChangeText={setDispTxId}
            placeholder="Transaction ID (e.g., ESW-DEMO-1001)"
            placeholderTextColor={T.sub}
            style={[styles.inp, { backgroundColor: T.surface, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            {DISPUTE_CATEGORIES.map((cat) => {
              const active = dispCategory === cat;
              return (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setDispCategory(cat)}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active ? T.dangerSoft : T.surface,
                      borderColor: active ? T.danger : T.border,
                    },
                  ]}
                >
                  <Text style={{ color: active ? T.danger : T.text, fontSize: fs(10.5), fontWeight: '800' }}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <TextInput
            value={dispDesc}
            onChangeText={setDispDesc}
            placeholder="Describe discrepancy or issue..."
            placeholderTextColor={T.sub}
            multiline
            style={[styles.inp, { backgroundColor: T.surface, color: T.text, borderColor: T.border, fontSize: fs(12), minHeight: 56 }]}
          />
          <TextInput
            value={dispEvidence}
            onChangeText={setDispEvidence}
            placeholder="Evidence / Document Ref (e.g., BL / Inspection Report ID)"
            placeholderTextColor={T.sub}
            style={[styles.inp, { backgroundColor: T.surface, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
          />

          <TouchableOpacity
            onPress={handleRaiseDemoDispute}
            style={[styles.primaryFullBtn, { backgroundColor: T.amber }]}
          >
            <Text style={{ color: '#071716', fontSize: fs(12.5), fontWeight: '900' }}>
              {isHi ? 'Demo डिस्प्यूट दर्ज करें' : 'Submit Demo Dispute'}
            </Text>
          </TouchableOpacity>

          {disputes.map((d) => (
            <View
              key={d.id}
              style={[styles.txCard, { backgroundColor: T.surface, borderColor: T.border, marginTop: 4 }]}
            >
              <View style={styles.rowBetween}>
                <Text style={{ color: T.danger, fontSize: fs(11), fontWeight: '900' }}>
                  {`${d.id} • ${d.transactionId}`}
                </Text>
                <Text style={{ color: T.amber, fontSize: fs(10.5), fontWeight: '800' }}>{d.status}</Text>
              </View>
              <Text style={{ color: T.text, fontSize: fs(12.5), fontWeight: '800', marginTop: 3 }}>
                {d.category}
              </Text>
              <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 2 }}>{d.description}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* 5. TRANSACTION DETAILS & MILESTONE TIMELINE MODAL */}
      <Modal
        visible={Boolean(selectedTx)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedTx(null)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
            <View style={[styles.modalCard, { backgroundColor: T.card, borderColor: T.border }]}>
              {selectedTx ? (
                <>
                  <View style={styles.rowBetween}>
                    <Text style={{ color: T.teal, fontSize: fs(12), fontWeight: '900' }}>
                      {`${selectedTx.id} (Demo)`}
                    </Text>
                    <TouchableOpacity onPress={() => setSelectedTx(null)}>
                      <Text style={{ color: T.sub, fontSize: fs(14), fontWeight: '800' }}>✕</Text>
                    </TouchableOpacity>
                  </View>

                  <Text style={{ color: T.text, fontSize: fs(16), fontWeight: '900', marginTop: 3 }}>
                    {selectedTx.commodity}
                  </Text>
                  <Text style={{ color: T.sub, fontSize: fs(11.5), marginTop: 2 }}>
                    {`Buyer: ${selectedTx.buyerName} | Seller: ${selectedTx.sellerName}`}
                  </Text>
                  <Text style={{ color: T.sub, fontSize: fs(11.5), marginTop: 2 }}>
                    {`Route: ${selectedTx.originCountry} → ${selectedTx.destinationCountry} • ${selectedTx.quantity} ${selectedTx.unit}`}
                  </Text>

                  {/* Vertical Milestone Timeline */}
                  <View style={[styles.timelineBox, { backgroundColor: T.surface, borderColor: T.border }]}>
                    <Text style={{ color: T.amber, fontSize: fs(11.5), fontWeight: '900', marginBottom: 6 }}>
                      {isHi ? 'माइलस्टोन टाइमलाइन (Demo)' : 'Milestone Timeline (Demo)'}
                    </Text>
                    {MILESTONE_STEPS_TEMPLATE.map((step, idx) => {
                      const done = idx < (selectedTx.completedMilestones || 0);
                      return (
                        <View key={step} style={styles.timelineRow}>
                          <Text
                            style={{
                              color: done ? T.teal : T.sub,
                              fontSize: fs(12),
                              fontWeight: '900',
                              width: 18,
                            }}
                          >
                            {done ? '●' : '○'}
                          </Text>
                          <Text
                            style={{
                              color: done ? T.text : T.sub,
                              fontSize: fs(11.5),
                              fontWeight: done ? '700' : '500',
                            }}
                          >
                            {`${idx + 1}. ${step}`}
                          </Text>
                        </View>
                      );
                    })}
                  </View>

                  {/* Linked Documents (DocForge source reference) */}
                  <View style={styles.rowBetween}>
                    <Text style={{ color: T.sub, fontSize: fs(11), flex: 1 }}>
                      {`Docs: ${(selectedTx.documents || []).join(', ')}`}
                    </Text>
                    {typeof onOpenDocForge === 'function' ? (
                      <TouchableOpacity onPress={onOpenDocForge}>
                        <Text style={{ color: T.teal, fontSize: fs(11), fontWeight: '800' }}>
                          DocForge →
                        </Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>

                  <View style={styles.modalBtnRow}>
                    <TouchableOpacity
                      onPress={() => handleAdvanceDemoMilestone(selectedTx.id)}
                      style={[styles.primaryModalBtn, { backgroundColor: T.teal }]}
                    >
                      <Text style={{ color: T.btnText, fontSize: fs(11.5), fontWeight: '900' }}>
                        {isHi ? 'अगला Demo माइलस्टोन' : 'Advance Demo Milestone'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={showBetaRealMoneyAlert}
                      style={[styles.secondaryModalBtn, { backgroundColor: T.amberSoft, borderColor: T.amberBorder }]}
                    >
                      <Text style={{ color: T.amber, fontSize: fs(11.5), fontWeight: '800' }}>
                        {isHi ? 'Real Pay (Locked)' : 'Real Pay (Locked)'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </>
              ) : null}
            </View>
          </ScrollView>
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
  topCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 9,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  screenTitle: {
    fontWeight: '900',
  },
  screenSub: {
    marginTop: 2,
    fontWeight: '500',
  },
  helpBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  betaBanner: {
    borderRadius: 11,
    borderWidth: 1,
    padding: 10,
  },
  tabRow: {
    gap: 6,
  },
  sectionTab: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 7,
  },
  kpiBox: {
    width: '31.8%',
    borderRadius: 11,
    borderWidth: 1,
    padding: 9,
  },
  quickActionRow: {
    flexDirection: 'row',
    gap: 7,
  },
  quickBtn: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 6,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  sectionTitle: {
    fontWeight: '800',
  },
  searchInp: {
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  filterRow: {
    gap: 6,
  },
  filterChip: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  listGap: {
    gap: 8,
  },
  txCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 11,
  },
  statusBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  emptyBox: {
    borderRadius: 11,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
  },
  roleToggle: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
  },
  inp: {
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  feeBox: {
    borderRadius: 11,
    borderWidth: 1,
    padding: 10,
    gap: 2,
  },
  primaryFullBtn: {
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  timelineBox: {
    borderRadius: 11,
    borderWidth: 1,
    padding: 10,
    gap: 4,
    marginVertical: 4,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  primaryModalBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },
  secondaryModalBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
