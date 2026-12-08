/**
 * Trade SETUU — Business Dashboard Screen (v2.0)
 * File: src/features/businessDashboard/screens/BusinessDashboardScreen.js
 *
 * Connected Business Control Centre with two top toggles:
 * 1. Business Overview
 * 2. Operations & Activity
 * (No bottom navigation bar; delegates feature ownership to source modules.)
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
  StatusBar,
} from 'react-native';

const DATE_RANGES = ['Today', '7 Days', '30 Days', '90 Days', 'Custom'];

const DASHBOARD_STRINGS = {
  English: {
    screenTitle: 'Business Dashboard',
    screenSub: 'My Business Control Centre',
    tabOverview: 'Business Overview',
    tabOperations: 'Operations & Activity',
    verifiedBadge: 'Verified',
    unverifiedBadge: 'Verification Pending',
    profileStrengthLabel: 'Profile',
    viewReports: 'View Reports →',
    viewDetails: 'View Details →',
    viewAll: 'View All →',
    pendingLabel: 'Pending',
    totalDealsLabel: 'Total Deals',
    kpiEnquiries: 'Enquiries',
    kpiActiveDeals: 'Active Deals',
    kpiOrders: 'Confirmed Orders',
    kpiShipments: 'Active Shipments',
    actionCentreTitle: 'My Action Centre',
    noPendingActions: 'No pending actions right now',
    noPendingSub: 'All module alerts and follow-ups are clear.',
    pipelineTitle: 'Business Pipeline',
    pipelineStages: ['Leads', 'Negotiation', 'Confirmed', 'Completed'],
    performanceTitle: 'Business Performance',
    noPerformanceData: 'No historical performance data yet',
    noPerformanceSub: 'Metrics will appear as trade and deal activity is recorded.',
    docActivityTitle: 'Document Activity (DocForge)',
    docQuotations: 'Quotations',
    docPi: 'PI',
    docPo: 'PO',
    docOthers: 'Others',
    noDocsYet: 'No recent document activity',
    noDocsSub: 'Documents created or shared in DocForge will appear here.',
    logisticsTitle: 'Shipment & Logistics',
    shipReady: 'Ready',
    shipTransit: 'In Transit',
    shipArriving: 'Arriving Soon',
    shipDelayed: 'Delayed',
    noShipmentsYet: 'No active shipment records',
    noShipmentsSub: 'Shipment status updates come from Global Logistics Hub.',
    financialTitle: 'Financial Overview',
    finReceivables: 'Receivables',
    finPayables: 'Payables',
    finWalletEscrow: 'Wallet & Escrow',
    noFinancialData: 'Financial summary unavailable',
    noFinancialSub: 'Connect or open Wallet & Escrow to view balances.',
    commodityTitle: 'Commodity Snapshot',
    myCommodities: 'My Commodities →',
    noCommoditiesYet: 'No commodities or catalogue items listed yet',
    noCommoditiesSub: 'Add products in your catalogue or business profile.',
    recentActivityTitle: 'Recent Business Activity',
    noActivityYet: 'No recent business activity',
    noActivitySub: 'Events from DocForge, Setu Desk, Logistics, and Trade Network will appear here.',
    quickActionsTitle: 'Quick Actions',
    qaQuote: 'Create Quote',
    qaPi: 'Create PI',
    qaPo: 'Create PO',
    qaProduct: 'Add Product',
    qaBuyers: 'Find Buyers',
    qaSuppliers: 'Find Suppliers',
    openModuleHint: 'Tap to open module',
  },
  हिन्दी: {
    screenTitle: 'बिज़नेस डैशबोर्ड',
    screenSub: 'मेरा बिज़नेस कंट्रोल सेंटर',
    tabOverview: 'बिज़नेस ओवरव्यू',
    tabOperations: 'ऑपरेशंस व एक्टिविटी',
    verifiedBadge: 'सत्यापित',
    unverifiedBadge: 'सत्यापन लंबित',
    profileStrengthLabel: 'प्रोफ़ाइल',
    viewReports: 'रिपोर्ट देखें →',
    viewDetails: 'विवरण देखें →',
    viewAll: 'सभी देखें →',
    pendingLabel: 'लंबित',
    totalDealsLabel: 'कुल डील्स',
    kpiEnquiries: 'इन्क्वायरीज़',
    kpiActiveDeals: 'सक्रिय डील्स',
    kpiOrders: 'कन्फ़र्म ऑर्डर्स',
    kpiShipments: 'सक्रिय शिपमेंट्स',
    actionCentreTitle: 'मेरा एक्शन सेंटर',
    noPendingActions: 'अभी कोई लंबित कार्य नहीं है',
    noPendingSub: 'संबंधित मॉड्यूल्स में सभी अपडेट्स क्लियर हैं।',
    pipelineTitle: 'बिज़नेस पाइपलाइन',
    pipelineStages: ['लीड्स', 'नेगोशिएशन', 'कन्फ़र्म', 'पूर्ण'],
    performanceTitle: 'बिज़नेस परफ़ॉर्मेंस',
    noPerformanceData: 'अभी कोई ऐतिहासिक परफ़ॉर्मेंस डेटा नहीं है',
    noPerformanceSub: 'ट्रेड और डील गतिविधियों के साथ आंकड़े यहाँ दिखेंगे।',
    docActivityTitle: 'डॉक्यूमेंट एक्टिविटी (DocForge)',
    docQuotations: 'कोटेशन्स',
    docPi: 'PI',
    docPo: 'PO',
    docOthers: 'अन्य',
    noDocsYet: 'हाल की कोई डॉक्यूमेंट एक्टिविटी नहीं है',
    noDocsSub: 'DocForge में बनाए या शेयर किए गए डॉक्यूमेंट्स यहाँ दिखेंगे।',
    logisticsTitle: 'शिपमेंट और लॉजिस्टिक्स',
    shipReady: 'तैयार',
    shipTransit: 'ट्रांज़िट में',
    shipArriving: 'आने वाला',
    shipDelayed: 'विलंबित',
    noShipmentsYet: 'कोई सक्रिय शिपमेंट रिकॉर्ड नहीं है',
    noShipmentsSub: 'शिपमेंट अपडेट्स Global Logistics Hub से आते हैं।',
    financialTitle: 'फ़ाइनेंशियल ओवरव्यू',
    finReceivables: 'प्राप्य राशि',
    finPayables: 'देय राशि',
    finWalletEscrow: 'वॉलेट और एस्क्रो',
    noFinancialData: 'फ़ाइनेंशियल समरी उपलब्ध नहीं है',
    noFinancialSub: 'बैलेंस देखने के लिए Wallet & Escrow खोलें।',
    commodityTitle: 'कमोडिटी स्नैपशॉट',
    myCommodities: 'मेरी कमोडिटीज़ →',
    noCommoditiesYet: 'अभी कोई कमोडिटी या प्रोडक्ट सूचीबद्ध नहीं है',
    noCommoditiesSub: 'अपने कैटलॉग या बिज़नेस प्रोफ़ाइल में आइटम जोड़ें।',
    recentActivityTitle: 'हाल की बिज़नेस एक्टिविटी',
    noActivityYet: 'हाल की कोई बिज़नेस एक्टिविटी नहीं है',
    noActivitySub: 'DocForge, Setu Desk, Logistics और Trade Network के इवेंट्स यहाँ दिखेंगे।',
    quickActionsTitle: 'क्विक एक्शन्स',
    qaQuote: 'कोटेशन बनाएँ',
    qaPi: 'PI बनाएँ',
    qaPo: 'PO बनाएँ',
    qaProduct: 'प्रोडक्ट जोड़ें',
    qaBuyers: 'बायर्स खोजें',
    qaSuppliers: 'सप्लायर्स खोजें',
    openModuleHint: 'मॉड्यूल खोलने के लिए टैप करें',
  },
};

function getStrings(appLanguage) {
  return DASHBOARD_STRINGS[appLanguage] || DASHBOARD_STRINGS.English;
}

function formatAmount(value, currency = '') {
  if (typeof value !== 'number' || Number.isNaN(value)) return '—';
  const formatted = value.toLocaleString('en-US', {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return currency ? `${currency} ${formatted}` : formatted;
}

export default function BusinessDashboardScreen({
  profile = {},
  summaryData = null,
  isDark = true,
  themeColors = null,
  appLanguage = 'English',
  fontScale = 1,
  onNavigateModule,
  onOpenRecord,
  onRefresh,
  style,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const strings = useMemo(() => getStrings(appLanguage), [appLanguage]);

  const [activeToggle, setActiveToggle] = useState('overview'); // 'overview' | 'operations'
  const [selectedRange, setSelectedRange] = useState('30 Days');
  const [refreshing, setRefreshing] = useState(false);

  const palette = useMemo(() => {
    const base = isDark
      ? {
          bg: '#0D171B',
          card: '#172329',
          surface: '#202D32',
          border: '#304047',
          divider: '#253339',
          text: '#F1F5F6',
          subtext: '#A7B4B8',
          teal: '#17A99B',
          tealSoft: 'rgba(23, 169, 155, 0.16)',
          amber: '#E6B65C',
          amberSoft: 'rgba(230, 182, 92, 0.16)',
          danger: '#EF4444',
          dangerSoft: 'rgba(239, 68, 68, 0.16)',
          success: '#10B981',
        }
      : {
          bg: '#F3F6F7',
          card: '#FFFFFF',
          surface: '#E9EFF0',
          border: '#D6E0E2',
          divider: '#E1EAEC',
          text: '#172329',
          subtext: '#66777D',
          teal: '#17A99B',
          tealSoft: 'rgba(23, 169, 155, 0.13)',
          amber: '#C9932E',
          amberSoft: 'rgba(201, 147, 46, 0.14)',
          danger: '#DC2626',
          dangerSoft: 'rgba(220, 38, 38, 0.12)',
          success: '#059669',
        };

    if (!themeColors) return base;
    return {
      ...base,
      bg: themeColors.bg || base.bg,
      card: themeColors.card || base.card,
      surface: themeColors.pill || themeColors.surface || base.surface,
      border: themeColors.border || base.border,
      text: themeColors.text || base.text,
      subtext: themeColors.sub || themeColors.subtext || base.subtext,
      teal: themeColors.accent || themeColors.teal || base.teal,
      amber: themeColors.gold || themeColors.amber || base.amber,
    };
  }, [isDark, themeColors]);

  const business = profile?.business || {};
  const personal = profile?.personal || {};

  const businessName =
    business.companyName || personal.fullName || 'Business Profile';
  const businessRole =
    business.businessType || personal.designation || 'Business Account';
  const locationText = [business.city, business.state, business.country]
    .filter(Boolean)
    .join(', ');
  const isVerified = Boolean(
    profile?.verification?.isVerified ||
      profile?.verification?.basicVerified ||
      business.iecCode ||
      business.gstNumber
  );
  const profileCompletion =
    typeof profile?.profileStrength === 'number'
      ? `${Math.min(100, Math.max(0, Math.round(profile.profileStrength)))}%`
      : null;

  const data = summaryData && typeof summaryData === 'object' ? summaryData : {};

  const kpis = {
    enquiries: data.kpis?.enquiries ?? null,
    activeDeals: data.kpis?.activeDeals ?? null,
    confirmedOrders: data.kpis?.confirmedOrders ?? null,
    activeShipments: data.kpis?.activeShipments ?? null,
  };

  const actionItems = Array.isArray(data.actionItems) ? data.actionItems : [];

  const pipelineCounts = {
    leads: data.pipeline?.leads ?? 0,
    negotiation: data.pipeline?.negotiation ?? 0,
    confirmed: data.pipeline?.confirmed ?? 0,
    completed: data.pipeline?.completed ?? 0,
  };
  const totalPipelineDeals =
    data.pipeline?.totalDeals ??
    pipelineCounts.leads +
      pipelineCounts.negotiation +
      pipelineCounts.confirmed +
      pipelineCounts.completed;

  const performancePoints = Array.isArray(data.performanceSeries)
    ? data.performanceSeries
    : [];

  const docActivity = {
    quotations: data.documents?.quotations ?? 0,
    pi: data.documents?.pi ?? 0,
    po: data.documents?.po ?? 0,
    others: data.documents?.others ?? 0,
    recent: Array.isArray(data.documents?.recent) ? data.documents.recent : [],
  };

  const logisticsSummary = {
    ready: data.logistics?.ready ?? 0,
    inTransit: data.logistics?.inTransit ?? 0,
    arrivingSoon: data.logistics?.arrivingSoon ?? 0,
    delayed: data.logistics?.delayed ?? 0,
  };

  const financialSummary = {
    currency: data.financial?.currency || '',
    receivables: data.financial?.receivables ?? null,
    payables: data.financial?.payables ?? null,
    walletEscrow: data.financial?.walletEscrow ?? null,
  };

  const commodities = Array.isArray(data.commodities) ? data.commodities : [];
  const recentActivities = Array.isArray(data.recentActivities)
    ? data.recentActivities
    : [];

  const navigateTo = useCallback(
    (moduleKey, payload = null) => {
      if (typeof onNavigateModule === 'function') {
        onNavigateModule(moduleKey, payload);
      }
    },
    [onNavigateModule]
  );

  const openRecord = useCallback(
    (record) => {
      if (typeof onOpenRecord === 'function') {
        onOpenRecord(record);
      } else if (record?.module) {
        navigateTo(record.module, record);
      }
    },
    [onOpenRecord, navigateTo]
  );

  const handleRefresh = useCallback(async () => {
    if (typeof onRefresh !== 'function') return;
    try {
      setRefreshing(true);
      await onRefresh(selectedRange);
    } finally {
      setRefreshing(false);
    }
  }, [onRefresh, selectedRange]);

  const renderOverviewTab = () => (
    <View style={styles.pageGap}>
      {/* KPI Summary Cards */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: palette.text, fontSize: fs(15) }]}>
            {strings.tabOverview}
          </Text>
          <TouchableOpacity onPress={() => navigateTo('analytics')}>
            <Text style={[styles.linkTxt, { color: palette.teal, fontSize: fs(12) }]}>
              {strings.viewReports}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.kpiGrid}>
          {[
            {
              key: 'enquiries',
              label: strings.kpiEnquiries,
              val: kpis.enquiries,
              module: 'setu_desk',
              accent: palette.teal,
            },
            {
              key: 'deals',
              label: strings.kpiActiveDeals,
              val: kpis.activeDeals,
              module: 'trade_network',
              accent: palette.amber,
            },
            {
              key: 'orders',
              label: strings.kpiOrders,
              val: kpis.confirmedOrders,
              module: 'docforge',
              accent: palette.teal,
            },
            {
              key: 'shipments',
              label: strings.kpiShipments,
              val: kpis.activeShipments,
              module: 'logistics',
              accent: palette.amber,
            },
          ].map((kpi) => (
            <TouchableOpacity
              key={kpi.key}
              activeOpacity={0.82}
              onPress={() => navigateTo(kpi.module, { filterRange: selectedRange })}
              style={[
                styles.kpiBox,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <Text
                style={[styles.kpiLabel, { color: palette.subtext, fontSize: fs(11) }]}
                numberOfLines={1}
              >
                {kpi.label}
              </Text>
              <Text
                style={[styles.kpiValue, { color: kpi.accent, fontSize: fs(20) }]}
              >
                {kpi.val === null || kpi.val === undefined ? '—' : String(kpi.val)}
              </Text>
              <Text
                style={[styles.kpiHint, { color: palette.subtext, fontSize: fs(9.5) }]}
                numberOfLines={1}
              >
                {strings.openModuleHint}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* My Action Centre */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: palette.text, fontSize: fs(15) }]}>
            {strings.actionCentreTitle}
          </Text>
          {actionItems.length > 0 ? (
            <View
              style={[
                styles.amberPill,
                { backgroundColor: palette.amberSoft, borderColor: palette.amber },
              ]}
            >
              <Text style={[styles.amberPillTxt, { color: palette.amber, fontSize: fs(11) }]}>
                {`${actionItems.length} ${strings.pendingLabel}`}
              </Text>
            </View>
          ) : null}
        </View>

        {actionItems.length === 0 ? (
          <View
            style={[
              styles.emptyBox,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.emptyTitle, { color: palette.text, fontSize: fs(13) }]}>
              {strings.noPendingActions}
            </Text>
            <Text style={[styles.emptySub, { color: palette.subtext, fontSize: fs(11.5) }]}>
              {strings.noPendingSub}
            </Text>
          </View>
        ) : (
          <View style={styles.listGap}>
            {actionItems.map((act, idx) => (
              <TouchableOpacity
                key={act.id || `act_${idx}`}
                activeOpacity={0.82}
                onPress={() => openRecord(act)}
                style={[
                  styles.actionRowCard,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.rowTitle, { color: palette.text, fontSize: fs(12.5) }]}
                    numberOfLines={1}
                  >
                    {act.title || 'Action Required'}
                  </Text>
                  {act.subtitle ? (
                    <Text
                      style={[styles.rowSub, { color: palette.subtext, fontSize: fs(11) }]}
                      numberOfLines={1}
                    >
                      {act.subtitle}
                    </Text>
                  ) : null}
                </View>
                <Text style={[styles.chevronTxt, { color: palette.amber, fontSize: fs(14) }]}>
                  ›
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Deal / Business Pipeline */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: palette.text, fontSize: fs(15) }]}>
            {strings.pipelineTitle}
          </Text>
          <Text style={[styles.subMetaTxt, { color: palette.subtext, fontSize: fs(11.5) }]}>
            {`${strings.totalDealsLabel}: ${totalPipelineDeals}`}
          </Text>
        </View>

        <View style={styles.pipelineRow}>
          {[
            { label: strings.pipelineStages[0], count: pipelineCounts.leads, stage: 'leads' },
            { label: strings.pipelineStages[1], count: pipelineCounts.negotiation, stage: 'negotiation' },
            { label: strings.pipelineStages[2], count: pipelineCounts.confirmed, stage: 'confirmed' },
            { label: strings.pipelineStages[3], count: pipelineCounts.completed, stage: 'completed' },
          ].map((st, idx) => {
            const isConfirmed = idx === 2;
            return (
              <TouchableOpacity
                key={st.stage}
                activeOpacity={0.82}
                onPress={() => navigateTo('trade_network', { pipelineStage: st.stage })}
                style={[
                  styles.pipelineStep,
                  {
                    backgroundColor: isConfirmed ? palette.amberSoft : palette.surface,
                    borderColor: isConfirmed ? palette.amber : palette.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.pipelineLabel,
                    { color: isConfirmed ? palette.amber : palette.text, fontSize: fs(10.5) },
                  ]}
                  numberOfLines={1}
                >
                  {st.label}
                </Text>
                <Text
                  style={[styles.pipelineCount, { color: palette.text, fontSize: fs(15) }]}
                >
                  {String(st.count)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Business Performance */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: palette.text, fontSize: fs(15) }]}>
            {strings.performanceTitle}
          </Text>
          <Text style={[styles.subMetaTxt, { color: palette.subtext, fontSize: fs(11.5) }]}>
            {selectedRange}
          </Text>
        </View>

        {performancePoints.length === 0 ? (
          <View
            style={[
              styles.emptyBox,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.emptyTitle, { color: palette.text, fontSize: fs(13) }]}>
              {strings.noPerformanceData}
            </Text>
            <Text style={[styles.emptySub, { color: palette.subtext, fontSize: fs(11.5) }]}>
              {strings.noPerformanceSub}
            </Text>
          </View>
        ) : (
          <View style={styles.perfList}>
            {performancePoints.map((pt, idx) => (
              <View
                key={pt.label || `perf_${idx}`}
                style={[
                  styles.perfItem,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <Text style={[styles.perfPeriod, { color: palette.subtext, fontSize: fs(10.5) }]}>
                  {pt.label}
                </Text>
                <Text style={[styles.perfVal, { color: palette.teal, fontSize: fs(13) }]}>
                  {String(pt.value ?? '—')}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </View>
  );

  const renderOperationsTab = () => (
    <View style={styles.pageGap}>
      {/* DocForge Document Activity Summary */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: palette.text, fontSize: fs(15) }]}>
            {strings.docActivityTitle}
          </Text>
          <TouchableOpacity onPress={() => navigateTo('docforge')}>
            <Text style={[styles.linkTxt, { color: palette.teal, fontSize: fs(12) }]}>
              {strings.viewAll}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.miniStatRow}>
          {[
            { label: strings.docQuotations, count: docActivity.quotations, docType: 'QUOTE' },
            { label: strings.docPi, count: docActivity.pi, docType: 'PI' },
            { label: strings.docPo, count: docActivity.po, docType: 'PO' },
            { label: strings.docOthers, count: docActivity.others, docType: 'ALL' },
          ].map((item) => (
            <TouchableOpacity
              key={item.label}
              onPress={() => navigateTo('docforge', { docType: item.docType })}
              style={[
                styles.miniStatBox,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <Text style={[styles.miniStatNum, { color: palette.text, fontSize: fs(16) }]}>
                {String(item.count)}
              </Text>
              <Text
                style={[styles.miniStatLbl, { color: palette.subtext, fontSize: fs(10.5) }]}
                numberOfLines={1}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {docActivity.recent.length === 0 ? (
          <View
            style={[
              styles.emptyBox,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.emptyTitle, { color: palette.text, fontSize: fs(12.5) }]}>
              {strings.noDocsYet}
            </Text>
            <Text style={[styles.emptySub, { color: palette.subtext, fontSize: fs(11) }]}>
              {strings.noDocsSub}
            </Text>
          </View>
        ) : (
          <View style={styles.listGap}>
            {docActivity.recent.map((doc, idx) => (
              <TouchableOpacity
                key={doc.id || `doc_${idx}`}
                onPress={() => openRecord({ ...doc, module: 'docforge' })}
                style={[
                  styles.recordRow,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.rowTitle, { color: palette.text, fontSize: fs(12.5) }]}
                    numberOfLines={1}
                  >
                    {`${doc.docNumber || doc.title || 'Document'} · ${doc.counterparty || ''}`}
                  </Text>
                  <Text
                    style={[styles.rowSub, { color: palette.subtext, fontSize: fs(11) }]}
                    numberOfLines={1}
                  >
                    {[doc.docType, doc.amount, doc.date].filter(Boolean).join(' • ')}
                  </Text>
                </View>
                {doc.status ? (
                  <View
                    style={[
                      styles.statusTag,
                      { backgroundColor: palette.tealSoft, borderColor: palette.teal },
                    ]}
                  >
                    <Text style={[styles.statusTagTxt, { color: palette.teal, fontSize: fs(10.5) }]}>
                      {doc.status}
                    </Text>
                  </View>
                ) : null}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Shipment & Logistics Overview */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: palette.text, fontSize: fs(15) }]}>
            {strings.logisticsTitle}
          </Text>
          <TouchableOpacity onPress={() => navigateTo('logistics')}>
            <Text style={[styles.linkTxt, { color: palette.teal, fontSize: fs(12) }]}>
              {strings.viewAll}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.miniStatRow}>
          {[
            { label: strings.shipReady, count: logisticsSummary.ready, tone: palette.text },
            { label: strings.shipTransit, count: logisticsSummary.inTransit, tone: palette.teal },
            { label: strings.shipArriving, count: logisticsSummary.arrivingSoon, tone: palette.amber },
            { label: strings.shipDelayed, count: logisticsSummary.delayed, tone: palette.danger },
          ].map((sh) => (
            <TouchableOpacity
              key={sh.label}
              onPress={() => navigateTo('logistics')}
              style={[
                styles.miniStatBox,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <Text style={[styles.miniStatNum, { color: sh.tone, fontSize: fs(16) }]}>
                {String(sh.count)}
              </Text>
              <Text
                style={[styles.miniStatLbl, { color: palette.subtext, fontSize: fs(10.5) }]}
                numberOfLines={1}
              >
                {sh.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Financial Overview */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: palette.text, fontSize: fs(15) }]}>
            {strings.financialTitle}
          </Text>
          <TouchableOpacity onPress={() => navigateTo('wallet')}>
            <Text style={[styles.linkTxt, { color: palette.teal, fontSize: fs(12) }]}>
              {strings.viewDetails}
            </Text>
          </TouchableOpacity>
        </View>

        {financialSummary.receivables === null &&
        financialSummary.payables === null &&
        financialSummary.walletEscrow === null ? (
          <View
            style={[
              styles.emptyBox,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.emptyTitle, { color: palette.text, fontSize: fs(12.5) }]}>
              {strings.noFinancialData}
            </Text>
            <Text style={[styles.emptySub, { color: palette.subtext, fontSize: fs(11) }]}>
              {strings.noFinancialSub}
            </Text>
          </View>
        ) : (
          <View style={styles.finRow}>
            {[
              {
                label: strings.finReceivables,
                val: formatAmount(financialSummary.receivables, financialSummary.currency),
                tone: palette.teal,
              },
              {
                label: strings.finPayables,
                val: formatAmount(financialSummary.payables, financialSummary.currency),
                tone: palette.amber,
              },
              {
                label: strings.finWalletEscrow,
                val: formatAmount(financialSummary.walletEscrow, financialSummary.currency),
                tone: palette.text,
              },
            ].map((fin) => (
              <TouchableOpacity
                key={fin.label}
                onPress={() => navigateTo('wallet')}
                style={[
                  styles.finBox,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <Text
                  style={[styles.finLabel, { color: palette.subtext, fontSize: fs(10.5) }]}
                  numberOfLines={1}
                >
                  {fin.label}
                </Text>
                <Text
                  style={[styles.finVal, { color: fin.tone, fontSize: fs(12.5) }]}
                  numberOfLines={1}
                >
                  {fin.val}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Commodity Snapshot */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: palette.text, fontSize: fs(15) }]}>
            {strings.commodityTitle}
          </Text>
          <TouchableOpacity onPress={() => navigateTo('catalogue')}>
            <Text style={[styles.linkTxt, { color: palette.teal, fontSize: fs(12) }]}>
              {strings.myCommodities}
            </Text>
          </TouchableOpacity>
        </View>

        {commodities.length === 0 ? (
          <View
            style={[
              styles.emptyBox,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.emptyTitle, { color: palette.text, fontSize: fs(12.5) }]}>
              {strings.noCommoditiesYet}
            </Text>
            <Text style={[styles.emptySub, { color: palette.subtext, fontSize: fs(11) }]}>
              {strings.noCommoditiesSub}
            </Text>
          </View>
        ) : (
          <View style={styles.commodityGrid}>
            {commodities.map((c, idx) => (
              <TouchableOpacity
                key={c.id || `comm_${idx}`}
                onPress={() => openRecord({ ...c, module: 'catalogue' })}
                style={[
                  styles.commodityChip,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <Text
                  style={[styles.commodityName, { color: palette.text, fontSize: fs(12) }]}
                  numberOfLines={1}
                >
                  {c.name}
                </Text>
                {c.meta ? (
                  <Text
                    style={[styles.commodityMeta, { color: palette.subtext, fontSize: fs(10.5) }]}
                    numberOfLines={1}
                  >
                    {c.meta}
                  </Text>
                ) : null}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Recent Business Activity */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: palette.text, fontSize: fs(15) }]}>
            {strings.recentActivityTitle}
          </Text>
        </View>

        {recentActivities.length === 0 ? (
          <View
            style={[
              styles.emptyBox,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.emptyTitle, { color: palette.text, fontSize: fs(12.5) }]}>
              {strings.noActivityYet}
            </Text>
            <Text style={[styles.emptySub, { color: palette.subtext, fontSize: fs(11) }]}>
              {strings.noActivitySub}
            </Text>
          </View>
        ) : (
          <View style={styles.listGap}>
            {recentActivities.map((ev, idx) => (
              <TouchableOpacity
                key={ev.id || `ev_${idx}`}
                onPress={() => openRecord(ev)}
                style={[
                  styles.recordRow,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <View
                  style={[
                    styles.dotIndicator,
                    { backgroundColor: idx % 2 === 0 ? palette.teal : palette.amber },
                  ]}
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.rowTitle, { color: palette.text, fontSize: fs(12.5) }]}
                    numberOfLines={1}
                  >
                    {ev.title}
                  </Text>
                  {ev.detail ? (
                    <Text
                      style={[styles.rowSub, { color: palette.subtext, fontSize: fs(11) }]}
                      numberOfLines={1}
                    >
                      {ev.detail}
                    </Text>
                  ) : null}
                </View>
                {ev.timeLabel ? (
                  <Text style={[styles.timeTxt, { color: palette.subtext, fontSize: fs(10.5) }]}>
                    {ev.timeLabel}
                  </Text>
                ) : null}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Quick Actions */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: palette.text, fontSize: fs(15) }]}>
          {strings.quickActionsTitle}
        </Text>

        <View style={styles.quickGrid}>
          {[
            { label: strings.qaQuote, action: () => navigateTo('docforge', { docType: 'QUOTE' }) },
            { label: strings.qaPi, action: () => navigateTo('docforge', { docType: 'PI' }) },
            { label: strings.qaPo, action: () => navigateTo('docforge', { docType: 'PO' }) },
            { label: strings.qaProduct, action: () => navigateTo('catalogue', { action: 'add' }) },
            { label: strings.qaBuyers, action: () => navigateTo('trade_network', { role: 'buyer' }) },
            { label: strings.qaSuppliers, action: () => navigateTo('trade_network', { role: 'supplier' }) },
          ].map((qa) => (
            <TouchableOpacity
              key={qa.label}
              activeOpacity={0.82}
              onPress={qa.action}
              style={[
                styles.quickBtn,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <Text
                style={[styles.quickBtnTxt, { color: palette.text, fontSize: fs(11.5) }]}
                numberOfLines={1}
              >
                {qa.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );

  return (
    <View style={[styles.root, { backgroundColor: palette.bg }, style]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={palette.bg}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={palette.teal}
            colors={[palette.teal]}
          />
        }
      >
        {/* Top Title + Date Range Selector */}
        <View style={styles.topHeaderBlock}>
          <View style={styles.sectionHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.mainTitle, { color: palette.text, fontSize: fs(20) }]}>
                {strings.screenTitle}
              </Text>
              <Text style={[styles.mainSub, { color: palette.subtext, fontSize: fs(12) }]}>
                {strings.screenSub}
              </Text>
            </View>
          </View>

          {/* 2 Top Toggles: Business Overview | Operations & Activity (No Bottom Nav) */}
          <View
            style={[
              styles.twoToggleBar,
              { backgroundColor: palette.card, borderColor: palette.border },
            ]}
          >
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setActiveToggle('overview')}
              style={[
                styles.toggleBtn,
                activeToggle === 'overview' && { backgroundColor: palette.teal },
              ]}
            >
              <Text
                style={[
                  styles.toggleTxt,
                  {
                    color: activeToggle === 'overview' ? '#071416' : palette.text,
                    fontSize: fs(12.5),
                  },
                ]}
                numberOfLines={1}
              >
                {strings.tabOverview}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setActiveToggle('operations')}
              style={[
                styles.toggleBtn,
                activeToggle === 'operations' && { backgroundColor: palette.teal },
              ]}
            >
              <Text
                style={[
                  styles.toggleTxt,
                  {
                    color: activeToggle === 'operations' ? '#071416' : palette.text,
                    fontSize: fs(12.5),
                  },
                ]}
                numberOfLines={1}
              >
                {strings.tabOperations}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Date Range Filter */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.rangeRow}
          >
            {DATE_RANGES.map((rng) => {
              const active = selectedRange === rng;
              return (
                <TouchableOpacity
                  key={rng}
                  onPress={() => setSelectedRange(rng)}
                  style={[
                    styles.rangeChip,
                    {
                      backgroundColor: active ? palette.tealSoft : palette.card,
                      borderColor: active ? palette.teal : palette.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.rangeTxt,
                      { color: active ? palette.teal : palette.subtext, fontSize: fs(11) },
                    ]}
                  >
                    {rng}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Business Identity Summary Card (from Profile & Business) */}
        <TouchableOpacity
          activeOpacity={0.88}
          onPress={() => navigateTo('profile')}
          style={[
            styles.identityCard,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <View style={styles.identityNameRow}>
              <Text
                style={[styles.bizName, { color: palette.text, fontSize: fs(15.5) }]}
                numberOfLines={1}
              >
                {businessName}
              </Text>
              <View
                style={[
                  styles.verBadge,
                  {
                    backgroundColor: isVerified ? palette.tealSoft : palette.amberSoft,
                    borderColor: isVerified ? palette.teal : palette.amber,
                  },
                ]}
              >
                <Text
                  style={{
                    color: isVerified ? palette.teal : palette.amber,
                    fontSize: fs(10),
                    fontWeight: '800',
                  }}
                >
                  {isVerified ? `✓ ${strings.verifiedBadge}` : strings.unverifiedBadge}
                </Text>
              </View>
            </View>

            <Text
              style={[styles.bizRole, { color: palette.subtext, fontSize: fs(11.5) }]}
              numberOfLines={1}
            >
              {businessRole}
            </Text>

            {locationText ? (
              <Text
                style={[styles.bizLoc, { color: palette.subtext, fontSize: fs(11) }]}
                numberOfLines={1}
              >
                {`📍 ${locationText}`}
              </Text>
            ) : null}
          </View>

          {profileCompletion ? (
            <View
              style={[
                styles.strengthBox,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <Text style={{ color: palette.subtext, fontSize: fs(9.5), fontWeight: '700' }}>
                {strings.profileStrengthLabel}
              </Text>
              <Text style={{ color: palette.amber, fontSize: fs(13.5), fontWeight: '900' }}>
                {profileCompletion}
              </Text>
            </View>
          ) : null}
        </TouchableOpacity>

        {/* Active Toggle Content */}
        {activeToggle === 'overview' ? renderOverviewTab() : renderOperationsTab()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scrollContent: {
    padding: 14,
    paddingBottom: 28,
    gap: 12,
  },
  topHeaderBlock: {
    gap: 10,
  },
  mainTitle: {
    fontWeight: '900',
  },
  mainSub: {
    fontWeight: '500',
    marginTop: 1,
  },
  twoToggleBar: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleTxt: {
    fontWeight: '800',
  },
  rangeRow: {
    gap: 6,
    paddingVertical: 2,
  },
  rangeChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  rangeTxt: {
    fontWeight: '700',
  },
  identityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 14,
    borderWidth: 1,
    padding: 13,
    gap: 10,
  },
  identityNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  bizName: {
    fontWeight: '900',
  },
  verBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  bizRole: {
    fontWeight: '600',
  },
  bizLoc: {
    fontWeight: '500',
  },
  strengthBox: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  pageGap: {
    gap: 12,
  },
  sectionCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 13,
    gap: 10,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitle: {
    fontWeight: '800',
  },
  linkTxt: {
    fontWeight: '800',
  },
  subMetaTxt: {
    fontWeight: '600',
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  kpiBox: {
    width: '48.7%',
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    gap: 3,
  },
  kpiLabel: {
    fontWeight: '700',
  },
  kpiValue: {
    fontWeight: '900',
  },
  kpiHint: {
    fontWeight: '500',
  },
  amberPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  amberPillTxt: {
    fontWeight: '800',
  },
  listGap: {
    gap: 8,
  },
  actionRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 11,
    borderWidth: 1,
    padding: 10,
    gap: 8,
  },
  rowTitle: {
    fontWeight: '800',
  },
  rowSub: {
    fontWeight: '500',
    marginTop: 2,
  },
  chevronTxt: {
    fontWeight: '900',
  },
  pipelineRow: {
    flexDirection: 'row',
    gap: 6,
  },
  pipelineStep: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 5,
    alignItems: 'center',
    gap: 2,
  },
  pipelineLabel: {
    fontWeight: '800',
  },
  pipelineCount: {
    fontWeight: '900',
  },
  perfList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  perfItem: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    minWidth: 88,
    gap: 2,
  },
  perfPeriod: {
    fontWeight: '600',
  },
  perfVal: {
    fontWeight: '900',
  },
  miniStatRow: {
    flexDirection: 'row',
    gap: 7,
  },
  miniStatBox: {
    flex: 1,
    borderRadius: 11,
    borderWidth: 1,
    paddingVertical: 9,
    paddingHorizontal: 6,
    alignItems: 'center',
    gap: 2,
  },
  miniStatNum: {
    fontWeight: '900',
  },
  miniStatLbl: {
    fontWeight: '600',
  },
  recordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 11,
    borderWidth: 1,
    padding: 10,
    gap: 9,
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusTagTxt: {
    fontWeight: '800',
  },
  finRow: {
    flexDirection: 'row',
    gap: 7,
  },
  finBox: {
    flex: 1,
    borderRadius: 11,
    borderWidth: 1,
    padding: 9,
    gap: 3,
  },
  finLabel: {
    fontWeight: '600',
  },
  finVal: {
    fontWeight: '900',
  },
  commodityGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  commodityChip: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    minWidth: '47%',
    flex: 1,
    gap: 2,
  },
  commodityName: {
    fontWeight: '800',
  },
  commodityMeta: {
    fontWeight: '500',
  },
  dotIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  timeTxt: {
    fontWeight: '600',
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  quickBtn: {
    width: '31.5%',
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  quickBtnTxt: {
    fontWeight: '800',
  },
  emptyBox: {
    borderRadius: 11,
    borderWidth: 1,
    padding: 13,
    alignItems: 'center',
    gap: 3,
  },
  emptyTitle: {
    fontWeight: '800',
  },
  emptySub: {
    fontWeight: '500',
    textAlign: 'center',
  },
});
