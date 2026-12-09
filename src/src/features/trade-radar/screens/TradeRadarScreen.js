/**
 * Trade SETUU — Screen 03: Trade Radar Screen
 * File: src/src/features/trade-radar/screens/TradeRadarScreen.js
 *
 * Dedicated Trade Opportunity Discovery Engine:
 * - Clean scrollable layout with Personal Radar & Global Radar toggles
 * - Category tabs, search & filter controls, saved toggle, preferences modal
 * - Opportunity Details modal & direct "Send Enquiry" routing
 */

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
} from 'react-native';
import {
  RADAR_CATEGORIES as CONFIG_CATEGORIES,
  RADAR_TRADE_TYPES as CONFIG_TRADE_TYPES,
  PREFERENCE_TRADE_TYPES as CONFIG_PREF_TRADE_TYPES,
  VERIFICATION_STATUS_MAP as CONFIG_VERIFICATION_MAP,
} from '../config/radarConfig';
import {
  filterRadarOpportunities,
  normalizeRadarPreferences,
} from '../services/radarService';
import OpportunityDetailsModal from '../components/OpportunityDetailsModal';

const FALLBACK_CATEGORIES = [
  { id: 'all', labelEn: 'All', labelHi: 'सभी' },
  { id: 'buyer', labelEn: 'Buyers', labelHi: 'बायर्स' },
  { id: 'supplier', labelEn: 'Suppliers', labelHi: 'सप्लायर्स' },
  { id: 'requirement', labelEn: 'Requirements', labelHi: 'रिक्वायरमेंट्स' },
  { id: 'logistics', labelEn: 'Logistics', labelHi: 'लॉजिस्टिक्स' },
];

const FALLBACK_TRADE_TYPES = [
  { id: 'all', labelEn: 'All', labelHi: 'सभी' },
  { id: 'import', labelEn: 'Import', labelHi: 'इम्पोर्ट' },
  { id: 'export', labelEn: 'Export', labelHi: 'एक्सपोर्ट' },
];

const FALLBACK_PREF_TRADE_TYPES = [
  { id: 'both', labelEn: 'Both', labelHi: 'दोनों' },
  { id: 'export', labelEn: 'Export', labelHi: 'एक्सपोर्ट' },
  { id: 'import', labelEn: 'Import', labelHi: 'इम्पोर्ट' },
];

const FALLBACK_VERIFICATION_MAP = {
  verified: { en: 'Verified', hi: 'सत्यापित' },
  unverified: { en: 'Unverified', hi: 'असत्यापित' },
  pending: { en: 'Verification Pending', hi: 'सत्यापन लंबित' },
  unavailable: { en: 'Source Unavailable', hi: 'स्रोत उपलब्ध नहीं' },
};

const RADAR_CATEGORIES =
  Array.isArray(CONFIG_CATEGORIES) && CONFIG_CATEGORIES.length > 0
    ? CONFIG_CATEGORIES
    : FALLBACK_CATEGORIES;

const RADAR_TRADE_TYPES =
  Array.isArray(CONFIG_TRADE_TYPES) && CONFIG_TRADE_TYPES.length > 0
    ? CONFIG_TRADE_TYPES
    : FALLBACK_TRADE_TYPES;

const PREFERENCE_TRADE_TYPES =
  Array.isArray(CONFIG_PREF_TRADE_TYPES) && CONFIG_PREF_TRADE_TYPES.length > 0
    ? CONFIG_PREF_TRADE_TYPES
    : FALLBACK_PREF_TRADE_TYPES;

const VERIFICATION_STATUS_MAP =
  CONFIG_VERIFICATION_MAP && typeof CONFIG_VERIFICATION_MAP === 'object'
    ? { ...FALLBACK_VERIFICATION_MAP, ...CONFIG_VERIFICATION_MAP }
    : FALLBACK_VERIFICATION_MAP;

