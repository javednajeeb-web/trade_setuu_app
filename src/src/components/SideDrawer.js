import React, { useEffect, useRef, useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StyleSheet,
  Animated,
  Dimensions,
  BackHandler,
  Alert,
  Platform,
  Image,
  Modal,
  Share,
} from 'react-native';
import { PROFILE_IDENTITY_MODES } from '../features/profile/data/profileSchema';
import {
  VerificationInlineTicks,
  deriveBadgeStates,
} from '../features/profile/components/ProfileBadges';

const SCREEN_WIDTH = Dimensions.get('window').width;
const DRAWER_WIDTH = Math.round(SCREEN_WIDTH * 0.8);

let logoSource = null;
try {
  logoSource = require('../../../1795099375380.png');
} catch (_e1) {
  try {
    logoSource = require('../../1795099375380.png');
  } catch (_e2) {
    logoSource = null;
  }
}

const DEFAULT_PROFILE = {
  initials: 'NJ',
  name: 'Najeeb Javed',
  company: 'UA EXIM Overseas',
  slug: 'ua-exim-overseas',
  verified: true,
  walletBalance: '₹ 500.00',
  escrowStatus: 'No Active Hold',
  planName: 'Free',
  version: 'v1.0.0',
};

const QUICK_TOOLS_LIST = [
  { id: 'incoterms_guide', title: 'Incoterms Quick Guide', desc: 'EXW, FOB, CIF, DDP आदि के नियम' },
  { id: 'hs_code_finder', title: 'HS Code Finder', desc: 'संभावित HS Code खोजने में मदद (आधिकारिक पुष्टि आवश्यक)' },
  { id: 'country_port_dir', title: 'Country & Port Directory', desc: 'देशों, प्रमुख ports और उनके codes की जानकारी' },
  { id: 'trade_terms_dict', title: 'Trade Terms Dictionary', desc: 'MOQ, FCL, LCL, BL, LC, TT आदि के अर्थ' },
];

