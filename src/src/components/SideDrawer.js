import React, { useEffect, useRef } from 'react';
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
} from 'react-native';

const SCREEN_WIDTH = Dimensions.get('window').width;
const DRAWER_WIDTH = Math.round(SCREEN_WIDTH * 0.78);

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
  verified: true,
  walletBalance: '₹ 500.00',
  tradeCredits: '1,250',
  planName: 'Free',
  version: 'v1.0.0',
};

const MAIN_MENU_ITEMS = [
  {
    id: 'business_dashboard',
    icon: '◔',
    title: 'Business Dashboard',
    subtitle: 'Your trade activity, leads, posts, insights',
    highlighted: true,
  },
  {
    id: 'my_posts',
    icon: '◫',
    title: 'My Posts & Listings',
    subtitle: 'Manage buy/sell offers, requirements',
  },
  {
    id: 'saved_shortlist',
    icon: '⚑',
    title: 'Saved & Shortlist',
    subtitle: 'Saved buyers, sellers, products, posts',
  },
  {
    id: 'trade_network',
    icon: '◎',
    title: 'Trade Network',
    subtitle: 'Connections, followers, invitations',
  },
  {
    id: 'smart_alerts',
    icon: '🔔',
    title: 'Smart Alerts & Subscriptions',
    subtitle: 'Product, price, buyer, country & HSN alerts',
  },
  {
    id: 'freight_logistics',
    icon: '⇄',
    title: 'Freight & Logistics Desk',
    subtitle: 'Port stuffing, containers, bulk transport & lanes',
  },
  {
    id: 'market_mandi_watch',
    icon: '▥',
    title: 'Market & Mandi Watch',
    subtitle: 'Live prices, mandi updates, commodity trends',
  },
  {
    id: 'trade_calculators',
    icon: '⊞',
    title: 'Trade Calculators',
    subtitle: 'FOB, CIF, CBM, duty, landed cost & more',
  },
  {
    id: 'document_center',
    icon: '▤',
    title: 'Document Center',
    subtitle: 'Create & download trade documents (PI, CI, PL)',
  },
  {
    id: 'compliance_iec',
    icon: '◈',
    title: 'IEC & Compliance Vault',
    subtitle: 'Buyer verification, HS codes & export checklists',
  },
  {
    id: 'setu_ai',
    icon: '🤖',
    title: 'SETU AI Assistant',
    subtitle: 'Write, draft, analyze, translate & trade guidance',
    badge: 'AI',
  },
];

const SECONDARY_MENU_ITEMS = [
  { id: 'subscription_plans', icon: '♛', title: 'Subscription & Plans' },
  { id: 'rewards_earn', icon: '◉', title: 'Rewards & Earn' },
  { id: 'settings', icon: '⚙', title: 'Settings' },
  { id: 'help_support', icon: '🎧', title: 'Help & Support' },
  { id: 'about_trade_setuu', icon: 'ⓘ', title: 'About Trade SETUU' },
];

