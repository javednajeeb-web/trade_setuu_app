/**
 * Trade SETUU — Business Dashboard Overview Page (Toggle 1)
 * File: src/src/features/businessDashboard/components/DashboardOverviewPage.js
 *
 * Renders:
 * 1. Business Overview KPI Cards (Role-aware, source-linked)
 * 2. My Action Centre (Prioritized pending actions from connected modules)
 * 3. Business / Deal Pipeline (Role-based stage breakdown)
 * 4. Business Performance (Historical period series & empty states)
 */

import React, { useMemo, useCallback } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const OVERVIEW_STRINGS = {
  English: {
    overviewTitle: 'Business Overview',
    viewReports: 'View Reports →',
    kpiEnquiries: 'Enquiries',
    kpiActiveDeals: 'Active Deals',
    kpiOrders: 'Confirmed Orders',
    kpiShipments: 'Active Shipments',
    openModuleHint: 'Tap to open module',
    actionCentreTitle: 'My Action Centre',
    pendingLabel: 'Pending',
    noPendingActions: 'No pending actions right now',
    noPendingSub: 'All module alerts and follow-ups are clear.',
    pipelineTitle: 'Business Pipeline',
    totalDealsLabel: 'Total Deals',
    defaultStages: ['Leads', 'Negotiation', 'Confirmed', 'Completed'],
    performanceTitle: 'Business Performance',
    noPerformanceData: 'No historical performance data yet',
    noPerformanceSub: 'Metrics will appear as trade and deal activity is recorded.',
  },
  हिन्दी: {
    overviewTitle: 'बिज़नेस ओवरव्यू',
    viewReports: 'रिपोर्ट देखें →',
    kpiEnquiries: 'इन्क्वायरीज़',
    kpiActiveDeals: 'सक्रिय डील्स',
    kpiOrders: 'कन्फ़र्म ऑर्डर्स',
    kpiShipments: 'सक्रिय शिपमेंट्स',
    openModuleHint: 'मॉड्यूल खोलने के लिए टैप करें',
    actionCentreTitle: 'मेरा एक्शन सेंटर',
    pendingLabel: 'लंबित',
    noPendingActions: 'अभी कोई लंबित कार्य नहीं है',
    noPendingSub: 'संबंधित मॉड्यूल्स में सभी अपडेट्स क्लियर हैं।',
    pipelineTitle: 'बिज़नेस पाइपलाइन',
    totalDealsLabel: 'कुल डील्स',
    defaultStages: ['लीड्स', 'नेगोशिएशन', 'कन्फ़र्म', 'पूर्ण'],
    performanceTitle: 'बिज़नेस परफ़ॉर्मेंस',
    noPerformanceData: 'अभी कोई ऐतिहासिक परफ़ॉर्मेंस डेटा नहीं है',
    noPerformanceSub: 'ट्रेड और डील गतिविधियों के साथ आंकड़े यहाँ दिखेंगे।',
  },
};

function getStrings(appLanguage) {
  return OVERVIEW_STRINGS[appLanguage] || OVERVIEW_STRINGS.English;
}