export default function SideDrawer({
  visible = false,
  onClose,
  profile = null,
  onSelectItem,
  onOpenProfile,
  onOpenBusinessDashboard,
  onOpenTradeCalendar,
  onOpenQuickTools,
  onOpenWorldClock,
  onOpenAdsCampaignManager,
  onOpenWallet,
  onOpenEscrowSettlements,
  onOpenSubscriptionPlans,
  onOpenRewards,
  onOpenSettings,
  onOpenSuggestFeature,
  onOpenNotifications,
  onOpenAiCopilot,
  onLogout,
}) {
  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const [qrModalVisible, setQrModalVisible] = useState(false);
  const [quickToolsExpanded, setQuickToolsExpanded] = useState(false);

  const user = useMemo(() => {
    const merged = { ...DEFAULT_PROFILE, ...(profile || {}) };
    const rawSlug =
      profile?.storefront?.slug ||
      merged.slug ||
      String(profile?.business?.companyName || merged.company || merged.name || 'user')
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') ||
      'user';
    return { ...merged, slug: rawSlug };
  }, [profile]);

  const uniqueQrValue = `https://tradesetuu.com/store/${user.slug}`;

  const mode = profile?.identityMode || PROFILE_IDENTITY_MODES.BOTH;
  const displayName =
    profile?.business?.companyName && mode === PROFILE_IDENTITY_MODES.BUSINESS
      ? profile.business.companyName
      : profile?.personal?.fullName || user.name;
  const displayCompany = profile?.business?.companyName || user.company;

  const { hasGoldRing } = useMemo(
    () =>
      deriveBadgeStates({
        verification: profile?.verification || null,
        subscription: profile?.subscription || null,
        responsePerformance: profile?.responsePerformance || null,
      }),
    [profile]
  );

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 210,
          useNativeDriver: true,
        }),
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 210,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      slideAnim.setValue(-DRAWER_WIDTH);
      backdropAnim.setValue(0);
      setQrModalVisible(false);
    }
  }, [visible, slideAnim, backdropAnim]);

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (qrModalVisible) {
        setQrModalVisible(false);
        return true;
      }
      handleClose();
      return true;
    });
    return () => sub.remove();
  }, [visible, qrModalVisible]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: -DRAWER_WIDTH,
        duration: 170,
        useNativeDriver: true,
      }),
      Animated.timing(backdropAnim, {
        toValue: 0,
        duration: 170,
        useNativeDriver: true,
      }),
    ]).start(() => {
      onClose?.();
    });
  };

  const handleMenuPress = (itemId, title, extraPayload = null) => {
    handleClose();

    setTimeout(() => {
      if (itemId === 'profile_business' && typeof onOpenProfile === 'function') {
        onOpenProfile();
        return;
      }
      if (itemId === 'business_dashboard' && typeof onOpenBusinessDashboard === 'function') {
        onOpenBusinessDashboard();
        return;
      }
      if (
        (itemId === 'ads_campaign_manager' || itemId === 'ppc_campaign_manager') &&
        typeof onOpenAdsCampaignManager === 'function'
      ) {
        onOpenAdsCampaignManager();
        return;
      }
      if (itemId === 'wallet' && typeof onOpenWallet === 'function') {
        onOpenWallet();
        return;
      }
      if (itemId === 'escrow_settlements' && typeof onOpenEscrowSettlements === 'function') {
        onOpenEscrowSettlements();
        return;
      }
      if (itemId === 'subscription_plans' && typeof onOpenSubscriptionPlans === 'function') {
        onOpenSubscriptionPlans();
        return;
      }
      if (itemId === 'rewards_earn' && typeof onOpenRewards === 'function') {
        onOpenRewards();
        return;
      }
      if (itemId === 'trade_calendar' && typeof onOpenTradeCalendar === 'function') {
        onOpenTradeCalendar();
        return;
      }
      if (
        (itemId === 'quick_tools' ||
          itemId === 'incoterms_guide' ||
          itemId === 'hs_code_finder' ||
          itemId === 'country_port_dir' ||
          itemId === 'trade_terms_dict') &&
        typeof onOpenQuickTools === 'function'
      ) {
        onOpenQuickTools();
        return;
      }
      if (itemId === 'world_clock' && typeof onOpenWorldClock === 'function') {
        onOpenWorldClock();
        return;
      }
      if (itemId === 'settings' && typeof onOpenSettings === 'function') {
        onOpenSettings();
        return;
      }
      if (itemId === 'suggest_feature' && typeof onOpenSuggestFeature === 'function') {
        onOpenSuggestFeature();
        return;
      }
      if (itemId === 'smart_alerts' && typeof onOpenNotifications === 'function') {
        onOpenNotifications();
        return;
      }
      if (itemId === 'setu_ai' && typeof onOpenAiCopilot === 'function') {
        onOpenAiCopilot();
        return;
      }
      if (typeof onSelectItem === 'function') {
        onSelectItem(itemId, { id: itemId, title, ...(extraPayload || {}) });
        return;
      }
      Alert.alert(title, 'यह सेक्शन आगे जोड़ा जाएगा।');
    }, 160);
  };

  const handleShareQr = async () => {
    try {
      await Share.share({
        message: `${displayCompany} — Trade SETUU Storefront / Profile: ${uniqueQrValue}`,
        url: uniqueQrValue,
      });
    } catch (_e) {}
  };

  const handleLogoutPress = () => {
    Alert.alert('Logout', 'क्या आप Trade SETUU से लॉगआउट करना चाहते हैं?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          handleClose();
          setTimeout(() => {
            onLogout?.();
          }, 160);
        },
      },
    ]);
  };

  if (!visible) return null;

  return (
    <View style={styles.root} pointerEvents="box-none">
      <Animated.View style={[styles.backdrop, { opacity: backdropAnim }]}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={handleClose}
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.drawerPanel,
          {
            width: DRAWER_WIDTH,
            transform: [{ translateX: slideAnim }],
          },
        ]}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.topHeader}>
            <View style={styles.logoRing}>
              <View style={styles.logoInner}>
                {logoSource ? (
                  <Image
                    source={logoSource}
                    style={styles.logoImage}
                    resizeMode="cover"
                  />
                ) : (
                  <Text style={styles.logoTxt}>{user.initials}</Text>
                )}
              </View>
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.brandTitle}>
                Trade <Text style={styles.brandAccent}>SETUU</Text>
              </Text>
              <Text style={styles.brandSub}>Global Trade OS</Text>
            </View>

            <TouchableOpacity
              onPress={() => setQrModalVisible(true)}
              style={styles.topMiniQrBtn}
              activeOpacity={0.8}
              accessibilityLabel="My Business QR"
            >
              <Text style={styles.topMiniQrIcon}>⊞</Text>
              <Text style={styles.topMiniQrTxt}>QR</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleClose}
              style={styles.closeBtn}
              activeOpacity={0.75}
            >
              <Text style={styles.closeBtnTxt}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollBody}
          >
            <TouchableOpacity
              style={styles.profileCard}
              activeOpacity={0.85}
              onPress={() =>
                handleMenuPress('profile_business', 'Profile & Business')
              }
            >
              <View
                style={[
                  styles.avatarCircle,
                  hasGoldRing && styles.goldRing,
                ]}
              >
                {profile?.personal?.photoUrl &&
                profile?.personal?.showPersonalPhoto !== false ? (
                  <Image
                    source={{ uri: profile.personal.photoUrl }}
                    style={styles.avatarImg}
                    resizeMode="cover"
                  />
                ) : profile?.business?.logoUrl ? (
                  <Image
                    source={{ uri: profile.business.logoUrl }}
                    style={styles.avatarImg}
                    resizeMode="cover"
                  />
                ) : (
                  <Text style={styles.avatarTxt}>{user.initials}</Text>
                )}
              </View>

              <View style={{ flex: 1 }}>
                <View style={styles.nameRow}>
                  <Text style={styles.userName} numberOfLines={1}>
                    {displayName}
                  </Text>
                  <VerificationInlineTicks
                    verification={profile?.verification || null}
                    subscription={profile?.subscription || null}
                  />
                </View>
                <Text style={styles.userCompany} numberOfLines={1}>
                  {displayCompany}
                </Text>
                <Text style={styles.profileLinkHint} numberOfLines={1}>
                  Profile & Business →
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => setQrModalVisible(true)}
                style={styles.cardQrBadge}
                activeOpacity={0.8}
              >
                <Text style={styles.cardQrGlyph}>▦</Text>
                <Text style={styles.cardQrLabel}>My QR</Text>
              </TouchableOpacity>
            </TouchableOpacity>

            <View style={styles.statsCard}>
              <TouchableOpacity
                style={styles.statCol}
                activeOpacity={0.8}
                onPress={() => handleMenuPress('wallet', 'Wallet')}
              >
                <Text style={styles.statLabel}>Wallet</Text>
                <Text style={styles.statValue} numberOfLines={1}>
                  {user.walletBalance}
                </Text>
              </TouchableOpacity>

              <View style={styles.statDivider} />

              <TouchableOpacity
                style={styles.statCol}
                activeOpacity={0.8}
                onPress={() => handleMenuPress('escrow_settlements', 'Escrow & Settlements')}
              >
                <Text style={styles.statLabel}>Escrow</Text>
                <Text style={styles.statValue} numberOfLines={1}>
                  {user.escrowStatus}
                </Text>
              </TouchableOpacity>

              <View style={styles.statDivider} />

              <TouchableOpacity
                style={styles.statCol}
                activeOpacity={0.8}
                onPress={() => handleMenuPress('subscription_plans', 'Subscription & Plans')}
              >
                <Text style={styles.statLabel}>Plan</Text>
                <Text style={styles.statValue} numberOfLines={1}>
                  {user.planName}
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionHeading}>My Business</Text>
            <View style={styles.menuGroup}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleMenuPress('business_dashboard', 'Business Dashboard')}
                style={[styles.menuRow, styles.menuRowHighlighted]}
              >
                <View style={[styles.menuIconWrap, styles.menuIconWrapHighlighted]}>
                  <Text style={[styles.menuIconTxt, styles.menuIconTxtHighlighted]}>◔</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuTitle} numberOfLines={1}>
                    Business Dashboard
                  </Text>
                  <Text style={styles.menuSub} numberOfLines={1}>
                    Activity, leads, posts & trade insights
                  </Text>
                </View>
                <Text style={[styles.rowChevron, { color: '#4DE8D4' }]}>›</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleMenuPress('opportunity_radar_personal', 'Personal Radar')}
                style={styles.menuRow}
              >
                <View style={styles.menuIconWrap}>
                  <Text style={styles.menuIconTxt}>◎</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuTitle} numberOfLines={1}>
                    Trade Opportunity Radar
                  </Text>
                  <Text style={styles.menuSub} numberOfLines={1}>
                    Personal Radar · Global Radar
                  </Text>
                </View>
                <Text style={styles.rowChevron}>›</Text>
              </TouchableOpacity>

              <View style={styles.subRadarRow}>
                <TouchableOpacity
                  style={styles.subRadarChip}
                  activeOpacity={0.8}
                  onPress={() => handleMenuPress('personal_radar', 'Personal Radar')}
                >
                  <Text style={styles.subRadarChipTxt}>Personal Radar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.subRadarChip}
                  activeOpacity={0.8}
                  onPress={() => handleMenuPress('global_radar', 'Global Radar')}
                >
                  <Text style={styles.subRadarChipTxt}>Global Radar</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleMenuPress('ai_auto_matching', 'AI Auto-Matching')}
                style={styles.menuRow}
              >
                <View style={styles.menuIconWrap}>
                  <Text style={styles.menuIconTxt}>✦</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuTitle} numberOfLines={1}>
                    AI Auto-Matching
                  </Text>
                  <Text style={styles.menuSub} numberOfLines={1}>
                    Smart buyer-seller & inquiry matching
                  </Text>
                </View>
                <View style={styles.comingSoonBadge}>
                  <Text style={styles.comingSoonBadgeTxt}>Coming Soon</Text>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() =>
                  handleMenuPress('ads_campaign_manager', 'Ads & Campaign Manager', {
                    modulePath: 'src/src/features/ads-campaign-manager',
                  })
                }
                style={styles.menuRow}
              >
                <View style={styles.menuIconWrap}>
                  <Text style={styles.menuIconTxt}>📣</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuTitle} numberOfLines={1}>
                    Ads & Campaign Manager
                  </Text>
                  <Text style={styles.menuSub} numberOfLines={1}>
                    Sponsored listings, feed posts, banners & campaigns
                  </Text>
                </View>
                <Text style={styles.rowChevron}>›</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionHeading}>Smart Utilities</Text>
            <View style={styles.menuGroup}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() =>
                  handleMenuPress('trade_calendar', 'Trade Calendar', {
                    modulePath: 'src/src/features/trade-calendar',
                  })
                }
                style={styles.menuRow}
              >
                <View style={styles.menuIconWrap}>
                  <Text style={styles.menuIconTxt}>🗓</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuTitle} numberOfLines={1}>
                    Trade Calendar
                  </Text>
                  <Text style={styles.menuSub} numberOfLines={1}>
                    Shipment deadlines, LC dates & trade schedules
                  </Text>
                </View>
                <Text style={styles.rowChevron}>›</Text>
              </TouchableOpacity>

              <View style={styles.menuRow}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() =>
                    handleMenuPress('quick_tools', 'Quick Tools', {
                      modulePath: 'src/src/features/quick-tools',
                    })
                  }
                  style={styles.quickToolsMainTap}
                >
                  <View style={styles.menuIconWrap}>
                    <Text style={styles.menuIconTxt}>🛠</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.menuTitle} numberOfLines={1}>
                      Quick Tools
                    </Text>
                    <Text style={styles.menuSub} numberOfLines={1}>
                      Incoterms · HS Code · Ports · Trade Terms
                    </Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.75}
                  onPress={() => setQuickToolsExpanded((prev) => !prev)}
                  style={styles.expandToggleBtn}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Text style={styles.rowChevron}>{quickToolsExpanded ? '⌄' : '›'}</Text>
                </TouchableOpacity>
              </View>

              {quickToolsExpanded ? (
                <View style={styles.quickToolsBox}>
                  {QUICK_TOOLS_LIST.map((qt) => (
                    <TouchableOpacity
                      key={qt.id}
                      activeOpacity={0.8}
                      onPress={() =>
                        handleMenuPress(qt.id, qt.title, {
                          modulePath: 'src/src/features/quick-tools',
                        })
                      }
                      style={styles.quickToolItem}
                    >
                      <Text style={styles.quickToolTitle} numberOfLines={1}>
                        • {qt.title}
                      </Text>
                      <Text style={styles.quickToolDesc} numberOfLines={1}>
                        {qt.desc}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              ) : null}

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() =>
                  handleMenuPress('world_clock', 'World Clock', {
                    modulePath: 'src/src/features/world-clock',
                  })
                }
                style={styles.menuRow}
              >
                <View style={styles.menuIconWrap}>
                  <Text style={styles.menuIconTxt}>🕒</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.menuTitle} numberOfLines={1}>
                    World Clock
                  </Text>
                  <Text style={styles.menuSub} numberOfLines={1}>
                    Key buyer markets, ports, overlap & time converter
                  </Text>
                </View>
                <Text style={styles.rowChevron}>›</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionHeading}>Account & Benefits</Text>
            <View style={styles.menuGroup}>
              {[
                { id: 'wallet', icon: '💼', title: 'Wallet' },
                { id: 'escrow_settlements', icon: '🔒', title: 'Escrow & Settlements' },
                { id: 'subscription_plans', icon: '♛', title: 'Subscription & Plans' },
                { id: 'rewards_earn', icon: '🎁', title: 'Rewards & Earn' },
              ].map((item) => (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.8}
                  onPress={() => handleMenuPress(item.id, item.title)}
                  style={styles.secondaryRow}
                >
                  <Text style={styles.secondaryIcon}>{item.icon}</Text>
                  <Text style={styles.secondaryTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.rowChevron}>›</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.sectionRule} />

            <Text style={styles.sectionHeading}>More</Text>
            <View style={styles.secondaryGroup}>
              {[
                { id: 'settings', icon: '⚙', title: 'Settings', subtitle: null },
                {
                  id: 'suggest_feature',
                  icon: '💡',
                  title: 'Suggest a Feature',
                  subtitle: 'Share ideas and improve Trade SETUU.',
                },
                { id: 'help_support', icon: '🎧', title: 'Help & Support', subtitle: null },
                { id: 'about_trade_setuu', icon: 'ⓘ', title: 'About Trade SETUU', subtitle: null },
              ].map((item) => (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.8}
                  onPress={() => handleMenuPress(item.id, item.title)}
                  style={styles.secondaryRow}
                >
                  <Text style={styles.secondaryIcon}>{item.icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.secondaryTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    {item.subtitle ? (
                      <Text style={styles.secondarySub} numberOfLines={1}>
                        {item.subtitle}
                      </Text>
                    ) : null}
                  </View>
                  <Text style={styles.rowChevron}>›</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={handleLogoutPress}
              style={styles.logoutRow}
            >
              <Text style={styles.logoutIcon}>↪</Text>
              <Text style={styles.logoutTxt}>Logout</Text>
              <Text style={styles.versionTxt}>{user.version}</Text>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Animated.View>

      <Modal
        visible={qrModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setQrModalVisible(false)}
      >
        <View style={styles.qrModalBackdrop}>
          <View style={styles.qrModalCard}>
            <Text style={styles.qrModalTitle}>{displayCompany}</Text>
            <Text style={styles.qrModalSub}>{displayName}</Text>

            <View style={styles.qrFrame}>
              <Text style={styles.qrMatrixGlyph}>▦</Text>
              <Text style={styles.qrUniqueCode} numberOfLines={1}>
                {user.slug}
              </Text>
              <Text style={styles.qrUrlText} numberOfLines={1}>
                {uniqueQrValue}
              </Text>
            </View>

            <View style={styles.qrModalActions}>
              <TouchableOpacity
                style={styles.qrShareBtn}
                activeOpacity={0.85}
                onPress={handleShareQr}
              >
                <Text style={styles.qrShareBtnTxt}>Share QR Link</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.qrCloseBtn}
                activeOpacity={0.85}
                onPress={() => setQrModalVisible(false)}
              >
                <Text style={styles.qrCloseBtnTxt}>Close</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 200,
    elevation: 25,
    flexDirection: 'row',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(2, 8, 14, 0.24)',
  },
  drawerPanel: {
    height: '100%',
    backgroundColor: 'rgba(7, 19, 26, 0.78)',
    borderRightWidth: 1,
    borderRightColor: 'rgba(31, 209, 184, 0.28)',
    paddingTop: Platform.OS === 'android' ? 10 : 0,
  },
  safeArea: {
    flex: 1,
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 11,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
    gap: 8,
  },
  logoRing: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#1FD1B8',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(9, 27, 36, 0.72)',
  },
  logoInner: {
    width: 32,
    height: 32,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: 'rgba(14, 41, 52, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 32,
    height: 32,
  },
  logoTxt: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900',
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 16.5,
    fontWeight: '800',
  },
  brandAccent: {
    color: '#1FD1B8',
    fontWeight: '900',
  },
  brandSub: {
    color: '#9BB5C2',
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 1,
  },
  topMiniQrBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 9,
    backgroundColor: 'rgba(31, 209, 184, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(36, 214, 190, 0.45)',
  },
  topMiniQrIcon: {
    color: '#34E0C6',
    fontSize: 12,
    fontWeight: '900',
  },
  topMiniQrTxt: {
    color: '#E6FBF7',
    fontSize: 10.5,
    fontWeight: '800',
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  closeBtnTxt: {
    color: '#D5E5EC',
    fontSize: 14,
    fontWeight: '700',
  },
  scrollBody: {
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 24,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(11, 30, 40, 0.64)',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(36, 214, 190, 0.28)',
    padding: 10,
    gap: 9,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(18, 94, 90, 0.85)',
    borderWidth: 1.5,
    borderColor: '#24D6BE',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  goldRing: {
    borderWidth: 2.5,
    borderColor: '#FACC15',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  avatarTxt: {
    color: '#FFFFFF',
    fontSize: 15.5,
    fontWeight: '900',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  userName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
    flexShrink: 1,
  },
  userCompany: {
    color: '#B6CBD6',
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 1,
  },
  profileLinkHint: {
    color: '#3BE3C9',
    fontSize: 10.5,
    fontWeight: '800',
    marginTop: 3,
  },
  cardQrBadge: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 7,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  cardQrGlyph: {
    color: '#34E0C6',
    fontSize: 16,
    fontWeight: '900',
  },
  cardQrLabel: {
    color: '#DCEAF0',
    fontSize: 9.5,
    fontWeight: '700',
    marginTop: 1,
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 26, 35, 0.62)',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.09)',
    marginTop: 9,
    paddingVertical: 8,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  statDivider: {
    width: 1,
    height: 26,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  statLabel: {
    color: '#9BB4C0',
    fontSize: 10,
    fontWeight: '600',
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    marginTop: 2,
  },
  sectionHeading: {
    color: '#8FB0BF',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginTop: 12,
    marginBottom: 5,
    paddingHorizontal: 4,
  },
  menuGroup: {
    gap: 4,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    gap: 9,
  },
  quickToolsMainTap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  expandToggleBtn: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuRowHighlighted: {
    backgroundColor: 'rgba(19, 64, 78, 0.56)',
    borderWidth: 1,
    borderColor: 'rgba(36, 214, 190, 0.36)',
  },
  menuIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  menuIconWrapHighlighted: {
    backgroundColor: 'rgba(31, 209, 184, 0.18)',
  },
  menuIconTxt: {
    color: '#D2E2EA',
    fontSize: 14.5,
    fontWeight: '700',
  },
  menuIconTxtHighlighted: {
    color: '#34E0C6',
  },
  menuTitle: {
    color: '#F4F9FB',
    fontSize: 13,
    fontWeight: '700',
  },
  menuSub: {
    color: '#92ABB8',
    fontSize: 10.5,
    marginTop: 1,
  },
  comingSoonBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
    backgroundColor: 'rgba(230, 182, 92, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(230, 182, 92, 0.5)',
  },
  comingSoonBadgeTxt: {
    color: '#E6B65C',
    fontSize: 9.5,
    fontWeight: '800',
  },
  subRadarRow: {
    flexDirection: 'row',
    gap: 6,
    paddingLeft: 39,
    marginBottom: 2,
  },
  subRadarChip: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(31, 209, 184, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(31, 209, 184, 0.25)',
  },
  subRadarChipTxt: {
    color: '#9CECE0',
    fontSize: 10.5,
    fontWeight: '700',
  },
  quickToolsBox: {
    marginLeft: 39,
    marginVertical: 2,
    padding: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(10, 26, 35, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    gap: 6,
  },
  quickToolItem: {
    gap: 1,
  },
  quickToolTitle: {
    color: '#E6F5F8',
    fontSize: 11.5,
    fontWeight: '700',
  },
  quickToolDesc: {
    color: '#8EAAB8',
    fontSize: 10,
  },
  rowChevron: {
    color: '#89A3B0',
    fontSize: 18,
    fontWeight: '600',
  },
  sectionRule: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.09)',
    marginTop: 10,
  },
  secondaryGroup: {
    gap: 2,
  },
  secondaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.015)',
    gap: 9,
  },
  secondaryIcon: {
    color: '#E5B94C',
    fontSize: 14,
    width: 22,
    textAlign: 'center',
  },
  secondaryTitle: {
    color: '#E7F1F6',
    fontSize: 12.5,
    fontWeight: '700',
  },
  secondarySub: {
    color: '#8EAAB8',
    fontSize: 10,
    marginTop: 1,
  },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingTop: 14,
    paddingBottom: 4,
    marginTop: 6,
    gap: 9,
  },
  logoutIcon: {
    color: '#F87171',
    fontSize: 15,
    fontWeight: '800',
  },
  logoutTxt: {
    flex: 1,
    color: '#F87171',
    fontSize: 13.5,
    fontWeight: '800',
  },
  versionTxt: {
    color: '#829CA9',
    fontSize: 11,
    fontWeight: '600',
  },
  qrModalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 8, 14, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  qrModalCard: {
    width: '100%',
    maxWidth: 340,
    borderRadius: 18,
    padding: 18,
    backgroundColor: 'rgba(11, 27, 36, 0.96)',
    borderWidth: 1,
    borderColor: 'rgba(36, 214, 190, 0.45)',
    alignItems: 'center',
    gap: 6,
  },
  qrModalTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  qrModalSub: {
    color: '#9FB8C4',
    fontSize: 12,
    fontWeight: '600',
  },
  qrFrame: {
    width: '100%',
    marginVertical: 10,
    padding: 16,
    borderRadius: 14,
    backgroundColor: 'rgba(7, 19, 26, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    gap: 6,
  },
  qrMatrixGlyph: {
    color: '#34E0C6',
    fontSize: 54,
    fontWeight: '900',
  },
  qrUniqueCode: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  qrUrlText: {
    color: '#8FB0BF',
    fontSize: 11,
  },
  qrModalActions: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 4,
  },
  qrShareBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#1FD1B8',
    alignItems: 'center',
  },
  qrShareBtnTxt: {
    color: '#051317',
    fontSize: 12.5,
    fontWeight: '900',
  },
  qrCloseBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
  },
  qrCloseBtnTxt: {
    color: '#DCEAF0',
    fontSize: 12.5,
    fontWeight: '700',
  },
});