export default function TradeRadarScreen({
  profile = null,
  opportunities = [],
  savedIds = [],
  onToggleSaveOpportunity,
  onSendEnquiry,
  onConnectOpportunity,
  onReportOpportunity,
  onOpenNotifications,
  preferences = null,
  onSavePreferences,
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
        amberSoft: activeTheme.amberSoft || 'rgba(230, 182, 92, 0.16)',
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
      amberSoft: activeTheme.amberSoft || 'rgba(196, 139, 36, 0.13)',
      btnText: activeTheme.button?.primaryText || '#FFFFFF',
    };
  }, [isDark, activeTheme]);

  const [radarMode, setRadarMode] = useState('personal');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [onlySaved, setOnlySaved] = useState(false);

  const [hsnFilter, setHsnFilter] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [commodityFilter, setCommodityFilter] = useState('');
  const [tradeTypeFilter, setTradeTypeFilter] = useState('all');

  const [selectedOpportunity, setSelectedOpportunity] = useState(null);
  const [prefsModalOpen, setPrefsModalOpen] = useState(false);

  const normalizedPrefs = useMemo(() => {
    try {
      if (typeof normalizeRadarPreferences === 'function') {
        return normalizeRadarPreferences(preferences, profile) || {};
      }
    } catch (_e) {}
    return preferences && typeof preferences === 'object' ? preferences : {};
  }, [preferences, profile]);

  const [draftHsn, setDraftHsn] = useState('');
  const [draftCountries, setDraftCountries] = useState('');
  const [draftCommodities, setDraftCommodities] = useState('');
  const [draftTradeType, setDraftTradeType] = useState('both');

  useEffect(() => {
    setDraftHsn(Array.isArray(normalizedPrefs.hsnCodes) ? normalizedPrefs.hsnCodes.join(', ') : '');
    setDraftCountries(
      Array.isArray(normalizedPrefs.countries) ? normalizedPrefs.countries.join(', ') : ''
    );
    setDraftCommodities(
      Array.isArray(normalizedPrefs.commodities) ? normalizedPrefs.commodities.join(', ') : ''
    );
    setDraftTradeType(normalizedPrefs.tradeType || 'both');
  }, [normalizedPrefs, prefsModalOpen]);

  const savedSet = useMemo(
    () => new Set(Array.isArray(savedIds) ? savedIds : []),
    [savedIds]
  );

  const filteredOpportunities = useMemo(() => {
    const safeList = Array.isArray(opportunities) ? opportunities : [];
    try {
      if (typeof filterRadarOpportunities === 'function') {
        const res = filterRadarOpportunities(
          safeList,
          {
            radarMode,
            category: selectedCategory,
            tradeType: tradeTypeFilter,
            onlySaved,
            searchText,
            hsnFilter,
            countryFilter,
            commodityFilter,
          },
          {
            savedSet,
            preferences: normalizedPrefs,
            profile,
          }
        );
        return Array.isArray(res) ? res : [];
      }
    } catch (_e) {}
    return safeList;
  }, [
    opportunities,
    radarMode,
    selectedCategory,
    tradeTypeFilter,
    onlySaved,
    searchText,
    hsnFilter,
    countryFilter,
    commodityFilter,
    savedSet,
    normalizedPrefs,
    profile,
  ]);

  const handleClearFilters = useCallback(() => {
    setSearchText('');
    setSelectedCategory('all');
    setHsnFilter('');
    setCountryFilter('');
    setCommodityFilter('');
    setTradeTypeFilter('all');
    setOnlySaved(false);
  }, []);

  const handleSavePrefsSubmit = useCallback(() => {
    const parseList = (raw) =>
      String(raw || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

    const nextPrefs = {
      ...normalizedPrefs,
      hsnCodes: parseList(draftHsn),
      countries: parseList(draftCountries),
      commodities: parseList(draftCommodities),
      tradeType: draftTradeType,
      updatedAt: new Date().toISOString(),
    };

    if (typeof onSavePreferences === 'function') {
      onSavePreferences(nextPrefs);
    }
    setPrefsModalOpen(false);
  }, [
    normalizedPrefs,
    draftHsn,
    draftCountries,
    draftCommodities,
    draftTradeType,
    onSavePreferences,
  ]);

  const renderVerificationBadge = (rawStatus) => {
    const k = String(rawStatus || 'unavailable').toLowerCase();
    const cfg = VERIFICATION_STATUS_MAP[k] || VERIFICATION_STATUS_MAP.unavailable;
    const isVer = k === 'verified';
    return (
      <View
        style={[
          styles.verChip,
          {
            backgroundColor: isVer ? T.tealSoft : T.amberSoft,
            borderColor: isVer ? T.teal : T.amber,
          },
        ]}
      >
        <Text
          style={{
            color: isVer ? T.teal : T.amber,
            fontSize: fs(10),
            fontWeight: '800',
          }}
        >
          {isHi ? cfg.hi : cfg.en}
        </Text>
      </View>
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: T.bg }}
      contentContainerStyle={styles.scrollBody}
      showsVerticalScrollIndicator={false}
    >
      {/* Screen Header & Two Main Toggles */}
      <View style={styles.headerBlock}>
        <View style={styles.titleRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.screenTitle, { color: T.text, fontSize: fs(20) }]}>
              {isHi ? 'ट्रेड रडार' : 'Trade Radar'}
            </Text>
            <Text style={[styles.screenSub, { color: T.sub, fontSize: fs(12) }]}>
              {isHi
                ? 'रेलेवेंट ट्रेड अवसर खोजें, फ़िल्टर करें और सेव करें'
                : 'Discover, monitor & act on trade opportunities'}
            </Text>
          </View>

          <View style={styles.topActionRow}>
            <TouchableOpacity
              onPress={() => setOnlySaved((prev) => !prev)}
              style={[
                styles.smallActionBtn,
                {
                  backgroundColor: onlySaved ? T.amberSoft : T.card,
                  borderColor: onlySaved ? T.amber : T.border,
                },
              ]}
            >
              <Text
                style={{
                  color: onlySaved ? T.amber : T.text,
                  fontSize: fs(11),
                  fontWeight: '800',
                }}
              >
                {`${isHi ? 'सेव्ड' : 'Saved'} (${savedSet.size})`}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setPrefsModalOpen(true)}
              style={[
                styles.smallActionBtn,
                { backgroundColor: T.innerCard, borderColor: T.innerBorder },
              ]}
            >
              <Text style={{ color: T.amber, fontSize: fs(11), fontWeight: '800' }}>
                {isHi ? 'प्राथमिकताएँ' : 'Preferences'}
              </Text>
            </TouchableOpacity>

            {typeof onOpenNotifications === 'function' ? (
              <TouchableOpacity
                onPress={onOpenNotifications}
                style={[
                  styles.smallActionBtn,
                  { backgroundColor: T.card, borderColor: T.border },
                ]}
              >
                <Text style={{ color: T.teal, fontSize: fs(11), fontWeight: '800' }}>
                  {isHi ? 'अलर्ट्स' : 'Alerts'}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>

        <View
          style={[
            styles.toggleContainer,
            { backgroundColor: T.card, borderColor: T.border },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setRadarMode('personal')}
            style={[
              styles.modeBtn,
              radarMode === 'personal' && { backgroundColor: T.teal },
            ]}
          >
            <Text
              style={[
                styles.modeBtnTxt,
                {
                  color: radarMode === 'personal' ? T.btnText : T.text,
                  fontSize: fs(12.5),
                },
              ]}
              numberOfLines={1}
            >
              {isHi ? 'पर्सनल रडार' : 'Personal Radar'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setRadarMode('global')}
            style={[
              styles.modeBtn,
              radarMode === 'global' && { backgroundColor: T.teal },
            ]}
          >
            <Text
              style={[
                styles.modeBtnTxt,
                {
                  color: radarMode === 'global' ? T.btnText : T.text,
                  fontSize: fs(12.5),
                },
              ]}
              numberOfLines={1}
            >
              {isHi ? 'ग्लोबल रडार' : 'Global Radar'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Opportunity Category Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catRow}
      >
        {RADAR_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <TouchableOpacity
              key={cat.id}
              onPress={() => setSelectedCategory(cat.id)}
              style={[
                styles.catChip,
                {
                  backgroundColor: active ? T.tealSoft : T.card,
                  borderColor: active ? T.teal : T.border,
                },
              ]}
            >
              <Text
                style={{
                  color: active ? T.teal : T.text,
                  fontSize: fs(11.5),
                  fontWeight: '800',
                }}
              >
                {isHi ? cat.labelHi : cat.labelEn}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Search & Filters */}
      <View
        style={[
          styles.filterCard,
          { backgroundColor: T.card, borderColor: T.border },
        ]}
      >
        <TextInput
          value={searchText}
          onChangeText={setSearchText}
          placeholder={
            isHi
              ? 'कमोडिटी, HSN, देश या अवसर खोजें...'
              : 'Search commodity, HSN, country or opportunity...'
          }
          placeholderTextColor={T.sub}
          style={[
            styles.searchInp,
            { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12.5) },
          ]}
        />

        <View style={styles.filterGrid}>
          <TextInput
            value={hsnFilter}
            onChangeText={setHsnFilter}
            placeholder={isHi ? 'HSN कोड' : 'HSN Code'}
            placeholderTextColor={T.sub}
            style={[
              styles.miniInp,
              { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(11.5) },
            ]}
          />
          <TextInput
            value={countryFilter}
            onChangeText={setCountryFilter}
            placeholder={isHi ? 'देश / पोर्ट' : 'Country / Port'}
            placeholderTextColor={T.sub}
            style={[
              styles.miniInp,
              { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(11.5) },
            ]}
          />
          <TextInput
            value={commodityFilter}
            onChangeText={setCommodityFilter}
            placeholder={isHi ? 'कमोडिटी' : 'Commodity'}
            placeholderTextColor={T.sub}
            style={[
              styles.miniInp,
              { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(11.5) },
            ]}
          />
        </View>

        <View style={styles.filterFooter}>
          <View style={styles.tradeTypeRow}>
            {RADAR_TRADE_TYPES.map((tt) => {
              const active = tradeTypeFilter === tt.id;
              return (
                <TouchableOpacity
                  key={tt.id}
                  onPress={() => setTradeTypeFilter(tt.id)}
                  style={[
                    styles.ttChip,
                    {
                      backgroundColor: active ? T.amberSoft : T.pill,
                      borderColor: active ? T.amber : T.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? T.amber : T.sub,
                      fontSize: fs(10.5),
                      fontWeight: '800',
                    }}
                  >
                    {isHi ? tt.labelHi : tt.labelEn}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity onPress={handleClearFilters}>
            <Text style={{ color: T.teal, fontSize: fs(11), fontWeight: '800' }}>
              {isHi ? 'रीसेट करें' : 'Clear All'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Opportunity Feed */}
      {filteredOpportunities.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: T.innerCard, borderColor: T.innerBorder },
          ]}
        >
          <Text style={[styles.emptyTitle, { color: T.text, fontSize: fs(14) }]}>
            {isHi ? 'कोई मेल खाती Opportunity नहीं मिली' : 'No matching opportunities found'}
          </Text>
          <Text style={[styles.emptySub, { color: T.sub, fontSize: fs(11.5) }]}>
            {isHi
              ? 'फ़िल्टर या Radar Preferences बदलकर देखें, या नए अवसर आने पर अलर्ट मिलेगा।'
              : 'Adjust filters or Radar Preferences to discover more trade opportunities.'}
          </Text>
        </View>
      ) : (
        <View style={styles.feedList}>
          {filteredOpportunities.map((item, idx) => {
            const isSaved = savedSet.has(item.id);
            const metaLine = [
              item.commodity || item.product,
              item.quantity ? `${item.quantity}${item.unit ? ` ${item.unit}` : ''}` : '',
              item.country || item.destination || item.location,
            ]
              .filter(Boolean)
              .join(' • ');

            return (
              <View
                key={item.id || `opp_${idx}`}
                style={[
                  styles.oppCard,
                  { backgroundColor: T.card, borderColor: T.border },
                ]}
              >
                <View style={styles.oppTopRow}>
                  <View style={styles.tagGroup}>
                    {item.type || item.category ? (
                      <View
                        style={[
                          styles.typeTag,
                          { backgroundColor: T.amberSoft, borderColor: T.amber },
                        ]}
                      >
                        <Text style={{ color: T.amber, fontSize: fs(10), fontWeight: '800' }}>
                          {item.type || item.category}
                        </Text>
                      </View>
                    ) : null}
                    {renderVerificationBadge(item.verificationStatus)}
                  </View>

                  <TouchableOpacity
                    onPress={() => onToggleSaveOpportunity?.(item.id, item)}
                    style={[
                      styles.saveBtn,
                      {
                        backgroundColor: isSaved ? T.amberSoft : T.pill,
                        borderColor: isSaved ? T.amber : T.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: isSaved ? T.amber : T.text,
                        fontSize: fs(10.5),
                        fontWeight: '800',
                      }}
                    >
                      {isSaved ? (isHi ? 'सेव्ड ✓' : 'Saved ✓') : isHi ? 'सेव' : 'Save'}
                    </Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => setSelectedOpportunity(item)}
                >
                  <Text style={[styles.oppTitle, { color: T.text, fontSize: fs(14.5) }]}>
                    {item.title || (isHi ? 'ट्रेड Opportunity' : 'Trade Opportunity')}
                  </Text>
                  {metaLine ? (
                    <Text style={[styles.oppMeta, { color: T.sub, fontSize: fs(11.5) }]}>
                      {metaLine}
                    </Text>
                  ) : null}

                  <View style={styles.detailChipsRow}>
                    {item.hsnCode ? (
                      <View style={[styles.infoChip, { backgroundColor: T.pill, borderColor: T.border }]}>
                        <Text style={{ color: T.text, fontSize: fs(10), fontWeight: '700' }}>
                          {`HSN ${item.hsnCode}`}
                        </Text>
                      </View>
                    ) : null}
                    {item.price ? (
                      <View style={[styles.infoChip, { backgroundColor: T.pill, borderColor: T.border }]}>
                        <Text style={{ color: T.teal, fontSize: fs(10), fontWeight: '800' }}>
                          {item.price}
                        </Text>
                      </View>
                    ) : null}
                    {item.postedDate ? (
                      <View style={[styles.infoChip, { backgroundColor: T.pill, borderColor: T.border }]}>
                        <Text style={{ color: T.sub, fontSize: fs(10), fontWeight: '600' }}>
                          {item.postedDate}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </TouchableOpacity>

                <View style={styles.oppActionsRow}>
                  <TouchableOpacity
                    onPress={() => setSelectedOpportunity(item)}
                    style={[
                      styles.secondaryActionBtn,
                      { backgroundColor: T.pill, borderColor: T.border },
                    ]}
                  >
                    <Text style={{ color: T.text, fontSize: fs(11.5), fontWeight: '800' }}>
                      {isHi ? 'विवरण' : 'Details'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => onSendEnquiry?.(item)}
                    style={[styles.enquiryBtn, { backgroundColor: T.teal }]}
                  >
                    <Text style={{ color: T.btnText, fontSize: fs(12), fontWeight: '900' }}>
                      {isHi ? '✉ सेंड इंक्वायरी' : '✉ Send Enquiry'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>
      )}

      {/* Opportunity Details Modal */}
      {typeof OpportunityDetailsModal === 'function' ? (
        <OpportunityDetailsModal
          opportunity={selectedOpportunity}
          visible={Boolean(selectedOpportunity)}
          isSaved={selectedOpportunity ? savedSet.has(selectedOpportunity.id) : false}
          onClose={() => setSelectedOpportunity(null)}
          onToggleSave={onToggleSaveOpportunity}
          onSendEnquiry={(opp) => {
            setSelectedOpportunity(null);
            onSendEnquiry?.(opp);
          }}
          onConnect={onConnectOpportunity}
          onReport={onReportOpportunity}
          isDark={isDark}
          palette={T}
          appLanguage={appLanguage}
          fontScale={fontScale}
        />
      ) : null}

      {/* Radar Preferences Modal */}
      <Modal
        visible={prefsModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setPrefsModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View
            style={[
              styles.modalCard,
              { backgroundColor: T.card, borderColor: T.innerBorder },
            ]}
          >
            <Text style={[styles.modalTitle, { color: T.text, fontSize: fs(16) }]}>
              {isHi ? 'रडार प्राथमिकताएँ (Radar Preferences)' : 'Radar Preferences'}
            </Text>

            <Text style={[styles.fieldLbl, { color: T.sub, fontSize: fs(11) }]}>
              {isHi ? 'HSN कोड्स (कॉमा से अलग करें)' : 'HSN Codes (comma separated)'}
            </Text>
            <TextInput
              value={draftHsn}
              onChangeText={setDraftHsn}
              placeholder="1006.30, 0910.30"
              placeholderTextColor={T.sub}
              style={[
                styles.modalInp,
                { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12.5) },
              ]}
            />

            <Text style={[styles.fieldLbl, { color: T.sub, fontSize: fs(11) }]}>
              {isHi ? 'देश / क्षेत्र (कॉमा से अलग करें)' : 'Countries / Regions (comma separated)'}
            </Text>
            <TextInput
              value={draftCountries}
              onChangeText={setDraftCountries}
              placeholder="UAE, Vietnam, Nepal"
              placeholderTextColor={T.sub}
              style={[
                styles.modalInp,
                { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12.5) },
              ]}
            />

            <Text style={[styles.fieldLbl, { color: T.sub, fontSize: fs(11) }]}>
              {isHi ? 'कमोडिटीज़ (कॉमा से अलग करें)' : 'Commodities (comma separated)'}
            </Text>
            <TextInput
              value={draftCommodities}
              onChangeText={setDraftCommodities}
              placeholder="Rice, Yellow Maize, Spices"
              placeholderTextColor={T.sub}
              style={[
                styles.modalInp,
                { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12.5) },
              ]}
            />

            <Text style={[styles.fieldLbl, { color: T.sub, fontSize: fs(11) }]}>
              {isHi ? 'ट्रेड प्रकार' : 'Trade Preference'}
            </Text>
            <View style={styles.tradeTypeRow}>
              {PREFERENCE_TRADE_TYPES.map((opt) => {
                const active = draftTradeType === opt.id;
                return (
                  <TouchableOpacity
                    key={opt.id}
                    onPress={() => setDraftTradeType(opt.id)}
                    style={[
                      styles.ttChip,
                      {
                        backgroundColor: active ? T.amberSoft : T.pill,
                        borderColor: active ? T.amber : T.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? T.amber : T.text,
                        fontSize: fs(11),
                        fontWeight: '800',
                      }}
                    >
                      {isHi ? opt.labelHi : opt.labelEn}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={() => setPrefsModalOpen(false)}
                style={[styles.cancelBtn, { backgroundColor: T.pill, borderColor: T.border }]}
              >
                <Text style={{ color: T.text, fontSize: fs(12), fontWeight: '700' }}>
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleSavePrefsSubmit}
                style={[styles.savePrefsBtn, { backgroundColor: T.teal }]}
              >
                <Text style={{ color: T.btnText, fontSize: fs(12.5), fontWeight: '900' }}>
                  {isHi ? 'सेव करें' : 'Save Preferences'}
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
  headerBlock: {
    gap: 10,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  screenTitle: {
    fontWeight: '900',
  },
  screenSub: {
    fontWeight: '500',
    marginTop: 2,
  },
  topActionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    justifyContent: 'flex-end',
    maxWidth: '54%',
  },
  smallActionBtn: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  toggleContainer: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeBtnTxt: {
    fontWeight: '800',
  },
  catRow: {
    gap: 7,
    paddingVertical: 2,
  },
  catChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterCard: {
    borderRadius: 13,
    borderWidth: 1,
    padding: 10,
    gap: 8,
  },
  searchInp: {
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  filterGrid: {
    flexDirection: 'row',
    gap: 6,
  },
  miniInp: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  filterFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  tradeTypeRow: {
    flexDirection: 'row',
    gap: 6,
  },
  ttChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  feedList: {
    gap: 10,
  },
  oppCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  oppTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  tagGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  typeTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  verChip: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  saveBtn: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  oppTitle: {
    fontWeight: '800',
  },
  oppMeta: {
    fontWeight: '500',
    marginTop: 3,
  },
  detailChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 7,
  },
  infoChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
  },
  oppActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  secondaryActionBtn: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  enquiryBtn: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  emptyTitle: {
    fontWeight: '800',
  },
  emptySub: {
    textAlign: 'center',
    fontWeight: '500',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 8,
  },
  modalTitle: {
    fontWeight: '900',
    marginBottom: 4,
  },
  fieldLbl: {
    fontWeight: '700',
  },
  modalInp: {
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  cancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
  },
  savePrefsBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },
});
