/**
 * Trade SETUU — Business Dashboard Operations & Activity Page (Toggle 2)
 * File: src/src/features/businessDashboard/components/DashboardOperationsPage.js
 *
 * Renders:
 * 1. Document Activity (DocForge counts + recent documents)
 * 2. Shipment & Logistics Overview (from Global Logistics Hub)
 * 3. Financial Overview (Read-only Receivables, Payables, Wallet & Escrow)
 * 4. Commodity Snapshot (Role/profile-relevant products & commodities)
 * 5. Recent Business Activity (Unified cross-module timeline)
 * 6. Quick Actions (Navigation shortcuts to existing module workflows)
 */

import React, { useMemo, useCallback } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

const OPERATIONS_STRINGS = {
  English: {
    docActivityTitle: 'Document Activity (DocForge)',
    viewAll: 'View All →',
    viewDetails: 'View Details →',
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
    financialTitle: 'Financial Overview',
    finReceivables: 'Receivables',
    finPayables: 'Payables',
    finWalletEscrow: 'Wallet & Escrow',
    noFinancialData: 'Financial summary unavailable',
    noFinancialSub: 'Open Wallet & Escrow to view balances and settlements.',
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
  },
  हिन्दी: {
    docActivityTitle: 'डॉक्यूमेंट एक्टिविटी (DocForge)',
    viewAll: 'सभी देखें →',
    viewDetails: 'विवरण देखें →',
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
  },
};

function getStrings(appLanguage) {
  return OPERATIONS_STRINGS[appLanguage] || OPERATIONS_STRINGS.English;
}

function formatAmount(value, currency = '') {
  if (typeof value !== 'number' || Number.isNaN(value)) return '—';
  const formatted = value.toLocaleString('en-US', {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return currency ? `${currency} ${formatted}` : formatted;
}

export default function DashboardOperationsPage({
  summary = {},
  isDark = true,
  themeColors = null,
  palette: incomingPalette = null,
  appLanguage = 'English',
  fontScale = 1,
  onNavigateModule,
  onOpenRecord,
  style,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const strings = useMemo(() => getStrings(appLanguage), [appLanguage]);

  const palette = useMemo(() => {
    const ext = incomingPalette || themeColors || {};
    const base = isDark
      ? {
          card: '#20262C',
          surface: '#283038',
          border: '#35404A',
          text: '#F1F4F7',
          subtext: '#A6B2BE',
          teal: '#17A99B',
          tealSoft: 'rgba(23, 169, 155, 0.16)',
          amber: '#E6B65C',
          amberSoft: 'rgba(230, 182, 92, 0.16)',
          danger: '#F87171',
          innerBg: '#20262C',
          innerBorder: 'rgba(230, 182, 92, 0.34)',
        }
      : {
          card: '#F7F9FA',
          surface: '#EEF1F4',
          border: '#CFD6DE',
          text: '#1B2229',
          subtext: '#52606E',
          teal: '#0E8A7E',
          tealSoft: 'rgba(14, 138, 126, 0.12)',
          amber: '#C48B24',
          amberSoft: 'rgba(196, 139, 36, 0.13)',
          danger: '#DC2626',
          innerBg: '#F7F9FA',
          innerBorder: 'rgba(196, 139, 36, 0.36)',
        };

    return {
      ...base,
      card: ext.cards?.default?.bg || ext.card || base.card,
      surface: ext.pill || ext.surface || base.surface,
      border: ext.cards?.default?.border || ext.border || base.border,
      text: ext.text || base.text,
      subtext: ext.sub || ext.subtext || base.subtext,
      teal: ext.button?.primaryBg || ext.accent || ext.teal || base.teal,
      tealSoft: ext.accentSoft || ext.tealSoft || base.tealSoft,
      amber: ext.amber || ext.gold || base.amber,
      amberSoft: ext.amberSoft || base.amberSoft,
      danger: ext.danger || base.danger,
      innerBg: ext.cards?.inner?.bg || ext.innerScreenBg || base.innerBg,
      innerBorder: ext.cards?.inner?.border || base.innerBorder,
    };
  }, [isDark, themeColors, incomingPalette]);

  const docActivity = {
    quotations: summary?.documents?.quotations ?? 0,
    pi: summary?.documents?.pi ?? 0,
    po: summary?.documents?.po ?? 0,
    others: summary?.documents?.others ?? 0,
    recent: Array.isArray(summary?.documents?.recent) ? summary.documents.recent : [],
  };

  const logisticsSummary = {
    ready: summary?.logistics?.ready ?? 0,
    inTransit: summary?.logistics?.inTransit ?? 0,
    arrivingSoon: summary?.logistics?.arrivingSoon ?? 0,
    delayed: summary?.logistics?.delayed ?? 0,
  };

  const financialSummary = {
    currency: summary?.financial?.currency || '',
    receivables: summary?.financial?.receivables ?? null,
    payables: summary?.financial?.payables ?? null,
    walletEscrow: summary?.financial?.walletEscrow ?? null,
  };

  const commodities = Array.isArray(summary?.commodities) ? summary.commodities : [];
  const recentActivities = Array.isArray(summary?.recentActivities)
    ? summary.recentActivities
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

  return (
    <View style={[styles.wrap, style]}>
      {/* 1. Document Activity (DocForge) */}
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
              { backgroundColor: palette.innerBg, borderColor: palette.innerBorder },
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
                    {`${doc.docNumber || doc.title || 'Document'}${
                      doc.counterparty ? ` · ${doc.counterparty}` : ''
                    }`}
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

      {/* 2. Shipment & Logistics Overview */}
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

      {/* 3. Financial Overview */}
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
              { backgroundColor: palette.innerBg, borderColor: palette.innerBorder },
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

      {/* 4. Commodity Snapshot */}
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
              { backgroundColor: palette.innerBg, borderColor: palette.innerBorder },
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
                {c.imageUrl ? (
                  <Image
                    source={{ uri: c.imageUrl }}
                    style={styles.commodityThumb}
                    resizeMode="cover"
                  />
                ) : null}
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

      {/* 5. Recent Business Activity */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: palette.text, fontSize: fs(15) }]}>
          {strings.recentActivityTitle}
        </Text>

        {recentActivities.length === 0 ? (
          <View
            style={[
              styles.emptyBox,
              { backgroundColor: palette.innerBg, borderColor: palette.innerBorder },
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

      {/* 6. Quick Actions */}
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
}

const styles = StyleSheet.create({
  wrap: {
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
  listGap: {
    gap: 8,
  },
  recordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 11,
    borderWidth: 1,
    padding: 10,
    gap: 9,
  },
  rowTitle: {
    fontWeight: '800',
  },
  rowSub: {
    fontWeight: '500',
    marginTop: 2,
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
    padding: 8,
    minWidth: '47%',
    flex: 1,
    gap: 3,
  },
  commodityThumb: {
    width: '100%',
    height: 48,
    borderRadius: 7,
    marginBottom: 2,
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
