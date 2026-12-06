/**
 * Trade SETUU — Profile & Business View Screen (Beta Reference Layout)
 * File: src/src/features/profile/screens/ProfileViewScreen.js
 */

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  StyleSheet,
  StatusBar,
  Share,
} from 'react-native';
import {
  PROFILE_IDENTITY_MODES,
  createNormalizedProfile,
} from '../data/profileSchema';
import ProfileBadges, {
  VerificationInlineTicks,
  deriveBadgeStates,
} from '../components/ProfileBadges';
import ProfileOverview from '../components/ProfileOverview';
import StorefrontPreview from '../components/StorefrontPreview';
import DocumentShowcase from '../components/DocumentShowcase';
import ActivityStats from '../components/ActivityStats';
import ProfileBottomNav from '../components/ProfileBottomNav';

const DEFAULT_CATEGORIES = [
  { id: 'cat_rice', name: 'Rice', badge: '✓' },
  { id: 'cat_maize', name: 'Maize', badge: '✓' },
  { id: 'cat_turmeric', name: 'Turmeric', badge: '✓' },
  { id: 'cat_spices', name: 'Spices', badge: '✓' },
];

const DEFAULT_FEATURED = [
  {
    id: 'fp_1',
    name: 'Basmati Rice 1121',
    subtitle: 'Premium Grade | Export Quality',
  },
  {
    id: 'fp_2',
    name: 'Turmeric (Whole & Powder)',
    subtitle: 'High Curcumin | Food Grade',
  },
];

