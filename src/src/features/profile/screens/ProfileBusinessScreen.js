/**
 * Trade SETUU — Full-Screen Profile & Business Screen
 * File: src/src/features/profile/screens/ProfileBusinessScreen.js
 *
 * Full-screen B2B Profile & Business module integrating profile header,
 * identity & badges, quick actions, tabs, storefront/2-page profile catalog,
 * products, protected document vault/picker, activity stats, and reviews.
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Share,
  Alert,
  StatusBar,
} from 'react-native';

import {
  PROFILE_TABS,
  createNormalizedProfile,
} from '../data/profileSchema';
import { ProfileBadgesStrip } from '../components/ProfileBadges';
import ProfileIdentity from '../components/ProfileIdentity';
import ProfileCover from '../components/ProfileCover';
import ProfileQuickActions from '../components/ProfileQuickActions';
import ProfileTabs from '../components/ProfileTabs';
import ProfileOverview from '../components/ProfileOverview';
import CompanyDetails from '../components/CompanyDetails';
import StorefrontPreview from '../components/StorefrontPreview';
import ProductShowcase from '../components/ProductShowcase';
import DocumentShowcase from '../components/DocumentShowcase';
import ActivityStats from '../components/ActivityStats';
import ReviewsSection from '../components/ReviewsSection';
import ProfileCompleteness from '../components/ProfileCompleteness';

const SCREEN_STRINGS = {
  English: {
    screenTitle: 'Profile & Business',
    visitorModeBanner: 'Visitor Preview Mode — Viewing how buyers see your profile',
    editAlertTitle: 'Edit Profile',
    editAlertMsg: 'Connect this action to ProfileEditScreen or your profile state handler.',
    docPickedTitle: 'Document Selected',
    coverUpdatedTitle: 'Cover Updated',
    requestAccessTitle: 'Document Access Request',
    requestAccessMsg: 'Sensitive documents stay protected. Requesting verified access sends a controlled inquiry.',
    moreTitle: 'Additional Business Tools',
    moreSub: 'Manage visibility, storefront slug, and quick buyer sharing',
    visibilityNote: 'Sensitive credentials (IEC/GST/PAN) are never exposed publicly by default.',
    shareSummaryMsg: 'Verified Trade Profile on Trade SETUU',
  },
  हिन्दी: {
    screenTitle: 'प्रोफ़ाइल और बिज़नेस',
    visitorModeBanner: 'विज़िटर प्रीव्यू मोड — बायर को आपकी प्रोफ़ाइल इस तरह दिखेगी',
    editAlertTitle: 'प्रोफ़ाइल एडिट करें',
    editAlertMsg: 'इसे ProfileEditScreen या अपने प्रोफ़ाइल अपडेट हैंडलर से जोड़ें।',
    docPickedTitle: 'डॉक्यूमेंट चुना गया',
    coverUpdatedTitle: 'कवर अपडेट हुआ',
    requestAccessTitle: 'डॉक्यूमेंट अनुमति अनुरोध',
    requestAccessMsg: 'संवेदनशील डॉक्यूमेंट्स सुरक्षित रहते हैं। अनुमति के लिए नियंत्रित अनुरोध भेजा जाता है।',
    moreTitle: 'अतिरिक्त बिज़नेस विकल्प',
    moreSub: 'विज़िबिलिटी, स्टोर लिंक और त्वरित शेयरिंग विकल्प',
    visibilityNote: 'संवेदनशील दस्तावेज़ (IEC/GST/PAN) डिफ़ॉल्ट रूप से सार्वजनिक नहीं होते।',
    shareSummaryMsg: 'Trade SETUU पर सत्यापित ट्रेड प्रोफ़ाइल',
  },
};

function getScreenStrings(appLanguage) {
  return SCREEN_STRINGS[appLanguage] || SCREEN_STRINGS.English;
}

export default function ProfileBusinessScreen({
  profile: rawProfile = {},
  products: rawProducts = null,
  documents: rawDocuments = null,
  reviews: rawReviews = null,
  ratingSummary: rawRatingSummary = null,
  activityStats: rawActivityStats = null,
  isBetaMode = true,
  isDark = true,
  themeColors = null,
  appLanguage = 'English',
  fontScale = 1,
  onBack,
  onEditProfile,
  onProfileChange,
  onAskSetuAi,
  onExportCatalogPdf,
  onExportTwoPageProfilePdf,
  onSelectProduct,
  onShareWebStore,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const strings = useMemo(() => getScreenStrings(appLanguage), [appLanguage]);

  const [profileState, setProfileState] = useState(() =>
    createNormalizedProfile(rawProfile)
  );
  const [activeTab, setActiveTab] = useState('overview');
  const [isVisitorPreview, setIsVisitorPreview] = useState(false);

  const mergedProfile = useMemo(() => {
    const incoming = createNormalizedProfile(rawProfile);
    if (rawProfile && Object.keys(rawProfile).length > 0) {
      return incoming;
    }
    return profileState;
  }, [rawProfile, profileState]);

  const productsList = useMemo(() => {
    if (Array.isArray(rawProducts)) return rawProducts;
    return Array.isArray(mergedProfile.products) ? mergedProfile.products : [];
  }, [rawProducts, mergedProfile.products]);

  const documentsList = useMemo(() => {
    if (Array.isArray(rawDocuments)) return rawDocuments;
    return Array.isArray(mergedProfile.documents) ? mergedProfile.documents : [];
  }, [rawDocuments, mergedProfile.documents]);

  const reviewsList = useMemo(() => {
    if (Array.isArray(rawReviews)) return rawReviews;
    return Array.isArray(mergedProfile.reviews) ? mergedProfile.reviews : [];
  }, [rawReviews, mergedProfile.reviews]);

  const ratingData = rawRatingSummary || mergedProfile.ratingSummary || null;
  const statsData = rawActivityStats || mergedProfile.activityStats || null;

  const palette = useMemo(() => {
    if (themeColors) return themeColors;
    return isDark
      ? {
          bg: '#0B131C',
          card: '#151F29',
          surface: '#101923',
          border: '#243547',
          divider: '#1F2D3B',
          text: '#E7EDF2',
          subtext: '#9AA8B6',
          accent: '#1AB3A6',
          accentSoft: 'rgba(26, 179, 166, 0.16)',
        }
      : {
          bg: '#F7F9FB',
          card: '#F2F4F7',
          surface: '#ECEFF2',
          border: '#C3CCD5',
          divider: '#D2D9E0',
          text: '#1F2933',
          subtext: '#52606D',
          accent: '#0F8A80',
          accentSoft: 'rgba(15, 138, 128, 0.14)',
        };
  }, [themeColors, isDark]);

  const updateProfile = useCallback(
    (updater) => {
      setProfileState((prev) => {
        const next =
          typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
        const normalized = createNormalizedProfile(next);
        if (typeof onProfileChange === 'function') {
          onProfileChange(normalized);
        }
        return normalized;
      });
    },
    [onProfileChange]
  );

  const handlePickCoverImage = useCallback(async () => {
    if (isVisitorPreview) return;
    try {
      const ImagePicker = await import('expo-image-picker');
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm?.granted) {
        Alert.alert(strings.editAlertTitle, 'Media permission is required to pick a cover image.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions?.Images || ['images'],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.85,
      });
      if (!res?.canceled && res?.assets?.[0]?.uri) {
        const chosenUri = res.assets[0].uri;
        updateProfile((prev) => ({
          ...prev,
          business: {
            ...prev.business,
            coverImageUrl: chosenUri,
          },
        }));
      }
    } catch (_err) {
      Alert.alert(strings.coverUpdatedTitle, strings.editAlertMsg);
    }
  }, [isVisitorPreview, strings, updateProfile]);

  const handlePickDocument = useCallback(
    async (category) => {
      if (isVisitorPreview) return;
      try {
        const DocumentPicker = await import('expo-document-picker');
        const res = await DocumentPicker.getDocumentAsync({
          type: ['application/pdf', 'image/*'],
          copyToCacheDirectory: true,
          multiple: false,
        });
        const asset = res?.assets?.[0] || (!res?.canceled && res?.uri ? res : null);
        if (asset?.uri) {
          const catId = category?.id || 'general';
          const catLabel = category?.label || asset.name || 'Document';
          const newDoc = {
            id: `doc_${catId}_${Date.now()}`,
            categoryId: catId,
            label: catLabel,
            fileName: asset.name || 'document',
            uri: asset.uri,
            status: 'pending',
          };
          updateProfile((prev) => {
            const existing = Array.isArray(prev.documents) ? prev.documents : [];
            const filtered = existing.filter((d) => d.categoryId !== catId);
            return {
              ...prev,
              documents: [...filtered, newDoc],
            };
          });
          Alert.alert(strings.docPickedTitle, `${catLabel} (${asset.name || 'file'})`);
        }
      } catch (_err) {
        Alert.alert(strings.docPickedTitle, strings.editAlertMsg);
      }
    },
    [isVisitorPreview, strings, updateProfile]
  );

  const handleEditPress = useCallback(() => {
    if (typeof onEditProfile === 'function') {
      onEditProfile(mergedProfile);
      return;
    }
    Alert.alert(strings.editAlertTitle, strings.editAlertMsg);
  }, [onEditProfile, mergedProfile, strings]);

  const handleShareProfilePress = useCallback(async () => {
    const companyName =
      mergedProfile?.business?.companyName ||
      mergedProfile?.personal?.fullName ||
      'Trade SETUU Profile';
    const slug =
      mergedProfile?.storefront?.slug ||
      String(companyName)
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') ||
      'member';
    const url = `https://tradesetuu.com/store/${slug}`;

    if (typeof onShareWebStore === 'function') {
      onShareWebStore(url);
      return;
    }
    try {
      await Share.share({
        message: `${companyName} — ${strings.shareSummaryMsg}: ${url}`,
        url,
      });
    } catch (_e) {
      // Ignore user cancel
    }
  }, [mergedProfile, strings, onShareWebStore]);

  const handleShareSummaryPress = useCallback(async () => {
    const companyName =
      mergedProfile?.business?.companyName ||
      mergedProfile?.personal?.fullName ||
      'Business';
    const verifiedDocs = documentsList
      .filter((d) => d?.status === 'verified')
      .map((d) => d.label || d.categoryId)
      .filter(Boolean);

    const summaryText = [
      `${companyName} · ${strings.shareSummaryMsg}`,
      verifiedDocs.length > 0
        ? `Verified Credentials: ${verifiedDocs.join(', ')}`
        : 'Verification status available on Trade SETUU',
    ].join('\n');

    try {
      await Share.share({ message: summaryText });
    } catch (_e) {
      // Ignore user cancel
    }
  }, [mergedProfile, documentsList, strings]);

  const handleMissingItemPress = useCallback(
    (missingItem) => {
      if (isVisitorPreview) return;
      if (missingItem?.key === 'cover') {
        handlePickCoverImage();
        return;
      }
      if (missingItem?.key === 'docs') {
        setActiveTab('documents');
        handlePickDocument(null);
        return;
      }
      if (missingItem?.targetTab) {
        setActiveTab(missingItem.targetTab);
      }
      handleEditPress();
    },
    [isVisitorPreview, handlePickCoverImage, handlePickDocument, handleEditPress]
  );

  const displayName =
    mergedProfile?.business?.companyName ||
    mergedProfile?.personal?.fullName ||
    strings.screenTitle;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.bg }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={palette.bg}
      />

      {/* Full-Screen Top Header */}
      <View
        style={[
          styles.topBar,
          { backgroundColor: palette.card, borderBottomColor: palette.border },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            if (typeof onBack === 'function') onBack();
          }}
          style={[
            styles.iconBtn,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.iconBtnTxt, { color: palette.text, fontSize: fs(15) }]}>
            ←
          </Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text
            style={[styles.headerTitle, { color: palette.text, fontSize: fs(15.5) }]}
            numberOfLines={1}
          >
            {strings.screenTitle}
          </Text>
          <Text
            style={[styles.headerSub, { color: palette.subtext, fontSize: fs(11) }]}
            numberOfLines={1}
          >
            {displayName}
          </Text>
        </View>

        {!isVisitorPreview ? (
          <TouchableOpacity
            activeOpacity={0.82}
            onPress={handleEditPress}
            style={[
              styles.headerActionBtn,
              { backgroundColor: palette.accentSoft, borderColor: palette.accent },
            ]}
          >
            <Text style={[styles.headerActionTxt, { color: palette.accent, fontSize: fs(12) }]}>
              ✎
            </Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.headerSpacer} />
        )}
      </View>

      {isVisitorPreview ? (
        <View
          style={[
            styles.previewBanner,
            { backgroundColor: palette.accentSoft, borderBottomColor: palette.accent },
          ]}
        >
          <Text style={[styles.previewBannerTxt, { color: palette.accent, fontSize: fs(11.5) }]}>
            {strings.visitorModeBanner}
          </Text>
        </View>
      ) : null}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Cover Banner */}
        <ProfileCover
          coverImageUrl={mergedProfile?.business?.coverImageUrl || null}
          companyName={mergedProfile?.business?.companyName || ''}
          editable={!isVisitorPreview}
          onPressChangeCover={handlePickCoverImage}
          isDark={isDark}
          themeColors={palette}
          appLanguage={appLanguage}
          fontScale={scale}
        />

        {/* Identity + Gold Ring + Inline Ticks */}
        <ProfileIdentity
          profile={mergedProfile}
          isDark={isDark}
          themeColors={palette}
          appLanguage={appLanguage}
          fontScale={scale}
        />

        {/* Verification & Trust Badges Strip */}
        <ProfileBadgesStrip
          verification={mergedProfile?.verification || null}
          subscription={mergedProfile?.subscription || null}
          responsePerformance={mergedProfile?.responsePerformance || null}
          isDark={isDark}
          themeColors={palette}
          appLanguage={appLanguage}
          fontScale={scale}
        />

        {/* Quick Actions: Edit, Share, Visitor Preview */}
        <ProfileQuickActions
          canEdit={!isVisitorPreview}
          isVisitorPreview={isVisitorPreview}
          onEditProfile={handleEditPress}
          onShareProfile={handleShareProfilePress}
          onToggleVisitorPreview={() => setIsVisitorPreview((v) => !v)}
          isDark={isDark}
          themeColors={palette}
          appLanguage={appLanguage}
          fontScale={scale}
        />

        {/* Navigation Tabs */}
        <ProfileTabs
          activeTab={activeTab}
          onSelectTab={(tabId) => setActiveTab(tabId)}
          tabs={PROFILE_TABS}
          isDark={isDark}
          themeColors={palette}
          appLanguage={appLanguage}
          fontScale={scale}
        />

        {/* Active Tab Content */}
        {activeTab === 'overview' && (
          <View style={styles.tabStack}>
            {!isVisitorPreview ? (
              <ProfileCompleteness
                profile={mergedProfile}
                products={productsList}
                documents={documentsList}
                onPressMissingItem={handleMissingItemPress}
                isDark={isDark}
                themeColors={palette}
                appLanguage={appLanguage}
                fontScale={scale}
              />
            ) : null}

            <ProfileOverview
              profile={mergedProfile}
              isDark={isDark}
              themeColors={palette}
              appLanguage={appLanguage}
              fontScale={scale}
            />

            <CompanyDetails
              profile={mergedProfile}
              isDark={isDark}
              themeColors={palette}
              appLanguage={appLanguage}
              fontScale={scale}
            />
          </View>
        )}

        {activeTab === 'storefront' && (
          <View style={styles.tabStack}>
            <StorefrontPreview
              profile={mergedProfile}
              products={productsList}
              isBetaMode={isBetaMode}
              isDark={isDark}
              themeColors={palette}
              appLanguage={appLanguage}
              fontScale={scale}
              onShareWebStore={onShareWebStore || handleShareProfilePress}
              onExportCatalogPdf={onExportCatalogPdf}
              onExportTwoPageProfilePdf={onExportTwoPageProfilePdf}
              onAskSetuAi={onAskSetuAi}
            />
          </View>
        )}

        {activeTab === 'products' && (
          <View style={styles.tabStack}>
            <ProductShowcase
              products={productsList}
              showProductPrices={Boolean(mergedProfile?.storefront?.showProductPrices)}
              onSelectProduct={onSelectProduct}
              isDark={isDark}
              themeColors={palette}
              appLanguage={appLanguage}
              fontScale={scale}
            />
          </View>
        )}

        {activeTab === 'documents' && (
          <View style={styles.tabStack}>
            <DocumentShowcase
              documents={documentsList}
              isVisitorView={isVisitorPreview}
              canShareSummary
              onUploadDocument={handlePickDocument}
              onSelectDocument={(cat, doc) => {
                Alert.alert(
                  cat?.label || 'Document',
                  `${doc?.fileName || ''} · Status: ${doc?.status || 'pending'}`
                );
              }}
              onRequestAccess={() => {
                Alert.alert(strings.requestAccessTitle, strings.requestAccessMsg);
              }}
              onShareSummary={handleShareSummaryPress}
              isDark={isDark}
              themeColors={palette}
              appLanguage={appLanguage}
              fontScale={scale}
            />
          </View>
        )}

        {activeTab === 'activity' && (
          <View style={styles.tabStack}>
            <ActivityStats
              stats={statsData}
              responsePerformance={mergedProfile?.responsePerformance || null}
              isDark={isDark}
              themeColors={palette}
              appLanguage={appLanguage}
              fontScale={scale}
            />
            <ReviewsSection
              ratingSummary={ratingData}
              reviews={reviewsList}
              isDark={isDark}
              themeColors={palette}
              appLanguage={appLanguage}
              fontScale={scale}
            />
          </View>
        )}

        {activeTab === 'more' && (
          <View style={styles.tabStack}>
            <View
              style={[
                styles.moreCard,
                { backgroundColor: palette.card, borderColor: palette.border },
              ]}
            >
              <Text style={[styles.moreTitle, { color: palette.text, fontSize: fs(14.5) }]}>
                {strings.moreTitle}
              </Text>
              <Text style={[styles.moreSub, { color: palette.subtext, fontSize: fs(12) }]}>
                {strings.moreSub}
              </Text>
              <Text style={[styles.moreNote, { color: palette.accent, fontSize: fs(11.5) }]}>
                {strings.visibilityNote}
              </Text>
            </View>

            <ReviewsSection
              ratingSummary={ratingData}
              reviews={reviewsList}
              isDark={isDark}
              themeColors={palette}
              appLanguage={appLanguage}
              fontScale={scale}
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnTxt: {
    fontWeight: '800',
  },
  headerCenter: {
    flex: 1,
  },
  headerTitle: {
    fontWeight: '900',
  },
  headerSub: {
    fontWeight: '600',
    marginTop: 1,
  },
  headerActionBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerActionTxt: {
    fontWeight: '900',
  },
  headerSpacer: {
    width: 36,
  },
  previewBanner: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderBottomWidth: 1,
  },
  previewBannerTxt: {
    fontWeight: '800',
    textAlign: 'center',
  },
  scrollContent: {
    padding: 14,
    gap: 12,
    paddingBottom: 32,
  },
  tabStack: {
    gap: 12,
  },
  moreCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 6,
  },
  moreTitle: {
    fontWeight: '800',
  },
  moreSub: {
    fontWeight: '500',
  },
  moreNote: {
    fontWeight: '700',
    marginTop: 2,
  },
});
