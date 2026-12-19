/**
 * Trade SETUU — Subscription & Plans Screen (v2.0)
 * File: src/src/features/subscriptions/SubscriptionPlansScreen.js
 *
 * Module: Account & Benefits (Master Subscription, Pricing & Entitlements UI)
 * Rules:
 * - Single source of truth: consumes v2.0 catalogue & checkout engine
 * - Free plan activates without payment; paid checkout locked in Beta
 * - Billing country preview cannot bypass verified backend billing market
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Linking,
} from 'react-native';
import {
  SUBSCRIPTION_POLICY_VERSION,
  SUBSCRIPTION_BETA_CONFIG,
  BILLING_PERIODS,
  SUBSCRIPTION_CATEGORIES,
  COMMON_FREE_BENEFITS,
  REVENUE_STREAM_OWNERS,
  formatMinorCurrency,
  getPlansForCategoryAndMarket,
  calculateSubscriptionCheckout,
} from './subscriptionDataAndEngine';

export default function SubscriptionPlansScreen({
  profile = null,
  currentPlanLabel = 'Free Plan',
  onActivateFreePlan,
  onOpenWallet,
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

  const T = useMemo(() => {
    if (isDark) {
      return {
        bg: activeTheme.bg || '#081519',
        card: '#0E2229',
        surface: '#132C35',
        border: 'rgba(45, 212, 191, 0.24)',
        teal: '#17A99B',
        tealBright: '#2DD4BF',
        tealSoft: 'rgba(23, 169, 155, 0.16)',
        amber: '#E6B65C',
        amberSoft: 'rgba(230, 182, 92, 0.14)',
        amberBorder: 'rgba(230, 182, 92, 0.5)',
        green: '#4ADE80',
        greenSoft: 'rgba(74, 222, 128, 0.16)',
        text: '#F1F5F6',
        sub: '#9FB3BA',
        btnText: '#051417',
      };
    }
    return {
      bg: activeTheme.bg || '#F3F6F7',
      card: '#FFFFFF',
      surface: '#E9EFF0',
      border: '#D6E0E2',
      teal: '#17A99B',
      tealBright: '#0F766E',
      tealSoft: 'rgba(23, 169, 155, 0.13)',
      amber: '#C48B24',
      amberSoft: 'rgba(196, 139, 36, 0.14)',
      amberBorder: 'rgba(196, 139, 36, 0.45)',
      green: '#15803D',
      greenSoft: 'rgba(21, 128, 61, 0.12)',
      text: '#172329',
      sub: '#66777D',
      btnText: '#FFFFFF',
    };
  }, [isDark, activeTheme]);

  const companyName =
    profile?.business?.companyName || profile?.company || 'UA EXIM Overseas';

  const verifiedCountry = String(profile?.business?.countryCode || 'IN').toUpperCase();
  const lockedMarket = verifiedCountry === 'INTL' ? 'INTL' : 'IN';

  const [previewMarket, setPreviewMarket] = useState(lockedMarket);
  const [selectedCategoryId, setSelectedCategoryId] = useState('trader');
  const [billingPeriod, setBillingPeriod] = useState('yearly');
  const [activePlanLabel, setActivePlanLabel] = useState(currentPlanLabel);
  const [selectedPlanId, setSelectedPlanId] = useState('trd_in_pro');
  const [showPolicyDetails, setShowPolicyDetails] = useState(false);

  const catalogue = useMemo(
    () => getPlansForCategoryAndMarket(selectedCategoryId, previewMarket),
    [selectedCategoryId, previewMarket]
  );

  const selectedCategory = useMemo(
    () =>
      SUBSCRIPTION_CATEGORIES.find((c) => c.id === selectedCategoryId) ||
      SUBSCRIPTION_CATEGORIES[2],
    [selectedCategoryId]
  );

  const handleSelectCategory = useCallback(
    (catId) => {
      setSelectedCategoryId(catId);
      const nextCat = getPlansForCategoryAndMarket(catId, previewMarket);
      const preferred =
        nextCat.plans.find((p) => !p.isCustom && (p.pricesMinor?.yearly || 0) > 0) ||
        nextCat.plans[0];
      setSelectedPlanId(preferred?.id || '');
    },
    [previewMarket]
  );

  const handlePreviewMarket = useCallback(
    (nextMarket) => {
      setPreviewMarket(nextMarket);
      const nextCat = getPlansForCategoryAndMarket(selectedCategoryId, nextMarket);
      const preferred =
        nextCat.plans.find((p) => !p.isCustom && (p.pricesMinor?.yearly || 0) > 0) ||
        nextCat.plans[0];
      setSelectedPlanId(preferred?.id || '');
    },
    [selectedCategoryId]
  );

  const checkout = useMemo(
    () =>
      calculateSubscriptionCheckout({
        categoryId: selectedCategoryId,
        billingMarket: previewMarket,
        planId: selectedPlanId,
        billingPeriod,
        gstRatePercent: 18,
      }),
    [selectedCategoryId, previewMarket, selectedPlanId, billingPeriod]
  );

  const getPriceDisplay = (plan) => {
    if (plan.isCustom) {
      if (plan.pricesMinor?.yearly) {
        return `${formatMinorCurrency(plan.pricesMinor.yearly, catalogue.currency, true)} / yr`;
      }
      return isHi ? 'कस्टम' : 'Custom';
    }
    const raw = plan.pricesMinor?.[billingPeriod];
    if (raw === null || raw === undefined) {
      const yr = plan.pricesMinor?.yearly;
      if (yr !== null && yr !== undefined) {
        return `${formatMinorCurrency(yr, catalogue.currency)} / yr`;
      }
      return isHi ? 'उपलब्ध नहीं' : 'N/A';
    }
    const suffix =
      billingPeriod === 'monthly' ? '/ mo' : billingPeriod === 'quarterly' ? '/ qtr' : '/ yr';
    return `${formatMinorCurrency(raw, catalogue.currency)} ${suffix}`;
  };

  const handleCheckoutAction = useCallback(() => {
    if (!checkout.valid) {
      Alert.alert(
        isHi ? 'प्लान उपलब्ध नहीं' : 'Plan Unavailable',
        checkout.reason || 'This plan is currently unavailable.'
      );
      return;
    }

    if (previewMarket !== lockedMarket) {
      Alert.alert(
        isHi ? 'बिलिंग कंट्री लॉक' : 'Billing Country Locked',
        isHi
          ? 'असली चेकआउट आपकी सत्यापित बिलिंग कंट्री के अनुसार होगा; कंट्री बदलकर कम कीमत नहीं ली जा सकती।'
          : 'Checkout follows your verified billing country; switching preview markets cannot lower pricing.'
      );
      return;
    }

    if (checkout.isCustom) {
      Alert.alert(
        isHi ? 'एंटरप्राइज़ पूछताछ' : 'Enterprise Enquiry',
        isHi
          ? 'कस्टम लिमिट्स, API/ERP और SLA के लिए Trade SETUU टीम से संपर्क करें।'
          : 'Contact Trade SETUU for custom limits, API/ERP integration, and SLA.',
        [
          { text: 'OK' },
          {
            text: 'WhatsApp',
            onPress: () =>
              Linking.openURL(
                `https://wa.me/919826100000?text=${encodeURIComponent(
                  `Enterprise Enquiry — ${companyName} (${selectedCategory.nameEn})`
                )}`
              ).catch(() => {}),
          },
        ]
      );
      return;
    }

    if (checkout.isFree) {
      const label = `${selectedCategory.nameEn} — ${checkout.plan.tier}`;
      setActivePlanLabel(label);
      onActivateFreePlan?.({
        categoryId: selectedCategoryId,
        planId: checkout.plan.id,
        label,
        status: 'FREE_ACTIVE',
      });
      Alert.alert(
        isHi ? 'फ़्री प्लान सक्रिय' : 'Free Plan Activated',
        `${label} (${companyName})`
      );
      return;
    }

    Alert.alert(
      isHi ? SUBSCRIPTION_BETA_CONFIG.bannerTitleHi : SUBSCRIPTION_BETA_CONFIG.bannerTitleEn,
      isHi
        ? `${SUBSCRIPTION_BETA_CONFIG.bannerBodyHi}\n\nप्लान: ${checkout.plan.tier} (${checkout.effectivePeriod})\nकुल (GST सहित): ${checkout.totalFormatted}`
        : `${SUBSCRIPTION_BETA_CONFIG.bannerBodyEn}\n\nPlan: ${checkout.plan.tier} (${checkout.effectivePeriod})\nTotal (incl. GST): ${checkout.totalFormatted}`
    );
  }, [
    checkout,
    previewMarket,
    lockedMarket,
    isHi,
    companyName,
    selectedCategory,
    selectedCategoryId,
    onActivateFreePlan,
  ]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: T.bg }}
      contentContainerStyle={styles.scrollBody}
      showsVerticalScrollIndicator={false}
    >
      {/* Header & Current Plan Card */}
      <View style={[styles.card, { backgroundColor: T.card, borderColor: T.border }]}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: T.text, fontSize: fs(21), fontWeight: '900' }}>
              {isHi ? 'सब्सक्रिप्शन और प्लान्स' : 'Subscription & Plans'}
            </Text>
            <Text style={{ color: T.sub, fontSize: fs(11.5), marginTop: 2 }}>
              {`Policy v${SUBSCRIPTION_POLICY_VERSION} • ${
                isHi ? 'केंद्रीय प्राइसिंग व एनटाइटलमेंट' : 'Centralized Pricing & Entitlements'
              }`}
            </Text>
          </View>
          {typeof onOpenHelp === 'function' ? (
            <TouchableOpacity
              onPress={onOpenHelp}
              style={[styles.iconBtn, { backgroundColor: T.surface, borderColor: T.border }]}
            >
              <Text style={{ color: T.tealBright, fontSize: fs(12), fontWeight: '900' }}>?</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={[styles.currentBar, { backgroundColor: T.surface, borderColor: T.teal }]}>
          <View style={[styles.crownBox, { backgroundColor: T.tealSoft }]}>
            <Text style={{ color: T.amber, fontSize: fs(18) }}>♛</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: T.sub, fontSize: fs(10.5) }}>
              {isHi ? 'आपका वर्तमान प्लान' : 'Your Current Plan'}
            </Text>
            <Text style={{ color: T.text, fontSize: fs(15), fontWeight: '900' }}>
              {activePlanLabel}
            </Text>
          </View>
          <View style={[styles.activePill, { backgroundColor: T.greenSoft }]}>
            <Text style={{ color: T.green, fontSize: fs(10.5), fontWeight: '800' }}>
              ● {isHi ? 'सक्रिय' : 'Active'}
            </Text>
          </View>
        </View>

        <View style={[styles.betaBanner, { backgroundColor: T.amberSoft, borderColor: T.amberBorder }]}>
          <Text style={{ color: T.amber, fontSize: fs(11.5), fontWeight: '900' }}>
            {isHi ? SUBSCRIPTION_BETA_CONFIG.bannerTitleHi : SUBSCRIPTION_BETA_CONFIG.bannerTitleEn}
          </Text>
          <Text style={{ color: T.text, fontSize: fs(10.5), marginTop: 2, lineHeight: 15 }}>
            {isHi ? SUBSCRIPTION_BETA_CONFIG.bannerBodyHi : SUBSCRIPTION_BETA_CONFIG.bannerBodyEn}
          </Text>
        </View>
      </View>

      {/* Category Selection + Country Preview */}
      <View style={[styles.card, { backgroundColor: T.card, borderColor: T.border }]}>
        <View style={styles.rowBetween}>
          <Text style={{ color: T.text, fontSize: fs(14), fontWeight: '900' }}>
            {isHi ? 'बिज़नेस कैटेगरी चुनें' : 'Select Your Business Category'}
          </Text>
          <View style={{ flexDirection: 'row', gap: 5 }}>
            {[
              { id: 'IN', lbl: 'IN (₹)' },
              { id: 'INTL', lbl: 'INTL ($)' },
            ].map((m) => {
              const active = previewMarket === m.id;
              return (
                <TouchableOpacity
                  key={m.id}
                  onPress={() => handlePreviewMarket(m.id)}
                  style={[
                    styles.miniChip,
                    {
                      backgroundColor: active ? T.tealSoft : T.surface,
                      borderColor: active ? T.teal : T.border,
                    },
                  ]}
                >
                  <Text style={{ color: active ? T.tealBright : T.text, fontSize: fs(10), fontWeight: '800' }}>
                    {m.lbl}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={styles.catGrid}>
          {SUBSCRIPTION_CATEGORIES.map((cat) => {
            const active = cat.id === selectedCategoryId;
            return (
              <TouchableOpacity
                key={cat.id}
                onPress={() => handleSelectCategory(cat.id)}
                style={[
                  styles.catBox,
                  {
                    backgroundColor: active ? T.tealSoft : T.surface,
                    borderColor: active ? T.tealBright : T.border,
                  },
                ]}
              >
                <Text style={{ fontSize: fs(14) }}>{cat.icon}</Text>
                <Text
                  numberOfLines={1}
                  style={{
                    color: active ? T.tealBright : T.text,
                    fontSize: fs(10.5),
                    fontWeight: '800',
                    flexShrink: 1,
                  }}
                >
                  {isHi ? cat.nameHi : cat.nameEn}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={{ color: T.sub, fontSize: fs(10.5), lineHeight: 15 }}>
          {`Verified Market: ${lockedMarket} • ${isHi ? selectedCategory.noteHi : selectedCategory.noteEn}`}
        </Text>
      </View>

      {/* Plans for Selected Category */}
      <View style={[styles.card, { backgroundColor: T.card, borderColor: T.border }]}>
        <View style={styles.rowBetween}>
          <Text style={{ color: T.text, fontSize: fs(14.5), fontWeight: '900', flex: 1 }} numberOfLines={1}>
            {`${isHi ? 'प्लान्स:' : 'Plans for'} ${isHi ? selectedCategory.nameHi : selectedCategory.nameEn}`}
          </Text>
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {BILLING_PERIODS.map((bp) => {
              const active = billingPeriod === bp.id;
              return (
                <TouchableOpacity
                  key={bp.id}
                  onPress={() => setBillingPeriod(bp.id)}
                  style={[
                    styles.miniChip,
                    {
                      backgroundColor: active ? T.teal : T.surface,
                      borderColor: active ? T.teal : T.border,
                    },
                  ]}
                >
                  <Text style={{ color: active ? T.btnText : T.text, fontSize: fs(9.5), fontWeight: '800' }}>
                    {isHi ? bp.labelHi : bp.labelEn}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={{ gap: 8 }}>
          {catalogue.plans.map((plan) => {
            const isSelected = plan.id === selectedPlanId;
            const aiMatchTag = plan.entitlements?.aiAutoMatching
              ? 'AI Auto-Matching: Eligible (When Live)'
              : 'AI Auto-Matching: Coming Soon';

            return (
              <TouchableOpacity
                key={plan.id}
                activeOpacity={0.85}
                onPress={() => setSelectedPlanId(plan.id)}
                style={[
                  styles.planCard,
                  {
                    backgroundColor: T.surface,
                    borderColor: isSelected ? T.tealBright : T.border,
                  },
                ]}
              >
                <View style={styles.rowBetween}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flex: 1 }}>
                    <Text style={{ color: isSelected ? T.tealBright : T.sub, fontSize: fs(13) }}>
                      {isSelected ? '◉' : '○'}
                    </Text>
                    <Text style={{ color: T.text, fontSize: fs(14), fontWeight: '900' }}>
                      {plan.tier}
                    </Text>
                  </View>
                  {plan.badge ? (
                    <View style={[styles.badgePill, { backgroundColor: T.tealSoft }]}>
                      <Text style={{ color: T.tealBright, fontSize: fs(9.5), fontWeight: '800' }}>
                        {plan.badge}
                      </Text>
                    </View>
                  ) : null}
                </View>

                <Text style={{ color: T.tealBright, fontSize: fs(17), fontWeight: '900', marginTop: 4 }}>
                  {getPriceDisplay(plan)}
                </Text>

                <View style={{ gap: 2, marginTop: 5 }}>
                  {(plan.features || []).map((f) => (
                    <Text key={f} style={{ color: T.sub, fontSize: fs(11) }}>
                      ✓ {f}
                    </Text>
                  ))}
                  <Text style={{ color: T.amber, fontSize: fs(10.5), fontWeight: '700', marginTop: 2 }}>
                    • {aiMatchTag}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Secure Checkout Card */}
      {checkout.valid ? (
        <View style={[styles.card, { backgroundColor: T.card, borderColor: T.tealBright }]}>
          <Text style={{ color: T.text, fontSize: fs(15), fontWeight: '900' }}>
            {isHi ? 'सुरक्षित चेकआउट' : 'Secure Checkout'}
          </Text>

          {checkout.isCustom ? (
            <View style={{ gap: 3 }}>
              <Text style={{ color: T.sub, fontSize: fs(12) }}>
                {checkout.startingFormatted
                  ? `Starting from ${checkout.startingFormatted} / yr (Custom Enterprise)`
                  : isHi
                  ? 'एंटरप्राइज़ कोट आवश्यक'
                  : 'Custom Enterprise pricing on request'}
              </Text>
            </View>
          ) : (
            <View style={{ gap: 4 }}>
              <View style={styles.rowBetween}>
                <Text style={{ color: T.sub, fontSize: fs(12) }}>Plan</Text>
                <Text style={{ color: T.text, fontSize: fs(12), fontWeight: '800' }}>
                  {checkout.plan.tier} ({checkout.effectivePeriod})
                </Text>
              </View>
              <View style={styles.rowBetween}>
                <Text style={{ color: T.sub, fontSize: fs(12) }}>Base Price</Text>
                <Text style={{ color: T.text, fontSize: fs(12), fontWeight: '800' }}>
                  {checkout.baseFormatted}
                </Text>
              </View>
              <View style={styles.rowBetween}>
                <Text style={{ color: T.sub, fontSize: fs(12) }}>GST / Tax (18%)</Text>
                <Text style={{ color: T.text, fontSize: fs(12), fontWeight: '800' }}>
                  {checkout.taxFormatted}
                </Text>
              </View>
              <View style={[styles.rowBetween, { marginTop: 4 }]}>
                <Text style={{ color: T.text, fontSize: fs(13.5), fontWeight: '900' }}>
                  Total Payable
                </Text>
                <Text style={{ color: T.tealBright, fontSize: fs(16.5), fontWeight: '900' }}>
                  {checkout.totalFormatted}
                </Text>
              </View>
            </View>
          )}

          <TouchableOpacity
            onPress={handleCheckoutAction}
            style={[
              styles.checkoutBtn,
              {
                backgroundColor: checkout.isFree ? T.teal : T.surface,
                borderColor: checkout.isFree ? T.teal : T.amberBorder,
                borderWidth: checkout.isFree ? 0 : 1.2,
              },
            ]}
          >
            <Text
              style={{
                color: checkout.isFree ? T.btnText : T.amber,
                fontSize: fs(12.5),
                fontWeight: '900',
              }}
            >
              {checkout.isCustom
                ? isHi
                  ? 'सेल्स से संपर्क करें →'
                  : 'Contact Sales →'
                : checkout.isFree
                ? isHi
                  ? 'फ़्री प्लान सक्रिय करें →'
                  : 'Activate Free Plan →'
                : isHi
                ? '🔒 Beta में पेड चेकआउट लॉक'
                : '🔒 Paid Checkout Locked in Beta'}
            </Text>
          </TouchableOpacity>

          {typeof onOpenWallet === 'function' ? (
            <TouchableOpacity onPress={onOpenWallet} style={{ alignItems: 'center', marginTop: 4 }}>
              <Text style={{ color: T.sub, fontSize: fs(11), fontWeight: '700' }}>
                {isHi
                  ? 'प्रमोशनल क्रेडिट्स के लिए Wallet देखें (अलग लेज़र)'
                  : 'View Wallet for promotional credits (separate ledger)'}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}

      {/* Collapsible Free Benefits & Revenue Separation Reference */}
      <View style={[styles.card, { backgroundColor: T.card, borderColor: T.border }]}>
        <TouchableOpacity
          onPress={() => setShowPolicyDetails((v) => !v)}
          style={styles.rowBetween}
        >
          <Text style={{ color: T.text, fontSize: fs(12.5), fontWeight: '800' }}>
            {isHi
              ? 'Free Common सुविधाएँ व Revenue Separation'
              : 'Free Common Benefits & Revenue Separation'}
          </Text>
          <Text style={{ color: T.tealBright, fontSize: fs(13), fontWeight: '900' }}>
            {showPolicyDetails ? '−' : '+'}
          </Text>
        </TouchableOpacity>

        {showPolicyDetails ? (
          <View style={{ gap: 8, marginTop: 4 }}>
            <View style={{ gap: 2 }}>
              {COMMON_FREE_BENEFITS.map((b) => (
                <Text key={b} style={{ color: T.sub, fontSize: fs(10.5) }}>
                  • {b}
                </Text>
              ))}
            </View>
            <View style={[styles.divider, { backgroundColor: T.border }]} />
            <View style={{ gap: 2 }}>
              {REVENUE_STREAM_OWNERS.map((r) => (
                <Text key={r.stream} style={{ color: T.sub, fontSize: fs(10.5) }}>
                  {`${r.stream} → ${r.owner}`}
                </Text>
              ))}
            </View>
          </View>
        ) : null}
      </View>

      {/* Trust Strip */}
      <View style={[styles.trustStrip, { backgroundColor: T.card, borderColor: T.border }]}>
        {[
          { ic: '🛡', t: 'Verified\nCheckout' },
          { ic: '⚡', t: 'Idempotent\nActivation' },
          { ic: '↻', t: 'Safe Upgrade\n& Renewal' },
          { ic: '🎧', t: 'Dedicated\nSupport' },
        ].map((item) => (
          <View key={item.t} style={styles.trustCol}>
            <Text style={{ fontSize: fs(14) }}>{item.ic}</Text>
            <Text style={{ color: T.sub, fontSize: fs(9.5), textAlign: 'center', fontWeight: '700' }}>
              {item.t}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollBody: { padding: 13, paddingBottom: 110, gap: 11 },
  card: { borderRadius: 15, borderWidth: 1, padding: 12, gap: 9 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  iconBtn: { width: 30, height: 30, borderRadius: 15, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  currentBar: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 12, borderWidth: 1 },
  crownBox: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  activePill: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 999 },
  betaBanner: { borderRadius: 11, borderWidth: 1, padding: 10 },
  miniChip: { paddingHorizontal: 7, paddingVertical: 4, borderRadius: 8, borderWidth: 1 },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  catBox: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 9, paddingVertical: 7, borderRadius: 10, borderWidth: 1, width: '48.8%' },
  planCard: { borderRadius: 13, borderWidth: 1.5, padding: 11 },
  badgePill: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  checkoutBtn: { marginTop: 6, paddingVertical: 11, borderRadius: 11, alignItems: 'center' },
  divider: { height: 1, marginVertical: 2 },
  trustStrip: { flexDirection: 'row', borderRadius: 14, borderWidth: 1, paddingVertical: 10, paddingHorizontal: 6 },
  trustCol: { flex: 1, alignItems: 'center', gap: 3 },
});