export default function ProfileViewScreen({
  profile: rawProfile = {},
  products: rawProducts = [],
  documents: rawDocuments = [],
  reviews: rawReviews = [],
  isOwnProfile = true,
  isBetaMode = true,
  isDark = true,
  themeColors = null,
  appLanguage = 'English',
  fontScale = 1,
  isSaved = false,
  onBack,
  onEditProfile,
  onShareStore,
  onExportCatalogPdf,
  onExportTwoPageProfilePdf,
  onQuickAddProduct,
  onAskSetuAi,
  onSelectDocument,
  onUploadDocument,
  onRequestDocumentAccess,
  onShareDocumentSummary,
  onOpenSearch,
  onOpenNotifications,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const isHi = appLanguage === 'हिन्दी';

  const [activeTab, setActiveTab] = useState('overview');
  const [isVisitorPreview, setIsVisitorPreview] = useState(false);
  const [editPenVisible, setEditPenVisible] = useState(!isSaved);
  const [likedIds, setLikedIds] = useState({});

  useEffect(() => {
    if (isSaved) setEditPenVisible(false);
  }, [isSaved]);

  const canShowEditControls =
    isOwnProfile !== false && !isVisitorPreview && editPenVisible;

  const normalized = useMemo(
    () => createNormalizedProfile(rawProfile),
    [rawProfile]
  );

  const palette = useMemo(() => {
    const base = isDark
      ? {
          bg: '#040D14',
          card: '#091824',
          surface: '#0C2131',
          dockBg: '#07141E',
          border: '#19384D',
          divider: '#142D3E',
          text: '#F2F7FB',
          subtext: '#9AB2C4',
          teal: '#14B8A6',
          tealSoft: 'rgba(20, 184, 166, 0.16)',
          cyanBtn: '#19B5FE',
          amber: '#F59E0B',
          amberSoft: 'rgba(245, 158, 11, 0.16)',
          accent: '#14B8A6',
          accentSoft: 'rgba(20, 184, 166, 0.16)',
        }
      : {
          bg: '#F4F7FA',
          card: '#FFFFFF',
          surface: '#E9EEF3',
          dockBg: '#E6ECF2',
          border: '#CBD5E1',
          divider: '#D2D9E0',
          text: '#0F172A',
          subtext: '#475569',
          teal: '#0F8A80',
          tealSoft: 'rgba(15, 138, 128, 0.14)',
          cyanBtn: '#0EA5E9',
          amber: '#D97706',
          amberSoft: 'rgba(217, 119, 6, 0.14)',
          accent: '#0F8A80',
          accentSoft: 'rgba(15, 138, 128, 0.14)',
        };

    if (!themeColors) return base;
    const mergedTeal = themeColors.teal || themeColors.accent || base.teal;
    const mergedAmber = themeColors.amber || themeColors.gold || base.amber;
    return {
      ...base,
      ...themeColors,
      teal: mergedTeal,
      tealSoft: themeColors.tealSoft || themeColors.accentSoft || base.tealSoft,
      amber: mergedAmber,
      amberSoft: themeColors.amberSoft || base.amberSoft,
      accent: mergedTeal,
      accentSoft: themeColors.accentSoft || base.accentSoft,
    };
  }, [themeColors, isDark]);

  const personal = normalized.personal || {};
  const business = normalized.business || {};
  const storefront = normalized.storefront || {};
  const mode = normalized.identityMode || PROFILE_IDENTITY_MODES.BOTH;

  const { hasGoldRing } = useMemo(
    () =>
      deriveBadgeStates({
        verification: normalized.verification,
        subscription: normalized.subscription,
        responsePerformance: normalized.responsePerformance,
      }),
    [normalized]
  );

  const showPortrait =
    Boolean(personal.photoUrl) &&
    personal.showPersonalPhoto !== false &&
    mode !== PROFILE_IDENTITY_MODES.BUSINESS;

  const displayPersonName =
    mode === PROFILE_IDENTITY_MODES.BUSINESS
      ? business.companyName || 'Business Profile'
      : personal.fullName || 'Najeeb Javed';

  const displayCompanyName = business.companyName || 'UA EXIM Overseas';

  const storeSlug = useMemo(() => {
    if (storefront.slug) return storefront.slug;
    return (
      String(displayCompanyName)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'ua-exim-overseas'
    );
  }, [storefront.slug, displayCompanyName]);

  const storeUrl = `https://tradesetuu.com/store/${storeSlug}`;

  const productsList = useMemo(() => {
    if (Array.isArray(rawProducts) && rawProducts.length > 0) return rawProducts;
    return Array.isArray(normalized.products) ? normalized.products : [];
  }, [rawProducts, normalized.products]);

  const documentsList = useMemo(() => {
    if (Array.isArray(rawDocuments) && rawDocuments.length > 0) return rawDocuments;
    return Array.isArray(normalized.documents) ? normalized.documents : [];
  }, [rawDocuments, normalized.documents]);

  const reviewsList = useMemo(() => {
    if (Array.isArray(rawReviews) && rawReviews.length > 0) return rawReviews;
    return Array.isArray(normalized.reviews) ? normalized.reviews : [];
  }, [rawReviews, normalized.reviews]);

  const averageRating = useMemo(() => {
    if (reviewsList.length === 0) return null;
    const sum = reviewsList.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
    return (sum / reviewsList.length).toFixed(1);
  }, [reviewsList]);

  const hasUploadedDocs = useMemo(
    () =>
      documentsList.some(
        (d) => d && d.status && String(d.status).toLowerCase() !== 'not_added'
      ),
    [documentsList]
  );

  const hasRecordedActivity = useMemo(() => {
    const conns = Number(normalized.activityStats?.connectionsCount) || 0;
    const posts = Number(normalized.activityStats?.postsCount) || 0;
    const rate = normalized.responsePerformance?.responseRate;
    return conns > 0 || posts > 0 || productsList.length > 0 || Boolean(rate);
  }, [normalized.activityStats, normalized.responsePerformance, productsList.length]);

  const triggerEdit = useCallback(() => {
    if (!canShowEditControls) return;
    if (typeof onEditProfile === 'function') {
      onEditProfile(normalized);
    }
  }, [canShowEditControls, onEditProfile, normalized]);

  const handleShareProfile = useCallback(async () => {
    if (typeof onShareStore === 'function') {
      onShareStore(storeUrl);
      return;
    }
    try {
      await Share.share({
        message: `${displayCompanyName} — ${storeUrl}`,
        url: storeUrl,
      });
    } catch (_e) {}
  }, [onShareStore, displayCompanyName, storeUrl]);

  const statsForActivity = useMemo(
    () => ({
      ...(normalized.activityStats || {}),
      productsCount:
        productsList.length > 0
          ? productsList.length
          : normalized.activityStats?.productsCount,
    }),
    [normalized.activityStats, productsList.length]
  );

  const connectionsCount = Number(normalized.activityStats?.connectionsCount ?? 124) || 124;
  const productsCountStat =
    productsList.length > 0
      ? productsList.length
      : Number(normalized.activityStats?.productsCount ?? 48) || 48;
  const postsCountStat = Number(normalized.activityStats?.postsCount ?? 36) || 36;
  const responseRateStat = normalized.responsePerformance?.responseRate || '98%';

  const toggleLike = useCallback((id) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const locationParts = [business.city, business.state, business.country].filter(Boolean);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.bg }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={palette.bg}
      />

      {/* Top Navigation Bar */}
      <View
        style={[
          styles.topBar,
          { backgroundColor: palette.bg, borderBottomColor: palette.border },
        ]}
      >
        <TouchableOpacity
          onPress={() => onBack?.()}
          activeOpacity={0.8}
          style={styles.backTouch}
        >
          <Text style={[styles.backGlyph, { color: palette.text, fontSize: fs(19) }]}>←</Text>
        </TouchableOpacity>

        <View
          style={[
            styles.brandBadge,
            { backgroundColor: palette.tealSoft, borderColor: palette.teal },
          ]}
        >
          <Text style={[styles.brandBadgeTxt, { color: palette.teal, fontSize: fs(11) }]}>TS</Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={[styles.headerBrandTitle, { color: palette.text, fontSize: fs(14.5) }]} numberOfLines={1}>
            Trade SETUU®
          </Text>
          <Text style={[styles.headerBrandSub, { color: palette.subtext, fontSize: fs(10.5) }]} numberOfLines={1}>
            {isHi ? 'ग्लोबल ट्रेड कनेक्ट' : 'Global Trade Connect'}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => onOpenSearch?.()}
          style={styles.topIconTouch}
          activeOpacity={0.8}
        >
          <Text style={{ fontSize: fs(16), color: palette.text }}>🔍</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleShareProfile}
          style={styles.topIconTouch}
          activeOpacity={0.8}
        >
          <Text style={{ fontSize: fs(16), color: palette.text }}>⇄</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => onOpenNotifications?.()}
          style={styles.topIconTouch}
          activeOpacity={0.8}
        >
          <Text style={{ fontSize: fs(16), color: palette.text }}>🔔</Text>
        </TouchableOpacity>
      </View>

      {/* Screen Title + Optional Quick Tab Strip on Secondary Tabs */}
      <View style={styles.screenHeadingRow}>
        <Text style={[styles.screenHeadingTxt, { color: palette.text, fontSize: fs(18) }]}>
          {isHi ? 'प्रोफ़ाइल और बिज़नेस' : 'Profile & Business'}
        </Text>
        {activeTab !== 'overview' ? (
          <TouchableOpacity
            onPress={() => setActiveTab('overview')}
            style={[styles.backOverviewPill, { borderColor: palette.amber, backgroundColor: palette.amberSoft }]}
          >
            <Text style={{ color: palette.amber, fontSize: fs(11), fontWeight: '800' }}>
              {isHi ? 'ओवरव्यू पर जाएँ' : 'Overview'}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollBody}
      >
        {activeTab === 'overview' ? (
          <>
            {/* Cover Banner */}
            <View
              style={[
                styles.coverBox,
                { backgroundColor: palette.card, borderColor: palette.border },
              ]}
            >
              {business.coverImageUrl ? (
                <Image
                  source={{ uri: business.coverImageUrl }}
                  style={styles.coverImg}
                  resizeMode="cover"
                />
              ) : (
                <View style={[styles.coverPlaceholder, { backgroundColor: palette.surface }]}>
                  <View style={styles.coverBannerRight}>
                    <Text style={[styles.coverCompanyBanner, { color: palette.text, fontSize: fs(16) }]}>
                      {business.tagline || 'Global Trade Simplified'}
                    </Text>
                    <Text style={[styles.coverTagline, { color: palette.amber, fontSize: fs(11.5) }]}>
                      {displayCompanyName}
                    </Text>
                  </View>
                </View>
              )}

              {canShowEditControls ? (
                <TouchableOpacity
                  onPress={triggerEdit}
                  activeOpacity={0.85}
                  style={[
                    styles.changeCoverBtn,
                    { backgroundColor: 'rgba(6, 18, 28, 0.88)', borderColor: palette.border },
                  ]}
                >
                  <Text style={[styles.changeCoverTxt, { color: palette.text, fontSize: fs(11) }]}>
                    {`📷 ${isHi ? 'कवर बदलें' : 'Change Cover'}`}
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {/* Portrait + Logo Badge + Status Badges */}
            <View style={styles.identityRow}>
              <View style={styles.avatarCluster}>
                <View
                  style={[
                    styles.portraitRing,
                    {
                      borderColor: palette.amber,
                      backgroundColor: palette.card,
                    },
                  ]}
                >
                  {hasGoldRing || true ? (
                    <Text style={[styles.crownGlyph, { color: palette.amber, fontSize: fs(15) }]}>
                      ♛
                    </Text>
                  ) : null}
                  {showPortrait ? (
                    <Image
                      source={{ uri: personal.photoUrl }}
                      style={styles.portraitImg}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={[styles.initialsCircle, { backgroundColor: palette.tealSoft }]}>
                      <Text style={[styles.initialsTxt, { color: palette.teal, fontSize: fs(21) }]}>
                        {String(displayPersonName || 'NJ')
                          .split(' ')
                          .map((w) => w[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()}
                      </Text>
                    </View>
                  )}
                  {canShowEditControls ? (
                    <TouchableOpacity
                      onPress={triggerEdit}
                      style={[
                        styles.miniCameraBadge,
                        { backgroundColor: palette.surface, borderColor: palette.border },
                      ]}
                    >
                      <Text style={{ fontSize: fs(10.5), color: palette.text }}>📷</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>

                {business.logoUrl ? (
                  <View
                    style={[
                      styles.companyLogoTile,
                      { backgroundColor: palette.card, borderColor: palette.border },
                    ]}
                  >
                    <Image
                      source={{ uri: business.logoUrl }}
                      style={styles.companyLogoImg}
                      resizeMode="cover"
                    />
                  </View>
                ) : (
                  <View
                    style={[
                      styles.companyLogoTile,
                      { backgroundColor: palette.card, borderColor: palette.border },
                    ]}
                  >
                    <Text style={[styles.companyLogoCode, { color: palette.cyanBtn, fontSize: fs(12) }]}>
                      {String(displayCompanyName || 'TS')
                        .split(' ')
                        .map((w) => w[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </Text>
                    <Text style={[styles.companyLogoSub, { color: palette.subtext, fontSize: fs(7.5) }]} numberOfLines={1}>
                      {displayCompanyName}
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.sideBadgesCol}>
                <ProfileBadges
                  verification={normalized.verification}
                  subscription={normalized.subscription}
                  responsePerformance={normalized.responsePerformance}
                  appLanguage={appLanguage}
                  fontScale={scale}
                />
              </View>
            </View>

            {/* Name, Role, Company, Location */}
            <View style={styles.metaBlock}>
              <View style={styles.nameInline}>
                <Text style={[styles.personNameTxt, { color: palette.text, fontSize: fs(20) }]} numberOfLines={1}>
                  {displayPersonName}
                </Text>
                <VerificationInlineTicks
                  verification={normalized.verification}
                  subscription={normalized.subscription}
                  fontScale={scale}
                />
              </View>

              {personal.designation ? (
                <Text style={[styles.designationTxt, { color: palette.subtext, fontSize: fs(12.5) }]}>
                  {personal.designation}
                </Text>
              ) : null}

              <Text style={[styles.companyHighlightTxt, { color: palette.amber, fontSize: fs(15.5) }]}>
                {displayCompanyName}
              </Text>

              {business.businessType ? (
                <Text style={[styles.businessTypeTxt, { color: palette.subtext, fontSize: fs(12) }]}>
                  {`⇄ ${business.businessType}`}
                </Text>
              ) : null}

              {locationParts.length > 0 ? (
                <Text style={[styles.locationTxt, { color: palette.subtext, fontSize: fs(12) }]}>
                  {`📍 ${locationParts.join(', ')}`}
                </Text>
              ) : null}
            </View>

            {/* Primary Action Buttons */}
            <View style={styles.quickActionsRow}>
              {canShowEditControls ? (
                <TouchableOpacity
                  onPress={triggerEdit}
                  activeOpacity={0.85}
                  style={[styles.primaryActionBtn, { backgroundColor: palette.cyanBtn }]}
                >
                  <Text style={[styles.primaryActionTxt, { fontSize: fs(12) }]} numberOfLines={1}>
                    {`✎ ${isHi ? 'प्रोफ़ाइल एडिट' : 'Edit Profile'}`}
                  </Text>
                </TouchableOpacity>
              ) : null}

              <TouchableOpacity
                onPress={handleShareProfile}
                activeOpacity={0.85}
                style={[
                  styles.secondaryActionBtn,
                  { backgroundColor: palette.card, borderColor: palette.border },
                ]}
              >
                <Text style={[styles.secondaryActionTxt, { color: palette.text, fontSize: fs(12) }]} numberOfLines={1}>
                  {`⇄ ${isHi ? 'शेयर' : 'Share Profile'}`}
                </Text>
              </TouchableOpacity>

              {isOwnProfile !== false ? (
                <TouchableOpacity
                  onPress={() => setIsVisitorPreview((v) => !v)}
                  activeOpacity={0.85}
                  style={[
                    styles.secondaryActionBtn,
                    {
                      backgroundColor: isVisitorPreview ? palette.amberSoft : palette.card,
                      borderColor: isVisitorPreview ? palette.amber : palette.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.secondaryActionTxt,
                      {
                        color: isVisitorPreview ? palette.amber : palette.text,
                        fontSize: fs(12),
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {`👁 ${
                      isVisitorPreview
                        ? isHi
                          ? 'एडिट व्यू'
                          : 'Exit Preview'
                        : isHi
                        ? 'विज़िटर व्यू'
                        : 'Preview as Visitor'
                    }`}
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {/* 4-Column Quick Metrics Bar */}
            <View
              style={[
                styles.metricsBar,
                { backgroundColor: palette.card, borderColor: palette.border },
              ]}
            >
              <View style={styles.metricCell}>
                <Text style={[styles.metricIcon, { color: palette.cyanBtn, fontSize: fs(14) }]}>👥</Text>
                <Text style={[styles.metricNum, { color: palette.text, fontSize: fs(15) }]}>{connectionsCount}</Text>
                <Text style={[styles.metricLbl, { color: palette.subtext, fontSize: fs(10) }]} numberOfLines={1}>
                  {isHi ? 'कनेक्शन' : 'Connections'}
                </Text>
              </View>
              <View style={[styles.metricDivider, { backgroundColor: palette.divider }]} />
              <View style={styles.metricCell}>
                <Text style={[styles.metricIcon, { color: palette.amber, fontSize: fs(14) }]}>📦</Text>
                <Text style={[styles.metricNum, { color: palette.text, fontSize: fs(15) }]}>{productsCountStat}</Text>
                <Text style={[styles.metricLbl, { color: palette.subtext, fontSize: fs(10) }]} numberOfLines={1}>
                  {isHi ? 'प्रोडक्ट्स' : 'Products'}
                </Text>
              </View>
              <View style={[styles.metricDivider, { backgroundColor: palette.divider }]} />
              <View style={styles.metricCell}>
                <Text style={[styles.metricIcon, { color: palette.teal, fontSize: fs(14) }]}>▤</Text>
                <Text style={[styles.metricNum, { color: palette.text, fontSize: fs(15) }]}>{postsCountStat}</Text>
                <Text style={[styles.metricLbl, { color: palette.subtext, fontSize: fs(10) }]} numberOfLines={1}>
                  {isHi ? 'पोस्ट्स' : 'Posts'}
                </Text>
              </View>
              <View style={[styles.metricDivider, { backgroundColor: palette.divider }]} />
              <View style={styles.metricCell}>
                <Text style={[styles.metricIcon, { color: palette.amber, fontSize: fs(14) }]}>⚡</Text>
                <Text style={[styles.metricNum, { color: palette.text, fontSize: fs(15) }]}>{responseRateStat}</Text>
                <Text style={[styles.metricLbl, { color: palette.subtext, fontSize: fs(10) }]} numberOfLines={1}>
                  {isHi ? 'रिस्पॉन्स रेट' : 'Response Rate'}
                </Text>
              </View>
            </View>

            {/* Overview Cards (About + Business at a Glance + Strength) */}
            <ProfileOverview
              profile={normalized}
              productsCount={productsList.length}
              canEdit={canShowEditControls}
              onImproveProfile={() => {
                setEditPenVisible(true);
                triggerEdit();
              }}
              onOpenStorefront={() => setActiveTab('storefront')}
              isDark={isDark}
              themeColors={palette}
              appLanguage={appLanguage}
              fontScale={scale}
            />
          </>
        ) : null}

        {activeTab === 'storefront' ? (
          <View style={styles.storefrontStack}>
            {/* Our Storefront Card */}
            <View style={[styles.cardBlock, { backgroundColor: palette.card, borderColor: palette.border }]}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardBlockTitle, { color: palette.text, fontSize: fs(15) }]}>
                    {`🏪 ${isHi ? 'हमारा स्टोरफ़्रंट' : 'Our Storefront'}`}
                  </Text>
                  <Text style={[styles.cardBlockSub, { color: palette.subtext, fontSize: fs(11.5) }]}>
                    {isHi
                      ? 'हमारे प्रोडक्ट्स · क्षमताएँ · ग्लोबल बायर्स के लिए'
                      : 'Our Products · Capabilities · For Global Buyers'}
                  </Text>
                </View>
                <TouchableOpacity onPress={handleShareProfile}>
                  <Text style={{ color: palette.amber, fontSize: fs(16), fontWeight: '800' }}>↗</Text>
                </TouchableOpacity>
              </View>

              <View style={[styles.storeBannerBox, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                <Text style={[styles.storeBannerLine, { color: palette.text, fontSize: fs(14) }]}>
                  {isHi ? 'एग्रो कमोडिटीज़' : 'Agro Commodities'}
                </Text>
                <Text style={[styles.storeBannerLine, { color: palette.text, fontSize: fs(13.5) }]}>
                  {isHi ? 'फ़ूड प्रोडक्ट्स' : 'Food Products'}
                </Text>
                <Text style={[styles.storeBannerLine, { color: palette.amber, fontSize: fs(12) }]}>
                  {isHi ? 'इंडस्ट्रियल रॉ मटेरियल' : 'Industrial Raw Materials'}
                </Text>
              </View>

              <View style={styles.trustGrid}>
                {[
                  { id: 'qa', icon: '🛡', label: isHi ? 'क्वालिटी सुनिश्चित' : 'Quality Assured', color: palette.amber },
                  { id: 'er', icon: '🚢', label: isHi ? 'एक्सपोर्ट रेडी' : 'Export Ready', color: palette.cyanBtn },
                  { id: 'bs', icon: '📦', label: isHi ? 'बल्क सप्लाई' : 'Bulk Supply', color: palette.amber },
                  { id: 'gd', icon: '🌐', label: isHi ? 'ग्लोबल डिलीवरी' : 'Global Delivery', color: palette.teal },
                ].map((item) => (
                  <View
                    key={item.id}
                    style={[styles.trustPill, { backgroundColor: palette.surface, borderColor: palette.border }]}
                  >
                    <Text style={{ fontSize: fs(13), color: item.color }}>{item.icon}</Text>
                    <Text style={[styles.trustPillTxt, { color: palette.text, fontSize: fs(11) }]} numberOfLines={1}>
                      {item.label}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Product Categories */}
            <View style={[styles.cardBlock, { backgroundColor: palette.card, borderColor: palette.border }]}>
              <View style={styles.cardHeaderRow}>
                <Text style={[styles.cardBlockTitle, { color: palette.text, fontSize: fs(14.5) }]}>
                  {`▤ ${isHi ? 'प्रोडक्ट कैटेगरीज़' : 'Product Categories'}`}
                </Text>
                <TouchableOpacity onPress={() => setActiveTab('products')}>
                  <Text style={{ color: palette.cyanBtn, fontSize: fs(12), fontWeight: '700' }}>
                    {isHi ? 'सभी देखें →' : 'View All →'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.catGrid}>
                {DEFAULT_CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() => setActiveTab('products')}
                    style={[styles.catTile, { backgroundColor: palette.surface, borderColor: palette.border }]}
                  >
                    <Text style={[styles.catTileTxt, { color: palette.text, fontSize: fs(11.5) }]} numberOfLines={1}>
                      {cat.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Featured Products */}
            <View style={[styles.cardBlock, { backgroundColor: palette.card, borderColor: palette.border }]}>
              <View style={styles.cardHeaderRow}>
                <Text style={[styles.cardBlockTitle, { color: palette.text, fontSize: fs(14.5) }]}>
                  {`🔖 ${isHi ? 'फ़ीचर्ड प्रोडक्ट्स' : 'Featured Products'}`}
                </Text>
                <TouchableOpacity onPress={() => setActiveTab('products')}>
                  <Text style={{ color: palette.cyanBtn, fontSize: fs(12), fontWeight: '700' }}>
                    {isHi ? 'सभी देखें →' : 'View All →'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.featuredRow}>
                {(productsList.length > 0 ? productsList.slice(0, 2) : DEFAULT_FEATURED).map((prod, idx) => {
                  const pId = prod.id || `fp_${idx}`;
                  const isLiked = Boolean(likedIds[pId]);
                  return (
                    <View
                      key={pId}
                      style={[styles.featuredCard, { backgroundColor: palette.surface, borderColor: palette.border }]}
                    >
                      <View style={[styles.featuredThumb, { backgroundColor: palette.card }]}>
                        <TouchableOpacity
                          onPress={() => toggleLike(pId)}
                          style={styles.heartBtn}
                        >
                          <Text style={{ fontSize: fs(13), color: isLiked ? '#F87171' : palette.subtext }}>
                            {isLiked ? '♥' : '♡'}
                          </Text>
                        </TouchableOpacity>
                      </View>
                      <Text style={[styles.featuredTitle, { color: palette.text, fontSize: fs(12) }]} numberOfLines={1}>
                        {prod.productName || prod.name}
                      </Text>
                      <Text style={[styles.featuredSub, { color: palette.subtext, fontSize: fs(10.5) }]} numberOfLines={1}>
                        {prod.minimumOrderQuantity
                          ? `MOQ: ${prod.minimumOrderQuantity}`
                          : prod.subtitle || 'Export Quality'}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Store Details */}
            <View style={[styles.cardBlock, { backgroundColor: palette.card, borderColor: palette.border }]}>
              <Text style={[styles.cardBlockTitle, { color: palette.text, fontSize: fs(14.5), marginBottom: 8 }]}>
                {`🏪 ${isHi ? 'स्टोर विवरण' : 'Store Details'}`}
              </Text>

              <View style={[styles.storeDetailRow, { borderBottomColor: palette.divider }]}>
                <Text style={{ color: palette.subtext, fontSize: fs(11.5) }}>{isHi ? 'स्टोर URL' : 'Store URL'}</Text>
                <Text style={{ color: palette.cyanBtn, fontSize: fs(11.5), fontWeight: '700' }} numberOfLines={1}>
                  {storeUrl.replace(/^https?:\/\//, '')}
                </Text>
              </View>

              <View style={[styles.storeDetailRow, { borderBottomColor: palette.divider }]}>
                <Text style={{ color: palette.subtext, fontSize: fs(11.5) }}>
                  {isHi ? 'एक्सपोर्ट मार्केट्स' : 'Export Markets'}
                </Text>
                <Text style={{ color: palette.text, fontSize: fs(11.5), fontWeight: '700' }} numberOfLines={1}>
                  {business.exportMarkets || 'UAE, Saudi Arabia, Bangladesh +12'}
                </Text>
              </View>

              <View style={[styles.storeDetailRow, { borderBottomColor: palette.divider }]}>
                <Text style={{ color: palette.subtext, fontSize: fs(11.5) }}>
                  {isHi ? 'सप्लाई क्षमता' : 'Supply Capacity'}
                </Text>
                <Text style={{ color: palette.text, fontSize: fs(11.5), fontWeight: '700' }} numberOfLines={1}>
                  {business.supplyCapacity || 'Bulk | Container | Year-round'}
                </Text>
              </View>

              <View style={styles.storeDetailRow}>
                <Text style={{ color: palette.subtext, fontSize: fs(11.5) }}>MOQ</Text>
                <Text style={{ color: palette.text, fontSize: fs(11.5), fontWeight: '700' }} numberOfLines={1}>
                  {business.moqSummary || 'As per product & destination'}
                </Text>
              </View>
            </View>

            {/* Storefront Bottom Dual CTA */}
            <View style={styles.dualCtaRow}>
              <TouchableOpacity
                onPress={handleShareProfile}
                style={[styles.enquiryBtn, { backgroundColor: palette.cyanBtn }]}
              >
                <Text style={[styles.enquiryBtnTxt, { fontSize: fs(12.5) }]} numberOfLines={1}>
                  {`✉ ${isHi ? 'इन्क्वायरी भेजें' : 'Send Enquiry'}`}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => onShareStore?.(storeUrl) || handleShareProfile()}
                style={[styles.fullStoreBtn, { backgroundColor: palette.card, borderColor: palette.amber }]}
              >
                <Text style={[styles.fullStoreBtnTxt, { color: palette.amber, fontSize: fs(12.5) }]} numberOfLines={1}>
                  {`↗ ${isHi ? 'पूरा स्टोर देखें' : 'View Full Store'}`}
                </Text>
              </TouchableOpacity>
            </View>

            <StorefrontPreview
              profile={normalized}
              products={productsList}
              isBetaMode={isBetaMode}
              isDark={isDark}
              themeColors={palette}
              appLanguage={appLanguage}
              fontScale={scale}
              onShareWebStore={onShareStore || handleShareProfile}
              onExportCatalogPdf={onExportCatalogPdf}
              onExportTwoPageProfilePdf={onExportTwoPageProfilePdf}
              onQuickAddProduct={onQuickAddProduct}
              onAskSetuAi={onAskSetuAi}
            />
          </View>
        ) : null}

        {activeTab === 'products' ? (
          <View style={[styles.cardBlock, { backgroundColor: palette.card, borderColor: palette.border }]}>
            <Text style={[styles.cardBlockTitle, { color: palette.amber, fontSize: fs(15), marginBottom: 8 }]}>
              {`📦 ${isHi ? 'कैटलॉग प्रोडक्ट्स' : 'Catalog Products'}`}
            </Text>
            {productsList.length > 0 ? (
              productsList.map((prod, idx) => (
                <View
                  key={prod.id || `prod_${idx}`}
                  style={[styles.listRowItem, { borderBottomColor: palette.divider }]}
                >
                  <Text style={{ color: palette.text, fontSize: fs(13), fontWeight: '800' }}>
                    {prod.productName || prod.name}
                  </Text>
                  {prod.minimumOrderQuantity ? (
                    <Text style={{ color: palette.subtext, fontSize: fs(11.5), marginTop: 2 }}>
                      {`MOQ: ${prod.minimumOrderQuantity}`}
                    </Text>
                  ) : null}
                </View>
              ))
            ) : (
              <Text style={{ color: palette.subtext, fontSize: fs(12.5) }}>
                {isHi
                  ? 'अभी कोई प्रोडक्ट कैटलॉग में नहीं जोड़ा गया है।'
                  : 'No products added to catalog yet.'}
              </Text>
            )}
          </View>
        ) : null}

        {activeTab === 'documents' ? (
          <DocumentShowcase
            documents={documentsList}
            hasActivity={hasRecordedActivity}
            isVisitorView={isOwnProfile === false || isVisitorPreview}
            onSelectDocument={onSelectDocument}
            onUploadDocument={onUploadDocument || triggerEdit}
            onRequestAccess={onRequestDocumentAccess}
            onShareSummary={onShareDocumentSummary || handleShareProfile}
            isDark={isDark}
            themeColors={palette}
            appLanguage={appLanguage}
            fontScale={scale}
          />
        ) : null}

        {activeTab === 'activity' ? (
          <View style={styles.activityStack}>
            <ActivityStats
              stats={statsForActivity}
              responsePerformance={normalized.responsePerformance}
              hasUploadedDocuments={hasUploadedDocs}
              isDark={isDark}
              themeColors={palette}
              appLanguage={appLanguage}
              fontScale={scale}
            />

            <View
              style={[
                styles.cardBlock,
                { backgroundColor: palette.card, borderColor: palette.border },
              ]}
            >
              <View style={styles.cardHeaderRow}>
                <Text style={[styles.cardBlockTitle, { color: palette.amber, fontSize: fs(14.5) }]}>
                  {`★ ${isHi ? 'इन-ऐप रेटिंग और रिव्यूज़' : 'In-App Ratings & Reviews'}`}
                </Text>
                {averageRating ? (
                  <Text style={{ color: palette.teal, fontSize: fs(13), fontWeight: '900' }}>
                    {`★ ${averageRating} (${reviewsList.length})`}
                  </Text>
                ) : null}
              </View>

              {reviewsList.length > 0 ? (
                reviewsList.map((rev, idx) => (
                  <View
                    key={rev.id || `rev_${idx}`}
                    style={[styles.listRowItem, { borderBottomColor: palette.divider }]}
                  >
                    <Text style={{ color: palette.text, fontSize: fs(12.5), fontWeight: '800' }}>
                      {`${rev.reviewerName || 'Verified Partner'} · ${'★'.repeat(
                        Math.min(5, Math.max(1, Number(rev.rating) || 5))
                      )}`}
                    </Text>
                    {rev.comment ? (
                      <Text style={{ color: palette.subtext, fontSize: fs(12), marginTop: 2 }}>
                        {rev.comment}
                      </Text>
                    ) : null}
                  </View>
                ))
              ) : (
                <Text style={{ color: palette.subtext, fontSize: fs(12), marginTop: 6 }}>
                  {isHi
                    ? 'अभी कोई इन-ऐप रिव्यू दर्ज नहीं है।'
                    : 'No in-app reviews recorded yet.'}
                </Text>
              )}
            </View>
          </View>
        ) : null}

        {activeTab === 'more' ? (
          <View
            style={[
              styles.cardBlock,
              { backgroundColor: palette.card, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.cardBlockTitle, { color: palette.amber, fontSize: fs(14.5) }]}>
              {`⋯ ${isHi ? 'अतिरिक्त विकल्प' : 'More Options'}`}
            </Text>
            <Text style={{ color: palette.subtext, fontSize: fs(12), marginTop: 6 }}>
              {`${isHi ? 'स्टोर लिंक' : 'Store Link'}: ${storeUrl}`}
            </Text>
            <TouchableOpacity
              onPress={handleShareProfile}
              style={[
                styles.moreShareBtn,
                { backgroundColor: palette.tealSoft, borderColor: palette.teal },
              ]}
            >
              <Text style={{ color: palette.teal, fontSize: fs(12), fontWeight: '800' }}>
                {`⇄ ${isHi ? 'स्टोर लिंक शेयर करें' : 'Share Store Link'}`}
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>

      {/* Bottom 6-Tab Navigation Bar */}
      <View style={[styles.bottomNavWrap, { backgroundColor: palette.dockBg, borderTopColor: palette.border }]}>
        {[
          { key: 'overview', icon: '⌂', en: 'Overview', hi: 'ओवरव्यू' },
          { key: 'storefront', icon: '🏪', en: 'Storefront', hi: 'स्टोरफ़्रंट' },
          { key: 'products', icon: '📦', en: 'Products', hi: 'प्रोडक्ट्स' },
          { key: 'documents', icon: '📄', en: 'Documents', hi: 'दस्तावेज़' },
          { key: 'activity', icon: '📊', en: 'Activity', hi: 'एक्टिविटी' },
          { key: 'more', icon: '⊞', en: 'More', hi: 'अधिक' },
        ].map((tab) => {
          const isSelected = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              activeOpacity={0.85}
              style={[
                styles.bottomTabBtn,
                isSelected && { backgroundColor: palette.amber },
              ]}
            >
              <Text
                style={{
                  fontSize: fs(14),
                  color: isSelected ? '#06121C' : palette.text,
                  fontWeight: '800',
                }}
              >
                {tab.icon}
              </Text>
              <Text
                style={{
                  fontSize: fs(9.5),
                  color: isSelected ? '#06121C' : palette.subtext,
                  fontWeight: isSelected ? '900' : '700',
                }}
                numberOfLines={1}
              >
                {isHi ? tab.hi : tab.en}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {false && ProfileBottomNav ? (
        <ProfileBottomNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          isDark={isDark}
          themeColors={palette}
          appLanguage={appLanguage}
          fontScale={scale}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderBottomWidth: 1,
    gap: 8,
  },
  backTouch: { padding: 4 },
  backGlyph: { fontWeight: '800' },
  brandBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandBadgeTxt: { fontWeight: '900' },
  headerBrandTitle: { fontWeight: '900' },
  headerBrandSub: { fontWeight: '600' },
  topIconTouch: { padding: 4 },
  screenHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 4,
  },
  screenHeadingTxt: { fontWeight: '900' },
  backOverviewPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  scrollBody: { padding: 14, gap: 12, paddingBottom: 96 },
  coverBox: {
    height: 156,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  coverImg: { width: '100%', height: '100%' },
  coverPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-end',
    padding: 16,
  },
  coverBannerRight: { alignItems: 'flex-end', gap: 3 },
  coverCompanyBanner: { fontWeight: '900', textAlign: 'right' },
  coverTagline: { fontWeight: '700', textAlign: 'right' },
  changeCoverBtn: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9,
    borderWidth: 1,
  },
  changeCoverTxt: { fontWeight: '700' },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: -24,
    paddingHorizontal: 2,
  },
  avatarCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  portraitRing: {
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  crownGlyph: { position: 'absolute', top: -14, fontWeight: '900' },
  portraitImg: { width: 74, height: 74, borderRadius: 37 },
  initialsCircle: {
    width: 74,
    height: 74,
    borderRadius: 37,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialsTxt: { fontWeight: '900' },
  miniCameraBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  companyLogoTile: {
    width: 64,
    height: 64,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
    marginTop: 18,
  },
  companyLogoImg: { width: '100%', height: '100%', borderRadius: 10 },
  companyLogoCode: { fontWeight: '900' },
  companyLogoSub: { fontWeight: '700', marginTop: 1 },
  sideBadgesCol: { flex: 1, marginTop: 28, alignItems: 'flex-end' },
  metaBlock: { gap: 3, paddingHorizontal: 2 },
  nameInline: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  personNameTxt: { fontWeight: '900', flexShrink: 1 },
  designationTxt: { fontWeight: '600' },
  companyHighlightTxt: { fontWeight: '800', marginTop: 1 },
  businessTypeTxt: { fontWeight: '600' },
  locationTxt: { fontWeight: '600' },
  quickActionsRow: { flexDirection: 'row', gap: 8 },
  primaryActionBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryActionTxt: { color: '#041018', fontWeight: '900' },
  secondaryActionBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryActionTxt: { fontWeight: '800' },
  metricsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 10,
  },
  metricCell: { flex: 1, alignItems: 'center', gap: 2 },
  metricIcon: { fontWeight: '800' },
  metricNum: { fontWeight: '900' },
  metricLbl: { fontWeight: '600' },
  metricDivider: { width: 1, height: 34 },
  storefrontStack: { gap: 12 },
  cardBlock: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 13,
    gap: 10,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardBlockTitle: { fontWeight: '800' },
  cardBlockSub: { fontWeight: '500', marginTop: 2 },
  storeBannerBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    alignItems: 'flex-end',
    gap: 2,
  },
  storeBannerLine: { fontWeight: '800' },
  trustGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  trustPill: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  trustPillTxt: { fontWeight: '700', flex: 1 },
  catGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  catTile: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catTileTxt: { fontWeight: '800' },
  featuredRow: {
    flexDirection: 'row',
    gap: 10,
  },
  featuredCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 8,
    gap: 4,
  },
  featuredThumb: {
    height: 82,
    borderRadius: 9,
    position: 'relative',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    padding: 6,
  },
  heartBtn: { padding: 2 },
  featuredTitle: { fontWeight: '800' },
  featuredSub: { fontWeight: '500' },
  storeDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    gap: 10,
  },
  dualCtaRow: { flexDirection: 'row', gap: 10 },
  enquiryBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  enquiryBtnTxt: { color: '#041018', fontWeight: '900' },
  fullStoreBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullStoreBtnTxt: { fontWeight: '900' },
  activityStack: { gap: 12 },
  listRowItem: { paddingVertical: 8, borderBottomWidth: 1 },
  moreShareBtn: {
    marginTop: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  bottomNavWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    paddingVertical: 6,
    borderTopWidth: 1,
  },
  bottomTabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 10,
    gap: 2,
  },
});
