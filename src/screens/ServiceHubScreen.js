import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import DocForgeMakerScreen from './DocForgeMakerScreen';
import ChaCustomsScreen from './ChaCustomsScreen';
import PrePostCreditScreen from './PrePostCreditScreen';
import EcgCreditCoverScreen from './EcgCreditCoverScreen';
import MarineInsuranceScreen from './MarineInsuranceScreen';
import TradeFinanceDeskScreen from './TradeFinanceDeskScreen';
import BlindDealRoomScreen from './BlindDealRoomScreen';
import SetuCalcProSuiteScreen from './SetuCalcProSuiteScreen';
import SetuVerifyScreen from './SetuVerifyScreen';

const ACTIVE_HUB_TILES = [
  {
    id: 'doc_forge_maker',
    code: '01',
    title: 'DocForge Maker',
    subtitle: 'PI, LOI, PO, CI & PL drafts with separate document fields',
    category: 'Documentation',
    badge: 'READY',
    accentKind: 'teal',
    actionType: 'DOC_FORGE',
  },
  {
    id: 'cha_customs',
    code: '02',
    title: 'CHA & Customs',
    subtitle: 'Export Shipping Bill & Import BOE clearance brief with attached docs',
    category: 'Compliance',
    badge: 'NEW',
    accentKind: 'gold',
    actionType: 'CHA_CUSTOMS',
  },
  {
    id: 'pre_post_credit',
    code: '03',
    title: 'Pre & Post Credit',
    subtitle: 'Packing credit & post-shipment finance brief',
    category: 'Trade Finance',
    badge: 'NEW',
    accentKind: 'teal',
    actionType: 'PRE_POST_CREDIT',
  },
  {
    id: 'ecg_credit_cover',
    code: '04',
    title: 'ECGC Credit Cover',
    subtitle: 'Buyer limit & policy/claim brief • Coming Soon live sync',
    category: 'Credit Risk',
    badge: 'BETA',
    accentKind: 'gold',
    actionType: 'ECG_CREDIT_COVER',
  },
  {
    id: 'marine_insurance',
    code: '05',
    title: 'Marine Insurance',
    subtitle: 'Cargo cover & claim brief • Coming Soon live policy',
    category: 'Cargo Insurance',
    badge: 'BETA',
    accentKind: 'teal',
    actionType: 'MARINE_INSURANCE',
  },
  {
    id: 'trade_finance_desk',
    code: '06',
    title: 'Trade Finance Desk',
    subtitle: 'LC, BG/SBLC, buyer/supply credit & partner brief',
    category: 'Trade Finance',
    badge: 'BETA',
    accentKind: 'teal',
    actionType: 'TRADE_FINANCE_DESK',
  },
  {
    id: 'blind_deal_room',
    code: '07',
    title: 'Blind Deal Room',
    subtitle: 'Protected deal workspace',
    category: 'Deal Room',
    badge: 'SOON',
    accentKind: 'gold',
    actionType: 'BLIND_DEAL_ROOM',
    enabled: true,
  },
  {
    id: 'setu_calc_pro_suite',
    code: '08',
    title: 'Setu CalcPro Suite',
    subtitle: 'Setu CalcPro Suite • 7×3 (21 Tools)',
    category: 'Calculators',
    badge: 'NEW',
    accentKind: 'teal',
    actionType: 'SETU_CALCPRO_SUITE',
  },
  {
    id: 'setu_verify',
    code: '35',
    title: 'SetuVerify',
    subtitle: 'Global lab testing, inspection & sample express',
    category: 'Quality & Labs',
    badge: 'BETA',
    accentKind: 'teal',
    actionType: 'SETU_VERIFY',
  },
];