export default function SideDrawer({
  visible = false,
  onClose,
  profile = null,
  onSelectItem,
  onOpenSettings,
  onOpenNotifications,
  onOpenAiCopilot,
  onLogout,
}) {
  const slideAnim = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
  const backdropAnim = useRef(new Animated.Value(0)).current;

  const user = { ...DEFAULT_PROFILE, ...(profile || {}) };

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
    }
  }, [visible, slideAnim, backdropAnim]);

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose?.();
      return true;
    });
    return () => sub.remove();
  }, [visible, onClose]);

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

  const handleMenuPress = (item) => {
    handleClose();

    setTimeout(() => {
      if (item.id === 'settings' && typeof onOpenSettings === 'function') {
        onOpenSettings();
        return;
      }
      if (item.id === 'smart_alerts' && typeof onOpenNotifications === 'function') {
        onOpenNotifications();
        return;
      }
      if (item.id === 'setu_ai' && typeof onOpenAiCopilot === 'function') {
        onOpenAiCopilot();
        return;
      }
      if (typeof onSelectItem === 'function') {
        onSelectItem(item.id, item);
        return;
      }
      Alert.alert(item.title, 'डमी सेक्शन — इसकी अलग फ़ाइल आगे जोड़ेंगे।');
    }, 160);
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
          {/* Top Brand Header with Logo */}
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
            {/* Profile Card */}
            <TouchableOpacity
              style={styles.profileCard}
              activeOpacity={0.85}
              onPress={() =>
                handleMenuPress({ id: 'profile_business', title: 'Profile & Business' })
              }
            >
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarTxt}>{user.initials}</Text>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.userName} numberOfLines={1}>
                  {user.name}
                </Text>
                <Text style={styles.userCompany} numberOfLines={1}>
                  {user.company}
                </Text>
                {user.verified ? (
                  <View style={styles.verifiedBadge}>
                    <Text style={styles.verifiedTxt}>✓ Verified Business</Text>
                  </View>
                ) : null}
              </View>

              <Text style={styles.cardChevron}>›</Text>
            </TouchableOpacity>

            {/* Wallet / Credits / Plan Strip */}
            <View style={styles.statsCard}>
              <TouchableOpacity
                style={styles.statCol}
                activeOpacity={0.8}
                onPress={() => handleMenuPress({ id: 'wallet', title: 'Wallet' })}
              >
                <Text style={styles.statLabel}>Wallet</Text>
                <Text style={styles.statValue}>{user.walletBalance}</Text>
              </TouchableOpacity>

              <View style={styles.statDivider} />

              <TouchableOpacity
                style={styles.statCol}
                activeOpacity={0.8}
                onPress={() =>
                  handleMenuPress({ id: 'trade_credits', title: 'Trade Credits' })
                }
              >
                <Text style={styles.statLabel}>Trade Credits</Text>
                <Text style={styles.statValue}>{user.tradeCredits}</Text>
              </TouchableOpacity>

              <View style={styles.statDivider} />

              <TouchableOpacity
                style={styles.statCol}
                activeOpacity={0.8}
                onPress={() =>
                  handleMenuPress({ id: 'subscription_plans', title: 'Plan' })
                }
              >
                <Text style={styles.statLabel}>♛ Plan</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                  <Text style={styles.statPlanValue}>{user.planName}</Text>
                  <Text style={styles.statChevron}>›</Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* Main Menu List */}
            <View style={styles.menuGroup}>
              {MAIN_MENU_ITEMS.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.8}
                  onPress={() => handleMenuPress(item)}
                  style={[
                    styles.menuRow,
                    item.highlighted && styles.menuRowHighlighted,
                  ]}
                >
                  <View
                    style={[
                      styles.menuIconWrap,
                      item.highlighted && styles.menuIconWrapHighlighted,
                    ]}
                  >
                    <Text
                      style={[
                        styles.menuIconTxt,
                        item.highlighted && styles.menuIconTxtHighlighted,
                      ]}
                    >
                      {item.icon}
                    </Text>
                  </View>

                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                      <Text style={styles.menuTitle} numberOfLines={1}>
                        {item.title}
                      </Text>
                      {item.badge ? (
                        <View style={styles.aiPill}>
                          <Text style={styles.aiPillTxt}>{item.badge}</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={styles.menuSub} numberOfLines={1}>
                      {item.subtitle}
                    </Text>
                  </View>

                  <Text
                    style={[
                      styles.rowChevron,
                      item.highlighted && { color: '#4DE8D4' },
                    ]}
                  >
                    ›
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.sectionRule} />

            {/* Secondary Menu List */}
            <View style={styles.secondaryGroup}>
              {SECONDARY_MENU_ITEMS.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.8}
                  onPress={() => handleMenuPress(item)}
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

            {/* Logout Row */}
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
    backgroundColor: 'rgba(2, 8, 14, 0.35)',
  },
  drawerPanel: {
    height: '100%',
    backgroundColor: 'rgba(7, 19, 26, 0.93)',
    borderRightWidth: 1,
    borderRightColor: '#163842',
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
    borderBottomColor: '#102932',
    gap: 9,
  },
  logoRing: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: '#1FD1B8',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#091B24',
  },
  logoInner: {
    width: 34,
    height: 34,
    borderRadius: 17,
    overflow: 'hidden',
    backgroundColor: '#0E2934',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 34,
    height: 34,
  },
  logoTxt: {
    color: '#FFFFFF',
    fontSize: 13.5,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  brandTitle: {
    color: '#FFFFFF',
    fontSize: 17.5,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  brandAccent: {
    color: '#1FD1B8',
    fontWeight: '900',
  },
  brandSub: {
    color: '#8FA9B5',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  closeBtnTxt: {
    color: '#C7D9E2',
    fontSize: 15,
    fontWeight: '700',
  },
  scrollBody: {
    paddingHorizontal: 10,
    paddingTop: 10,
    paddingBottom: 22,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B1E28',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#194552',
    padding: 11,
    gap: 10,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#125E5A',
    borderWidth: 1.5,
    borderColor: '#24D6BE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarTxt: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  userName: {
    color: '#FFFFFF',
    fontSize: 14.5,
    fontWeight: '800',
  },
  userCompany: {
    color: '#A9C0CC',
    fontSize: 11.5,
    fontWeight: '600',
    marginTop: 1,
  },
  verifiedBadge: {
    alignSelf: 'flex-start',
    marginTop: 4,
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    borderRadius: 10,
    backgroundColor: 'rgba(31, 209, 184, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(31, 209, 184, 0.45)',
  },
  verifiedTxt: {
    color: '#3BE3C9',
    fontSize: 10,
    fontWeight: '800',
  },
  cardChevron: {
    color: '#8DA7B4',
    fontSize: 20,
    fontWeight: '600',
  },
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A1A23',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#173E4A',
    marginTop: 9,
    paddingVertical: 9,
  },
  statCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: '#15343F',
  },
  statLabel: {
    color: '#8EA8B4',
    fontSize: 10.5,
    fontWeight: '600',
  },
  statValue: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 2,
  },
  statPlanValue: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 2,
  },
  statChevron: {
    color: '#8EA8B4',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 2,
  },
  menuGroup: {
    marginTop: 10,
    gap: 4,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 9,
  },
  menuRowHighlighted: {
    backgroundColor: '#0D2630',
    borderWidth: 1,
    borderColor: '#1E6F6C',
  },
  menuIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  menuIconWrapHighlighted: {
    backgroundColor: 'rgba(31, 209, 184, 0.14)',
  },
  menuIconTxt: {
    color: '#C3D6E0',
    fontSize: 15,
    fontWeight: '700',
  },
  menuIconTxtHighlighted: {
    color: '#34E0C6',
  },
  menuTitle: {
    color: '#F1F7FA',
    fontSize: 13,
    fontWeight: '700',
  },
  menuSub: {
    color: '#7E98A6',
    fontSize: 10.5,
    marginTop: 1,
  },
  aiPill: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 6,
    backgroundColor: 'rgba(31, 209, 184, 0.16)',
    borderWidth: 1,
    borderColor: '#25C4AE',
  },
  aiPillTxt: {
    color: '#3CE5CB',
    fontSize: 9,
    fontWeight: '900',
  },
  rowChevron: {
    color: '#748E9C',
    fontSize: 18,
    fontWeight: '600',
  },
  sectionRule: {
    height: 1,
    backgroundColor: '#132E38',
    marginVertical: 9,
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
    gap: 9,
  },
  secondaryIcon: {
    color: '#E5B94C',
    fontSize: 14.5,
    width: 22,
    textAlign: 'center',
  },
  secondaryTitle: {
    flex: 1,
    color: '#E3EEF3',
    fontSize: 12.5,
    fontWeight: '700',
  },
  logoutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingTop: 13,
    paddingBottom: 4,
    marginTop: 5,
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
    color: '#6C8592',
    fontSize: 11,
    fontWeight: '600',
  },
});
