/**
 * Trade SETUU — Profile & Business Screen
 * File: src/features/profile/screens/ProfileBusinessScreen.js
 *
 * - Single circular portrait + editable cover banner (no side square logo box)
 * - Teal + Soft Amber visual system
 * - Single top Pen (Edit) button that hides after saving & can be unlocked again
 * - App-style Bottom Navigation (without center '+'):
 *   Overview | Storefront | Documents | Activity | More
 * - Includes: Established, In-App Ratings & Reviews, and Active badge from Documents & Activity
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
  Alert,
} from 'react-native';
import {
  PROFILE_IDENTITY_MODES,
  createNormalizedProfile,
} from '../data/profileSchema';
import {
  VerificationInlineTicks,
  ProfileBadgesStrip,
  deriveBadgeStates,
} from '../components/ProfileBadges';

const PROFILE_NAV_TABS = [
  { id: 'overview', label: 'Overview', hiLabel: 'ओवरव्यू', icon: '⌂' },
  { id: 'storefront', label: 'Storefront', hiLabel: 'स्टोरफ़्रंट', icon: '❖' },
  { id: 'documents', label: 'Documents', hiLabel: 'डॉक्यूमेंट्स', icon: '▤' },
  { id: 'activity', label: 'Activity', hiLabel: 'एक्टिविटी', icon: '◔' },
  { id: 'more', label: 'More', hiLabel: 'अन्य', icon: '⋯' },
];

const DEFAULT_CATEGORIES = [
  { id: 'rice', name: 'Rice' },
  { id: 'maize', name: 'Maize' },
  { id: 'turmeric', name: 'Turmeric' },
  { id: 'spices', name: 'Spices' },
];

export default function ProfileBusinessScreen({
  profile: rawProfile = {},
  products: rawProducts = [],
  documents: rawDocuments = [],
  reviews: rawReviews = [],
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
  onSendEnquiry,
  onOpenFullStore,
  onOpenSearch,
  onOpenNotifications,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const isHi = appLanguage === 'हिन्दी';

  const [activeTab, setActiveTab] = useState('overview');
  const [isVisitorPreview, setIsVisitorPreview] = useState(false);
  const [editPenVisible, setEditPenVisible] = useState(!isSaved);
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [likedProductIds, setLikedProductIds] = useState([]);

  useEffect(() => {
    if (isSaved) setEditPenVisible(false);
  }, [isSaved]);

  const normalized = useMemo(
    () => createNormalizedProfile(rawProfile),
    [rawProfile]
  );

  const palette = useMemo(() => {
    if (themeColors) return themeColors;
    return isDark
      ? {
          bg: '#06121C',
          card: '#0C1E2C',
          surface: '#091722',
          dockBg: '#081520',
          border: '#1B3A4E',
          text: '#F0F6FA',
          subtext: '#95AEC0',
          teal: '#14B8A6',
          tealSoft: 'rgba(20, 184, 166, 0.16)',
          amber: '#F59E0B',
          amberSoft: 'rgba(245, 158, 11, 0.16)',
        }
      : {
          bg: '#F4F7FA',
          card: '#FFFFFF',
          surface: '#E9EEF3',
          dockBg: '#E6ECF2',
          border: '#CBD5E1',
          text: '#0F172A',
          subtext: '#475569',
          teal: '#0F8A80',
          tealSoft: 'rgba(15, 138, 128, 0.14)',
          amber: '#D97706',
          amberSoft: 'rgba(217, 119, 6, 0.14)',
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

  const storeUrl = `tradesetuu.com/store/${storeSlug}`;

  const productsList = useMemo(() => {
    if (Array.isArray(rawProducts) && rawProducts.length > 0) return rawProducts;
    if (Array.isArray(normalized.products) && normalized.products.length > 0) {
      return normalized.products;
    }
    return [
      {
        id: 'prod_1',
        name: isHi ? 'बासमती राइस 1121' : 'Basmati Rice 1121',
        subtitle: isHi ? 'प्रीमियम ग्रेड · एक्सपोर्ट क्वालिटी' : 'Premium Grade · Export Quality',
        imageUrl: null,
      },
      {
        id: 'prod_2',
        name: isHi ? 'हल्दी (साबुत व पाउडर)' : 'Turmeric (Whole & Powder)',
        subtitle: isHi ? 'हाई करक्यूमिन · फ़ूड ग्रेड' : 'High Curcumin · Food Grade',
        imageUrl: null,
      },
    ];
  }, [rawProducts, normalized.products, isHi]);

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

  // Active badge when documents are uploaded and activity is recorded
  const isActiveCompany = useMemo(() => {
    const hasDocs = documentsList.length > 0;
    const hasActivity =
      (normalized.activityStats?.connectionsCount ?? 0) > 0 ||
      (normalized.activityStats?.postsCount ?? 0) > 0 ||
      productsList.length > 0 ||
      Boolean(normalized.responsePerformance?.responseRate);
    return hasDocs && hasActivity;
  }, [documentsList.length, normalized.activityStats, normalized.responsePerformance, productsList.length]);

  const strengthPercent = useMemo(() => {
    let score = 25;
    if (personal.fullName) score += 15;
    if (business.companyName) score += 15;
    if (personal.photoUrl) score += 10;
    if (business.coverImageUrl) score += 10;
    if (business.description) score += 10;
    if (productsList.length > 0) score += 15;
    return Math.min(100, score);
  }, [personal, business, productsList]);

  const triggerEdit = useCallback(() => {
    if (isVisitorPreview) return;
    if (typeof onEditProfile === 'function') {
      onEditProfile(normalized);
    }
  }, [isVisitorPreview, onEditProfile, normalized]);

  const handleShareProfile = useCallback(async () => {
    if (typeof onShareStore === 'function') {
      onShareStore(`https://${storeUrl}`);
      return;
    }
    try {
      await Share.share({
        message: `${displayCompanyName} — https://${storeUrl}`,
        url: `https://${storeUrl}`,
      });
    } catch (_e) {}
  }, [onShareStore, displayCompanyName, storeUrl]);

  const handleTwoPagePdf = useCallback(() => {
    if (typeof onExportTwoPageProfilePdf === 'function') {
      onExportTwoPageProfilePdf(normalized);
      return;
    }
    Alert.alert(
      isHi ? '2-पेज कंपनी प्रोफ़ाइल PDF' : '2-Page Company Profile PDF',
      `${displayCompanyName} · ${storeUrl}`
    );
  }, [onExportTwoPageProfilePdf, normalized, isHi, displayCompanyName, storeUrl]);

  const handleCatalogPdf = useCallback(() => {
    if (typeof onExportCatalogPdf === 'function') {
      onExportCatalogPdf(normalized, productsList);
      return;
    }
    Alert.alert(
      isHi ? 'प्रोडक्ट कैटलॉग PDF' : 'Product Catalog PDF',
      `${displayCompanyName} (${productsList.length} Products)`
    );
  }, [onExportCatalogPdf, normalized, productsList, isHi, displayCompanyName]);

  const statsRow = useMemo(
    () => [
      {
        key: 'connections',
        value: String(normalized.activityStats?.connectionsCount ?? 0),
        label: isHi ? 'कनेक्शन्स' : 'Connections',
      },
      {
        key: 'products',
        value: String(productsList.length),
        label: isHi ? 'प्रोडक्ट्स' : 'Products',
      },
      {
        key: 'posts',
        value: String(normalized.activityStats?.postsCount ?? 0),
        label: isHi ? 'पोस्ट्स' : 'Posts',
      },
      {
        key: 'response',
        value: normalized.responsePerformance?.responseRate
          ? `${normalized.responsePerformance.responseRate}%`
          : '—',
        label: isHi ? 'रिस्पॉन्स रेट' : 'Response Rate',
      },
    ],
    [normalized, productsList.length, isHi]
  );

  const renderOverviewTab = () => (
    <View style={styles.tabGroup}>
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
            <Text style={[styles.coverCompanyBanner, { color: palette.amber, fontSize: fs(15) }]}>
              {displayCompanyName}
            </Text>
            <Text style={[styles.coverTagline, { color: palette.subtext, fontSize: fs(11.5) }]}>
              {business.tagline || 'Global Trade Simplified'}
            </Text>
          </View>
        )}

        {!isVisitorPreview && editPenVisible ? (
          <TouchableOpacity
            onPress={triggerEdit}
            activeOpacity={0.85}
            style={[
              styles.changeCoverBtn,
              { backgroundColor: 'rgba(6, 18, 28, 0.84)', borderColor: palette.amber },
            ]}
          >
            <Text style={[styles.changeCoverTxt, { color: palette.text, fontSize: fs(11) }]}>
              📷 {isHi ? 'कवर / लोगो बदलें' : 'Change Cover'}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Single Circular Portrait + Badges Strip (No Side Square Box) */}
      <View style={styles.identityRow}>
        <View
          style={[
            styles.portraitRing,
            {
              borderColor: hasGoldRing ? palette.amber : palette.teal,
              backgroundColor: palette.card,
            },
          ]}
        >
          {hasGoldRing ? (
            <Text style={[styles.crownGlyph, { color: palette.amber, fontSize: fs(13) }]}>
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
              <Text style={[styles.initialsTxt, { color: palette.teal, fontSize: fs(20) }]}>
                {String(displayPersonName || 'NJ')
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </Text>
            </View>
          )}
          {!isVisitorPreview && editPenVisible ? (
            <TouchableOpacity
              onPress={triggerEdit}
              style={[
                styles.miniCameraBadge,
                { backgroundColor: palette.card, borderColor: palette.teal },
              ]}
            >
              <Text style={{ fontSize: fs(10.5), color: palette.text }}>📷</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.sideBadgesCol}>
          {isActiveCompany ? (
            <View
              style={[
                styles.activeTopPill,
                { backgroundColor: palette.tealSoft, borderColor: palette.teal },
              ]}
            >
              <Text style={[styles.activeTopTxt, { color: palette.teal, fontSize: fs(11) }]}>
                ● {isHi ? 'एक्टिव' : 'Active'}
              </Text>
            </View>
          ) : null}

          <ProfileBadgesStrip
            verification={normalized.verification}
            subscription={normalized.subscription}
            responsePerformance={normalized.responsePerformance}
            isDark={isDark}
            themeColors={{ accent: palette.teal }}
            appLanguage={appLanguage}
            fontScale={scale}
          />
        </View>
      </View>

      {/* Name, Role, Company & Location */}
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

        <Text style={[styles.companyHighlightTxt, { color: palette.amber, fontSize: fs(15) }]}>
          {displayCompanyName}
        </Text>

        {business.businessType ? (
          <Text style={[styles.businessTypeTxt, { color: palette.subtext, fontSize: fs(12) }]}>
            ⇄ {business.businessType}
          </Text>
        ) : null}

        {[business.city, business.state, business.country].filter(Boolean).length > 0 ? (
          <Text style={[styles.locationTxt, { color: palette.subtext, fontSize: fs(12) }]}>
            📍 {[business.city, business.state, business.country].filter(Boolean).join(', ')}
          </Text>
        ) : null}
      </View>

      {/* Quick Actions Row */}
      <View style={styles.quickActionsRow}>
        {!isVisitorPreview && editPenVisible ? (
          <TouchableOpacity
            onPress={triggerEdit}
            activeOpacity={0.85}
            style={[styles.primaryActionBtn, { backgroundColor: palette.teal }]}
          >
            <Text style={[styles.primaryActionTxt, { fontSize: fs(12) }]} numberOfLines={1}>
              ✎ {isHi ? 'प्रोफ़ाइल एडिट' : 'Edit Profile'}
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
            ⇄ {isHi ? 'शेयर' : 'Share Profile'}
          </Text>
        </TouchableOpacity>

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
            👁 {isVisitorPreview
              ? isHi ? 'एडिट व्यू' : 'Exit Preview'
              : isHi ? 'विज़िटर व्यू' : 'Preview as Visitor'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* 4 Stats Strip */}
      <View style={styles.statsGrid}>
        {statsRow.map((st) => (
          <View
            key={st.key}
            style={[
              styles.statTile,
              { backgroundColor: palette.card, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.statNum, { color: palette.text, fontSize: fs(15.5) }]}>
              {st.value}
            </Text>
            <Text style={[styles.statLbl, { color: palette.subtext, fontSize: fs(10.5) }]} numberOfLines={1}>
              {st.label}
            </Text>
          </View>
        ))}
      </View>

      {/* About the Company */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.sectionHeadingTxt, { color: palette.amber, fontSize: fs(14.5) }]}>
          🏢 {isHi ? 'कंपनी का परिचय' : 'About the Company'}
        </Text>
        <Text
          style={[styles.bodyCopyTxt, { color: palette.subtext, fontSize: fs(12.5) }]}
          numberOfLines={aboutExpanded ? undefined : 3}
        >
          {business.description ||
            (isHi
              ? 'अपनी कंपनी, मुख्य प्रोडक्ट्स, क्वालिटी और ट्रेड क्षमताओं का विवरण यहाँ जोड़ें।'
              : 'Add your company overview, core commodities, quality standards, and trade capabilities.')}
        </Text>
        {business.description && business.description.length > 110 ? (
          <TouchableOpacity onPress={() => setAboutExpanded((e) => !e)}>
            <Text style={[styles.readMoreLink, { color: palette.teal, fontSize: fs(12) }]}>
              {aboutExpanded ? (isHi ? 'कम दिखाएँ' : 'Show Less') : isHi ? 'और पढ़ें' : 'Read More'}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Business at a Glance + Profile Strength Ring */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.sectionHeadingTxt, { color: palette.amber, fontSize: fs(14.5) }]}>
          💼 {isHi ? 'बिज़नेस एक नज़र में' : 'Business at a Glance'}
        </Text>

        <View style={styles.glanceSplit}>
          <View style={styles.glanceRowsCol}>
            {[
              { k: isHi ? 'बिज़नेस प्रकार' : 'Business Type', v: business.businessType || '—' },
              {
                k: isHi ? 'स्थापना वर्ष' : 'Established',
                v: business.establishedYear ? String(business.establishedYear) : '—',
              },
              { k: isHi ? 'टीम आकार' : 'Team Size', v: business.teamSize || '—' },
              { k: isHi ? 'वेबसाइट' : 'Website', v: business.website || storeUrl },
            ].map((row) => (
              <View key={row.k} style={styles.glancePair}>
                <Text style={[styles.glanceKey, { color: palette.subtext, fontSize: fs(11.5) }]}>
                  {row.k}
                </Text>
                <Text style={[styles.glanceVal, { color: palette.text, fontSize: fs(12) }]} numberOfLines={1}>
                  {row.v}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.strengthCol}>
            <View
              style={[
                styles.strengthRing,
                { borderColor: palette.teal, backgroundColor: palette.surface },
              ]}
            >
              <Text style={[styles.strengthSub, { color: palette.subtext, fontSize: fs(9.5) }]}>
                {isHi ? 'प्रोफ़ाइल' : 'Strength'}
              </Text>
              <Text style={[styles.strengthPct, { color: palette.teal, fontSize: fs(16.5) }]}>
                {`${strengthPercent}%`}
              </Text>
            </View>

            {!isVisitorPreview ? (
              <TouchableOpacity
                onPress={() => {
                  setEditPenVisible(true);
                  triggerEdit();
                }}
                style={[styles.improveBtn, { backgroundColor: palette.teal }]}
              >
                <Text style={[styles.improveBtnTxt, { fontSize: fs(11.5) }]}>
                  ↑ {isHi ? 'सुधारें' : 'Improve'}
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      </View>

      {/* Quick Storefront Jump Card */}
      <TouchableOpacity
        onPress={() => setActiveTab('storefront')}
        activeOpacity={0.85}
        style={[
          styles.storeJumpCard,
          { backgroundColor: palette.amberSoft, borderColor: palette.amber },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text style={[styles.storeJumpTitle, { color: palette.amber, fontSize: fs(13.5) }]}>
            ❖ {isHi ? 'स्टोरफ़्रंट, कैटलॉग और 2-पेज प्रोफ़ाइल PDF' : 'Storefront, Catalog & 2-Page Profile PDF'}
          </Text>
          <Text style={[styles.storeJumpSub, { color: palette.text, fontSize: fs(11.5) }]} numberOfLines={1}>
            {storeUrl}
          </Text>
        </View>
        <Text style={{ color: palette.amber, fontSize: fs(18), fontWeight: '900' }}>→</Text>
      </TouchableOpacity>
    </View>
  );

  const renderStorefrontTab = () => (
    <View style={styles.tabGroup}>
      {/* Store Banner + PDF Actions */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.cardHeaderRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.sectionHeadingTxt, { color: palette.amber, fontSize: fs(15) }]}>
              🏪 {isHi ? 'हमारा स्टोरफ़्रंट' : 'Our Storefront'}
            </Text>
            <Text style={[styles.bodyCopyTxt, { color: palette.subtext, fontSize: fs(11.5) }]}>
              {storefront.title ||
                (isHi
                  ? 'हमारे प्रोडक्ट्स · क्षमताएं · ग्लोबल बायर्स के लिए'
                  : 'Our Products · Our Capabilities · For Global Buyers')}
            </Text>
          </View>
          <TouchableOpacity onPress={handleShareProfile} style={styles.extLinkBtn}>
            <Text style={{ color: palette.teal, fontSize: fs(15), fontWeight: '800' }}>↗</Text>
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.storeBannerBox,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          {storefront.bannerUrl || business.coverImageUrl ? (
            <Image
              source={{ uri: storefront.bannerUrl || business.coverImageUrl }}
              style={styles.storeBannerImg}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.storeBannerPlaceholder}>
              <Text style={[styles.storeBannerTitle, { color: palette.amber, fontSize: fs(14) }]}>
                {displayCompanyName}
              </Text>
              <Text style={[styles.storeBannerSub, { color: palette.text, fontSize: fs(11.5) }]}>
                {isHi
                  ? 'एग्रो कमोडिटीज़ · फ़ूड प्रोडक्ट्स · इंडस्ट्रियल सप्लाई'
                  : 'Agro Commodities · Food Products · Industrial Raw Materials'}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.pdfActionsRow}>
          <TouchableOpacity
            onPress={handleTwoPagePdf}
            activeOpacity={0.85}
            style={[
              styles.pdfActionBtn,
              { backgroundColor: palette.amberSoft, borderColor: palette.amber },
            ]}
          >
            <Text style={[styles.pdfActionTxt, { color: palette.amber, fontSize: fs(11.5) }]} numberOfLines={1}>
              📄 {isHi ? '2-पेज प्रोफ़ाइल PDF' : '2-Page Profile PDF'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleCatalogPdf}
            activeOpacity={0.85}
            style={[
              styles.pdfActionBtn,
              { backgroundColor: palette.tealSoft, borderColor: palette.teal },
            ]}
          >
            <Text style={[styles.pdfActionTxt, { color: palette.teal, fontSize: fs(11.5) }]} numberOfLines={1}>
              📑 {isHi ? 'कैटलॉग PDF' : 'Catalog PDF'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.capabilityGrid}>
          {[
            { icon: '🛡', label: isHi ? 'क्वालिटी सुनिश्चित' : 'Quality Assured' },
            { icon: '🚢', label: isHi ? 'एक्सपोर्ट रेडी' : 'Export Ready' },
            { icon: '📦', label: isHi ? 'बल्क सप्लाई' : 'Bulk Supply' },
            { icon: '🌐', label: isHi ? 'ग्लोबल डिलीवरी' : 'Global Delivery' },
          ].map((cap) => (
            <View
              key={cap.label}
              style={[
                styles.capabilityPill,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <Text style={{ fontSize: fs(12) }}>{cap.icon}</Text>
              <Text style={[styles.capabilityTxt, { color: palette.text, fontSize: fs(10.5) }]} numberOfLines={1}>
                {cap.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* Product Categories */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.sectionHeadingTxt, { color: palette.text, fontSize: fs(14) }]}>
          ❖ {isHi ? 'प्रोडक्ट श्रेणियाँ' : 'Product Categories'}
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScrollRow}>
          {DEFAULT_CATEGORIES.map((cat) => (
            <View
              key={cat.id}
              style={[
                styles.catCard,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <View style={[styles.catThumb, { backgroundColor: palette.amberSoft }]}>
                <Text style={{ fontSize: fs(18), color: palette.amber }}>🌾</Text>
              </View>
              <Text style={[styles.catLabel, { color: palette.text, fontSize: fs(11.5) }]} numberOfLines={1}>
                {cat.name}
              </Text>
            </View>
          ))}
        </ScrollView>
      </View>

      {/* Featured Products */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.sectionHeadingTxt, { color: palette.text, fontSize: fs(14) }]}>
          🔖 {isHi ? 'प्रमुख प्रोडक्ट्स व कैटलॉग' : 'Featured Products & Catalog'}
        </Text>

        <View style={styles.featuredGrid}>
          {productsList.map((prod, idx) => {
            const pId = prod.id || `fp_${idx}`;
            const pName = prod.productName || prod.name || 'Product';
            const pSub =
              prod.subtitle ||
              (prod.minimumOrderQuantity ? `MOQ: ${prod.minimumOrderQuantity}` : 'Export Grade');
            const pImg = prod.imageUrl || (Array.isArray(prod.images) && prod.images[0]) || null;
            const isLiked = likedProductIds.includes(pId);

            return (
              <View
                key={pId}
                style={[
                  styles.featuredCard,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <View style={[styles.featuredImgBox, { backgroundColor: palette.card }]}>
                  {pImg ? (
                    <Image source={{ uri: pImg }} style={styles.featuredImg} resizeMode="cover" />
                  ) : (
                    <Text style={{ fontSize: fs(26), color: palette.amber }}>📦</Text>
                  )}
                  <TouchableOpacity
                    onPress={() =>
                      setLikedProductIds((prev) =>
                        prev.includes(pId) ? prev.filter((x) => x !== pId) : [...prev, pId]
                      )
                    }
                    style={[styles.heartBtn, { backgroundColor: 'rgba(6, 18, 28, 0.7)' }]}
                  >
                    <Text style={{ color: isLiked ? '#F87171' : '#FFFFFF', fontSize: fs(12) }}>
                      {isLiked ? '♥' : '♡'}
                    </Text>
                  </TouchableOpacity>
                </View>

                <Text style={[styles.featuredTitle, { color: palette.text, fontSize: fs(12.5) }]} numberOfLines={1}>
                  {pName}
                </Text>
                <Text style={[styles.featuredSub, { color: palette.subtext, fontSize: fs(10.5) }]} numberOfLines={1}>
                  {pSub}
                </Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Store Details & Bottom CTA */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.sectionHeadingTxt, { color: palette.amber, fontSize: fs(14.5) }]}>
          🏬 {isHi ? 'स्टोर विवरण' : 'Store Details'}
        </Text>

        <View style={styles.detailRow}>
          <Text style={[styles.detailKey, { color: palette.subtext, fontSize: fs(11.5) }]}>
            {isHi ? 'स्टोर URL' : 'Store URL'}
          </Text>
          <Text style={[styles.detailVal, { color: palette.teal, fontSize: fs(12) }]} numberOfLines={1}>
            {storeUrl}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={[styles.detailKey, { color: palette.subtext, fontSize: fs(11.5) }]}>
            {isHi ? 'सप्लाई क्षमता' : 'Supply Capacity'}
          </Text>
          <Text style={[styles.detailVal, { color: palette.text, fontSize: fs(12) }]} numberOfLines={1}>
            {isHi ? 'बल्क · कंटेनर · वर्ष भर' : 'Bulk · Container · Year-round'}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={[styles.detailKey, { color: palette.subtext, fontSize: fs(11.5) }]}>
            MOQ
          </Text>
          <Text style={[styles.detailVal, { color: palette.text, fontSize: fs(12) }]} numberOfLines={1}>
            {isHi ? 'प्रोडक्ट व गंतव्य के अनुसार' : 'As per product & destination'}
          </Text>
        </View>
      </View>

      <View style={styles.storeCtaRow}>
        <TouchableOpacity
          onPress={() => {
            if (typeof onSendEnquiry === 'function') onSendEnquiry(normalized);
            else handleShareProfile();
          }}
          activeOpacity={0.85}
          style={[styles.enquiryBtn, { backgroundColor: palette.teal }]}
        >
          <Text style={[styles.enquiryBtnTxt, { fontSize: fs(12.5) }]} numberOfLines={1}>
            ✉ {isHi ? 'पूछताछ भेजें' : 'Send Enquiry'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            if (typeof onOpenFullStore === 'function') onOpenFullStore(normalized);
            else handleShareProfile();
          }}
          activeOpacity={0.85}
          style={[
            styles.fullStoreBtn,
            { backgroundColor: palette.amberSoft, borderColor: palette.amber },
          ]}
        >
          <Text style={[styles.fullStoreBtnTxt, { color: palette.amber, fontSize: fs(12.5) }]} numberOfLines={1}>
            ↗ {isHi ? 'स्टोर लिंक शेयर' : 'Share Full Store'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderDocumentsTab = () => (
    <View style={styles.tabGroup}>
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.cardHeaderRow}>
          <Text style={[styles.sectionHeadingTxt, { color: palette.amber, fontSize: fs(14.5) }]}>
            📄 {isHi ? 'बिज़नेस डॉक्यूमेंट्स व सत्यापन' : 'Business Documents & Verification'}
          </Text>
          {isActiveCompany ? (
            <View
              style={[
                styles.activeTopPill,
                { backgroundColor: palette.tealSoft, borderColor: palette.teal },
              ]}
            >
              <Text style={[styles.activeTopTxt, { color: palette.teal, fontSize: fs(10.5) }]}>
                ● {isHi ? 'एक्टिव' : 'Active'}
              </Text>
            </View>
          ) : null}
        </View>

        <Text style={[styles.bodyCopyTxt, { color: palette.subtext, fontSize: fs(12) }]}>
          {isHi
            ? 'अपलोड किए गए दस्तावेज़ और एक्टिविटी रिकॉर्ड के आधार पर कंपनी की एक्टिव स्थिति दिखती है।'
            : 'Company active status reflects uploaded documents and recorded trade activity.'}
        </Text>

        {documentsList.length > 0 ? (
          documentsList.map((doc, idx) => (
            <View
              key={doc.id || `doc_${idx}`}
              style={[styles.listRowItem, { borderBottomColor: palette.border }]}
            >
              <Text style={[styles.listItemTitle, { color: palette.text, fontSize: fs(13) }]}>
                {doc.label || doc.fileName || 'Document'}
              </Text>
              <Text style={[styles.listItemSub, { color: palette.teal, fontSize: fs(11.5) }]}>
                {`Status: ${doc.status || 'uploaded'}`}
              </Text>
            </View>
          ))
        ) : (
          <Text style={[styles.bodyCopyTxt, { color: palette.subtext, fontSize: fs(12), marginTop: 4 }]}>
            {isHi
              ? 'अभी कोई दस्तावेज़ अपलोड नहीं है। IEC, GST, FSSAI, APEDA या ISO सर्टिफिकेट जोड़ें।'
              : 'No documents uploaded yet. Add IEC, GST, FSSAI, APEDA, or ISO certificates.'}
          </Text>
        )}
      </View>
    </View>
  );

  const renderActivityTab = () => (
    <View style={styles.tabGroup}>
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.cardHeaderRow}>
          <Text style={[styles.sectionHeadingTxt, { color: palette.amber, fontSize: fs(14.5) }]}>
            📊 {isHi ? 'वास्तविक बिज़नेस एक्टिविटी' : 'Real Business Activity'}
          </Text>
          {isActiveCompany ? (
            <View
              style={[
                styles.activeTopPill,
                { backgroundColor: palette.tealSoft, borderColor: palette.teal },
              ]}
            >
              <Text style={[styles.activeTopTxt, { color: palette.teal, fontSize: fs(10.5) }]}>
                ● {isHi ? 'एक्टिव' : 'Active'}
              </Text>
            </View>
          ) : null}
        </View>

        <View style={styles.statsGrid}>
          {statsRow.map((st) => (
            <View
              key={st.key}
              style={[
                styles.statTile,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <Text style={[styles.statNum, { color: palette.text, fontSize: fs(15) }]}>
                {st.value}
              </Text>
              <Text style={[styles.statLbl, { color: palette.subtext, fontSize: fs(10.5) }]} numberOfLines={1}>
                {st.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* In-App Ratings & Reviews */}
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.cardHeaderRow}>
          <Text style={[styles.sectionHeadingTxt, { color: palette.amber, fontSize: fs(14.5) }]}>
            ★ {isHi ? 'इन-ऐप रेटिंग और रिव्यूज़' : 'In-App Ratings & Reviews'}
          </Text>
          {averageRating ? (
            <Text style={[styles.ratingBadgeTxt, { color: palette.amber, fontSize: fs(13) }]}>
              {`★ ${averageRating} (${reviewsList.length})`}
            </Text>
          ) : null}
        </View>

        {reviewsList.length > 0 ? (
          reviewsList.map((rev, idx) => (
            <View
              key={rev.id || `rev_${idx}`}
              style={[styles.listRowItem, { borderBottomColor: palette.border }]}
            >
              <Text style={[styles.listItemTitle, { color: palette.text, fontSize: fs(13) }]}>
                {`${rev.reviewerName || 'Verified Partner'} · ${'★'.repeat(
                  Math.min(5, Math.max(1, Number(rev.rating) || 5))
                )}`}
              </Text>
              <Text style={[styles.listItemSub, { color: palette.subtext, fontSize: fs(12) }]}>
                {rev.comment || ''}
              </Text>
            </View>
          ))
        ) : (
          <Text style={[styles.bodyCopyTxt, { color: palette.subtext, fontSize: fs(12) }]}>
            {isHi
              ? 'अभी कोई इन-ऐप रिव्यू दर्ज नहीं है।'
              : 'No in-app reviews recorded yet.'}
          </Text>
        )}
      </View>
    </View>
  );

  const renderMoreTab = () => (
    <View style={styles.tabGroup}>
      <View
        style={[
          styles.sectionCard,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.sectionHeadingTxt, { color: palette.amber, fontSize: fs(14.5) }]}>
          ⋯ {isHi ? 'अतिरिक्त विकल्प और शेयरिंग' : 'More Options & Sharing'}
        </Text>
        <Text style={[styles.bodyCopyTxt, { color: palette.subtext, fontSize: fs(12) }]}>
          {`${isHi ? 'पब्लिक स्टोर URL' : 'Public Store URL'}: https://${storeUrl}`}
        </Text>

        <View style={styles.pdfActionsRow}>
          <TouchableOpacity
            onPress={handleShareProfile}
            style={[
              styles.pdfActionBtn,
              { backgroundColor: palette.tealSoft, borderColor: palette.teal },
            ]}
          >
            <Text style={[styles.pdfActionTxt, { color: palette.teal, fontSize: fs(12) }]}>
              ⇄ {isHi ? 'स्टोर लिंक शेयर करें' : 'Share Store Link'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleTwoPagePdf}
            style={[
              styles.pdfActionBtn,
              { backgroundColor: palette.amberSoft, borderColor: palette.amber },
            ]}
          >
            <Text style={[styles.pdfActionTxt, { color: palette.amber, fontSize: fs(12) }]}>
              📄 {isHi ? '2-पेज प्रोफ़ाइल PDF' : '2-Page Profile PDF'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.bg }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={palette.bg}
      />

      {/* Top Header Bar */}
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
          <Text style={[styles.backGlyph, { color: palette.text, fontSize: fs(18) }]}>←</Text>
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
          <Text style={[styles.headerBrandTitle, { color: palette.text, fontSize: fs(14) }]} numberOfLines={1}>
            Trade SETUU®
          </Text>
          <Text style={[styles.headerBrandSub, { color: palette.subtext, fontSize: fs(10) }]} numberOfLines={1}>
            {isHi ? 'प्रोफ़ाइल और बिज़नेस' : 'Profile & Business'}
          </Text>
        </View>

        {isActiveCompany ? (
          <View
            style={[
              styles.headerActiveBadge,
              { backgroundColor: palette.tealSoft, borderColor: palette.teal },
            ]}
          >
            <Text style={[styles.activeTopTxt, { color: palette.teal, fontSize: fs(10.5) }]}>
              ● {isHi ? 'एक्टिव' : 'Active'}
            </Text>
          </View>
        ) : null}

        {/* Single Pen (Edit) Button — Hides after Save */}
        {!isVisitorPreview && editPenVisible ? (
          <TouchableOpacity
            onPress={triggerEdit}
            activeOpacity={0.85}
            style={[
              styles.topPenBtn,
              { backgroundColor: palette.amberSoft, borderColor: palette.amber },
            ]}
          >
            <Text style={[styles.topPenTxt, { color: palette.amber, fontSize: fs(14) }]}>✎</Text>
          </TouchableOpacity>
        ) : null}

        <TouchableOpacity
          onPress={() => onOpenSearch?.()}
          style={styles.topIconTouch}
          activeOpacity={0.8}
        >
          <Text style={{ fontSize: fs(15), color: palette.text }}>🔍</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleShareProfile}
          style={styles.topIconTouch}
          activeOpacity={0.8}
        >
          <Text style={{ fontSize: fs(15), color: palette.text }}>⇄</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => onOpenNotifications?.()}
          style={styles.topIconTouch}
          activeOpacity={0.8}
        >
          <Text style={{ fontSize: fs(15), color: palette.text }}>🔔</Text>
        </TouchableOpacity>
      </View>

      {/* Main Content Area */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollBody}
      >
        {activeTab === 'overview' ? renderOverviewTab() : null}
        {activeTab === 'storefront' ? renderStorefrontTab() : null}
        {activeTab === 'documents' ? renderDocumentsTab() : null}
        {activeTab === 'activity' ? renderActivityTab() : null}
        {activeTab === 'more' ? renderMoreTab() : null}

        {/* Re-enable Edit Option when Pen is hidden after Save */}
        {!isVisitorPreview && !editPenVisible ? (
          <TouchableOpacity
            onPress={() => {
              setEditPenVisible(true);
              triggerEdit();
            }}
            activeOpacity={0.85}
            style={[
              styles.reEditBtn,
              { backgroundColor: palette.card, borderColor: palette.amber },
            ]}
          >
            <Text style={[styles.reEditBtnTxt, { color: palette.amber, fontSize: fs(12.5) }]}>
              ✎ {isHi ? 'प्रोफ़ाइल दोबारा एडिट करें' : 'Edit Profile Again'}
            </Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>

      {/* App-Style Bottom Navigation Bar (Plain Items, No Center '+') */}
      <View
        style={[
          styles.bottomDock,
          { backgroundColor: palette.dockBg, borderTopColor: palette.border },
        ]}
      >
        {PROFILE_NAV_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              activeOpacity={0.82}
              onPress={() => setActiveTab(tab.id)}
              style={[
                styles.bottomTabItem,
                active && {
                  backgroundColor: palette.amberSoft,
                  borderColor: palette.amber,
                },
              ]}
            >
              <Text
                style={[
                  styles.bottomTabIcon,
                  {
                    color: active ? palette.amber : palette.subtext,
                    fontSize: fs(15),
                  },
                ]}
              >
                {tab.icon}
              </Text>
              <Text
                style={[
                  styles.bottomTabLabel,
                  {
                    color: active ? palette.amber : palette.subtext,
                    fontSize: fs(10.5),
                  },
                ]}
                numberOfLines={1}
              >
                {isHi ? tab.hiLabel : tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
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
    gap: 7,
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
  headerActiveBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  activeTopPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 4,
  },
  activeTopTxt: { fontWeight: '800' },
  topPenBtn: {
    width: 32,
    height: 32,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topPenTxt: { fontWeight: '900' },
  topIconTouch: { padding: 3 },
  scrollBody: { padding: 14, gap: 12, paddingBottom: 92 },
  tabGroup: { gap: 12 },
  coverBox: {
    height: 152,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  coverImg: { width: '100%', height: '100%' },
  coverPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 4,
  },
  coverCompanyBanner: { fontWeight: '900' },
  coverTagline: { fontWeight: '700' },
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
    gap: 10,
    marginTop: -26,
    paddingHorizontal: 4,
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
  crownGlyph: { position: 'absolute', top: -12, fontWeight: '900' },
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
  sideBadgesCol: { flex: 1, marginTop: 24, justifyContent: 'flex-end' },
  metaBlock: { gap: 3, paddingHorizontal: 2 },
  nameInline: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  personNameTxt: { fontWeight: '900', flexShrink: 1 },
  designationTxt: { fontWeight: '600' },
  companyHighlightTxt: { fontWeight: '800', marginTop: 1 },
  businessTypeTxt: { fontWeight: '600' },
  locationTxt: { fontWeight: '600' },
  quickActionsRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  primaryActionBtn: {
    flex: 1.15,
    minWidth: 102,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryActionTxt: { color: '#06121C', fontWeight: '900' },
  secondaryActionBtn: {
    flex: 1,
    minWidth: 96,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryActionTxt: { fontWeight: '800' },
  statsGrid: { flexDirection: 'row', gap: 7 },
  statTile: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    gap: 2,
  },
  statNum: { fontWeight: '900' },
  statLbl: { fontWeight: '600' },
  sectionCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
    gap: 8,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionHeadingTxt: { fontWeight: '900' },
  ratingBadgeTxt: { fontWeight: '900' },
  bodyCopyTxt: { lineHeight: 19, fontWeight: '500' },
  readMoreLink: { fontWeight: '800' },
  extLinkBtn: { padding: 4 },
  glanceSplit: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  glanceRowsCol: { flex: 1, gap: 6 },
  glancePair: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  glanceKey: { fontWeight: '600' },
  glanceVal: { fontWeight: '800', flexShrink: 1 },
  strengthCol: { alignItems: 'center', gap: 7 },
  strengthRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  strengthSub: { fontWeight: '700' },
  strengthPct: { fontWeight: '900' },
  improveBtn: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  improveBtnTxt: { color: '#06121C', fontWeight: '900' },
  storeJumpCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    gap: 10,
  },
  storeJumpTitle: { fontWeight: '900' },
  storeJumpSub: { fontWeight: '600', marginTop: 2 },
  storeBannerBox: {
    height: 118,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  storeBannerImg: { width: '100%', height: '100%' },
  storeBannerPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    gap: 4,
  },
  storeBannerTitle: { fontWeight: '900' },
  storeBannerSub: { fontWeight: '600', textAlign: 'center' },
  pdfActionsRow: { flexDirection: 'row', gap: 8 },
  pdfActionBtn: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pdfActionTxt: { fontWeight: '800' },
  capabilityGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  capabilityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  capabilityTxt: { fontWeight: '700' },
  catScrollRow: { gap: 8 },
  catCard: {
    width: 82,
    borderRadius: 12,
    borderWidth: 1,
    padding: 7,
    alignItems: 'center',
    gap: 5,
  },
  catThumb: {
    width: 58,
    height: 46,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catLabel: { fontWeight: '800' },
  featuredGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  featuredCard: {
    width: '48.5%',
    borderRadius: 12,
    borderWidth: 1,
    padding: 8,
    gap: 5,
  },
  featuredImgBox: {
    height: 82,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  featuredImg: { width: '100%', height: '100%' },
  heartBtn: {
    position: 'absolute',
    right: 6,
    top: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuredTitle: { fontWeight: '800' },
  featuredSub: { fontWeight: '600' },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 2,
  },
  detailKey: { fontWeight: '600' },
  detailVal: { fontWeight: '800', flexShrink: 1 },
  storeCtaRow: { flexDirection: 'row', gap: 8 },
  enquiryBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  enquiryBtnTxt: { color: '#06121C', fontWeight: '900' },
  fullStoreBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullStoreBtnTxt: { fontWeight: '900' },
  listRowItem: { paddingVertical: 8, borderBottomWidth: 1, gap: 2 },
  listItemTitle: { fontWeight: '800' },
  listItemSub: { fontWeight: '600' },
  reEditBtn: {
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    marginTop: 4,
  },
  reEditBtnTxt: { fontWeight: '900' },
  bottomDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 7,
    borderTopWidth: 1,
    gap: 4,
  },
  bottomTabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'transparent',
    gap: 2,
  },
  bottomTabIcon: { fontWeight: '800' },
  bottomTabLabel: { fontWeight: '800' },
});
