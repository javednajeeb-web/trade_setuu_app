/**
 * Trade SETUU — Ads & Campaign Manager Screen (v1.0)
 * File: src/src/features/ads-campaign-manager/screens/AdsCampaignManagerScreen.js
 *
 * Module: My Business
 * Features:
 * - Dashboard Header, Real Campaign KPIs & Primary Actions
 * - My Campaigns with status tabs, search & lifecycle actions (Pause/Resume/Duplicate/Archive/Edit Draft)
 * - Guided Multi-Step Campaign Creation Modal (Objective -> Format -> Source Reference ->
 *   Audience Targeting -> Placement -> Budget & Bidding -> Preview & Submit)
 * - Campaign Analytics & Advertising Billing tabs/views (accounting separation, no fabricated metrics)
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
  ADS_CAMPAIGN_OBJECTIVES,
  ADS_FORMATS_PHASE_1,
  CAMPAIGN_STATUSES,
  BIDDING_MODELS,
  AD_PLACEMENTS,
  TARGET_COUNTRIES,
  TARGET_BUSINESS_ROLES,
  TARGET_INDUSTRIES,
  CTA_OPTIONS,
  AD_ACCOUNTING_CATEGORIES,
  buildInitialCampaigns,
} from '../config/adsCampaignConfig';
import {
  calculateCampaignMetrics,
  buildAdsDashboardSummary,
  filterCampaigns,
  validateCampaignDraft,
  createCampaignRecord,
  transitionCampaignStatus,
  duplicateCampaignRecord,
} from '../services/adsCampaignService';

export default function AdsCampaignManagerScreen({
  profile = null,
  walletBalance = 500,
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
        bg: activeTheme.bg || '#181C20',
        card: activeTheme.cards?.default?.bg || activeTheme.card || '#20262C',
        innerCard: activeTheme.cards?.inner?.bg || activeTheme.surface || '#20262C',
        innerBorder: activeTheme.cards?.inner?.border || 'rgba(230, 182, 92, 0.34)',
        pill: activeTheme.pill || '#283038',
        border: activeTheme.border || '#35404A',
        text: activeTheme.text || '#F1F4F7',
        sub: activeTheme.sub || activeTheme.subtext || '#A6B2BE',
        teal: activeTheme.accent || activeTheme.teal || '#17A99B',
        tealSoft: activeTheme.accentSoft || activeTheme.tealSoft || 'rgba(23, 169, 155, 0.16)',
        amber: activeTheme.amber || activeTheme.gold || '#E6B65C',
        amberSoft: activeTheme.amberSoft || activeTheme.amberSoft || 'rgba(230, 182, 92, 0.16)',
        danger: activeTheme.danger || '#F87171',
        dangerSoft: activeTheme.dangerSoft || 'rgba(248, 113, 113, 0.16)',
        btnText: activeTheme.button?.primaryText || '#071716',
      };
    }
    return {
      bg: activeTheme.bg || '#E5E8EC',
      card: activeTheme.cards?.default?.bg || activeTheme.card || '#F7F9FA',
      innerCard: activeTheme.cards?.inner?.bg || activeTheme.surface || '#F7F9FA',
      innerBorder: activeTheme.cards?.inner?.border || 'rgba(196, 139, 36, 0.36)',
      pill: activeTheme.pill || '#EEF1F4',
      border: activeTheme.border || '#CFD6DE',
      text: activeTheme.text || '#1B2229',
      sub: activeTheme.sub || activeTheme.subtext || '#52606E',
      teal: activeTheme.accent || activeTheme.teal || '#0E8A7E',
      tealSoft: activeTheme.accentSoft || activeTheme.tealSoft || 'rgba(14, 138, 126, 0.12)',
      amber: activeTheme.amber || activeTheme.gold || '#C48B24',
      amberSoft: activeTheme.amberSoft || activeTheme.amberSoft || 'rgba(196, 139, 36, 0.13)',
      danger: activeTheme.danger || '#DC2626',
      dangerSoft: activeTheme.dangerSoft || 'rgba(220, 38, 38, 0.12)',
      btnText: activeTheme.button?.primaryText || '#FFFFFF',
    };
  }, [isDark, activeTheme]);

  const businessName =
    profile?.business?.companyName || profile?.company || 'UA EXIM Overseas';
  const defaultCurrency = profile?.business?.currency || 'INR';

  const [campaigns, setCampaigns] = useState(() => buildInitialCampaigns(businessName));
  const [sectionTab, setSectionTab] = useState('campaigns'); // 'campaigns' | 'analytics' | 'billing'
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCampaign, setSelectedCampaign] = useState(null);

  // Guided Multi-Step Campaign Builder Modal State
  const [builderOpen, setBuilderOpen] = useState(false);
  const [builderStep, setBuilderStep] = useState(1); // 1..7
  const [editingId, setEditingId] = useState(null);

  const [objectiveId, setObjectiveId] = useState('product_promotion');
  const [formatId, setFormatId] = useState('sponsored_listings');
  const [sourceType, setSourceType] = useState('product_catalogue');
  const [sourceRecordId, setSourceRecordId] = useState('');
  const [campaignName, setCampaignName] = useState('');
  const [headline, setHeadline] = useState('');
  const [description, setDescription] = useState('');
  const [cta, setCta] = useState('View Product');

  const [selectedCountries, setSelectedCountries] = useState(['UAE', 'Singapore']);
  const [selectedRoles, setSelectedRoles] = useState(['Importer', 'Buyer']);
  const [selectedIndustries, setSelectedIndustries] = useState(['Agriculture', 'Rice & Grains']);
  const [placementId, setPlacementId] = useState('product_discovery');

  const [biddingModel, setBiddingModel] = useState('cpc');
  const [bidAmount, setBidAmount] = useState('10');
  const [dailyBudget, setDailyBudget] = useState('500');
  const [totalBudget, setTotalBudget] = useState('3000');
  const [startDate, setStartDate] = useState('2026-12-13');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [policyAccepted, setPolicyAccepted] = useState(false);

  const summary = useMemo(() => buildAdsDashboardSummary(campaigns), [campaigns]);

  const visibleCampaigns = useMemo(
    () =>
      filterCampaigns(campaigns, {
        status: statusFilter,
        query: searchQuery,
      }),
    [campaigns, statusFilter, searchQuery]
  );

  const resetAndOpenBuilder = useCallback(
    (existing = null) => {
      if (existing) {
        setEditingId(existing.campaign_id);
        setCampaignName(existing.name || '');
        setObjectiveId(existing.objective_id || 'product_promotion');
        setFormatId(existing.format_id || 'sponsored_listings');
        setSourceType(existing.source_type || 'product_catalogue');
        setSourceRecordId(existing.source_record_id || '');
        setHeadline(existing.headline || '');
        setDescription(existing.description || '');
        setCta(existing.cta || 'View Product');
        setSelectedCountries(existing.audience?.countries || ['Global']);
        setSelectedRoles(existing.audience?.roles || ['Importer']);
        setSelectedIndustries(existing.audience?.industries || ['Agriculture']);
        setPlacementId(existing.placement_id || 'product_discovery');
        setBiddingModel(existing.bidding_model || 'cpc');
        setBidAmount(String(existing.bid_amount ?? '10'));
        setDailyBudget(String(existing.daily_budget ?? '500'));
        setTotalBudget(String(existing.total_budget ?? '3000'));
        setStartDate(existing.start_date || '2026-12-13');
        setEndDate(existing.end_date || '2026-12-31');
      } else {
        setEditingId(null);
        setCampaignName('');
        setObjectiveId('product_promotion');
        setFormatId('sponsored_listings');
        setSourceType('product_catalogue');
        setSourceRecordId('');
        setHeadline('');
        setDescription('');
        setCta('View Product');
        setSelectedCountries(['UAE', 'Singapore']);
        setSelectedRoles(['Importer', 'Buyer']);
        setSelectedIndustries(['Agriculture']);
        setPlacementId('product_discovery');
        setBiddingModel('cpc');
        setBidAmount('10');
        setDailyBudget('500');
        setTotalBudget('3000');
        setStartDate('2026-12-13');
        setEndDate('2026-12-31');
      }
      setPolicyAccepted(false);
      setBuilderStep(1);
      setBuilderOpen(true);
    },
    []
  );

  const toggleMultiSelection = useCallback((list, value, setter) => {
    setter((prev) => {
      const arr = Array.isArray(prev) ? prev : [];
      if (arr.includes(value)) {
        return arr.length > 1 ? arr.filter((x) => x !== value) : arr;
      }
      return [...arr, value];
    });
  }, []);

  const handleCommitCampaign = useCallback(
    (asDraft = false) => {
      const candidate = {
        campaign_id: editingId || undefined,
        name: campaignName || headline,
        objective_id: objectiveId,
        format_id: formatId,
        source_type: sourceType,
        source_record_id: sourceRecordId,
        headline: headline || campaignName,
        description,
        cta,
        placement_id: placementId,
        bidding_model: biddingModel,
        bid_amount: Number(bidAmount || 0),
        daily_budget: Number(dailyBudget || 0),
        total_budget: Number(totalBudget || 0),
        currency: defaultCurrency,
        start_date: startDate,
        end_date: endDate,
        countries: selectedCountries,
        roles: selectedRoles,
        industries: selectedIndustries,
      };

      const check = validateCampaignDraft(candidate);
      if (!check.valid) {
        Alert.alert(
          isHi ? 'विवरण अधूरा है' : 'Validation Error',
          check.errors.join('\n')
        );
        return;
      }

      if (!asDraft && !policyAccepted) {
        Alert.alert(
          isHi ? 'पॉलिसी पुष्टि ज़रूरी है' : 'Policy Confirmation Required',
          isHi
            ? 'सबमिट करने से पहले विज्ञापन नीति और स्पॉन्सर्ड लेबल नियमों की पुष्टि करें।'
            : 'Please confirm advertising policy and sponsored label compliance before submitting.'
        );
        return;
      }

      const record = createCampaignRecord(candidate, asDraft);
      setCampaigns((prev) => {
        if (editingId) {
          return prev.map((c) => (c.campaign_id === editingId ? record : c));
        }
        return [record, ...prev];
      });

      setBuilderOpen(false);
      setSelectedCampaign(null);
      Alert.alert(
        asDraft ? (isHi ? 'ड्राफ्ट सेव हुआ' : 'Draft Saved') : (isHi ? 'अनुमोदन हेतु भेजा गया' : 'Submitted for Approval'),
        asDraft
          ? isHi
            ? 'कैंपेन ड्राफ्ट में सेव कर दिया गया है।'
            : 'Campaign saved to Drafts.'
          : isHi
          ? 'कैंपेन Pending Approval स्थिति में भेज दिया गया है।'
          : 'Campaign moved to Pending Approval.'
      );
    },
    [
      editingId,
      campaignName,
      headline,
      objectiveId,
      formatId,
      sourceType,
      sourceRecordId,
      description,
      cta,
      placementId,
      biddingModel,
      bidAmount,
      dailyBudget,
      totalBudget,
      defaultCurrency,
      startDate,
      endDate,
      selectedCountries,
      selectedRoles,
      selectedIndustries,
      policyAccepted,
      isHi,
    ]
  );

  const handleStatusChange = useCallback((campaignId, nextStatus) => {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.campaign_id === campaignId ? transitionCampaignStatus(c, nextStatus) : c
      )
    );
    setSelectedCampaign((prev) =>
      prev && prev.campaign_id === campaignId
        ? transitionCampaignStatus(prev, nextStatus)
        : prev
    );
  }, []);

  const handleDuplicate = useCallback((campaign) => {
    const copy = duplicateCampaignRecord(campaign);
    if (!copy) return;
    setCampaigns((prev) => [copy, ...prev]);
    setSelectedCampaign(null);
  }, []);

  const formatLabel = (fmtId) =>
    ADS_FORMATS_PHASE_1.find((f) => f.id === fmtId)?.labelEn || fmtId;

  const objectiveLabel = (objId) =>
    ADS_CAMPAIGN_OBJECTIVES.find((o) => o.id === objId)?.labelEn || objId;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: T.bg }}
      contentContainerStyle={styles.scrollBody}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. Dashboard Header & Primary Actions */}
      <View style={[styles.topCard, { backgroundColor: T.card, borderColor: T.border }]}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.screenTitle, { color: T.text, fontSize: fs(19) }]}>
              {isHi ? 'विज्ञापन व कैंपेन मैनेजर' : 'Ads & Campaign Manager'}
            </Text>
            <Text style={[styles.screenSub, { color: T.sub, fontSize: fs(11.5) }]}>
              {`${businessName} • ${isHi ? 'अकाउंट: सक्रिय (Reference/Self-Service)' : 'Account: Active'}`}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => resetAndOpenBuilder(null)}
            style={[styles.createBtn, { backgroundColor: T.teal }]}
          >
            <Text style={{ color: T.btnText, fontSize: fs(11.5), fontWeight: '900' }}>
              {isHi ? '+ कैंपेन बनाएँ' : '+ Create'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.policyStrip}>
          <Text style={{ color: T.amber, fontSize: fs(10.5), fontWeight: '700', flex: 1 }}>
            {isHi
              ? 'स्पॉन्सर्ड प्लेसमेंट हमेशा लेबल-युक्त रहेंगे; ऑर्गेनिक Trade Radar व AI स्कोरिंग अलग है।'
              : 'Sponsored placements remain clearly labelled; organic Trade Radar & AI matching stay independent.'}
          </Text>
          {typeof onOpenHelp === 'function' ? (
            <TouchableOpacity onPress={onOpenHelp}>
              <Text style={{ color: T.teal, fontSize: fs(11), fontWeight: '800' }}>
                {isHi ? 'सहायता' : 'Help'}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Primary Action Pills */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.actionRow}>
          {[
            { id: 'campaigns', label: isHi ? 'मेरे कैंपेन' : 'My Campaigns' },
            { id: 'analytics', label: isHi ? 'एनालिटिक्स' : 'Campaign Analytics' },
            { id: 'billing', label: isHi ? 'बिलिंग व लेज़र' : 'Advertising Billing' },
            {
              id: 'drafts',
              label: isHi ? `ड्राफ्ट (${summary.draftCampaigns})` : `Saved Drafts (${summary.draftCampaigns})`,
              onPress: () => {
                setSectionTab('campaigns');
                setStatusFilter('draft');
              },
            },
          ].map((act) => {
            const active =
              (act.id === 'drafts' && sectionTab === 'campaigns' && statusFilter === 'draft') ||
              (act.id !== 'drafts' && sectionTab === act.id && statusFilter !== 'draft');
            return (
              <TouchableOpacity
                key={act.id}
                onPress={() => {
                  if (act.onPress) {
                    act.onPress();
                  } else {
                    if (act.id === 'campaigns' && statusFilter === 'draft') {
                      setStatusFilter('all');
                    }
                    setSectionTab(act.id);
                  }
                }}
                style={[
                  styles.actionPill,
                  {
                    backgroundColor: active ? T.tealSoft : T.pill,
                    borderColor: active ? T.teal : T.border,
                  },
                ]}
              >
                <Text style={{ color: active ? T.teal : T.text, fontSize: fs(11), fontWeight: '800' }}>
                  {act.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* 2. Real Campaign Performance Summary (No Fabricated Metrics) */}
      <View style={styles.kpiGrid}>
        {[
          { lbl: isHi ? 'कुल कैंपेन' : 'Total Campaigns', val: summary.totalCampaigns, tone: T.text },
          { lbl: isHi ? 'सक्रिय' : 'Active', val: summary.activeCampaigns, tone: T.teal },
          { lbl: isHi ? 'अनुमोदन लंबित' : 'Pending', val: summary.pendingApproval, tone: T.amber },
          { lbl: isHi ? 'इंप्रेशन्स' : 'Impressions', val: summary.totalImpressions, tone: T.text },
          { lbl: isHi ? 'क्लिक्स' : 'Clicks', val: summary.totalClicks, tone: T.teal },
          { lbl: isHi ? 'इंक्वायरी' : 'Enquiries', val: summary.totalEnquiries, tone: T.amber },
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

      {/* SECTION A: MY CAMPAIGNS */}
      {sectionTab === 'campaigns' ? (
        <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder={
              isHi ? 'कैंपेन नाम, प्रोडक्ट या देश खोजें...' : 'Search campaign name, source ref or country...'
            }
            placeholderTextColor={T.sub}
            style={[styles.searchInp, { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.statusRow}>
            {CAMPAIGN_STATUSES.map((st) => {
              const active = statusFilter === st.id;
              return (
                <TouchableOpacity
                  key={st.id}
                  onPress={() => setStatusFilter(st.id)}
                  style={[
                    styles.statusChip,
                    { backgroundColor: active ? T.amberSoft : T.pill, borderColor: active ? T.amber : T.border },
                  ]}
                >
                  <Text style={{ color: active ? T.amber : T.text, fontSize: fs(10.5), fontWeight: '800' }}>
                    {isHi ? st.labelHi : st.labelEn}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {visibleCampaigns.length === 0 ? (
            <View style={[styles.emptyBox, { backgroundColor: T.innerCard, borderColor: T.innerBorder }]}>
              <Text style={{ color: T.text, fontSize: fs(12.5), fontWeight: '800' }}>
                {isHi ? 'इस फ़िल्टर में कोई कैंपेन नहीं है' : 'No campaigns found for this filter'}
              </Text>
              <TouchableOpacity
                onPress={() => resetAndOpenBuilder(null)}
                style={[styles.smallPrimaryBtn, { backgroundColor: T.teal, marginTop: 8 }]}
              >
                <Text style={{ color: T.btnText, fontSize: fs(11.5), fontWeight: '900' }}>
                  {isHi ? '+ नया कैंपेन बनाएँ' : '+ Create Campaign'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.listGap}>
              {visibleCampaigns.map((cmp) => {
                const m = calculateCampaignMetrics(cmp);
                return (
                  <TouchableOpacity
                    key={cmp.campaign_id}
                    activeOpacity={0.85}
                    onPress={() => setSelectedCampaign(cmp)}
                    style={[styles.cmpCard, { backgroundColor: T.innerCard, borderColor: T.border }]}
                  >
                    <View style={styles.rowBetween}>
                      <View style={[styles.badge, { backgroundColor: T.amberSoft, borderColor: T.amber }]}>
                        <Text style={{ color: T.amber, fontSize: fs(9.5), fontWeight: '900' }}>
                          {cmp.ad_label || 'Sponsored'}
                        </Text>
                      </View>
                      <Text style={{ color: T.teal, fontSize: fs(10.5), fontWeight: '800' }}>
                        {String(cmp.status || '').replace('_', ' ').toUpperCase()}
                      </Text>
                    </View>

                    <Text style={{ color: T.text, fontSize: fs(13.5), fontWeight: '900', marginTop: 5 }}>
                      {cmp.name}
                    </Text>
                    <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 2 }}>
                      {`${formatLabel(cmp.format_id)} • ${objectiveLabel(cmp.objective_id)} • ${String(
                        cmp.bidding_model || ''
                      ).toUpperCase()}`}
                    </Text>

                    <View style={styles.metricsLine}>
                      <Text style={{ color: T.text, fontSize: fs(11), fontWeight: '700' }}>
                        {`Budget: ${cmp.currency} ${m.totalBudget} (Spent: ${m.amountSpent})`}
                      </Text>
                      <Text style={{ color: T.sub, fontSize: fs(11) }}>
                        {`CTR: ${m.ctr}% • Leads: ${m.enquiries}`}
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      ) : null}

      {/* SECTION B: CAMPAIGN ANALYTICS */}
      {sectionTab === 'analytics' ? (
        <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
          <Text style={[styles.sectionTitle, { color: T.text, fontSize: fs(15) }]}>
            {isHi ? 'कैंपेन एनालिटिक्स (रिकॉर्डेड डेटा)' : 'Campaign Analytics (Recorded Events)'}
          </Text>
          <Text style={{ color: T.sub, fontSize: fs(11.5) }}>
            {isHi
              ? `औसत CTR: ${summary.avgCtr}% • कुल खर्च: ${defaultCurrency} ${summary.totalSpend}`
              : `Average CTR: ${summary.avgCtr}% • Total Spend: ${defaultCurrency} ${summary.totalSpend}`}
          </Text>
          {campaigns.map((cmp) => {
            const m = calculateCampaignMetrics(cmp);
            return (
              <View
                key={cmp.campaign_id}
                style={[styles.refRow, { backgroundColor: T.innerCard, borderColor: T.border }]}
              >
                <Text style={{ color: T.text, fontSize: fs(12.5), fontWeight: '800' }}>{cmp.name}</Text>
                <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 2 }}>
                  {`Impressions: ${m.impressions} | Clicks: ${m.clicks} | CTR: ${m.ctr}% | Enquiries: ${m.enquiries}`}
                </Text>
              </View>
            );
          })}
        </View>
      ) : null}

      {/* SECTION C: ADVERTISING BILLING (Separate Accounting Categories) */}
      {sectionTab === 'billing' ? (
        <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: T.text, fontSize: fs(15) }]}>
              {isHi ? 'विज्ञापन बिलिंग व अकाउंटिंग' : 'Advertising Billing & Accounting'}
            </Text>
            {typeof onOpenWallet === 'function' ? (
              <TouchableOpacity onPress={onOpenWallet}>
                <Text style={{ color: T.teal, fontSize: fs(11.5), fontWeight: '800' }}>
                  {isHi ? 'वॉलेट खोलें →' : 'Wallet →'}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <Text style={{ color: T.amber, fontSize: fs(11), fontWeight: '700' }}>
            {isHi
              ? `विज्ञापन खर्च: ${defaultCurrency} ${summary.totalSpend} • संदर्भ वॉलेट बैलेंस: ₹${walletBalance} (Escrow अलग रखा गया है)`
              : `Campaign Spend: ${defaultCurrency} ${summary.totalSpend} • Wallet Ref: ₹${walletBalance} (Escrow isolated)`}
          </Text>

          <View style={styles.listGap}>
            {AD_ACCOUNTING_CATEGORIES.map((cat) => (
              <View
                key={cat}
                style={[styles.refRow, { backgroundColor: T.innerCard, borderColor: T.border }]}
              >
                <Text style={{ color: T.text, fontSize: fs(12), fontWeight: '800' }}>{cat}</Text>
                <Text style={{ color: T.sub, fontSize: fs(10.5), marginTop: 2 }}>
                  {cat === 'Campaign Spend'
                    ? `${defaultCurrency} ${summary.totalSpend}`
                    : isHi
                    ? 'अलग अकाउंटिंग श्रेणी (Wallet & Escrow से जुड़े लेज़र के अनुसार)'
                    : 'Dedicated accounting ledger category'}
                </Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {/* Campaign Detail & Lifecycle Actions Modal */}
      <Modal
        visible={Boolean(selectedCampaign)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedCampaign(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: T.card, borderColor: T.innerBorder }]}>
            {selectedCampaign ? (
              <>
                <Text style={{ color: T.amber, fontSize: fs(10.5), fontWeight: '800' }}>
                  {`${selectedCampaign.ad_label || 'Sponsored'} • ${String(
                    selectedCampaign.status || ''
                  ).toUpperCase()}`}
                </Text>
                <Text style={{ color: T.text, fontSize: fs(16), fontWeight: '900', marginTop: 2 }}>
                  {selectedCampaign.name}
                </Text>
                <Text style={{ color: T.sub, fontSize: fs(12), marginTop: 4 }}>
                  {selectedCampaign.description || selectedCampaign.headline}
                </Text>
                <Text style={{ color: T.teal, fontSize: fs(11.5), marginTop: 6 }}>
                  {`Target Countries: ${(selectedCampaign.audience?.countries || []).join(', ')}`}
                </Text>

                <View style={styles.modalBtnRow}>
                  {selectedCampaign.status === 'draft' ? (
                    <TouchableOpacity
                      onPress={() => resetAndOpenBuilder(selectedCampaign)}
                      style={[styles.primaryModalBtn, { backgroundColor: T.teal }]}
                    >
                      <Text style={{ color: T.btnText, fontSize: fs(12), fontWeight: '900' }}>
                        {isHi ? 'ड्राफ्ट संपादित करें' : 'Edit Draft'}
                      </Text>
                    </TouchableOpacity>
                  ) : null}

                  {selectedCampaign.status === 'active' ? (
                    <TouchableOpacity
                      onPress={() => handleStatusChange(selectedCampaign.campaign_id, 'paused')}
                      style={[styles.secondaryModalBtn, { backgroundColor: T.amberSoft, borderColor: T.amber }]}
                    >
                      <Text style={{ color: T.amber, fontSize: fs(12), fontWeight: '800' }}>
                        {isHi ? 'रोकें (Pause)' : 'Pause'}
                      </Text>
                    </TouchableOpacity>
                  ) : null}

                  {selectedCampaign.status === 'paused' ? (
                    <TouchableOpacity
                      onPress={() => handleStatusChange(selectedCampaign.campaign_id, 'active')}
                      style={[styles.primaryModalBtn, { backgroundColor: T.teal }]}
                    >
                      <Text style={{ color: T.btnText, fontSize: fs(12), fontWeight: '900' }}>
                        {isHi ? 'फिर शुरू करें (Resume)' : 'Resume'}
                      </Text>
                    </TouchableOpacity>
                  ) : null}

                  <TouchableOpacity
                    onPress={() => handleDuplicate(selectedCampaign)}
                    style={[styles.secondaryModalBtn, { backgroundColor: T.pill, borderColor: T.border }]}
                  >
                    <Text style={{ color: T.text, fontSize: fs(12), fontWeight: '800' }}>
                      {isHi ? 'कॉपी बनाएँ' : 'Duplicate'}
                    </Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  onPress={() => setSelectedCampaign(null)}
                  style={{ marginTop: 12, alignItems: 'center' }}
                >
                  <Text style={{ color: T.sub, fontSize: fs(12), fontWeight: '700' }}>
                    {isHi ? 'बंद करें' : 'Close'}
                  </Text>
                </TouchableOpacity>
              </>
            ) : null}
          </View>
        </View>
      </Modal>

      {/* Guided Multi-Step Create Campaign Modal */}
      <Modal
        visible={builderOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setBuilderOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
            <View style={[styles.modalCard, { backgroundColor: T.card, borderColor: T.innerBorder }]}>
              <View style={styles.rowBetween}>
                <Text style={{ color: T.text, fontSize: fs(15.5), fontWeight: '900' }}>
                  {isHi ? `कैंपेन बनाएँ (चरण ${builderStep}/4)` : `Create Campaign (Step ${builderStep}/4)`}
                </Text>
                <TouchableOpacity onPress={() => setBuilderOpen(false)}>
                  <Text style={{ color: T.sub, fontSize: fs(13), fontWeight: '800' }}>✕</Text>
                </TouchableOpacity>
              </View>

              {/* Step 1: Objective & Phase-1 Format */}
              {builderStep === 1 ? (
                <View style={{ marginTop: 8, gap: 8 }}>
                  <Text style={{ color: T.teal, fontSize: fs(12), fontWeight: '800' }}>
                    {isHi ? 'उद्देश्य (Objective) चुनें' : '1. Campaign Objective'}
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {ADS_CAMPAIGN_OBJECTIVES.map((obj) => {
                      const active = objectiveId === obj.id;
                      return (
                        <TouchableOpacity
                          key={obj.id}
                          onPress={() => setObjectiveId(obj.id)}
                          style={[
                            styles.smallChip,
                            { backgroundColor: active ? T.tealSoft : T.pill, borderColor: active ? T.teal : T.border },
                          ]}
                        >
                          <Text style={{ color: active ? T.teal : T.text, fontSize: fs(10.5), fontWeight: '800' }}>
                            {isHi ? obj.labelHi : obj.labelEn}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>

                  <Text style={{ color: T.amber, fontSize: fs(12), fontWeight: '800' }}>
                    {isHi ? 'विज्ञापन फ़ॉर्मैट (Phase 1)' : '2. Advertisement Format (Phase 1)'}
                  </Text>
                  {ADS_FORMATS_PHASE_1.map((fmt) => {
                    const active = formatId === fmt.id;
                    return (
                      <TouchableOpacity
                        key={fmt.id}
                        onPress={() => {
                          setFormatId(fmt.id);
                          setCta(fmt.defaultCta);
                        }}
                        style={[
                          styles.refRow,
                          { backgroundColor: active ? T.tealSoft : T.pill, borderColor: active ? T.teal : T.border },
                        ]}
                      >
                        <Text style={{ color: active ? T.teal : T.text, fontSize: fs(12.5), fontWeight: '800' }}>
                          {isHi ? fmt.labelHi : fmt.labelEn}
                        </Text>
                        <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 2 }}>
                          {isHi ? fmt.descHi : fmt.descEn}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              ) : null}

              {/* Step 2: Source Reference & Creative */}
              {builderStep === 2 ? (
                <View style={{ marginTop: 8, gap: 6 }}>
                  <Text style={{ color: T.teal, fontSize: fs(12), fontWeight: '800' }}>
                    {isHi ? 'मौजूदा रिकॉर्ड संदर्भ व क्रिएटिव' : 'Source Reference & Creative'}
                  </Text>
                  <TextInput
                    value={campaignName}
                    onChangeText={setCampaignName}
                    placeholder={isHi ? 'कैंपेन नाम' : 'Campaign Name'}
                    placeholderTextColor={T.sub}
                    style={[styles.modalInp, { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
                  />
                  <TextInput
                    value={sourceRecordId}
                    onChangeText={setSourceRecordId}
                    placeholder={isHi ? 'स्रोत रिकॉर्ड ID (उदा. PRD-RICE-1006 या पोस्ट ID)' : 'Source Record ID (e.g., PRD-RICE-1006 or Post ID)'}
                    placeholderTextColor={T.sub}
                    style={[styles.modalInp, { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
                  />
                  <TextInput
                    value={headline}
                    onChangeText={setHeadline}
                    placeholder={isHi ? 'विज्ञापन हेडलाइन' : 'Ad Headline'}
                    placeholderTextColor={T.sub}
                    style={[styles.modalInp, { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
                  />
                  <TextInput
                    value={description}
                    onChangeText={setDescription}
                    placeholder={isHi ? 'संक्षिप्त विवरण' : 'Short Description'}
                    placeholderTextColor={T.sub}
                    multiline
                    style={[styles.modalInp, { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12), minHeight: 54 }]}
                  />
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {CTA_OPTIONS.map((c) => {
                      const active = cta === c;
                      return (
                        <TouchableOpacity
                          key={c}
                          onPress={() => setCta(c)}
                          style={[
                            styles.smallChip,
                            { backgroundColor: active ? T.amberSoft : T.pill, borderColor: active ? T.amber : T.border },
                          ]}
                        >
                          <Text style={{ color: active ? T.amber : T.text, fontSize: fs(10.5), fontWeight: '800' }}>
                            {c}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>
              ) : null}

              {/* Step 3: Audience & Placement */}
              {builderStep === 3 ? (
                <View style={{ marginTop: 8, gap: 6 }}>
                  <Text style={{ color: T.teal, fontSize: fs(12), fontWeight: '800' }}>
                    {isHi ? 'ऑडियंस टार्गेटिंग व प्लेसमेंट' : 'Audience Targeting & Placement'}
                  </Text>
                  <Text style={{ color: T.sub, fontSize: fs(11), fontWeight: '700' }}>
                    {isHi ? 'देश (Countries)' : 'Target Countries'}
                  </Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>
                    {TARGET_COUNTRIES.map((cnt) => {
                      const active = selectedCountries.includes(cnt);
                      return (
                        <TouchableOpacity
                          key={cnt}
                          onPress={() => toggleMultiSelection(selectedCountries, cnt, setSelectedCountries)}
                          style={[
                            styles.smallChip,
                            { backgroundColor: active ? T.tealSoft : T.pill, borderColor: active ? T.teal : T.border },
                          ]}
                        >
                          <Text style={{ color: active ? T.teal : T.text, fontSize: fs(10), fontWeight: '800' }}>
                            {cnt}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <Text style={{ color: T.sub, fontSize: fs(11), fontWeight: '700' }}>
                    {isHi ? 'बिज़नेस भूमिका (Roles)' : 'Business Roles'}
                  </Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>
                    {TARGET_BUSINESS_ROLES.map((rl) => {
                      const active = selectedRoles.includes(rl);
                      return (
                        <TouchableOpacity
                          key={rl}
                          onPress={() => toggleMultiSelection(selectedRoles, rl, setSelectedRoles)}
                          style={[
                            styles.smallChip,
                            { backgroundColor: active ? T.amberSoft : T.pill, borderColor: active ? T.amber : T.border },
                          ]}
                        >
                          <Text style={{ color: active ? T.amber : T.text, fontSize: fs(10), fontWeight: '800' }}>
                            {rl}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <Text style={{ color: T.sub, fontSize: fs(11), fontWeight: '700' }}>
                    {isHi ? 'प्लेसमेंट' : 'Ad Placement'}
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {AD_PLACEMENTS.map((pl) => {
                      const active = placementId === pl.id;
                      return (
                        <TouchableOpacity
                          key={pl.id}
                          onPress={() => setPlacementId(pl.id)}
                          style={[
                            styles.smallChip,
                            { backgroundColor: active ? T.tealSoft : T.pill, borderColor: active ? T.teal : T.border },
                          ]}
                        >
                          <Text style={{ color: active ? T.teal : T.text, fontSize: fs(10.5), fontWeight: '800' }}>
                            {isHi ? pl.labelHi : pl.labelEn}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>
              ) : null}

              {/* Step 4: Budget, Bidding & Preview/Submit */}
              {builderStep === 4 ? (
                <View style={{ marginTop: 8, gap: 6 }}>
                  <Text style={{ color: T.teal, fontSize: fs(12), fontWeight: '800' }}>
                    {isHi ? 'बजट, बिडिंग व प्रीव्यू' : 'Budget, Bidding & Preview'}
                  </Text>
                  <View style={{ flexDirection: 'row', gap: 6 }}>
                    {BIDDING_MODELS.map((bm) => {
                      const active = biddingModel === bm.id;
                      return (
                        <TouchableOpacity
                          key={bm.id}
                          onPress={() => setBiddingModel(bm.id)}
                          style={[
                            styles.smallChip,
                            { flex: 1, backgroundColor: active ? T.tealSoft : T.pill, borderColor: active ? T.teal : T.border },
                          ]}
                        >
                          <Text style={{ color: active ? T.teal : T.text, fontSize: fs(10), fontWeight: '800' }}>
                            {bm.id.toUpperCase()}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: T.sub, fontSize: fs(10.5) }}>
                        {isHi ? 'दैनिक बजट' : 'Daily Budget'}
                      </Text>
                      <TextInput
                        value={dailyBudget}
                        onChangeText={setDailyBudget}
                        keyboardType="numeric"
                        style={[styles.modalInp, { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: T.sub, fontSize: fs(10.5) }}>
                        {isHi ? 'कुल बजट' : 'Total Budget'}
                      </Text>
                      <TextInput
                        value={totalBudget}
                        onChangeText={setTotalBudget}
                        keyboardType="numeric"
                        style={[styles.modalInp, { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
                      />
                    </View>
                  </View>

                  <View style={[styles.previewBox, { backgroundColor: T.pill, borderColor: T.border }]}>
                    <Text style={{ color: T.amber, fontSize: fs(10), fontWeight: '900' }}>Sponsored</Text>
                    <Text style={{ color: T.text, fontSize: fs(13), fontWeight: '900', marginTop: 2 }}>
                      {headline || campaignName || (isHi ? 'कैंपेन प्रीव्यू' : 'Campaign Preview')}
                    </Text>
                    <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 2 }}>
                      {`${formatLabel(formatId)} • ${selectedCountries.join(', ')} • ${cta}`}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => setPolicyAccepted((p) => !p)}
                    style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 }}
                  >
                    <Text style={{ color: policyAccepted ? T.teal : T.amber, fontSize: fs(14), fontWeight: '900' }}>
                      {policyAccepted ? '☑' : '☐'}
                    </Text>
                    <Text style={{ color: T.text, fontSize: fs(11), flex: 1 }}>
                      {isHi
                        ? 'मैं विज्ञापन नीति और स्पॉन्सर्ड लेबल नियमों से सहमत हूँ।'
                        : 'I confirm compliance with ad policies & sponsored labelling.'}
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : null}

              {/* Step Navigation & Save/Submit */}
              <View style={styles.modalBtnRow}>
                {builderStep > 1 ? (
                  <TouchableOpacity
                    onPress={() => setBuilderStep((s) => Math.max(1, s - 1))}
                    style={[styles.secondaryModalBtn, { backgroundColor: T.pill, borderColor: T.border }]}
                  >
                    <Text style={{ color: T.text, fontSize: fs(11.5), fontWeight: '800' }}>
                      {isHi ? '← पिछला' : '← Back'}
                    </Text>
                  </TouchableOpacity>
                ) : null}

                <TouchableOpacity
                  onPress={() => handleCommitCampaign(true)}
                  style={[styles.secondaryModalBtn, { backgroundColor: T.amberSoft, borderColor: T.amber }]}
                >
                  <Text style={{ color: T.amber, fontSize: fs(11.5), fontWeight: '800' }}>
                    {isHi ? 'ड्राफ्ट सेव करें' : 'Save Draft'}
                  </Text>
                </TouchableOpacity>

                {builderStep < 4 ? (
                  <TouchableOpacity
                    onPress={() => setBuilderStep((s) => Math.min(4, s + 1))}
                    style={[styles.primaryModalBtn, { backgroundColor: T.teal }]}
                  >
                    <Text style={{ color: T.btnText, fontSize: fs(12), fontWeight: '900' }}>
                      {isHi ? 'आगे →' : 'Next →'}
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    onPress={() => handleCommitCampaign(false)}
                    style={[styles.primaryModalBtn, { backgroundColor: T.teal }]}
                  >
                    <Text style={{ color: T.btnText, fontSize: fs(12), fontWeight: '900' }}>
                      {isHi ? 'सबमिट करें' : 'Submit'}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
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
  headerRow: {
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
  createBtn: {
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 9,
  },
  policyStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  actionRow: {
    gap: 6,
  },
  actionPill: {
    paddingHorizontal: 10,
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
  sectionCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 9,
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
  statusRow: {
    gap: 6,
  },
  statusChip: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  listGap: {
    gap: 8,
  },
  cmpCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 11,
  },
  refRow: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  metricsLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 7,
    gap: 6,
  },
  emptyBox: {
    borderRadius: 11,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
  },
  smallPrimaryBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.78)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  modalInp: {
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  smallChip: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 6,
    marginBottom: 4,
  },
  previewBox: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    marginTop: 4,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  primaryModalBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },
  secondaryModalBtn: {
    paddingHorizontal: 11,
    paddingVertical: 10,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
