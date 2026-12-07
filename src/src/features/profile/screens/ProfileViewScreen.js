/**
 * Trade SETUU — Profile & Business View Screen (Phase 1: Exact Reference Single-Scroll)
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
  Modal,
  Share,
  Alert,
} from 'react-native';
import {
  PROFILE_IDENTITY_MODES,
  createNormalizedProfile,
} from '../data/profileSchema';
import {
  VerificationInlineTicks,
  deriveBadgeStates,
} from '../components/ProfileBadges';
import StorefrontPreview from '../components/StorefrontPreview';
import DocumentShowcase from '../components/DocumentShowcase';

const DEFAULT_COVER_IMAGE =
  'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1000&q=80';

const DEFAULT_STORE_BANNER =
  'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=900&q=75';

const PRODUCT_CATEGORIES = [
  {
    id: 'cat_rice',
    en: 'Rice',
    hi: 'चावल',
    img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=400&q=75',
  },
  {
    id: 'cat_maize',
    en: 'Maize',
    hi: 'मक्का',
    img: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=400&q=75',
  },
  {
    id: 'cat_turmeric',
    en: 'Turmeric',
    hi: 'हल्दी',
    img: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=400&q=75',
  },
  {
    id: 'cat_spices',
    en: 'Spices',
    hi: 'मसाले',
    img: 'https://images.unsplash.com/photo-1532336414038-cf19250c5757?auto=format&fit=crop&w=400&q=75',
  },
];

const FEATURED_PRODUCTS = [
  {
    id: 'fp_rice',
    name: 'Basmati Rice 1121',
    sub: 'Premium Grade | Export Quality',
    spec: 'Moisture <12.5% · Broken <1% · Sortex Clean',
    img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=75',
  },
  {
    id: 'fp_turmeric',
    name: 'Turmeric (Whole & Powder)',
    sub: 'High Curcumin | Food Grade',
    spec: 'Curcumin 3.5%–5.2% · Moisture <10%',
    img: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=75',
  },
];

const TRUST_PILLS = [
  { id: 'qa', icon: '🛡', en: 'Quality Assured', hi: 'क्वालिटी सुनिश्चित', tone: '#F59E0B' },
  { id: 'er', icon: '🚢', en: 'Export Ready', hi: 'एक्सपोर्ट रेडी', tone: '#38BDF8' },
  { id: 'bs', icon: '📦', en: 'Bulk Supply', hi: 'बल्क सप्लाई', tone: '#F59E0B' },
  { id: 'gd', icon: '🌐', en: 'Global Delivery', hi: 'ग्लोबल डिलीवरी', tone: '#1AB3A6' },
];

const VAULT_CATEGORIES = [
  { id: 'v_iec', code: 'IEC', title: 'Importer Exporter Code (DGFT)', status: 'Verified', tone: '#10B981' },
  { id: 'v_gst', code: 'GST', title: 'GST Registration Certificate', status: 'Verified', tone: '#10B981' },
  { id: 'v_msme', code: 'MSME', title: 'Udyam / MSME Registration', status: 'Uploaded', tone: '#38BDF8' },
  { id: 'v_apeda', code: 'APEDA', title: 'APEDA / RCMC Trade License', status: 'Pending Verification', tone: '#F59E0B' },
  { id: 'v_prof', code: 'PDF', title: 'Company Profile & Capability Deck', status: 'Uploaded', tone: '#38BDF8' },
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
  onRenderHeader,
  onBack,
  onEditProfile,
  onProfileChange,
  onShareStore,
  onExportCatalogPdf,
  onExportTwoPageProfilePdf,
  onOpenSearch,
  onOpenNotifications,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const isHi = appLanguage === 'हिन्दी';

  const [isVisitorPreview, setIsVisitorPreview] = useState(false);
  const [editPenVisible, setEditPenVisible] = useState(!isSaved);
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [likedProducts, setLikedProducts] = useState({});

  // Full-screen modals for Storefront & Document Vault (Single-Scroll Drill-Down)
  const [fullStoreOpen, setFullStoreOpen] = useState(false);
  const [fullVaultOpen, setFullVaultOpen] = useState(false);

  // Media overrides from pickers
  const [coverUri, setCoverUri] = useState(null);
  const [photoUri, setPhotoUri] = useState(null);
  const [logoUri, setLogoUri] = useState(null);
  const [uploadedVaultDocs, setUploadedVaultDocs] = useState([]);

  useEffect(() => {
    if (isSaved) setEditPenVisible(false);
  }, [isSaved]);

  const canShowEditControls =
    isOwnProfile !== false && !isVisitorPreview && editPenVisible;

  const baseNormalized = useMemo(
    () => createNormalizedProfile(rawProfile),
    [rawProfile]
  );

  const normalized = useMemo(
    () => ({
      ...baseNormalized,
      personal: {
        ...(baseNormalized.personal || {}),
        ...(photoUri ? { photoUrl: photoUri } : {}),
      },
      business: {
        ...(baseNormalized.business || {}),
        ...(coverUri ? { coverImageUrl: coverUri } : {}),
        ...(logoUri ? { logoUrl: logoUri } : {}),
      },
    }),
    [baseNormalized, photoUri, coverUri, logoUri]
  );

  // Existing Trade SETUU Deep Charcoal / Midnight Navy + Teal + Soft Amber Tokens
  const palette = useMemo(() => {
    const base = isDark
      ? {
          bg: '#061019',
          card: '#0C1A26',
          surface: '#112434',
          border: '#1D3B50',
          divider: '#152E40',
          text: '#F2F7FB',
          subtext: '#95AEC0',
          teal: '#1AB3A6',
          tealSoft: 'rgba(26, 179, 166, 0.16)',
          cyan: '#29B6F6',
          amber: '#F5B041',
          amberSoft: 'rgba(245, 176, 65, 0.16)',
          green: '#10B981',
          greenSoft: 'rgba(16, 185, 129, 0.16)',
        }
      : {
          bg: '#E8EDF2',
          card: '#F6F8FA',
          surface: '#DCE3EA',
          border: '#C2CDD8',
          divider: '#CFD8E1',
          text: '#10202E',
          subtext: '#4B5E70',
          teal: '#0F8A80',
          tealSoft: 'rgba(15, 138, 128, 0.14)',
          cyan: '#0284C7',
          amber: '#C47D18',
          amberSoft: 'rgba(196, 125, 24, 0.14)',
          green: '#059669',
          greenSoft: 'rgba(5, 150, 105, 0.14)',
        };

    if (!themeColors) return base;
    return {
      ...base,
      bg: themeColors.bg || base.bg,
      card: themeColors.card || base.card,
      surface: themeColors.pill || themeColors.surface || base.surface,
      border: themeColors.border || base.border,
      text: themeColors.text || base.text,
      subtext: themeColors.sub || themeColors.subtext || base.subtext,
      teal: themeColors.accent || themeColors.teal || base.teal,
      amber: themeColors.gold || themeColors.amber || base.amber,
    };
  }, [isDark, themeColors]);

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
        .replace(/^-|-$/g, '') || 'uaexim'
    );
  }, [storefront.slug, displayCompanyName]);

  const storeUrl = `https://tradesetuu.com/store/${storeSlug}`;

  const productsList = useMemo(() => {
    if (Array.isArray(rawProducts) && rawProducts.length > 0) return rawProducts;
    return Array.isArray(normalized.products) ? normalized.products : [];
  }, [rawProducts, normalized.products]);

  const documentsList = useMemo(() => {
    const baseDocs =
      Array.isArray(rawDocuments) && rawDocuments.length > 0
        ? rawDocuments
        : Array.isArray(normalized.documents)
        ? normalized.documents
        : [];
    return [...uploadedVaultDocs, ...baseDocs];
  }, [rawDocuments, normalized.documents, uploadedVaultDocs]);

  const reviewsList = useMemo(() => {
    if (Array.isArray(rawReviews) && rawReviews.length > 0) return rawReviews;
    return Array.isArray(normalized.reviews) ? normalized.reviews : [];
  }, [rawReviews, normalized.reviews]);

  const triggerEdit = useCallback(() => {
    if (!canShowEditControls) return;
    if (typeof onEditProfile === 'function') {
      onEditProfile(normalized);
    }
  }, [canShowEditControls, onEditProfile, normalized]);

  const syncProfile = useCallback(
    (patch) => {
      if (typeof onProfileChange === 'function') {
        onProfileChange({ ...normalized, ...patch });
      }
    },
    [onProfileChange, normalized]
  );

  const handleShare = useCallback(
    async (customMsg, customUrl) => {
      const targetUrl = customUrl || storeUrl;
      if (typeof onShareStore === 'function') {
        onShareStore(targetUrl);
      }
      try {
        await Share.share({
          message: customMsg || `${displayCompanyName} — ${targetUrl}`,
          url: targetUrl,
        });
      } catch (_e) {}
    },
    [onShareStore, displayCompanyName, storeUrl]
  );

  const pickMedia = useCallback(
    async (target = 'photo') => {
      try {
        if (target === 'document') {
          const DocPicker = await import('expo-document-picker');
          const res = await DocPicker.getDocumentAsync({
            type: '*/*',
            copyToCacheDirectory: true,
          });
          const asset = res?.assets?.[0] || (!res?.canceled && res?.uri ? res : null);
          if (asset?.uri) {
            const nextDoc = {
              id: `vdoc_${Date.now()}`,
              title: asset.name || 'Trade_Document.pdf',
              status: 'uploaded',
              uri: asset.uri,
            };
            setUploadedVaultDocs((prev) => [nextDoc, ...prev]);
            Alert.alert(isHi ? 'दस्तावेज़ अपलोड हुआ' : 'Document Uploaded', nextDoc.title);
          }
          return;
        }

        const ImgPicker = await import('expo-image-picker');
        const perm = await ImgPicker.requestMediaLibraryPermissionsAsync();
        if (!perm?.granted) {
          Alert.alert(
            isHi ? 'गैलरी अनुमति' : 'Gallery Permission',
            isHi ? 'इमेज चुनने के लिए परमिशन दें।' : 'Please allow gallery permission.'
          );
          return;
        }

        const res = await ImgPicker.launchImageLibraryAsync({
          mediaTypes: ImgPicker.MediaTypeOptions?.Images || ['images'],
          allowsEditing: true,
          aspect: target === 'cover' ? [16, 9] : [1, 1],
          quality: 0.85,
        });

        const uri = res?.assets?.[0]?.uri;
        if (uri) {
          if (target === 'cover') {
            setCoverUri(uri);
            syncProfile({ business: { ...business, coverImageUrl: uri } });
          } else if (target === 'logo') {
            setLogoUri(uri);
            syncProfile({ business: { ...business, logoUrl: uri } });
          } else {
            setPhotoUri(uri);
            syncProfile({ personal: { ...personal, photoUrl: uri } });
          }
        }
      } catch (_e) {
        Alert.alert(
          isHi ? 'मीडिया पिकर' : 'Media Picker',
          isHi ? 'इस बिल्ड में पिकर उपलब्ध नहीं है।' : 'Picker module is not linked in this build.'
        );
      }
    },
    [isHi, syncProfile, business, personal]
  );

  const toggleLike = useCallback((id) => {
    setLikedProducts((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  // Backend-driven stats (with safe fallback)
  const statConnections = normalized.activityStats?.connectionsCount ?? 124;
  const statProducts =
    productsList.length > 0
      ? productsList.length
      : normalized.activityStats?.productsCount ?? 48;
  const statPosts = normalized.activityStats?.postsCount ?? 36;
  const statResponseRate = normalized.responsePerformance?.responseRate || '98%';

  const aboutDescription =
    business.description ||
    `${displayCompanyName} is a globally connected import–export company dealing in Agro Commodities, Food Products and Industrial Raw Materials, with a focus on quality, compliance and long-term business partnerships.`;

  const locationDisplay =
    [business.city, business.state, business.country].filter(Boolean).join(', ') ||
    'Raipur, Chhattisgarh, India';

  const profileStrength = useMemo(() => {
    if (typeof normalized.profileStrength === 'number') {
      return Math.min(100, Math.max(0, normalized.profileStrength));
    }
    let score = 45;
    if (personal.fullName) score += 10;
    if (business.companyName) score += 10;
    if (business.description) score += 10;
    if (business.iecCode || business.gstNumber) score += 10;
    return Math.min(85, score);
  }, [normalized.profileStrength, personal.fullName, business]);

  const renderAppHeader = () => {
    if (typeof onRenderHeader === 'function') {
      return onRenderHeader({
        title: isHi ? 'प्रोफ़ाइल और बिज़नेस' : 'Profile & Business',
        onBack,
        onOpenSearch,
        onShare: () => handleShare(),
        onOpenNotifications,
        isDark,
        palette,
        fontScale: scale,
      });
    }

    return (
      <View
        style={[
          styles.topBar,
          { backgroundColor: palette.bg, borderBottomColor: palette.border },
        ]}
      >
        <TouchableOpacity onPress={() => onBack?.()} style={styles.topIconBtn}>
          <Text style={{ color: palette.text, fontSize: fs(20), fontWeight: '800' }}>←</Text>
        </TouchableOpacity>

        <View
          style={[
            styles.tsLogoHex,
            { backgroundColor: palette.tealSoft, borderColor: palette.teal },
          ]}
        >
          <Text style={{ color: palette.teal, fontSize: fs(11.5), fontWeight: '900' }}>TS</Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={{ color: palette.text, fontSize: fs(15), fontWeight: '900' }} numberOfLines={1}>
            Trade SETUU®
          </Text>
          <Text style={{ color: palette.subtext, fontSize: fs(10.5), fontWeight: '600' }} numberOfLines={1}>
            {isHi ? 'ग्लोबल ट्रेड कनेक्ट' : 'Global Trade Connect'}
          </Text>
        </View>

        <TouchableOpacity onPress={() => onOpenSearch?.()} style={styles.topIconBtn}>
          <Text style={{ fontSize: fs(16.5), color: palette.text }}>🔍</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleShare()} style={styles.topIconBtn}>
          <Text style={{ fontSize: fs(16.5), color: palette.text }}>⇄</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onOpenNotifications?.()} style={styles.topIconBtn}>
          <Text style={{ fontSize: fs(16.5), color: palette.text }}>🔔</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.bg }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={palette.bg}
      />

      {renderAppHeader()}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Screen Title */}
        <View style={styles.titleRow}>
          <Text style={{ color: palette.text, fontSize: fs(19.5), fontWeight: '900' }}>
            {isHi ? 'प्रोफ़ाइल और बिज़नेस' : 'Profile & Business'}
          </Text>
        </View>

        {/* 2. Profile Header — Cover Banner */}
        <View
          style={[
            styles.coverContainer,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <Image
            source={{ uri: business.coverImageUrl || DEFAULT_COVER_IMAGE }}
            style={styles.coverImage}
            resizeMode="cover"
          />
          <View style={styles.coverOverlay}>
            <View style={styles.coverTaglineBox}>
              <Text style={[styles.coverTaglineMain, { fontSize: fs(16.5) }]}>
                {business.tagline || 'Global Trade'}
              </Text>
              <Text style={[styles.coverTaglineSub, { fontSize: fs(16.5) }]}>
                {business.tagline ? '' : 'Simplified'}
              </Text>
            </View>
          </View>

          {canShowEditControls ? (
            <TouchableOpacity
              onPress={() => pickMedia('cover')}
              activeOpacity={0.85}
              style={[
                styles.changeCoverBtn,
                { backgroundColor: 'rgba(6, 16, 25, 0.86)', borderColor: palette.border },
              ]}
            >
              <Text style={{ color: '#F2F7FB', fontSize: fs(11.5), fontWeight: '700' }}>
                {`📷 ${isHi ? 'कवर बदलें' : 'Change Cover'}`}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Overlapping Circular Portrait + Separate Square Company Logo Card + 3 Status Badges */}
        <View style={styles.identityClusterRow}>
          <View style={styles.leftAvatars}>
            {/* Personal Circular Photo with Ring & Camera */}
            <View
              style={[
                styles.portraitRing,
                {
                  borderColor: hasGoldRing || true ? palette.amber : palette.teal,
                  backgroundColor: palette.card,
                },
              ]}
            >
              <Text style={[styles.crownGlyph, { color: palette.amber, fontSize: fs(16) }]}>
                ♛
              </Text>
              {showPortrait ? (
                <Image
                  source={{ uri: personal.photoUrl }}
                  style={styles.portraitImg}
                  resizeMode="cover"
                />
              ) : (
                <View style={[styles.initialsCircle, { backgroundColor: palette.surface }]}>
                  <Text style={{ color: palette.teal, fontSize: fs(23), fontWeight: '900' }}>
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
                  onPress={() => pickMedia('photo')}
                  style={[
                    styles.photoEditDot,
                    { backgroundColor: palette.card, borderColor: palette.border },
                  ]}
                >
                  <Text style={{ fontSize: fs(11), color: palette.text }}>📷</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {/* Separate Company Logo Square/Rounded Card */}
            <View
              style={[
                styles.companyLogoCard,
                { backgroundColor: '#F8FAFC', borderColor: palette.border },
              ]}
            >
              {business.logoUrl ? (
                <Image
                  source={{ uri: business.logoUrl }}
                  style={styles.companyLogoImg}
                  resizeMode="cover"
                />
              ) : (
                <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: fs(18) }}>🌐</Text>
                  <Text
                    style={{
                      color: '#0F2942',
                      fontSize: fs(11),
                      fontWeight: '900',
                      marginTop: 2,
                    }}
                    numberOfLines={1}
                  >
                    {String(displayCompanyName || 'UA EXIM')
                      .split(' ')
                      .slice(0, 2)
                      .join(' ')}
                  </Text>
                  <Text
                    style={{
                      color: '#475569',
                      fontSize: fs(7.5),
                      fontWeight: '700',
                    }}
                    numberOfLines={1}
                  >
                    OVERSEAS
                  </Text>
                </View>
              )}

              {canShowEditControls ? (
                <TouchableOpacity
                  onPress={() => pickMedia('logo')}
                  style={[
                    styles.logoEditDot,
                    { backgroundColor: palette.card, borderColor: palette.border },
                  ]}
                >
                  <Text style={{ fontSize: fs(9.5), color: palette.text }}>✎</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>

          {/* Right-Aligned Status Badges */}
          <View style={styles.rightBadgesCol}>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: palette.card, borderColor: palette.amber },
              ]}
            >
              <Text style={{ fontSize: fs(11), color: palette.amber }}>♛</Text>
              <Text
                style={{ color: palette.amber, fontSize: fs(10.5), fontWeight: '800' }}
                numberOfLines={1}
              >
                {isHi ? 'प्रीमियम सब्सक्राइबर' : 'Premium Subscriber'}
              </Text>
            </View>

            <View
              style={[
                styles.statusBadge,
                { backgroundColor: palette.card, borderColor: palette.green },
              ]}
            >
              <Text style={{ fontSize: fs(11), color: palette.green }}>⚡</Text>
              <Text
                style={{ color: palette.green, fontSize: fs(10.5), fontWeight: '800' }}
                numberOfLines={1}
              >
                {isHi ? 'फ़ास्ट रिस्पॉन्डर' : 'Fast Responder'}
              </Text>
            </View>

            <View
              style={[
                styles.statusBadge,
                { backgroundColor: palette.card, borderColor: palette.amber },
              ]}
            >
              <Text style={{ fontSize: fs(11), color: palette.amber }}>🛡</Text>
              <Text
                style={{ color: palette.text, fontSize: fs(10.5), fontWeight: '800' }}
                numberOfLines={1}
              >
                {isHi ? 'वेरिफ़ाइड (बेसिक)' : 'Verified (Basic)'}
              </Text>
            </View>
          </View>
        </View>

        {/* Name, Designation, Company Name (Soft Amber), Business Category & Location */}
        <View style={styles.identityMeta}>
          <View style={styles.nameInline}>
            <Text style={{ color: palette.text, fontSize: fs(21), fontWeight: '900' }} numberOfLines={1}>
              {displayPersonName}
            </Text>
            <VerificationInlineTicks
              verification={normalized.verification}
              subscription={normalized.subscription}
              fontScale={scale}
            />
            <View style={[styles.verifiedTick, { backgroundColor: palette.cyan }]}>
              <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '900' }}>✓</Text>
            </View>
          </View>

          <Text style={{ color: palette.subtext, fontSize: fs(13), fontWeight: '600' }}>
            {personal.designation || (isHi ? 'एक्सपोर्टर और ट्रेडर' : 'Exporter & Trader')}
          </Text>

          <Text style={{ color: palette.amber, fontSize: fs(16), fontWeight: '800', marginTop: 2 }}>
            {displayCompanyName}
          </Text>

          <Text style={{ color: palette.subtext, fontSize: fs(12.5), fontWeight: '600' }}>
            {`⇄ ${business.businessType || 'Importer • Exporter • Merchant Trader'}`}
          </Text>

          <Text style={{ color: palette.subtext, fontSize: fs(12.5), fontWeight: '600' }}>
            {`📍 ${locationDisplay}  🇮🇳`}
          </Text>
        </View>

        {/* 3. Three Horizontal Profile Action Buttons */}
        <View style={styles.actionsRow}>
          {canShowEditControls ? (
            <TouchableOpacity
              onPress={triggerEdit}
              activeOpacity={0.85}
              style={[styles.primaryTealBtn, { backgroundColor: palette.cyan }]}
            >
              <Text style={{ color: '#041018', fontSize: fs(12.5), fontWeight: '900' }} numberOfLines={1}>
                {`✎ ${isHi ? 'प्रोफ़ाइल एडिट' : 'Edit Profile'}`}
              </Text>
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            onPress={() => handleShare()}
            activeOpacity={0.85}
            style={[
              styles.outlinedActionBtn,
              { backgroundColor: palette.card, borderColor: palette.border },
            ]}
          >
            <Text style={{ color: palette.text, fontSize: fs(12.5), fontWeight: '800' }} numberOfLines={1}>
              {`⇄ ${isHi ? 'शेयर' : 'Share Profile'}`}
            </Text>
          </TouchableOpacity>

          {isOwnProfile !== false ? (
            <TouchableOpacity
              onPress={() => setIsVisitorPreview((v) => !v)}
              activeOpacity={0.85}
              style={[
                styles.outlinedActionBtn,
                {
                  backgroundColor: isVisitorPreview ? palette.amberSoft : palette.card,
                  borderColor: isVisitorPreview ? palette.amber : palette.border,
                },
              ]}
            >
              <Text
                style={{
                  color: isVisitorPreview ? palette.amber : palette.text,
                  fontSize: fs(12.5),
                  fontWeight: '800',
                }}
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

        {/* 4. Business Statistics (4 Equal Columns) */}
        <View
          style={[
            styles.statsCard,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          {[
            { icon: '👥', val: statConnections, label: isHi ? 'कनेक्शन' : 'Connections' },
            { icon: '📦', val: statProducts, label: isHi ? 'प्रोडक्ट्स' : 'Products' },
            { icon: '▤', val: statPosts, label: isHi ? 'पोस्ट्स' : 'Posts' },
            { icon: '⚡', val: statResponseRate, label: isHi ? 'रिस्पॉन्स रेट' : 'Response Rate' },
          ].map((st, idx) => (
            <View
              key={st.label}
              style={[
                styles.statCol,
                idx < 3 && { borderRightWidth: 1, borderRightColor: palette.divider },
              ]}
            >
              <Text style={{ fontSize: fs(15), color: palette.subtext }}>{st.icon}</Text>
              <Text style={{ color: palette.text, fontSize: fs(16.5), fontWeight: '900' }}>
                {st.val}
              </Text>
              <Text
                style={{ color: palette.subtext, fontSize: fs(10.5), fontWeight: '600' }}
                numberOfLines={1}
              >
                {st.label}
              </Text>
            </View>
          ))}
        </View>

        {/* 5. About the Company Card */}
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <Text style={{ color: palette.amber, fontSize: fs(15.5), fontWeight: '800' }}>
            {`🏢 ${isHi ? 'कंपनी का परिचय' : 'About the Company'}`}
          </Text>
          <View style={styles.aboutRow}>
            <View style={{ flex: 1 }}>
              <Text
                numberOfLines={aboutExpanded ? undefined : 4}
                style={{
                  color: palette.subtext,
                  fontSize: fs(12.5),
                  lineHeight: Math.round(fs(12.5) * 1.48),
                }}
              >
                {aboutDescription}{' '}
                <Text
                  onPress={() => setAboutExpanded((e) => !e)}
                  style={{ color: palette.cyan, fontWeight: '700' }}
                >
                  {aboutExpanded ? (isHi ? 'कम पढ़ें' : 'Show Less') : isHi ? 'और पढ़ें' : 'Read More'}
                </Text>
              </Text>
            </View>
            <View
              style={[
                styles.aboutThumb,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <Image
                source={{ uri: DEFAULT_COVER_IMAGE }}
                style={{ width: '100%', height: '100%' }}
                resizeMode="cover"
              />
            </View>
          </View>
        </View>

        {/* 6. Business at a Glance + Circular Profile Strength Indicator */}
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <Text style={{ color: palette.amber, fontSize: fs(15.5), fontWeight: '800', marginBottom: 4 }}>
            {`💼 ${isHi ? 'बिज़नेस एक नज़र में' : 'Business at a Glance'}`}
          </Text>

          <View style={styles.glanceRow}>
            <View style={{ flex: 1 }}>
              {[
                {
                  k: isHi ? 'बिज़नेस प्रकार' : 'Business Type',
                  v: business.businessType || (isHi ? 'विवरण जोड़ें' : 'Add Details'),
                },
                {
                  k: isHi ? 'स्थापना वर्ष' : 'Established',
                  v: business.establishedYear ? String(business.establishedYear) : (isHi ? 'उपलब्ध नहीं' : 'Not Provided'),
                },
                {
                  k: isHi ? 'टीम साइज़' : 'Team Size',
                  v: business.teamSize || (isHi ? 'उपलब्ध नहीं' : 'Not Provided'),
                },
                {
                  k: isHi ? 'टर्नओवर' : 'Annual Turnover',
                  v: business.annualTurnover || (isHi ? 'उपलब्ध नहीं' : 'Not Provided'),
                },
                {
                  k: 'IEC Code',
                  v: business.iecCode || (isHi ? 'विवरण जोड़ें' : 'Add Details'),
                },
                {
                  k: 'GST No.',
                  v: business.gstNumber || (isHi ? 'विवरण जोड़ें' : 'Add Details'),
                },
              ].map((row, idx, arr) => (
                <View
                  key={row.k}
                  style={[
                    styles.glanceLine,
                    idx < arr.length - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: palette.divider,
                    },
                  ]}
                >
                  <Text style={{ color: palette.subtext, fontSize: fs(11.5), fontWeight: '600' }}>
                    {row.k}
                  </Text>
                  <Text
                    style={{ color: palette.text, fontSize: fs(12), fontWeight: '800' }}
                    numberOfLines={1}
                  >
                    {row.v}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.strengthCol}>
              <View
                style={[
                  styles.strengthCircle,
                  { borderColor: palette.green, backgroundColor: palette.surface },
                ]}
              >
                <Text
                  style={{
                    color: palette.subtext,
                    fontSize: fs(10),
                    fontWeight: '700',
                    textAlign: 'center',
                  }}
                >
                  {isHi ? 'प्रोफ़ाइल\nस्ट्रेंथ' : 'Profile\nStrength'}
                </Text>
                <Text
                  style={{
                    color: palette.text,
                    fontSize: fs(18),
                    fontWeight: '900',
                    marginTop: 2,
                  }}
                >
                  {`${profileStrength}%`}
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => {
                  if (canShowEditControls) triggerEdit();
                  else setFullStoreOpen(true);
                }}
                style={[
                  styles.improvePill,
                  { backgroundColor: palette.surface, borderColor: palette.teal },
                ]}
              >
                <Text style={{ color: palette.teal, fontSize: fs(11.5), fontWeight: '800' }}>
                  {`↑ ${isHi ? 'सुधारें' : 'Improve'}`}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* 7. Storefront Preview Card (Visually Rich Single-Scroll Card) */}
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.text, fontSize: fs(16), fontWeight: '900' }}>
                {`🏪 ${isHi ? 'हमारा स्टोरफ़्रंट' : 'Our Storefront'}`}
              </Text>
              <Text style={{ color: palette.subtext, fontSize: fs(11.5), marginTop: 2 }}>
                {isHi
                  ? 'हमारे प्रोडक्ट्स • हमारी क्षमताएँ • ग्लोबल बायर्स के लिए'
                  : 'Our Products • Our Capabilities • For Global Buyers'}
              </Text>
            </View>
            <TouchableOpacity onPress={() => setFullStoreOpen(true)}>
              <Text style={{ color: palette.amber, fontSize: fs(17), fontWeight: '800' }}>↗</Text>
            </TouchableOpacity>
          </View>

          {/* Storefront Cover Banner */}
          <TouchableOpacity
            onPress={() => setFullStoreOpen(true)}
            activeOpacity={0.9}
            style={[styles.storeBannerCard, { borderColor: palette.border }]}
          >
            <Image
              source={{ uri: DEFAULT_STORE_BANNER }}
              style={styles.storeBannerImg}
              resizeMode="cover"
            />
            <View style={styles.storeBannerOverlay}>
              <Text style={{ color: '#FFFFFF', fontSize: fs(14), fontWeight: '900' }}>
                {isHi ? 'एग्रो कमोडिटीज़' : 'Agro Commodities'}
              </Text>
              <Text style={{ color: '#F2F7FB', fontSize: fs(13), fontWeight: '800' }}>
                {isHi ? 'फ़ूड प्रोडक्ट्स' : 'Food Products'}
              </Text>
              <Text style={{ color: palette.amber, fontSize: fs(12), fontWeight: '800' }}>
                {isHi ? 'इंडस्ट्रियल रॉ मटेरियल' : 'Industrial Raw Materials'}
              </Text>
            </View>
          </TouchableOpacity>

          {/* Trust Pills */}
          <View style={styles.trustGrid}>
            {TRUST_PILLS.map((tp) => (
              <View
                key={tp.id}
                style={[
                  styles.trustPill,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <Text style={{ fontSize: fs(13), color: tp.tone }}>{tp.icon}</Text>
                <Text
                  style={{ color: palette.text, fontSize: fs(11), fontWeight: '700', flex: 1 }}
                  numberOfLines={1}
                >
                  {isHi ? tp.hi : tp.en}
                </Text>
              </View>
            ))}
          </View>

          {/* Product Categories Preview */}
          <View style={[styles.rowBetween, { marginTop: 4 }]}>
            <Text style={{ color: palette.text, fontSize: fs(14), fontWeight: '800' }}>
              {`▤ ${isHi ? 'प्रोडक्ट कैटेगरीज़' : 'Product Categories'}`}
            </Text>
            <TouchableOpacity onPress={() => setFullStoreOpen(true)}>
              <Text style={{ color: palette.cyan, fontSize: fs(12), fontWeight: '700' }}>
                {isHi ? 'सभी देखें →' : 'View All →'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.catGrid}>
            {PRODUCT_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                onPress={() => setFullStoreOpen(true)}
                style={[
                  styles.catTile,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <Image source={{ uri: cat.img }} style={styles.catTileImg} resizeMode="cover" />
                <Text
                  style={{ color: palette.text, fontSize: fs(11), fontWeight: '800', marginTop: 4 }}
                  numberOfLines={1}
                >
                  {isHi ? cat.hi : cat.en}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Featured Products Preview */}
          <View style={[styles.rowBetween, { marginTop: 4 }]}>
            <Text style={{ color: palette.text, fontSize: fs(14), fontWeight: '800' }}>
              {`🔖 ${isHi ? 'फ़ीचर्ड प्रोडक्ट्स' : 'Featured Products'}`}
            </Text>
            <TouchableOpacity onPress={() => setFullStoreOpen(true)}>
              <Text style={{ color: palette.cyan, fontSize: fs(12), fontWeight: '700' }}>
                {isHi ? 'सभी देखें →' : 'View All →'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.featuredRow}>
            {FEATURED_PRODUCTS.map((fp) => {
              const liked = Boolean(likedProducts[fp.id]);
              return (
                <TouchableOpacity
                  key={fp.id}
                  onPress={() => setFullStoreOpen(true)}
                  activeOpacity={0.9}
                  style={[
                    styles.featuredCard,
                    { backgroundColor: palette.surface, borderColor: palette.border },
                  ]}
                >
                  <View style={styles.featuredImgBox}>
                    <Image source={{ uri: fp.img }} style={styles.featuredImg} resizeMode="cover" />
                    <TouchableOpacity
                      onPress={() => toggleLike(fp.id)}
                      style={styles.heartIconBtn}
                    >
                      <Text style={{ fontSize: fs(14), color: liked ? '#F87171' : '#FFFFFF' }}>
                        {liked ? '♥' : '♡'}
                      </Text>
                    </TouchableOpacity>
                  </View>
                  <Text
                    style={{ color: palette.text, fontSize: fs(12.5), fontWeight: '800', marginTop: 6 }}
                    numberOfLines={1}
                  >
                    {fp.name}
                  </Text>
                  <Text style={{ color: palette.subtext, fontSize: fs(10.5) }} numberOfLines={1}>
                    {fp.sub}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Store Details Preview */}
          <View
            style={[
              styles.storeDetailsBox,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            {[
              { k: isHi ? 'स्टोर URL' : 'Store URL', v: storeUrl.replace(/^https?:\/\//, ''), link: true },
              {
                k: isHi ? 'एक्सपोर्ट मार्केट्स' : 'Export Markets',
                v: business.exportMarkets || (isHi ? 'विवरण जोड़ें' : 'Add Details'),
              },
              {
                k: isHi ? 'सप्लाई क्षमता' : 'Supply Capacity',
                v: business.supplyCapacity || (isHi ? 'विवरण जोड़ें' : 'Add Details'),
              },
              {
                k: 'MOQ',
                v: business.moqSummary || (isHi ? 'विवरण जोड़ें' : 'Add Details'),
              },
            ].map((row, idx, arr) => (
              <View
                key={row.k}
                style={[
                  styles.storeDetailLine,
                  idx < arr.length - 1 && { borderBottomWidth: 1, borderBottomColor: palette.divider },
                ]}
              >
                <Text style={{ color: palette.subtext, fontSize: fs(11.5) }}>{row.k}</Text>
                <Text
                  style={{
                    color: row.link ? palette.cyan : palette.text,
                    fontSize: fs(11.5),
                    fontWeight: '700',
                  }}
                  numberOfLines={1}
                >
                  {row.v}
                </Text>
              </View>
            ))}
          </View>

          {/* Storefront Bottom Actions: Share Store, Create Company Profile PDF, View Full Storefront */}
          <View style={styles.storeCtaStack}>
            <View style={styles.actionsRow}>
              <TouchableOpacity
                onPress={() => handleShare()}
                style={[
                  styles.outlinedActionBtn,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <Text style={{ color: palette.text, fontSize: fs(12), fontWeight: '800' }} numberOfLines={1}>
                  {`⇄ ${isHi ? 'स्टोर शेयर करें' : 'Share Store'}`}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() =>
                  onExportTwoPageProfilePdf
                    ? onExportTwoPageProfilePdf(normalized)
                    : handleShare(`${displayCompanyName} — Company Profile PDF: ${storeUrl}`)
                }
                style={[
                  styles.outlinedActionBtn,
                  { backgroundColor: palette.surface, borderColor: palette.amber },
                ]}
              >
                <Text style={{ color: palette.amber, fontSize: fs(12), fontWeight: '800' }} numberOfLines={1}>
                  {`📄 ${isHi ? 'प्रोफ़ाइल PDF' : 'Company Profile PDF'}`}
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={() => setFullStoreOpen(true)}
              style={[styles.primaryTealBtn, { backgroundColor: palette.cyan }]}
            >
              <Text style={{ color: '#041018', fontSize: fs(13), fontWeight: '900' }}>
                {`↗ ${isHi ? 'पूरा स्टोरफ़्रंट देखें' : 'View Full Storefront'}`}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 9. Document Vault Card (Tap to open Full-Screen Document Vault) */}
        <TouchableOpacity
          onPress={() => setFullVaultOpen(true)}
          activeOpacity={0.9}
          style={[
            styles.sectionCard,
            { backgroundColor: palette.card, borderColor: palette.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.amber, fontSize: fs(15.5), fontWeight: '800' }}>
                {`🗂 ${isHi ? 'डॉक्यूमेंट वॉल्ट' : 'Document Vault'}`}
              </Text>
              <Text style={{ color: palette.subtext, fontSize: fs(11.5), marginTop: 2 }}>
                {isHi
                  ? 'IEC, GST, MSME, APEDA व ट्रेड दस्तावेज़'
                  : 'IEC, GST, MSME, APEDA & Trade Compliance'}
              </Text>
            </View>
            <Text style={{ color: palette.cyan, fontSize: fs(12), fontWeight: '800' }}>
              {isHi ? 'वॉल्ट खोलें →' : 'Open Vault →'}
            </Text>
          </View>

          <View style={{ gap: 8, marginTop: 4 }}>
            {VAULT_CATEGORIES.slice(0, 3).map((doc, idx) => (
              <View
                key={doc.id}
                style={[
                  styles.vaultPeekRow,
                  {
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                    opacity: idx === 2 ? 0.65 : 1,
                  },
                ]}
              >
                <View style={[styles.docCodeBadge, { backgroundColor: palette.card, borderColor: palette.border }]}>
                  <Text style={{ color: palette.amber, fontSize: fs(10), fontWeight: '900' }}>
                    {doc.code}
                  </Text>
                </View>
                <Text
                  style={{ color: palette.text, fontSize: fs(12), fontWeight: '700', flex: 1 }}
                  numberOfLines={1}
                >
                  {doc.title}
                </Text>
                <Text style={{ color: doc.tone, fontSize: fs(10.5), fontWeight: '800' }}>
                  {doc.status}
                </Text>
              </View>
            ))}
          </View>
        </TouchableOpacity>

        {/* 10. Additional Profile Sections in Same Vertical Scroll */}
        {[
          {
            id: 'sec_products',
            icon: '📦',
            enTitle: 'Products & Catalogue',
            hiTitle: 'प्रोडक्ट्स और कैटलॉग',
            enSub: `${statProducts} active trade listings & export specifications`,
            hiSub: `${statProducts} सक्रिय ट्रेड लिस्टिंग्स और एक्सपोर्ट स्पेसिफ़िकेशन्स`,
            action: () => setFullStoreOpen(true),
          },
          {
            id: 'sec_activity',
            icon: '📊',
            enTitle: 'Business Activity',
            hiTitle: 'बिज़नेस एक्टिविटी',
            enSub: `${statConnections} connections · ${statPosts} posts · ${statResponseRate} response rate`,
            hiSub: `${statConnections} कनेक्शन · ${statPosts} पोस्ट्स · ${statResponseRate} रिस्पॉन्स रेट`,
            action: () => setFullStoreOpen(true),
          },
          {
            id: 'sec_reviews',
            icon: '★',
            enTitle: 'Reviews & Testimonials',
            hiTitle: 'रिव्यूज़ और टेस्टिमोनियल्स',
            enSub:
              reviewsList.length > 0
                ? `${reviewsList.length} verified buyer & partner reviews`
                : 'Verified buyer feedback & trade ratings',
            hiSub: 'वेरिफ़ाइड बायर फ़ीडबैक और ट्रेड रेटिंग्स',
            action: () => setFullStoreOpen(true),
          },
          {
            id: 'sec_branches',
            icon: '🏭',
            enTitle: 'Branches / Warehouses',
            hiTitle: 'शाखाएँ / वेयरहाउस',
            enSub: locationDisplay,
            hiSub: locationDisplay,
            action: triggerEdit,
          },
          {
            id: 'sec_links',
            icon: '🔗',
            enTitle: 'Business Links',
            hiTitle: 'बिज़नेस लिंक्स',
            enSub: storeUrl.replace(/^https?:\/\//, ''),
            hiSub: storeUrl.replace(/^https?:\/\//, ''),
            action: () => handleShare(),
          },
          {
            id: 'sec_privacy',
            icon: '🛡',
            enTitle: 'Profile Visibility & Privacy',
            hiTitle: 'प्रोफ़ाइल विज़िबिलिटी और प्राइवेसी',
            enSub: 'Private documents stay protected until approved',
            hiSub: 'प्राइवेट दस्तावेज़ अनुमति के बिना सुरक्षित रहते हैं',
            action: () => setFullVaultOpen(true),
          },
        ].map((sec) => (
          <TouchableOpacity
            key={sec.id}
            onPress={sec.action}
            activeOpacity={0.88}
            style={[
              styles.compactSectionCard,
              { backgroundColor: palette.card, borderColor: palette.border },
            ]}
          >
            <View style={[styles.secIconCircle, { backgroundColor: palette.surface, borderColor: palette.border }]}>
              <Text style={{ fontSize: fs(15) }}>{sec.icon}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: palette.text, fontSize: fs(13.5), fontWeight: '800' }}>
                {isHi ? sec.hiTitle : sec.enTitle}
              </Text>
              <Text style={{ color: palette.subtext, fontSize: fs(11.5), marginTop: 2 }} numberOfLines={1}>
                {isHi ? sec.hiSub : sec.enSub}
              </Text>
            </View>
            <Text style={{ color: palette.cyan, fontSize: fs(11.5), fontWeight: '800' }}>
              {isHi ? 'देखें →' : 'View →'}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* 8. Dedicated Full-Screen Storefront Page */}
      <Modal
        visible={fullStoreOpen}
        animationType="slide"
        onRequestClose={() => setFullStoreOpen(false)}
      >
        <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.bg }]}>
          <View style={[styles.topBar, { backgroundColor: palette.bg, borderBottomColor: palette.border }]}>
            <TouchableOpacity onPress={() => setFullStoreOpen(false)} style={styles.topIconBtn}>
              <Text style={{ color: palette.text, fontSize: fs(20), fontWeight: '800' }}>←</Text>
            </TouchableOpacity>
            <Text style={{ color: palette.text, fontSize: fs(16), fontWeight: '900', flex: 1 }} numberOfLines={1}>
              {`${displayCompanyName} — ${isHi ? 'स्टोरफ़्रंट' : 'Storefront'}`}
            </Text>
            <TouchableOpacity onPress={() => handleShare()} style={styles.topIconBtn}>
              <Text style={{ color: palette.amber, fontSize: fs(13), fontWeight: '800' }}>
                {isHi ? 'शेयर' : 'Share'}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={[styles.storeBannerCard, { borderColor: palette.border, height: 155 }]}>
              <Image source={{ uri: DEFAULT_STORE_BANNER }} style={styles.storeBannerImg} resizeMode="cover" />
              <View style={styles.storeBannerOverlay}>
                <Text style={{ color: '#FFFFFF', fontSize: fs(16), fontWeight: '900' }}>
                  {displayCompanyName}
                </Text>
                <Text style={{ color: palette.amber, fontSize: fs(12), fontWeight: '700' }}>
                  {locationDisplay}
                </Text>
              </View>
            </View>

            <View style={[styles.sectionCard, { backgroundColor: palette.card, borderColor: palette.border }]}>
              <Text style={{ color: palette.amber, fontSize: fs(14.5), fontWeight: '800' }}>
                {isHi ? 'कंपनी विवरण' : 'Business Description'}
              </Text>
              <Text style={{ color: palette.subtext, fontSize: fs(12.5), lineHeight: Math.round(fs(12.5) * 1.48) }}>
                {aboutDescription}
              </Text>
            </View>

            <View style={[styles.sectionCard, { backgroundColor: palette.card, borderColor: palette.border }]}>
              <Text style={{ color: palette.text, fontSize: fs(14.5), fontWeight: '800' }}>
                {isHi ? 'फ़ीचर्ड प्रोडक्ट्स व स्पेसिफ़िकेशन्स' : 'Featured Products & Specifications'}
              </Text>
              {FEATURED_PRODUCTS.map((fp) => (
                <View
                  key={fp.id}
                  style={[styles.fullProdRow, { backgroundColor: palette.surface, borderColor: palette.border }]}
                >
                  <Image source={{ uri: fp.img }} style={styles.fullProdImg} resizeMode="cover" />
                  <View style={{ flex: 1, gap: 3 }}>
                    <Text style={{ color: palette.text, fontSize: fs(13.5), fontWeight: '800' }}>
                      {fp.name}
                    </Text>
                    <Text style={{ color: palette.amber, fontSize: fs(11.5), fontWeight: '700' }}>
                      {fp.sub}
                    </Text>
                    <Text style={{ color: palette.subtext, fontSize: fs(11) }}>
                      {fp.spec}
                    </Text>
                  </View>
                </View>
              ))}
            </View>

            <StorefrontPreview
              profile={normalized}
              products={productsList}
              isBetaMode={isBetaMode}
              isDark={isDark}
              themeColors={palette}
              appLanguage={appLanguage}
              fontScale={scale}
              onShareWebStore={() => handleShare()}
              onExportCatalogPdf={onExportCatalogPdf}
              onExportTwoPageProfilePdf={onExportTwoPageProfilePdf}
            />

            <View style={styles.actionsRow}>
              <TouchableOpacity
                onPress={() => handleShare(`${isHi ? 'इन्क्वायरी' : 'Enquiry'} — ${displayCompanyName}: ${storeUrl}`)}
                style={[styles.primaryTealBtn, { backgroundColor: palette.cyan }]}
              >
                <Text style={{ color: '#041018', fontSize: fs(13), fontWeight: '900' }}>
                  {`✉ ${isHi ? 'इन्क्वायरी भेजें' : 'Send Enquiry'}`}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleShare()}
                style={[styles.outlinedActionBtn, { backgroundColor: palette.card, borderColor: palette.amber }]}
              >
                <Text style={{ color: palette.amber, fontSize: fs(13), fontWeight: '900' }}>
                  {`⇄ ${isHi ? 'स्टोर शेयर करें' : 'Share Store'}`}
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* 9. Dedicated Full-Screen Document Vault Page */}
      <Modal
        visible={fullVaultOpen}
        animationType="slide"
        onRequestClose={() => setFullVaultOpen(false)}
      >
        <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.bg }]}>
          <View style={[styles.topBar, { backgroundColor: palette.bg, borderBottomColor: palette.border }]}>
            <TouchableOpacity onPress={() => setFullVaultOpen(false)} style={styles.topIconBtn}>
              <Text style={{ color: palette.text, fontSize: fs(20), fontWeight: '800' }}>←</Text>
            </TouchableOpacity>
            <Text style={{ color: palette.text, fontSize: fs(16), fontWeight: '900', flex: 1 }}>
              {isHi ? 'डॉक्यूमेंट वॉल्ट' : 'Document Vault'}
            </Text>
            <TouchableOpacity onPress={() => pickMedia('document')} style={styles.topIconBtn}>
              <Text style={{ color: palette.amber, fontSize: fs(13), fontWeight: '800' }}>
                {`+ ${isHi ? 'अपलोड' : 'Upload'}`}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={[styles.sectionCard, { backgroundColor: palette.card, borderColor: palette.border }]}>
              <Text style={{ color: palette.amber, fontSize: fs(14.5), fontWeight: '800' }}>
                {isHi ? 'अनुपालन और ट्रेड दस्तावेज़' : 'Compliance & Trade Documents'}
              </Text>
              <Text style={{ color: palette.subtext, fontSize: fs(11.5) }}>
                {isHi
                  ? 'प्राइवेट दस्तावेज़ डिफ़ॉल्ट रूप से सार्वजनिक नहीं होते।'
                  : 'Private documents are protected and not publicly accessible by default.'}
              </Text>
              {VAULT_CATEGORIES.map((doc) => (
                <View
                  key={doc.id}
                  style={[styles.vaultPeekRow, { backgroundColor: palette.surface, borderColor: palette.border }]}
                >
                  <View style={[styles.docCodeBadge, { backgroundColor: palette.card, borderColor: palette.border }]}>
                    <Text style={{ color: palette.amber, fontSize: fs(10), fontWeight: '900' }}>
                      {doc.code}
                    </Text>
                  </View>
                  <Text style={{ color: palette.text, fontSize: fs(12.5), fontWeight: '700', flex: 1 }}>
                    {doc.title}
                  </Text>
                  <Text style={{ color: doc.tone, fontSize: fs(11), fontWeight: '800' }}>
                    {doc.status}
                  </Text>
                </View>
              ))}
            </View>

            <DocumentShowcase
              documents={documentsList}
              hasActivity={true}
              isVisitorView={isOwnProfile === false || isVisitorPreview}
              onUploadDocument={() => pickMedia('document')}
              onShareSummary={() => handleShare()}
              isDark={isDark}
              themeColors={palette}
              appLanguage={appLanguage}
              fontScale={scale}
            />
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 8,
  },
  topIconBtn: { padding: 4 },
  tsLogoHex: {
    width: 32,
    height: 32,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: 14,
    gap: 13,
    paddingBottom: 34,
  },
  titleRow: {
    paddingHorizontal: 2,
  },
  coverContainer: {
    height: 176,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  coverImage: { width: '100%', height: '100%' },
  coverOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(6, 16, 25, 0.34)',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingHorizontal: 18,
  },
  coverTaglineBox: { alignItems: 'flex-end' },
  coverTaglineMain: { color: '#FFFFFF', fontWeight: '900', textAlign: 'right' },
  coverTaglineSub: { color: '#FFFFFF', fontWeight: '900', textAlign: 'right' },
  changeCoverBtn: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  identityClusterRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: -28,
    paddingHorizontal: 2,
  },
  leftAvatars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  portraitRing: {
    width: 92,
    height: 92,
    borderRadius: 46,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  crownGlyph: { position: 'absolute', top: -15, fontWeight: '900' },
  portraitImg: { width: 84, height: 84, borderRadius: 42 },
  initialsCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoEditDot: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  companyLogoCard: {
    width: 72,
    height: 72,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 5,
    marginTop: 22,
    position: 'relative',
  },
  companyLogoImg: { width: '100%', height: '100%', borderRadius: 10 },
  logoEditDot: {
    position: 'absolute',
    right: -4,
    bottom: -4,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightBadgesCol: {
    flex: 1,
    marginTop: 30,
    alignItems: 'flex-end',
    gap: 6,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    maxWidth: '100%',
  },
  identityMeta: {
    gap: 3,
    paddingHorizontal: 2,
  },
  nameInline: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  verifiedTick: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionsRow: { flexDirection: 'row', gap: 8 },
  primaryTealBtn: {
    flex: 1,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlinedActionBtn: {
    flex: 1,
    paddingVertical: 11,
    paddingHorizontal: 8,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsCard: {
    flexDirection: 'row',
    borderRadius: 15,
    borderWidth: 1,
    paddingVertical: 11,
  },
  statCol: { flex: 1, alignItems: 'center', gap: 2 },
  sectionCard: {
    borderRadius: 15,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  aboutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  aboutThumb: {
    width: 82,
    height: 82,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  glanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  glanceLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 7,
    gap: 8,
  },
  strengthCol: {
    alignItems: 'center',
    gap: 8,
  },
  strengthCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 3.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  improvePill: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  storeBannerCard: {
    height: 122,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  storeBannerImg: { width: '100%', height: '100%' },
  storeBannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(6, 16, 25, 0.42)',
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingHorizontal: 14,
    gap: 2,
  },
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
  catGrid: {
    flexDirection: 'row',
    gap: 8,
  },
  catTile: {
    flex: 1,
    borderRadius: 11,
    borderWidth: 1,
    padding: 5,
    alignItems: 'center',
  },
  catTileImg: { width: '100%', height: 54, borderRadius: 8 },
  featuredRow: {
    flexDirection: 'row',
    gap: 10,
  },
  featuredCard: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    padding: 8,
  },
  featuredImgBox: {
    height: 88,
    borderRadius: 9,
    overflow: 'hidden',
    position: 'relative',
  },
  featuredImg: { width: '100%', height: '100%' },
  heartIconBtn: {
    position: 'absolute',
    right: 6,
    top: 6,
    padding: 2,
  },
  storeDetailsBox: {
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 4,
  },
  storeDetailLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 8,
  },
  storeCtaStack: {
    gap: 8,
    marginTop: 2,
  },
  vaultPeekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    padding: 10,
    borderRadius: 11,
    borderWidth: 1,
  },
  docCodeBadge: {
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 7,
    borderWidth: 1,
  },
  compactSectionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
  },
  secIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullProdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 9,
    borderRadius: 11,
    borderWidth: 1,
  },
  fullProdImg: {
    width: 68,
    height: 68,
    borderRadius: 9,
  },
});