export default function DashboardOverviewPage({
  summary = {},
  selectedRange = '30 Days',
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
          dangerSoft: 'rgba(248, 113, 113, 0.16)',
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
          dangerSoft: 'rgba(220, 38, 38, 0.12)',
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
      dangerSoft: ext.dangerSoft || base.dangerSoft,
      innerBg: ext.cards?.inner?.bg || ext.innerScreenBg || base.innerBg,
      innerBorder: ext.cards?.inner?.border || base.innerBorder,
    };
  }, [isDark, themeColors, incomingPalette]);

  const kpis = summary?.kpis || {};
  const actionItems = Array.isArray(summary?.actionItems) ? summary.actionItems : [];
  const pipeline = summary?.pipeline || {};
  const stages =
    Array.isArray(summary?.pipelineStages) && summary.pipelineStages.length >= 4
      ? summary.pipelineStages
      : strings.defaultStages;

  const pipelineCounts = {
    leads: pipeline.leads ?? 0,
    negotiation: pipeline.negotiation ?? 0,
    confirmed: pipeline.confirmed ?? 0,
    completed: pipeline.completed ?? 0,
  };

  const totalPipelineDeals =
    typeof pipeline.totalDeals === 'number'
      ? pipeline.totalDeals
      : pipelineCounts.leads +
        pipelineCounts.negotiation +
        pipelineCounts.confirmed +
        pipelineCounts.completed;

  const performanceSeries = Array.isArray(summary?.performanceSeries)
    ? summary.performanceSeries
    : [];

  const maxPerfVal = useMemo(() => {
    if (performanceSeries.length === 0) return 0;
    return performanceSeries.reduce((mx, item) => {
      const v = typeof item?.numericValue === 'number' ? item.numericValue : 0;
      return v > mx ? v : mx;
    }, 0);
  }, [performanceSeries]);

  const navigateTo = useCallback(
    (moduleKey, payload = null) => {
      if (typeof onNavigateModule === 'function') {
        onNavigateModule(moduleKey, payload);
      }
    },
    [onNavigateModule]
  );

  const openRecord = useCallback(
    (item) => {
      if (typeof onOpenRecord === 'function') {
        onOpenRecord(item);
      } else if (item?.module) {
        navigateTo(item.module, item);
      }
    },
    [onOpenRecord, navigateTo]
  );

  const getPriorityTone = (priority) => {
    const p = String(priority || '').toLowerCase();
    if (p === 'critical') return { color: palette.danger, bg: palette.dangerSoft };
    if (p === 'high') return { color: palette.amber, bg: palette.amberSoft };
    return { color: palette.teal, bg: palette.tealSoft };
  };

  return (
    <View style={[styles.wrap, style]}>
      {/* 1. Business Overview KPI Cards */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.sectionHeaderRow}>
          <Text style={[styles.sectionTitle, { color: palette.text, fontSize: fs(15) }]}>
            {strings.overviewTitle}
          </Text>
          <TouchableOpacity onPress={() => navigateTo('analytics', { range: selectedRange })}>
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
              <Text style={[styles.kpiValue, { color: kpi.accent, fontSize: fs(20) }]}>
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

      {/* 2. My Action Centre */}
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
              { backgroundColor: palette.innerBg, borderColor: palette.innerBorder },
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
            {actionItems.map((act, idx) => {
              const pTone = getPriorityTone(act.priority);
              return (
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

                  {act.count !== undefined && act.count !== null ? (
                    <View
                      style={[
                        styles.countTag,
                        { backgroundColor: pTone.bg, borderColor: pTone.color },
                      ]}
                    >
                      <Text style={[styles.countTagTxt, { color: pTone.color, fontSize: fs(10.5) }]}>
                        {String(act.count)}
                      </Text>
                    </View>
                  ) : null}

                  <Text style={[styles.chevronTxt, { color: palette.amber, fontSize: fs(15) }]}>
                    ›
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>

      {/* 3. Business / Deal Pipeline */}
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
            { label: stages[0], count: pipelineCounts.leads, stage: 'leads' },
            { label: stages[1], count: pipelineCounts.negotiation, stage: 'negotiation' },
            { label: stages[2], count: pipelineCounts.confirmed, stage: 'confirmed' },
            { label: stages[3], count: pipelineCounts.completed, stage: 'completed' },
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
                <Text style={[styles.pipelineCount, { color: palette.text, fontSize: fs(15.5) }]}>
                  {String(st.count)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* 4. Business Performance */}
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

        {performanceSeries.length === 0 ? (
          <View
            style={[
              styles.emptyBox,
              { backgroundColor: palette.innerBg, borderColor: palette.innerBorder },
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
          <View style={styles.perfBarsRow}>
            {performanceSeries.map((pt, idx) => {
              const rawVal = typeof pt?.numericValue === 'number' ? pt.numericValue : 0;
              const barPct =
                maxPerfVal > 0 ? Math.max(12, Math.round((rawVal / maxPerfVal) * 100)) : 20;
              return (
                <View key={pt.label || `perf_${idx}`} style={styles.perfBarCol}>
                  <Text style={[styles.perfValTxt, { color: palette.text, fontSize: fs(10) }]}>
                    {String(pt.value ?? '')}
                  </Text>
                  <View
                    style={[
                      styles.perfTrack,
                      { backgroundColor: palette.surface, borderColor: palette.border },
                    ]}
                  >
                    <View
                      style={[
                        styles.perfFill,
                        {
                          height: `${barPct}%`,
                          backgroundColor: idx % 2 === 0 ? palette.teal : palette.amber,
                        },
                      ]}
                    />
                  </View>
                  <Text
                    style={[styles.perfLabelTxt, { color: palette.subtext, fontSize: fs(10) }]}
                    numberOfLines={1}
                  >
                    {pt.label}
                  </Text>
                </View>
              );
            })}
          </View>
        )}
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
  countTag: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  countTagTxt: {
    fontWeight: '900',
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
  perfBarsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
    paddingTop: 6,
  },
  perfBarCol: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  perfValTxt: {
    fontWeight: '700',
  },
  perfTrack: {
    width: '100%',
    height: 76,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  perfFill: {
    width: '100%',
    borderRadius: 6,
  },
  perfLabelTxt: {
    fontWeight: '600',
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
