/**
 * Trade SETUU — Profile & Business Screen
 * File: src/src/features/profile/screens/ProfileBusinessScreen.js
 *
 * Integrates:
 * - Single circular portrait + editable cover banner (Teal + Soft Amber palette)
 * - Edit Profile button in profile body (own profile only; hides after save & can re-open)
 * - Active badge (when documents & activity exist), Established year, and In-App Ratings & Reviews
 * - Modular components: ProfileOverview, StorefrontPreview, DocumentShowcase, ActivityStats, ProfileBottomNav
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
import {
  VerificationInlineTicks,
  ProfileBadgesStrip,
  deriveBadgeStates,
} from '../components/ProfileBadges';
import ProfileOverview from '../components/ProfileOverview';
import StorefrontPreview from '../components/StorefrontPreview';
import DocumentShowcase from '../components/DocumentShowcase';
import ActivityStats from '../components/ActivityStats';
import ProfileBottomNav from '../components/ProfileBottomNav';

export default function ProfileBusinessScreen({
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
          bg: '#06121C',
          card: '#0C1E2C',
          surface: '#091722',
          dockBg: '#081520',
          border: '#1B3A4E',
          divider: '#173041',
          text: '#F0F6FA',
          subtext: '#95AEC0',
          teal: '#14B8A6',
          tealSoft: 'rgba(20, 184, 166, 0.16)',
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

  const isActiveCompany = hasUploadedDocs && hasRecordedActivity;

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

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.bg }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={palette.bg}
      />

      {/* Top Header */}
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
              {`● ${isHi ? 'एक्टिव' : 'Active'}`}
            </Text>
          </View>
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

      {/* Main Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollBody}
      >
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

          {canShowEditControls ? (
            <TouchableOpacity
              onPress={triggerEdit}
              activeOpacity={0.85}
              style={[
                styles.changeCoverBtn,
                { backgroundColor: 'rgba(6, 18, 28, 0.84)', borderColor: palette.amber },
              ]}
            >
              <Text style={[styles.changeCoverTxt, { color: palette.text, fontSize: fs(11) }]}>
                {`📷 ${isHi ? 'कवर बदलें' : 'Change Cover'}`}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Single Circular Portrait + Badges Strip */}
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
            {canShowEditControls ? (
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
                  {`● ${isHi ? 'एक्टिव' : 'Active'}`}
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
              {`⇄ ${business.businessType}`}
            </Text>
          ) : null}

          {[business.city, business.state, business.country].filter(Boolean).length > 0 ? (
            <Text style={[styles.locationTxt, { color: palette.subtext, fontSize: fs(12) }]}>
              {`📍 ${[business.city, business.state, business.country].filter(Boolean).join(', ')}`}
            </Text>
          ) : null}
        </View>

        {/* Quick Actions in Profile Body (Edit Profile only for own profile & non-visitor) */}
        <View style={styles.quickActionsRow}>
          {canShowEditControls ? (
            <TouchableOpacity
              onPress={triggerEdit}
              activeOpacity={0.85}
              style={[styles.primaryActionBtn, { backgroundColor: palette.teal }]}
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

        {/* Tab 1: Overview */}
        {activeTab === 'overview' ? (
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
        ) : null}

        {/* Tab 2: Storefront */}
        {activeTab === 'storefront' ? (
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
        ) : null}

        {/* Tab 3: Documents */}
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

        {/* Tab 4: Activity + In-App Ratings & Reviews */}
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
                styles.reviewsCard,
                { backgroundColor: palette.card, borderColor: palette.border },
              ]}
            >
              <View style={styles.reviewsHeader}>
                <Text style={[styles.reviewsTitle, { color: palette.amber, fontSize: fs(14.5) }]}>
                  {`★ ${isHi ? 'इन-ऐप रेटिंग और रिव्यूज़' : 'In-App Ratings & Reviews'}`}
                </Text>
                {averageRating ? (
                  <Text style={[styles.ratingScore, { color: palette.teal, fontSize: fs(13) }]}>
                    {`★ ${averageRating} (${reviewsList.length})`}
                  </Text>
                ) : null}
              </View>

              {reviewsList.length > 0 ? (
                reviewsList.map((rev, idx) => (
                  <View
                    key={rev.id || `rev_${idx}`}
                    style={[styles.reviewItem, { borderBottomColor: palette.divider }]}
                  >
                    <Text style={[styles.reviewerName, { color: palette.text, fontSize: fs(12.5) }]}>
                      {`${rev.reviewerName || 'Verified Partner'} · ${'★'.repeat(
                        Math.min(5, Math.max(1, Number(rev.rating) || 5))
                      )}`}
                    </Text>
                    {rev.comment ? (
                      <Text style={[styles.reviewComment, { color: palette.subtext, fontSize: fs(12) }]}>
                        {rev.comment}
                      </Text>
                    ) : null}
                  </View>
                ))
              ) : (
                <Text style={[styles.emptyReviewTxt, { color: palette.subtext, fontSize: fs(12) }]}>
                  {isHi
                    ? 'अभी कोई इन-ऐप रिव्यू दर्ज नहीं है।'
                    : 'No in-app reviews recorded yet.'}
                </Text>
              )}
            </View>
          </View>
        ) : null}

        {/* Tab 5: More */}
        {activeTab === 'more' ? (
          <View
            style={[
              styles.moreCard,
              { backgroundColor: palette.card, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.reviewsTitle, { color: palette.amber, fontSize: fs(14.5) }]}>
              {`⋯ ${isHi ? 'अतिरिक्त विकल्प' : 'More Options'}`}
            </Text>
            <Text style={[styles.reviewComment, { color: palette.subtext, fontSize: fs(12) }]}>
              {`${isHi ? 'स्टोर लिंक' : 'Store Link'}: ${storeUrl}`}
            </Text>
            <TouchableOpacity
              onPress={handleShareProfile}
              style={[
                styles.moreShareBtn,
                { backgroundColor: palette.tealSoft, borderColor: palette.teal },
              ]}
            >
              <Text style={[styles.moreShareTxt, { color: palette.teal, fontSize: fs(12) }]}>
                {`⇄ ${isHi ? 'स्टोर लिंक शेयर करें' : 'Share Store Link'}`}
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Re-enable Edit when Hidden after Save */}
        {isOwnProfile !== false && !isVisitorPreview && !editPenVisible ? (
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
              {`✎ ${isHi ? 'प्रोफ़ाइल दोबारा एडिट करें' : 'Edit Profile Again'}`}
            </Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>

      {/* Profile Bottom Navigation (No '+' Button) */}
      <ProfileBottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        isDark={isDark}
        themeColors={palette}
        appLanguage={appLanguage}
        fontScale={scale}
      />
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
  topIconTouch: { padding: 3 },
  scrollBody: { padding: 14, gap: 12, paddingBottom: 92 },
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
  activityStack: { gap: 12 },
  reviewsCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  reviewsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  reviewsTitle: { fontWeight: '800' },
  ratingScore: { fontWeight: '900' },
  reviewItem: { paddingVertical: 8, borderBottomWidth: 1, gap: 2 },
  reviewerName: { fontWeight: '800' },
  reviewComment: { fontWeight: '500' },
  emptyReviewTxt: { fontWeight: '500' },
  moreCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  moreShareBtn: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  moreShareTxt: { fontWeight: '800' },
  reEditBtn: {
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    marginTop: 4,
  },
  reEditBtnTxt: { fontWeight: '900' },
});