const HUB_STRINGS = {
  English: {
    kicker: 'TRADE SETUU ECOSYSTEM',
    titlePrefix: 'Service ',
    titleAccent: 'Hub',
    subtitle: 'Modular service screens — building tiles step by step',
    showingPrefix: 'Showing',
    showingSuffix: 'prepared service tiles',
    openLabel: 'Open →',
  },
  हिन्दी: {
    kicker: 'TRADE SETUU इकोसिस्टम',
    titlePrefix: 'सर्विस ',
    titleAccent: 'हब',
    subtitle: 'मॉड्यूलर सर्विस स्क्रीन्स — चरणबद्ध ट्रेड टूल्स',
    showingPrefix: 'दिखाए जा रहे हैं',
    showingSuffix: 'तैयार सर्विस टाइल्स',
    openLabel: 'खोलें →',
  },
};

function getHubStrings(appLanguage) {
  return HUB_STRINGS[appLanguage] || HUB_STRINGS.English;
}

export default function ServiceHubScreen({
  onOpenService,
  isDark = true,
  theme,
  appLanguage = 'English',
  fontScale = 1,
}) {
  const [openScreenKey, setOpenScreenKey] = useState(null);

  const effectiveDark =
    typeof isDark === 'boolean' ? isDark : theme !== 'light';

  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);

  const strings = useMemo(() => getHubStrings(appLanguage), [appLanguage]);

  const palette = useMemo(
    () =>
      effectiveDark
        ? {
            bg: '#0C141D',
            card: '#151F29',
            borderTeal: 'rgba(26, 179, 166, 0.32)',
            borderGold: 'rgba(201, 184, 154, 0.32)',
            teal: '#1AB3A6',
            tealSoft: 'rgba(26, 179, 166, 0.16)',
            gold: '#C9B89A',
            goldSoft: 'rgba(201, 184, 154, 0.16)',
            text: '#E7EDF2',
            subtext: '#9AA8B6',
            muted: '#6F8092',
            divider: 'rgba(154, 168, 182, 0.14)',
          }
        : {
            bg: '#E4E8EC',
            card: '#F2F4F7',
            borderTeal: 'rgba(15, 138, 128, 0.34)',
            borderGold: 'rgba(156, 133, 92, 0.36)',
            teal: '#0F8A80',
            tealSoft: 'rgba(15, 138, 128, 0.14)',
            gold: '#9C855C',
            goldSoft: 'rgba(156, 133, 92, 0.14)',
            text: '#1F2933',
            subtext: '#52606D',
            muted: '#64748B',
            divider: 'rgba(82, 96, 109, 0.16)',
          },
    [effectiveDark]
  );

  const handleTilePress = (tile) => {
    if (!tile || !tile.actionType) return;
    if (typeof onOpenService === 'function') {
      onOpenService(tile);
    }
    setOpenScreenKey((prev) => (prev === tile.actionType ? prev : tile.actionType));
  };

  if (openScreenKey === 'DOC_FORGE') {
    return <DocForgeMakerScreen onBack={() => setOpenScreenKey(null)} />;
  }
  if (openScreenKey === 'CHA_CUSTOMS') {
    return <ChaCustomsScreen onBack={() => setOpenScreenKey(null)} />;
  }
  if (openScreenKey === 'PRE_POST_CREDIT') {
    return <PrePostCreditScreen onBack={() => setOpenScreenKey(null)} />;
  }
  if (openScreenKey === 'ECG_CREDIT_COVER') {
    return <EcgCreditCoverScreen onBack={() => setOpenScreenKey(null)} />;
  }
  if (openScreenKey === 'MARINE_INSURANCE') {
    return <MarineInsuranceScreen onBack={() => setOpenScreenKey(null)} />;
  }
  if (openScreenKey === 'TRADE_FINANCE_DESK') {
    return <TradeFinanceDeskScreen onBack={() => setOpenScreenKey(null)} />;
  }
  if (openScreenKey === 'BLIND_DEAL_ROOM') {
    return <BlindDealRoomScreen onBack={() => setOpenScreenKey(null)} />;
  }
  if (openScreenKey === 'SETU_CALCPRO_SUITE') {
    return <SetuCalcProSuiteScreen onBack={() => setOpenScreenKey(null)} />;
  }
  if (openScreenKey === 'SETU_VERIFY') {
    return <SetuVerifyScreen onBack={() => setOpenScreenKey(null)} />;
  }

  return (
    <View style={[styles.root, { backgroundColor: palette.bg }]}>
      <StatusBar
        barStyle={effectiveDark ? 'light-content' : 'dark-content'}
        backgroundColor={palette.bg}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={[styles.kicker, { color: palette.gold, fontSize: fs(11) }]}>
            {strings.kicker}
          </Text>
          <View style={styles.titleRow}>
            <Text style={[styles.titleMain, { color: palette.text, fontSize: fs(28) }]}>
              {strings.titlePrefix}
            </Text>
            <Text style={[styles.titleAccent, { color: palette.teal, fontSize: fs(28) }]}>
              {strings.titleAccent}
            </Text>
          </View>
          <Text style={[styles.subtitle, { color: palette.subtext, fontSize: fs(13) }]}>
            {strings.subtitle}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Text style={[styles.metaText, { color: palette.muted, fontSize: fs(12) }]}>
            {`${strings.showingPrefix} ${ACTIVE_HUB_TILES.length} ${strings.showingSuffix}`}
          </Text>
          <Text style={[styles.metaBrand, { color: palette.gold, fontSize: fs(12) }]}>
            Apex Sync
          </Text>
        </View>

        <View style={styles.grid}>
          {ACTIVE_HUB_TILES.map((tile) => {
            const isGold = tile.accentKind === 'gold';
            const accentColor = isGold ? palette.gold : palette.teal;
            const badgeBg = isGold ? palette.goldSoft : palette.tealSoft;
            const borderColor = isGold ? palette.borderGold : palette.borderTeal;

            return (
              <TouchableOpacity
                key={tile.id}
                activeOpacity={0.82}
                onPress={() => handleTilePress(tile)}
                style={[
                  styles.tileCard,
                  {
                    backgroundColor: palette.card,
                    borderColor,
                  },
                ]}
              >
                <View style={styles.tileTopRow}>
                  <Text style={[styles.tileCode, { color: accentColor, fontSize: fs(12) }]}>
                    #{tile.code}
                  </Text>
                  <View style={[styles.badge, { backgroundColor: badgeBg }]}>
                    <Text style={[styles.badgeText, { color: accentColor, fontSize: fs(10) }]}>
                      {tile.badge}
                    </Text>
                  </View>
                </View>

                <Text
                  style={[styles.tileTitle, { color: palette.text, fontSize: fs(15) }]}
                  numberOfLines={2}
                >
                  {tile.title}
                </Text>
                <Text
                  style={[
                    styles.tileSubtitle,
                    {
                      color: palette.subtext,
                      fontSize: fs(11.5),
                      lineHeight: Math.round(fs(11.5) * 1.4),
                    },
                  ]}
                  numberOfLines={3}
                >
                  {tile.subtitle}
                </Text>

                <View style={[styles.tileFooter, { borderTopColor: palette.divider }]}>
                  <Text
                    style={[styles.tileCategory, { color: palette.muted, fontSize: fs(10.5) }]}
                  >
                    {tile.category}
                  </Text>
                  <Text style={[styles.openArrow, { color: accentColor, fontSize: fs(11.5) }]}>
                    {strings.openLabel}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 18,
    paddingHorizontal: 14,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 14,
  },
  kicker: {
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleMain: {
    fontWeight: '800',
  },
  titleAccent: {
    fontWeight: '900',
  },
  subtitle: {
    marginTop: 4,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  metaText: {},
  metaBrand: {
    fontWeight: '700',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  tileCard: {
    width: '48.5%',
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    minHeight: 158,
    justifyContent: 'space-between',
  },
  tileTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  tileCode: {
    fontWeight: '800',
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  tileTitle: {
    fontWeight: '800',
    marginBottom: 4,
  },
  tileSubtitle: {},
  tileFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  tileCategory: {
    fontWeight: '600',
  },
  openArrow: {
    fontWeight: '700',
  },
});
