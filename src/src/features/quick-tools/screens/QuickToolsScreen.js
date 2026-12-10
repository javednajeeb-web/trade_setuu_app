/**
 * Trade SETUU — Screen 06: Quick Tools Screen (v1.1)
 * File: src/src/features/quick-tools/screens/QuickToolsScreen.js
 *
 * Four lightweight reference tools:
 * 1. Incoterms Quick Guide (ICC Incoterms 2020 + comparison)
 * 2. HS Code Finder (Candidate references + official customs disclaimer)
 * 3. Country & Port Directory (Countries, ports, UN/LOCODE & IATA)
 * 4. Trade Terms Dictionary (Including dedicated Finance & Payment Terms + comparison)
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
  Share,
} from 'react-native';
import {
  QUICK_TOOLS_META,
  INCOTERMS_2020_RULES,
  HS_CODE_CANDIDATES,
  COUNTRY_PORT_RECORDS,
  DICTIONARY_CATEGORIES,
  TRADE_DICTIONARY_TERMS,
} from '../config/quickToolsConfig';
import {
  searchAcrossQuickTools,
  toggleFavouriteRef,
  pushRecentlyViewedRef,
} from '../services/quickToolsService';

export default function QuickToolsScreen({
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
      btnText: activeTheme.button?.primaryText || '#FFFFFF',
    };
  }, [isDark, activeTheme]);

  // 'home' | 'incoterms' | 'hs_code' | 'country_port' | 'dictionary'
  const [activeTool, setActiveTool] = useState('home');
  const [universalQuery, setUniversalQuery] = useState('');
  const [favourites, setFavourites] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [detailItem, setDetailItem] = useState(null);

  // Tool 1: Incoterms state
  const [incotermModeFilter, setIncotermModeFilter] = useState('all'); // 'all' | 'any' | 'sea'
  const [compareCodes, setCompareCodes] = useState(['FOB', 'CIF']);
  const [compareModalOpen, setCompareModalOpen] = useState(false);

  // Tool 2: HS Code state
  const [hsQuery, setHsQuery] = useState('');

  // Tool 3: Country & Port state
  const [portQuery, setPortQuery] = useState('');

  // Tool 4: Dictionary & Payment Terms state
  const [dictCategory, setDictCategory] = useState('all');
  const [dictQuery, setDictQuery] = useState('');
  const [paymentCompareOpen, setPaymentCompareOpen] = useState(false);

  const universalResults = useMemo(
    () => searchAcrossQuickTools(universalQuery),
    [universalQuery]
  );

  const recordView = useCallback((refObj) => {
    if (!refObj || !refObj.refId) return;
    setRecentlyViewed((prev) => pushRecentlyViewedRef(prev, refObj));
  }, []);

  const handleOpenTool = useCallback(
    (toolId) => {
      const meta = QUICK_TOOLS_META.find((t) => t.id === toolId);
      if (meta) {
        recordView({
          refId: `tool_${meta.id}`,
          toolId: meta.id,
          toolLabelEn: 'Quick Tools',
          toolLabelHi: 'क्विक टूल्स',
          title: isHi ? meta.titleHi : meta.titleEn,
          subtitleEn: meta.descEn,
          subtitleHi: meta.descHi,
          badge: 'Tool',
        });
      }
      setActiveTool(toolId);
    },
    [isHi, recordView]
  );

  const handleToggleFav = useCallback((refObj) => {
    if (!refObj || !refObj.refId) return;
    setFavourites((prev) => toggleFavouriteRef(prev, refObj));
  }, []);

  const handleShareRef = useCallback((title, body) => {
    Share.share({
      message: `${title}\n${body}\n— Trade SETUU Quick Tools (Reference Only)`,
    }).catch(() => {});
  }, []);

  const handleCopyRef = useCallback(
    (label, value) => {
      Alert.alert(
        isHi ? `${label} कॉपी के लिए तैयार` : `${label} Ready`,
        String(value || '')
      );
    },
    [isHi]
  );

  const toggleCompareIncoterm = useCallback(
    (code) => {
      setCompareCodes((prev) => {
        if (prev.includes(code)) {
          if (prev.length <= 2) {
            Alert.alert(
              isHi ? 'कम से कम 2 नियम चुनें' : 'Select at least 2',
              isHi ? 'तुलना के लिए कम से कम 2 Incoterms चाहिए।' : 'Comparison requires at least 2 Incoterms.'
            );
            return prev;
          }
          return prev.filter((c) => c !== code);
        }
        if (prev.length >= 3) {
          return [...prev.slice(1), code];
        }
        return [...prev, code];
      });
    },
    [isHi]
  );

  const filteredIncoterms = useMemo(() => {
    return INCOTERMS_2020_RULES.filter((r) => {
      if (incotermModeFilter !== 'all' && r.modeType !== incotermModeFilter) {
        return false;
      }
      return true;
    });
  }, [incotermModeFilter]);

  const comparedRules = useMemo(
    () => INCOTERMS_2020_RULES.filter((r) => compareCodes.includes(r.code)),
    [compareCodes]
  );

  const filteredHsCodes = useMemo(() => {
    const q = String(hsQuery || '').trim().toLowerCase();
    if (!q) return HS_CODE_CANDIDATES;
    return HS_CODE_CANDIDATES.filter((h) =>
      [h.hsCode, h.indiaCode8, h.title, h.category, ...(h.keywords || [])]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [hsQuery]);

  const filteredLocations = useMemo(() => {
    const q = String(portQuery || '').trim().toLowerCase();
    if (!q) return COUNTRY_PORT_RECORDS;
    return COUNTRY_PORT_RECORDS.filter((loc) =>
      [
        loc.locationName,
        loc.city,
        loc.country,
        loc.unLocode,
        loc.iataCode,
        loc.currency,
        loc.region,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }, [portQuery]);

  const filteredDictTerms = useMemo(() => {
    const q = String(dictQuery || '').trim().toLowerCase();
    return TRADE_DICTIONARY_TERMS.filter((item) => {
      if (dictCategory !== 'all' && item.category !== dictCategory) return false;
      if (!q) return true;
      return [item.term, item.fullName, item.meaningEn, item.meaningHi, item.exampleEn]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [dictCategory, dictQuery]);

  const paymentTermsList = useMemo(
    () => TRADE_DICTIONARY_TERMS.filter((t) => t.category === 'payment_terms'),
    []
  );

  const isFav = useCallback(
    (refId) => favourites.some((f) => f.refId === refId),
    [favourites]
  );

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: T.bg }}
      contentContainerStyle={styles.scrollBody}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Header & Sub-navigation */}
      <View style={[styles.topCard, { backgroundColor: T.card, borderColor: T.border }]}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.screenTitle, { color: T.text, fontSize: fs(20) }]}>
              {isHi ? 'क्विक टूल्स' : 'Quick Tools'}
            </Text>
            <Text style={[styles.screenSub, { color: T.sub, fontSize: fs(11.5) }]}>
              {isHi
                ? 'अंतरराष्ट्रीय व्यापार संदर्भ केंद्र (Reference Only)'
                : 'International Trade Reference Centre'}
            </Text>
          </View>

          {activeTool !== 'home' ? (
            <TouchableOpacity
              onPress={() => setActiveTool('home')}
              style={[styles.backPill, { backgroundColor: T.pill, borderColor: T.border }]}
            >
              <Text style={{ color: T.teal, fontSize: fs(11.5), fontWeight: '800' }}>
                {isHi ? '← सभी टूल्स' : '← All Tools'}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Universal Search Bar */}
        <TextInput
          value={universalQuery}
          onChangeText={setUniversalQuery}
          placeholder={
            isHi
              ? 'FOB, CIF, Rice HS Code, Mundra, LC, FCL खोजें...'
              : 'Universal search: FOB, CIF, Rice HS, Mundra, LC, FCL...'
          }
          placeholderTextColor={T.sub}
          style={[
            styles.searchInp,
            { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12) },
          ]}
        />
      </View>

      {/* Universal Search Results */}
      {universalQuery.trim().length > 0 ? (
        <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
          <Text style={[styles.sectionTitle, { color: T.text, fontSize: fs(14) }]}>
            {isHi
              ? `यूनिवर्सल सर्च परिणाम (${universalResults.length})`
              : `Universal Search Results (${universalResults.length})`}
          </Text>

          {universalResults.length === 0 ? (
            <Text style={{ color: T.sub, fontSize: fs(12) }}>
              {isHi ? 'कोई मेल खाता संदर्भ नहीं मिला।' : 'No matching reference found.'}
            </Text>
          ) : (
            <View style={styles.listGap}>
              {universalResults.map((res) => (
                <TouchableOpacity
                  key={res.refId}
                  onPress={() => {
                    recordView(res);
                    setDetailItem({
                      refId: res.refId,
                      title: res.title,
                      subtitle: isHi ? res.subtitleHi : res.subtitleEn,
                      sourceLabel: isHi ? res.toolLabelHi : res.toolLabelEn,
                    });
                  }}
                  style={[styles.refCard, { backgroundColor: T.innerCard, borderColor: T.border }]}
                >
                  <View style={styles.rowBetween}>
                    <Text style={{ color: T.amber, fontSize: fs(10), fontWeight: '800' }}>
                      {isHi ? res.toolLabelHi : res.toolLabelEn}
                    </Text>
                    <Text style={{ color: T.teal, fontSize: fs(10), fontWeight: '800' }}>
                      {res.badge}
                    </Text>
                  </View>
                  <Text style={{ color: T.text, fontSize: fs(13), fontWeight: '800', marginTop: 3 }}>
                    {res.title}
                  </Text>
                  <Text style={{ color: T.sub, fontSize: fs(11.5), marginTop: 2 }} numberOfLines={2}>
                    {isHi ? res.subtitleHi : res.subtitleEn}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      ) : null}

      {/* HOME: 4 Utility Cards + Favourites + Recently Viewed */}
      {activeTool === 'home' ? (
        <>
          <View style={styles.cardsGrid}>
            {QUICK_TOOLS_META.map((tool) => (
              <TouchableOpacity
                key={tool.id}
                activeOpacity={0.85}
                onPress={() => handleOpenTool(tool.id)}
                style={[styles.toolCard, { backgroundColor: T.card, borderColor: T.border }]}
              >
                <View style={styles.rowBetween}>
                  <Text style={{ fontSize: fs(18) }}>{tool.icon}</Text>
                  <Text style={{ color: T.teal, fontSize: fs(11), fontWeight: '800' }}>
                    {isHi ? 'खोलें →' : 'Open →'}
                  </Text>
                </View>
                <Text style={{ color: T.text, fontSize: fs(13.5), fontWeight: '900', marginTop: 6 }}>
                  {isHi ? tool.titleHi : tool.titleEn}
                </Text>
                <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 3, lineHeight: 15 }} numberOfLines={2}>
                  {isHi ? tool.descHi : tool.descEn}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Favourites */}
          <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
            <Text style={[styles.sectionTitle, { color: T.text, fontSize: fs(14) }]}>
              {isHi ? `सहेजे गए संदर्भ (${favourites.length})` : `Favourite References (${favourites.length})`}
            </Text>
            {favourites.length === 0 ? (
              <Text style={{ color: T.sub, fontSize: fs(11.5) }}>
                {isHi
                  ? 'किसी भी Incoterm, HS कोड, पोर्ट या शब्द को बुकमार्क करें।'
                  : 'Bookmark any Incoterm, HS code, port or dictionary term for quick access.'}
              </Text>
            ) : (
              <View style={styles.listGap}>
                {favourites.map((fav) => (
                  <View
                    key={fav.refId}
                    style={[styles.compactRow, { backgroundColor: T.pill, borderColor: T.border }]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={{ color: T.text, fontSize: fs(12.5), fontWeight: '800' }}>
                        {fav.title}
                      </Text>
                      <Text style={{ color: T.sub, fontSize: fs(10.5) }}>
                        {isHi ? fav.toolLabelHi : fav.toolLabelEn}
                      </Text>
                    </View>
                    <TouchableOpacity onPress={() => handleToggleFav(fav)}>
                      <Text style={{ color: T.amber, fontSize: fs(11), fontWeight: '800' }}>★</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Recently Viewed */}
          <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
            <Text style={[styles.sectionTitle, { color: T.text, fontSize: fs(14) }]}>
              {isHi ? `हाल ही में देखे गए (${recentlyViewed.length})` : `Recently Viewed (${recentlyViewed.length})`}
            </Text>
            {recentlyViewed.length === 0 ? (
              <Text style={{ color: T.sub, fontSize: fs(11.5) }}>
                {isHi ? 'अभी कोई संदर्भ नहीं देखा गया।' : 'No recently viewed items yet.'}
              </Text>
            ) : (
              <View style={styles.listGap}>
                {recentlyViewed.map((item) => (
                  <View
                    key={item.refId}
                    style={[styles.compactRow, { backgroundColor: T.pill, borderColor: T.border }]}
                  >
                    <Text style={{ color: T.text, fontSize: fs(12), fontWeight: '700', flex: 1 }}>
                      {item.title}
                    </Text>
                    <Text style={{ color: T.teal, fontSize: fs(10), fontWeight: '800' }}>
                      {isHi ? item.toolLabelHi : item.toolLabelEn}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </>
      ) : null}

      {/* TOOL 01: INCOTERMS QUICK GUIDE */}
      {activeTool === 'incoterms' ? (
        <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
          <View style={styles.rowBetween}>
            <View>
              <Text style={[styles.sectionTitle, { color: T.text, fontSize: fs(15) }]}>
                {isHi ? 'Incoterms 2020 क्विक गाइड' : 'Incoterms 2020 Quick Guide'}
              </Text>
              <Text style={{ color: T.amber, fontSize: fs(10.5), fontWeight: '700' }}>
                ICC Incoterms 2020 • {isHi ? 'केवल संदर्भ मार्गदर्शिका' : 'Reference Guide'}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => setCompareModalOpen(true)}
              style={[styles.actionChip, { backgroundColor: T.tealSoft, borderColor: T.teal }]}
            >
              <Text style={{ color: T.teal, fontSize: fs(11), fontWeight: '800' }}>
                {isHi ? `तुलना करें (${compareCodes.length})` : `Compare (${compareCodes.length})`}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.filterRow}>
            {[
              { id: 'all', label: isHi ? 'सभी 11 नियम' : 'All 11 Rules' },
              { id: 'any', label: isHi ? 'सभी माध्यम (Any Mode)' : 'Any Transport Mode' },
              { id: 'sea', label: isHi ? 'समुद्री / जलमार्ग' : 'Sea & Waterway' },
            ].map((f) => {
              const active = incotermModeFilter === f.id;
              return (
                <TouchableOpacity
                  key={f.id}
                  onPress={() => setIncotermModeFilter(f.id)}
                  style={[
                    styles.filterChip,
                    { backgroundColor: active ? T.tealSoft : T.pill, borderColor: active ? T.teal : T.border },
                  ]}
                >
                  <Text style={{ color: active ? T.teal : T.text, fontSize: fs(10.5), fontWeight: '800' }}>
                    {f.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.listGap}>
            {filteredIncoterms.map((rule) => {
              const refObj = {
                refId: `incoterm_${rule.code}`,
                toolId: 'incoterms',
                toolLabelEn: 'Incoterms Quick Guide',
                toolLabelHi: 'इन्कोटर्म्स क्विक गाइड',
                title: `${rule.code} — ${rule.fullName}`,
              };
              const inCompare = compareCodes.includes(rule.code);
              return (
                <View
                  key={rule.code}
                  style={[styles.refCard, { backgroundColor: T.innerCard, borderColor: T.border }]}
                >
                  <View style={styles.rowBetween}>
                    <Text style={{ color: T.teal, fontSize: fs(14), fontWeight: '900' }}>
                      {`${rule.code} • ${rule.fullName}`}
                    </Text>
                    <TouchableOpacity onPress={() => handleToggleFav(refObj)}>
                      <Text style={{ color: isFav(refObj.refId) ? T.amber : T.sub, fontSize: fs(13), fontWeight: '800' }}>
                        {isFav(refObj.refId) ? '★' : '☆'}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <Text style={{ color: T.amber, fontSize: fs(10.5), fontWeight: '700', marginTop: 2 }}>
                    {rule.modeLabel}
                  </Text>
                  <Text style={{ color: T.text, fontSize: fs(12), marginTop: 4 }}>
                    {isHi ? rule.shortHi : rule.shortEn}
                  </Text>
                  <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 4 }}>
                    {`${isHi ? 'रिस्क ट्रांसफर' : 'Risk Transfer'}: ${rule.riskTransfer}`}
                  </Text>

                  <View style={[styles.cardActionsRow, { marginTop: 8 }]}>
                    <TouchableOpacity
                      onPress={() => {
                        recordView(refObj);
                        setDetailItem({
                          refId: refObj.refId,
                          title: `${rule.code} — ${rule.fullName}`,
                          subtitle: [
                            `Mode: ${rule.modeLabel}`,
                            `Delivery Point: ${rule.deliveryPoint}`,
                            `Risk Transfer: ${rule.riskTransfer}`,
                            `Freight: ${rule.freightResp}`,
                            `Insurance: ${rule.insuranceResp}`,
                            `Export Clearance: ${rule.exportClearance}`,
                            `Import Clearance: ${rule.importClearance}`,
                          ].join('\n'),
                          sourceLabel: 'ICC Incoterms 2020 Reference',
                        });
                      }}
                      style={[styles.miniBtn, { backgroundColor: T.pill, borderColor: T.border }]}
                    >
                      <Text style={{ color: T.text, fontSize: fs(10.5), fontWeight: '800' }}>
                        {isHi ? 'विवरण' : 'Details'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => toggleCompareIncoterm(rule.code)}
                      style={[
                        styles.miniBtn,
                        {
                          backgroundColor: inCompare ? T.amberSoft : T.pill,
                          borderColor: inCompare ? T.amber : T.border,
                        },
                      ]}
                    >
                      <Text style={{ color: inCompare ? T.amber : T.text, fontSize: fs(10.5), fontWeight: '800' }}>
                        {inCompare ? (isHi ? 'तुलना में ✓' : 'In Compare ✓') : isHi ? '+ तुलना' : '+ Compare'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* TOOL 02: HS CODE FINDER */}
      {activeTool === 'hs_code' ? (
        <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
          <Text style={[styles.sectionTitle, { color: T.text, fontSize: fs(15) }]}>
            {isHi ? 'HS कोड फाइंडर (संभावित संदर्भ)' : 'HS Code Finder (Informational)'}
          </Text>

          <View style={[styles.disclaimerBox, { backgroundColor: T.amberSoft, borderColor: T.amber }]}>
            <Text style={{ color: T.amber, fontSize: fs(11), fontWeight: '700', lineHeight: 16 }}>
              {isHi
                ? 'HS कोड सुझाव केवल संदर्भ के लिए हैं। अंतिम वर्गीकरण आधिकारिक टैरिफ शेड्यूल और कस्टम्स प्राधिकरण से सत्यापित किया जाना चाहिए।'
                : 'HS Code suggestions are provided for reference only. Final classification must be confirmed against the applicable official tariff schedule and customs authority requirements.'}
            </Text>
          </View>

          <TextInput
            value={hsQuery}
            onChangeText={setHsQuery}
            placeholder={
              isHi
                ? 'उत्पाद नाम, कीवर्ड (Rice, Turmeric) या कोड खोजें...'
                : 'Search product name, keyword (Rice, Turmeric) or HS code...'
            }
            placeholderTextColor={T.sub}
            style={[styles.searchInp, { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
          />

          <View style={styles.listGap}>
            {filteredHsCodes.map((hs) => {
              const refObj = {
                refId: hs.id,
                toolId: 'hs_code',
                toolLabelEn: 'HS Code Finder',
                toolLabelHi: 'HS कोड फाइंडर',
                title: `HS ${hs.hsCode} — ${hs.title}`,
              };
              return (
                <View
                  key={hs.id}
                  style={[styles.refCard, { backgroundColor: T.innerCard, borderColor: T.border }]}
                >
                  <View style={styles.rowBetween}>
                    <Text style={{ color: T.teal, fontSize: fs(13.5), fontWeight: '900' }}>
                      {`Possible HS: ${hs.hsCode}`}
                    </Text>
                    <TouchableOpacity onPress={() => handleToggleFav(refObj)}>
                      <Text style={{ color: isFav(refObj.refId) ? T.amber : T.sub, fontSize: fs(13), fontWeight: '800' }}>
                        {isFav(refObj.refId) ? '★' : '☆'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={{ color: T.text, fontSize: fs(12.5), fontWeight: '800', marginTop: 3 }}>
                    {hs.title}
                  </Text>
                  <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 2 }}>
                    {`${hs.chapterHeading} • India ITC(HS): ${hs.indiaCode8}`}
                  </Text>
                  <Text style={{ color: T.amber, fontSize: fs(10.5), marginTop: 4 }}>
                    {isHi ? hs.noteHi : hs.noteEn}
                  </Text>

                  <View style={[styles.cardActionsRow, { marginTop: 8 }]}>
                    <TouchableOpacity
                      onPress={() => {
                        recordView(refObj);
                        handleCopyRef('HS Code', `${hs.hsCode} (${hs.indiaCode8})`);
                      }}
                      style={[styles.miniBtn, { backgroundColor: T.pill, borderColor: T.border }]}
                    >
                      <Text style={{ color: T.text, fontSize: fs(10.5), fontWeight: '800' }}>
                        {isHi ? 'कोड देखें/कॉपी' : 'Copy Code'}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => handleShareRef(refObj.title, `${hs.chapterHeading} • ${hs.noteEn}`)}
                      style={[styles.miniBtn, { backgroundColor: T.pill, borderColor: T.border }]}
                    >
                      <Text style={{ color: T.teal, fontSize: fs(10.5), fontWeight: '800' }}>
                        {isHi ? 'शेयर' : 'Share'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* TOOL 03: COUNTRY & PORT DIRECTORY */}
      {activeTool === 'country_port' ? (
        <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
          <Text style={[styles.sectionTitle, { color: T.text, fontSize: fs(15) }]}>
            {isHi ? 'देश व पोर्ट डायरेक्टरी' : 'Country & Port Directory'}
          </Text>

          <TextInput
            value={portQuery}
            onChangeText={setPortQuery}
            placeholder={
              isHi
                ? 'देश, पोर्ट नाम, UN/LOCODE या करेंसी खोजें...'
                : 'Search country, port name, UN/LOCODE or currency...'
            }
            placeholderTextColor={T.sub}
            style={[styles.searchInp, { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
          />

          <View style={styles.listGap}>
            {filteredLocations.map((loc) => {
              const refObj = {
                refId: loc.id,
                toolId: 'country_port',
                toolLabelEn: 'Country & Port Directory',
                toolLabelHi: 'देश व पोर्ट डायरेक्टरी',
                title: `${loc.locationName} (${loc.country})`,
              };
              return (
                <View
                  key={loc.id}
                  style={[styles.refCard, { backgroundColor: T.innerCard, borderColor: T.border }]}
                >
                  <View style={styles.rowBetween}>
                    <Text style={{ color: T.text, fontSize: fs(13.5), fontWeight: '900' }}>
                      {`${loc.locationName} • ${loc.country}`}
                    </Text>
                    <TouchableOpacity onPress={() => handleToggleFav(refObj)}>
                      <Text style={{ color: isFav(refObj.refId) ? T.amber : T.sub, fontSize: fs(13), fontWeight: '800' }}>
                        {isFav(refObj.refId) ? '★' : '☆'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <Text style={{ color: T.teal, fontSize: fs(11), fontWeight: '800', marginTop: 3 }}>
                    {`UN/LOCODE: ${loc.unLocode}   |   IATA: ${loc.iataCode}`}
                  </Text>
                  <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 2 }}>
                    {`${loc.city} • ${loc.region} • ISO: ${loc.iso2} • Currency: ${loc.currency}`}
                  </Text>
                  <View style={[styles.cardActionsRow, { marginTop: 8 }]}>
                    <TouchableOpacity
                      onPress={() => {
                        recordView(refObj);
                        handleCopyRef('UN/LOCODE', `${loc.locationName} — ${loc.unLocode}`);
                      }}
                      style={[styles.miniBtn, { backgroundColor: T.pill, borderColor: T.border }]}
                    >
                      <Text style={{ color: T.text, fontSize: fs(10.5), fontWeight: '800' }}>
                        {`Copy ${loc.unLocode}`}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* TOOL 04: TRADE TERMS DICTIONARY & PAYMENT TERMS */}
      {activeTool === 'dictionary' ? (
        <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
          <View style={styles.rowBetween}>
            <Text style={[styles.sectionTitle, { color: T.text, fontSize: fs(15) }]}>
              {isHi ? 'ट्रेड टर्म्स डिक्शनरी' : 'Trade Terms Dictionary'}
            </Text>
            <TouchableOpacity
              onPress={() => setPaymentCompareOpen(true)}
              style={[styles.actionChip, { backgroundColor: T.amberSoft, borderColor: T.amber }]}
            >
              <Text style={{ color: T.amber, fontSize: fs(10.5), fontWeight: '800' }}>
                {isHi ? 'पेमेंट टर्म्स तुलना' : 'Compare Payment Terms'}
              </Text>
            </TouchableOpacity>
          </View>

          <TextInput
            value={dictQuery}
            onChangeText={setDictQuery}
            placeholder={
              isHi ? 'MOQ, FCL, B/L, LC, D/P आदि खोजें...' : 'Search MOQ, FCL, B/L, LC, D/P, Open Account...'
            }
            placeholderTextColor={T.sub}
            style={[styles.searchInp, { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
          />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
            {DICTIONARY_CATEGORIES.map((dc) => {
              const active = dictCategory === dc.id;
              return (
                <TouchableOpacity
                  key={dc.id}
                  onPress={() => setDictCategory(dc.id)}
                  style={[
                    styles.filterChip,
                    { backgroundColor: active ? T.tealSoft : T.pill, borderColor: active ? T.teal : T.border },
                  ]}
                >
                  <Text style={{ color: active ? T.teal : T.text, fontSize: fs(10.5), fontWeight: '800' }}>
                    {isHi ? dc.labelHi : dc.labelEn}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <View style={styles.listGap}>
            {filteredDictTerms.map((term) => {
              const refObj = {
                refId: term.id,
                toolId: 'dictionary',
                toolLabelEn:
                  term.category === 'payment_terms'
                    ? 'Trade Dictionary • Payment Terms'
                    : 'Trade Terms Dictionary',
                toolLabelHi:
                  term.category === 'payment_terms'
                    ? 'ट्रेड डिक्शनरी • पेमेंट टर्म्स'
                    : 'ट्रेड टर्म्स डिक्शनरी',
                title: `${term.term} — ${term.fullName}`,
              };
              return (
                <View
                  key={term.id}
                  style={[styles.refCard, { backgroundColor: T.innerCard, borderColor: T.border }]}
                >
                  <View style={styles.rowBetween}>
                    <Text style={{ color: T.teal, fontSize: fs(13.5), fontWeight: '900' }}>
                      {`${term.term} • ${term.fullName}`}
                    </Text>
                    <TouchableOpacity onPress={() => handleToggleFav(refObj)}>
                      <Text style={{ color: isFav(refObj.refId) ? T.amber : T.sub, fontSize: fs(13), fontWeight: '800' }}>
                        {isFav(refObj.refId) ? '★' : '☆'}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <Text style={{ color: T.text, fontSize: fs(12), marginTop: 4 }}>
                    {isHi ? term.meaningHi : term.meaningEn}
                  </Text>
                  <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 4 }}>
                    {isHi ? term.exampleHi : term.exampleEn}
                  </Text>
                  {term.riskNoteEn ? (
                    <Text style={{ color: T.amber, fontSize: fs(10.5), marginTop: 4 }}>
                      {isHi ? term.riskNoteHi : term.riskNoteEn}
                    </Text>
                  ) : null}
                </View>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* Detail Modal */}
      <Modal
        visible={Boolean(detailItem)}
        transparent
        animationType="slide"
        onRequestClose={() => setDetailItem(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: T.card, borderColor: T.innerBorder }]}>
            <Text style={{ color: T.amber, fontSize: fs(10.5), fontWeight: '800' }}>
              {detailItem?.sourceLabel || ''}
            </Text>
            <Text style={{ color: T.text, fontSize: fs(16), fontWeight: '900', marginTop: 3 }}>
              {detailItem?.title || ''}
            </Text>
            <ScrollView style={{ maxHeight: 260, marginTop: 8 }}>
              <Text style={{ color: T.sub, fontSize: fs(12.5), lineHeight: 19 }}>
                {detailItem?.subtitle || ''}
              </Text>
            </ScrollView>
            <TouchableOpacity
              onPress={() => setDetailItem(null)}
              style={[styles.primaryBtn, { backgroundColor: T.teal, marginTop: 12 }]}
            >
              <Text style={{ color: T.btnText, fontSize: fs(12.5), fontWeight: '900' }}>
                {isHi ? 'बंद करें' : 'Close'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Incoterms Compare Modal */}
      <Modal
        visible={compareModalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setCompareModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: T.card, borderColor: T.innerBorder }]}>
            <Text style={{ color: T.text, fontSize: fs(16), fontWeight: '900' }}>
              {isHi ? 'Incoterms 2020 तुलना' : 'Incoterms 2020 Comparison'}
            </Text>
            <ScrollView style={{ maxHeight: 340, marginTop: 8 }}>
              {comparedRules.map((r) => (
                <View
                  key={r.code}
                  style={[styles.compareBlock, { backgroundColor: T.pill, borderColor: T.border }]}
                >
                  <Text style={{ color: T.teal, fontSize: fs(13), fontWeight: '900' }}>
                    {`${r.code} — ${r.fullName}`}
                  </Text>
                  <Text style={{ color: T.text, fontSize: fs(11.5), marginTop: 3 }}>
                    {`Mode: ${r.modeLabel}`}
                  </Text>
                  <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 2 }}>
                    {`Risk Transfer: ${r.riskTransfer}`}
                  </Text>
                  <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 2 }}>
                    {`Freight: ${r.freightResp} | Insurance: ${r.insuranceResp}`}
                  </Text>
                  <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 2 }}>
                    {`Export: ${r.exportClearance} | Import: ${r.importClearance}`}
                  </Text>
                </View>
              ))}
            </ScrollView>
            <TouchableOpacity
              onPress={() => setCompareModalOpen(false)}
              style={[styles.primaryBtn, { backgroundColor: T.teal, marginTop: 10 }]}
            >
              <Text style={{ color: T.btnText, fontSize: fs(12.5), fontWeight: '900' }}>
                {isHi ? 'बंद करें' : 'Close'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Payment Terms Comparison Modal */}
      <Modal
        visible={paymentCompareOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setPaymentCompareOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: T.card, borderColor: T.innerBorder }]}>
            <Text style={{ color: T.text, fontSize: fs(16), fontWeight: '900' }}>
              {isHi ? 'पेमेंट टर्म्स तुलना (Educational)' : 'Payment Terms Comparison (Educational)'}
            </Text>
            <ScrollView style={{ maxHeight: 340, marginTop: 8 }}>
              {paymentTermsList.map((pt) => (
                <View
                  key={pt.id}
                  style={[styles.compareBlock, { backgroundColor: T.pill, borderColor: T.border }]}
                >
                  <Text style={{ color: T.amber, fontSize: fs(13), fontWeight: '900' }}>
                    {`${pt.term} — ${pt.fullName}`}
                  </Text>
                  <Text style={{ color: T.text, fontSize: fs(11.5), marginTop: 3 }}>
                    {isHi ? pt.meaningHi : pt.meaningEn}
                  </Text>
                  {pt.processEn ? (
                    <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 2 }}>
                      {isHi ? pt.processHi : pt.processEn}
                    </Text>
                  ) : null}
                </View>
              ))}
            </ScrollView>
            <TouchableOpacity
              onPress={() => setPaymentCompareOpen(false)}
              style={[styles.primaryBtn, { backgroundColor: T.teal, marginTop: 10 }]}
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
  scrollBody: {
    padding: 13,
    paddingBottom: 110,
    gap: 11,
  },
  topCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 10,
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
    fontWeight: '500',
    marginTop: 2,
  },
  backPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  searchInp: {
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  cardsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 9,
  },
  toolCard: {
    width: '48.6%',
    borderRadius: 13,
    borderWidth: 1,
    padding: 11,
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
  listGap: {
    gap: 8,
  },
  refCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
  },
  compactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    padding: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 6,
    marginVertical: 4,
  },
  filterChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  actionChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
  },
  cardActionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  miniBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
    borderWidth: 1,
  },
  disclaimerBox: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 9,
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
  },
  compareBlock: {
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    marginBottom: 8,
  },
  primaryBtn: {
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },
});
