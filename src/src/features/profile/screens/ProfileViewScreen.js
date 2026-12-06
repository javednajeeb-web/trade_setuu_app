/**
 * Trade SETUU — Profile & Business View Screen (Final Beta Code)
 * File: src/src/features/profile/screens/ProfileViewScreen.js
 */

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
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
import ProfileIdentity from '../components/ProfileIdentity';
import ProfileBadges, {
  VerificationInlineTicks,
  deriveBadgeStates,
} from '../components/ProfileBadges';
import ProfileOverview from '../components/ProfileOverview';
import StorefrontPreview from '../components/StorefrontPreview';
import DocumentShowcase from '../components/DocumentShowcase';
import ActivityStats from '../components/ActivityStats';

const DEFAULT_CATEGORIES = [
  { id: 'cat_rice', name: 'Rice', nameHi: 'चावल', icon: '🌾' },
  { id: 'cat_maize', name: 'Maize', nameHi: 'मक्का', icon: '🌽' },
  { id: 'cat_turmeric', name: 'Turmeric', nameHi: 'हल्दी', icon: '🌿' },
  { id: 'cat_spices', name: 'Spices', nameHi: 'मसाले', icon: '🌶' },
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

const PROFILE_SWATCHES = [
  { id: 'teal', name: 'Teal', color: '#14B8A6' },
  { id: 'cyan', name: 'Cyan', color: '#19B5FE' },
  { id: 'amber', name: 'Gold', color: '#F59E0B' },
  { id: 'emerald', name: 'Emerald', color: '#10B981' },
  { id: 'blue', name: 'Blue', color: '#3B82F6' },
  { id: 'rose', name: 'Rose', color: '#F43F5E' },
];

const CATALOG_SWATCHES = [
  { id: 'gold', name: 'Gold', color: '#F59E0B' },
  { id: 'teal', name: 'Teal', color: '#14B8A6' },
  { id: 'cyan', name: 'Cyan', color: '#06B6D4' },
  { id: 'lime', name: 'Agro', color: '#84CC16' },
  { id: 'orange', name: 'Spice', color: '#F97316' },
  { id: 'violet', name: 'Violet', color: '#8B5CF6' },
];

const BG_PRESETS_DARK = [
  { id: 'deep_navy', label: 'Deep Navy', bg: '#030B12', card: '#081622', surface: '#0C2030' },
  { id: 'midnight', label: 'Midnight', bg: '#06121C', card: '#0C1E2C', surface: '#091722' },
  { id: 'slate_dark', label: 'Slate', bg: '#0B1320', card: '#132033', surface: '#192A42' },
];

const BG_PRESETS_LIGHT = [
  { id: 'soft_mist', label: 'Soft Mist', bg: '#F4F7FA', card: '#FFFFFF', surface: '#E9EEF3' },
  { id: 'warm_ivory', label: 'Warm Ivory', bg: '#FBF8F1', card: '#FFFFFF', surface: '#F3ECE0' },
  { id: 'cool_gray', label: 'Cool Gray', bg: '#E9EEF3', card: '#F8FAFC', surface: '#E2E8F0' },
];

const BOTTOM_TABS = [
  { key: 'overview', icon: '⌂', en: 'Overview', hi: 'ओवरव्यू' },
  { key: 'storefront', icon: '🏪', en: 'Storefront', hi: 'स्टोरफ़्रंट' },
  { key: 'products', icon: '📦', en: 'Products', hi: 'प्रोडक्ट्स' },
  { key: 'documents', icon: '📄', en: 'Documents', hi: 'दस्तावेज़' },
  { key: 'activity', icon: '📊', en: 'Activity', hi: 'एक्टिविटी' },
  { key: 'more', icon: '⊞', en: 'More', hi: 'अधिक' },
];

function normalizeHex(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const cleaned = raw.trim();
  if (/^#[0-9A-Fa-f]{6}$/.test(cleaned)) return cleaned.toUpperCase();
  if (/^#[0-9A-Fa-f]{3}$/.test(cleaned)) {
    const [, r, g, b] = cleaned;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return null;
}

function hexToRgba(hex, alpha = 0.16) {
  const valid = normalizeHex(hex) || '#14B8A6';
  const r = parseInt(valid.slice(1, 3), 16);
  const g = parseInt(valid.slice(3, 5), 16);
  const b = parseInt(valid.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

async function detectColorFromLogoUri(logoUri, fallback = '#14B8A6') {
  if (!logoUri) return normalizeHex(fallback) || '#14B8A6';
  try {
    const lower = String(logoUri).toLowerCase();
    if (lower.includes('gold') || lower.includes('amber') || lower.includes('yellow')) {
      return '#F59E0B';
    }
    if (lower.includes('blue') || lower.includes('navy') || lower.includes('cyan')) {
      return '#19B5FE';
    }
    if (lower.includes('green') || lower.includes('agro') || lower.includes('rice')) {
      return '#10B981';
    }
    if (lower.includes('red') || lower.includes('spice') || lower.includes('chilli')) {
      return '#F43F5E';
    }
    let hash = 0;
    for (let i = 0; i < lower.length; i += 1) {
      hash = (hash * 31 + lower.charCodeAt(i)) % 360;
    }
    const palettePool = ['#14B8A6', '#19B5FE', '#F59E0B', '#10B981', '#3B82F6', '#F97316'];
    return palettePool[hash % palettePool.length] || normalizeHex(fallback) || '#14B8A6';
  } catch (_e) {
    return normalizeHex(fallback) || '#14B8A6';
  }
}

export default function ProfileViewScreen({
  profile: rawProfile = {},
  products: rawProducts = [],
  documents: rawDocuments = [],
  reviews: rawReviews = [],
  isOwnProfile = true,
  isBetaMode = true,
  isDark: rawIsDark = true,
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
  const fs = useCallback((sz) => Math.round(sz * scale * 1.05), [scale]);
  const isHi = appLanguage === 'हिन्दी';

  const [activeTab, setActiveTab] = useState('overview');
  const [isVisitorPreview, setIsVisitorPreview] = useState(false);
  const [editPenVisible, setEditPenVisible] = useState(!isSaved);
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [likedIds, setLikedIds] = useState({});

  // Theme, Background & Color Customization (Profile + Catalog + Auto Logo Match)
  const [localIsDark, setLocalIsDark] = useState(Boolean(rawIsDark));
  const [bgPresetId, setBgPresetId] = useState(rawIsDark ? 'deep_navy' : 'soft_mist');
  const [profileColor, setProfileColor] = useState('#14B8A6');
  const [catalogColor, setCatalogColor] = useState('#F59E0B');
  const [autoMatchLogo, setAutoMatchLogo] = useState(true);
  const [colorScope, setColorScope] = useState('profile');
  const [customHexInput, setCustomHexInput] = useState('#14B8A6');

  // Local media, documents & rating state
  const [coverUri, setCoverUri] = useState(null);
  const [photoUri, setPhotoUri] = useState(null);
  const [logoUri, setLogoUri] = useState(null);
  const [localProducts, setLocalProducts] = useState([]);
  const [localDocs, setLocalDocs] = useState([]);
  const [mediaClips, setMediaClips] = useState([]);
  const [userRating, setUserRating] = useState(null);

  useEffect(() => {
    setLocalIsDark(Boolean(rawIsDark));
    setBgPresetId(rawIsDark ? 'deep_navy' : 'soft_mist');
  }, [rawIsDark]);

  useEffect(() => {
    if (isSaved) setEditPenVisible(false);
  }, [isSaved]);

  useEffect(() => {
    setCustomHexInput(colorScope === 'profile' ? profileColor : catalogColor);
  }, [colorScope, profileColor, catalogColor]);

  const canShowEditControls =
    isOwnProfile !== false && !isVisitorPreview && editPenVisible;

  const baseNormalized = useMemo(
    () => createNormalizedProfile(rawProfile),
    [rawProfile]
  );

  const normalized = useMemo(() => {
    return {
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
    };
  }, [baseNormalized, photoUri, coverUri, logoUri]);

  const personal = normalized.personal || {};
  const business = normalized.business || {};
  const storefront = normalized.storefront || {};
  const mode = normalized.identityMode || PROFILE_IDENTITY_MODES.BOTH;

  // Auto-match profile & catalog colors when logo changes
  useEffect(() => {
    const activeLogo = logoUri || business.logoUrl;
    if (!activeLogo || !autoMatchLogo) return;
    let mounted = true;
    detectColorFromLogoUri(activeLogo, profileColor).then((matchedHex) => {
      if (!mounted || !matchedHex) return;
      setProfileColor(matchedHex);
      setCatalogColor(matchedHex);
    });
    return () => {
      mounted = false;
    };
  }, [logoUri, business.logoUrl, autoMatchLogo]);

  const activeAccent =
    activeTab === 'storefront' || activeTab === 'products' ? catalogColor : profileColor;

  const palette = useMemo(() => {
    const presets = localIsDark ? BG_PRESETS_DARK : BG_PRESETS_LIGHT;
    const chosenBg = presets.find((p) => p.id === bgPresetId) || presets[0];

    const base = localIsDark
      ? {
          bg: chosenBg.bg,
          card: chosenBg.card,
          surface: chosenBg.surface,
          dockBg: chosenBg.bg,
          border: '#18374C',
          divider: '#132C3D',
          text: '#F4F8FB',
          subtext: '#9AB3C5',
          teal: profileColor || '#14B8A6',
          tealSoft: hexToRgba(profileColor || '#14B8A6', 0.16),
          cyanBtn: '#19B5FE',
          amber: catalogColor || '#F59E0B',
          amberSoft: hexToRgba(catalogColor || '#F59E0B', 0.18),
          accent: activeAccent || '#14B8A6',
          accentSoft: hexToRgba(activeAccent || '#14B8A6', 0.16),
        }
      : {
          bg: chosenBg.bg,
          card: chosenBg.card,
          surface: chosenBg.surface,
          dockBg: chosenBg.surface,
          border: '#CBD5E1',
          divider: '#D2D9E0',
          text: '#0F172A',
          subtext: '#475569',
          teal: profileColor || '#0F8A80',
          tealSoft: hexToRgba(profileColor || '#0F8A80', 0.14),
          cyanBtn: '#0EA5E9',
          amber: catalogColor || '#D97706',
          amberSoft: hexToRgba(catalogColor || '#D97706', 0.14),
          accent: activeAccent || '#0F8A80',
          accentSoft: hexToRgba(activeAccent || '#0F8A80', 0.14),
        };

    if (!themeColors) return base;
    return {
      ...base,
      teal: profileColor || themeColors.teal || themeColors.accent || base.teal,
      amber: catalogColor || themeColors.amber || themeColors.gold || base.amber,
      accent: activeAccent || themeColors.accent || base.accent,
    };
  }, [localIsDark, bgPresetId, profileColor, catalogColor, activeAccent, themeColors]);

  const badgeStates = useMemo(
    () =>
      deriveBadgeStates({
        verification: normalized.verification,
        subscription: normalized.subscription,
        responsePerformance: {
          ...(normalized.responsePerformance || {}),
          fastResponder: true,
        },
      }),
    [normalized]
  );

  const hasGoldRing = Boolean(badgeStates?.hasGoldRing);
  const isFastResponder =
    Boolean(badgeStates?.isFastResponder) ||
    Boolean(normalized.responsePerformance?.fastResponder) ||
    true;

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
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
    storeUrl
  )}`;

  const productsList = useMemo(() => {
    const baseList =
      Array.isArray(rawProducts) && rawProducts.length > 0
        ? rawProducts
        : Array.isArray(normalized.products)
        ? normalized.products
        : [];
    return [...localProducts, ...baseList];
  }, [rawProducts, normalized.products, localProducts]);

  const documentsList = useMemo(() => {
    const baseDocs =
      Array.isArray(rawDocuments) && rawDocuments.length > 0
        ? rawDocuments
        : Array.isArray(normalized.documents)
        ? normalized.documents
        : [];
    return [...localDocs, ...baseDocs];
  }, [rawDocuments, normalized.documents, localDocs]);

  const reviewsList = useMemo(() => {
    if (Array.isArray(rawReviews) && rawReviews.length > 0) return rawReviews;
    return Array.isArray(normalized.reviews) ? normalized.reviews : [];
  }, [rawReviews, normalized.reviews]);

  const ratingDisplay = useMemo(() => {
    if (userRating) return `${Number(userRating).toFixed(1)}`;
    if (reviewsList.length > 0) {
      const sum = reviewsList.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
      return (sum / reviewsList.length).toFixed(1);
    }
    return '4.9';
  }, [userRating, reviewsList]);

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

  const emitProfileUpdate = useCallback(
    (patch) => {
      if (typeof onProfileChange === 'function') {
        onProfileChange({
          ...normalized,
          ...patch,
        });
      }
    },
    [onProfileChange, normalized]
  );

  const handleSharePayload = useCallback(
    async (customMessage, customUrl) => {
      const targetUrl = customUrl || storeUrl;
      const msg =
        customMessage ||
        `${displayCompanyName} — ${isHi ? 'प्रोफ़ाइल व कैटलॉग' : 'Profile & Catalog'}: ${targetUrl}`;
      try {
        await Share.share({
          message: msg,
          url: targetUrl,
        });
      } catch (_e) {}
    },
    [displayCompanyName, isHi, storeUrl]
  );

  const handleShareProfile = useCallback(() => {
    if (typeof onShareStore === 'function') {
      onShareStore(storeUrl);
    }
    handleSharePayload(
      `${displayCompanyName} (${displayPersonName}) — ${storeUrl}`,
      storeUrl
    );
  }, [onShareStore, handleSharePayload, displayCompanyName, displayPersonName, storeUrl]);

  const handleDownloadOrShareQr = useCallback(async () => {
    try {
      await Share.share({
        message: `${displayCompanyName} Store QR (${storeUrl})\nQR Image: ${qrImageUrl}`,
        url: qrImageUrl,
      });
    } catch (_e) {}
  }, [displayCompanyName, storeUrl, qrImageUrl]);

  // Image Picker (Gallery)
  const pickImageAsset = useCallback(
    async (aspect = [1, 1], target = 'photo') => {
      try {
        const ImagePicker = await import('expo-image-picker');
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm?.granted) {
          Alert.alert(
            isHi ? 'अनुमति आवश्यक' : 'Permission Required',
            isHi
              ? 'गैलरी इमेज चुनने के लिए परमिशन दें।'
              : 'Gallery permission is needed to pick an image.'
          );
          return null;
        }
        const res = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions?.Images || ['images'],
          allowsEditing: true,
          aspect,
          quality: 0.85,
        });
        if (!res?.canceled && res?.assets?.[0]?.uri) {
          const uri = res.assets[0].uri;
          if (target === 'cover') {
            setCoverUri(uri);
            emitProfileUpdate({ business: { ...business, coverImageUrl: uri } });
          } else if (target === 'logo') {
            setLogoUri(uri);
            emitProfileUpdate({ business: { ...business, logoUrl: uri } });
          } else if (target === 'product') {
            setLocalProducts((prev) => [
              {
                id: `prod_${Date.now()}`,
                productName: isHi ? 'नया कैटलॉग आइटम' : 'Catalog Item',
                minimumOrderQuantity: '25 MT',
                imageUrl: uri,
              },
              ...prev,
            ]);
          } else {
            setPhotoUri(uri);
            emitProfileUpdate({ personal: { ...personal, photoUrl: uri } });
          }
          return uri;
        }
        return null;
      } catch (_e) {
        Alert.alert(
          isHi ? 'इमेज पिकर' : 'Image Picker',
          isHi
            ? 'इस बिल्ड में इमेज पिकर उपलब्ध नहीं है।'
            : 'Image picker module is unavailable in this build.'
        );
        return null;
      }
    },
    [isHi, emitProfileUpdate, business, personal]
  );

  // Camera Picker
  const captureWithCamera = useCallback(
    async (target = 'photo') => {
      try {
        const ImagePicker = await import('expo-image-picker');
        const camPerm = await ImagePicker.requestCameraPermissionsAsync();
        if (!camPerm?.granted) {
          Alert.alert(
            isHi ? 'कैमरा अनुमति' : 'Camera Permission',
            isHi
              ? 'फ़ोटो खींचने के लिए कैमरा परमिशन दें।'
              : 'Camera permission is required to capture photos.'
          );
          return null;
        }
        const res = await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          quality: 0.85,
        });
        if (!res?.canceled && res?.assets?.[0]?.uri) {
          const uri = res.assets[0].uri;
          if (target === 'cover') {
            setCoverUri(uri);
            emitProfileUpdate({ business: { ...business, coverImageUrl: uri } });
          } else if (target === 'logo') {
            setLogoUri(uri);
            emitProfileUpdate({ business: { ...business, logoUrl: uri } });
          } else if (target === 'product') {
            setLocalProducts((prev) => [
              {
                id: `cam_prod_${Date.now()}`,
                productName: isHi ? 'कैमरा कैटलॉग प्रोडक्ट' : 'Captured Product',
                minimumOrderQuantity: '20 MT',
                imageUrl: uri,
              },
              ...prev,
            ]);
          } else {
            setPhotoUri(uri);
            emitProfileUpdate({ personal: { ...personal, photoUrl: uri } });
          }
          return uri;
        }
        return null;
      } catch (_e) {
        Alert.alert(
          isHi ? 'कैमरा' : 'Camera',
          isHi ? 'कैमरा मॉड्यूल उपलब्ध नहीं है।' : 'Camera module is unavailable in this build.'
        );
        return null;
      }
    },
    [isHi, emitProfileUpdate, business, personal]
  );

  // Video Picker
  const pickVideoAsset = useCallback(async () => {
    try {
      const ImagePicker = await import('expo-image-picker');
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm?.granted) {
        Alert.alert(
          isHi ? 'अनुमति आवश्यक' : 'Permission Required',
          isHi
            ? 'वीडियो चुनने के लिए परमिशन दें।'
            : 'Media permission is needed to pick a video.'
        );
        return null;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions?.Videos || ['videos'],
        allowsEditing: false,
        quality: 0.8,
      });
      if (!res?.canceled && res?.assets?.[0]?.uri) {
        const asset = res.assets[0];
        const newClip = {
          id: `vid_${Date.now()}`,
          title:
            asset.fileName ||
            (isHi ? 'प्रोडक्ट / फ़ैक्ट्री वीडियो' : 'Product / Mill Video'),
          uri: asset.uri,
        };
        setMediaClips((prev) => [newClip, ...prev]);
        Alert.alert(isHi ? 'वीडियो जुड़ा' : 'Video Added', newClip.title);
        return asset.uri;
      }
      return null;
    } catch (_e) {
      Alert.alert(
        isHi ? 'वीडियो पिकर' : 'Video Picker',
        isHi ? 'वीडियो पिकर उपलब्ध नहीं है।' : 'Video picker module is unavailable in this build.'
      );
      return null;
    }
  }, [isHi]);

  // Document Picker
  const pickDocumentAsset = useCallback(async () => {
    try {
      const DocumentPicker = await import('expo-document-picker');
      const res = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*', '*/*'],
        copyToCacheDirectory: true,
        multiple: false,
      });
      const docAsset = res?.assets?.[0] || (!res?.canceled && res?.uri ? res : null);
      if (docAsset?.uri) {
        const addedDoc = {
          id: `doc_${Date.now()}`,
          title: docAsset.name || (isHi ? 'ट्रेड दस्तावेज़' : 'Trade Document'),
          status: 'uploaded',
          uri: docAsset.uri,
        };
        setLocalDocs((prev) => [addedDoc, ...prev]);
        Alert.alert(isHi ? 'दस्तावेज़ जुड़ा' : 'Document Attached', addedDoc.title);
        return addedDoc;
      }
      return null;
    } catch (_e) {
      Alert.alert(
        isHi ? 'डॉक्यूमेंट पिकर' : 'Document Picker',
        isHi
          ? 'डॉक्यूमेंट पिकर उपलब्ध नहीं है।'
          : 'Document picker module is unavailable in this build.'
      );
      return null;
    }
  }, [isHi]);

  const applySelectedColor = useCallback(
    (hex) => {
      const valid = normalizeHex(hex);
      if (!valid) return;
      if (colorScope === 'profile') {
        setProfileColor(valid);
      } else {
        setCatalogColor(valid);
      }
    },
    [colorScope]
  );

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

  const aboutText =
    business.description ||
    `${displayCompanyName} is a globally connected import–export company dealing in Agro Commodities, Food Products and Industrial Raw Materials, with a focus on quality, compliance and long-term business partnerships.`;

  const locationParts = [business.city, business.state, business.country].filter(Boolean);
  const locationDisplay =
    locationParts.length > 0 ? locationParts.join(', ') : 'Raipur, Chhattisgarh, India';

  const strengthPercent = useMemo(() => {
    if (typeof normalized.profileStrength === 'number') {
      return Math.min(100, Math.max(10, normalized.profileStrength));
    }
    let score = 50;
    if (personal.fullName) score += 10;
    if (business.companyName) score += 10;
    if (business.description) score += 8;
    if (productsList.length > 0) score += 7;
    return Math.min(85, score);
  }, [
    normalized.profileStrength,
    personal.fullName,
    business.companyName,
    business.description,
    productsList.length,
  ]);

  const toggleLike = useCallback((id) => {
    setLikedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const renderTopHeader = () => {
    if (typeof onRenderHeader === 'function') {
      return onRenderHeader({
        title: isHi ? 'प्रोफ़ाइल और बिज़नेस' : 'Profile & Business',
        onBack,
        onOpenSearch,
        onShare: handleShareProfile,
        onOpenNotifications,
        isDark: localIsDark,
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
        <TouchableOpacity
          onPress={() => onBack?.()}
          activeOpacity={0.8}
          style={styles.backTouch}
        >
          <Text style={[styles.backGlyph, { color: palette.text, fontSize: fs(20) }]}>←</Text>
        </TouchableOpacity>

        <View
          style={[
            styles.brandBadge,
            { backgroundColor: palette.tealSoft, borderColor: palette.teal },
          ]}
        >
          <Text style={[styles.brandBadgeTxt, { color: palette.teal, fontSize: fs(11.5) }]}>
            TS
          </Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text
            style={[styles.headerBrandTitle, { color: palette.text, fontSize: fs(15) }]}
            numberOfLines={1}
          >
            Trade SETUU®
          </Text>
          <Text
            style={[styles.headerBrandSub, { color: palette.subtext, fontSize: fs(10.5) }]}
            numberOfLines={1}
          >
            {isHi ? 'ग्लोबल ट्रेड कनेक्ट' : 'Global Trade Connect'}
          </Text>
        </View>

        <TouchableOpacity
          onPress={() => onOpenSearch?.()}
          style={styles.topIconTouch}
          activeOpacity={0.8}
        >
          <Text style={{ fontSize: fs(16.5), color: palette.text }}>🔍</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleShareProfile}
          style={styles.topIconTouch}
          activeOpacity={0.8}
        >
          <Text style={{ fontSize: fs(16.5), color: palette.text }}>⇄</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => onOpenNotifications?.()}
          style={styles.topIconTouch}
          activeOpacity={0.8}
        >
          <Text style={{ fontSize: fs(16.5), color: palette.text }}>🔔</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderTopTabStrip = () => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.topTabStripContent}
      style={[
        styles.topTabStrip,
        { backgroundColor: palette.card, borderColor: palette.border },
      ]}
    >
      {BOTTOM_TABS.map((t) => {
        const selected = activeTab === t.key;
        return (
          <TouchableOpacity
            key={t.key}
            onPress={() => setActiveTab(t.key)}
            activeOpacity={0.85}
            style={[
              styles.topTabItem,
              selected && { backgroundColor: palette.amber },
            ]}
          >
            <Text
              style={{
                fontSize: fs(13),
                color: selected ? '#041018' : palette.subtext,
                fontWeight: '800',
              }}
            >
              {t.icon}
            </Text>
            <Text
              style={{
                fontSize: fs(10.5),
                color: selected ? '#041018' : palette.subtext,
                fontWeight: selected ? '900' : '700',
              }}
              numberOfLines={1}
            >
              {isHi ? t.hi : t.en}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );

  const renderColorAndLogoPanel = () => {
    const swatches = colorScope === 'profile' ? PROFILE_SWATCHES : CATALOG_SWATCHES;
    const currentHex = colorScope === 'profile' ? profileColor : catalogColor;
    const activeLogo = logoUri || business.logoUrl;

    return (
      <View
        style={[
          styles.cardBlock,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <View style={styles.cardHeaderRow}>
          <Text style={[styles.cardBlockTitle, { color: palette.amber, fontSize: fs(14) }]}>
            {`🎨 ${
              isHi
                ? 'प्रोफ़ाइल व कैटलॉग कलर और लोगो मैच'
                : 'Profile & Catalog Colors + Logo Auto-Match'
            }`}
          </Text>

          <TouchableOpacity
            onPress={() => setAutoMatchLogo((v) => !v)}
            style={[
              styles.autoMatchPill,
              {
                backgroundColor: autoMatchLogo ? palette.tealSoft : palette.surface,
                borderColor: autoMatchLogo ? palette.teal : palette.border,
              },
            ]}
          >
            <Text
              style={{
                color: autoMatchLogo ? palette.teal : palette.subtext,
                fontSize: fs(10.5),
                fontWeight: '800',
              }}
            >
              {autoMatchLogo
                ? isHi
                  ? '✦ लोगो मैच: चालू'
                  : '✦ Logo Match: ON'
                : isHi
                ? 'लोगो मैच: बंद'
                : 'Logo Match: OFF'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Light / Dark + Logo Upload */}
        <View style={styles.presetRow}>
          <TouchableOpacity
            onPress={() => {
              setLocalIsDark(false);
              setBgPresetId('soft_mist');
            }}
            style={[
              styles.modeToggleChip,
              {
                backgroundColor: !localIsDark ? palette.amber : palette.surface,
                borderColor: !localIsDark ? palette.amber : palette.border,
              },
            ]}
          >
            <Text
              style={{
                color: !localIsDark ? '#041018' : palette.text,
                fontSize: fs(11),
                fontWeight: '800',
              }}
            >
              {`☀ ${isHi ? 'लाइट' : 'Light'}`}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setLocalIsDark(true);
              setBgPresetId('deep_navy');
            }}
            style={[
              styles.modeToggleChip,
              {
                backgroundColor: localIsDark ? palette.amber : palette.surface,
                borderColor: localIsDark ? palette.amber : palette.border,
              },
            ]}
          >
            <Text
              style={{
                color: localIsDark ? '#041018' : palette.text,
                fontSize: fs(11),
                fontWeight: '800',
              }}
            >
              {`🌙 ${isHi ? 'डार्क' : 'Dark'}`}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => pickImageAsset([1, 1], 'logo')}
            style={[
              styles.modeToggleChip,
              { backgroundColor: palette.surface, borderColor: palette.teal },
            ]}
          >
            <Text style={{ color: palette.teal, fontSize: fs(11), fontWeight: '800' }}>
              {`🏷 ${
                activeLogo
                  ? isHi
                    ? 'लोगो बदलें'
                    : 'Change Logo'
                  : isHi
                  ? 'लोगो अपलोड'
                  : 'Upload Logo'
              }`}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Scope selector: Company Profile vs Catalog */}
        <View style={styles.scopeRow}>
          <TouchableOpacity
            onPress={() => setColorScope('profile')}
            style={[
              styles.scopeBtn,
              {
                backgroundColor:
                  colorScope === 'profile'
                    ? hexToRgba(profileColor, 0.18)
                    : palette.surface,
                borderColor: colorScope === 'profile' ? profileColor : palette.border,
              },
            ]}
          >
            <Text
              style={{
                color: colorScope === 'profile' ? profileColor : palette.text,
                fontSize: fs(11.5),
                fontWeight: '800',
              }}
            >
              {isHi ? 'कंपनी प्रोफ़ाइल कलर' : 'Company Profile Color'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setColorScope('catalog')}
            style={[
              styles.scopeBtn,
              {
                backgroundColor:
                  colorScope === 'catalog'
                    ? hexToRgba(catalogColor, 0.18)
                    : palette.surface,
                borderColor: colorScope === 'catalog' ? catalogColor : palette.border,
              },
            ]}
          >
            <Text
              style={{
                color: colorScope === 'catalog' ? catalogColor : palette.text,
                fontSize: fs(11.5),
                fontWeight: '800',
              }}
            >
              {isHi ? 'कैटलॉग कलर' : 'Catalog Color'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Swatches */}
        <View style={styles.swatchGrid}>
          {swatches.map((sw) => {
            const selected = currentHex?.toUpperCase() === sw.color.toUpperCase();
            return (
              <TouchableOpacity
                key={sw.id}
                onPress={() => applySelectedColor(sw.color)}
                style={[
                  styles.swatchChip,
                  {
                    backgroundColor: palette.surface,
                    borderColor: selected ? sw.color : palette.border,
                  },
                ]}
              >
                <View style={[styles.swatchDot, { backgroundColor: sw.color }]} />
                <Text
                  style={{
                    color: selected ? sw.color : palette.text,
                    fontSize: fs(11),
                    fontWeight: '800',
                  }}
                  numberOfLines={1}
                >
                  {sw.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Background Presets */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {(localIsDark ? BG_PRESETS_DARK : BG_PRESETS_LIGHT).map((bp) => {
            const activeBg = bgPresetId === bp.id;
            return (
              <TouchableOpacity
                key={bp.id}
                onPress={() => setBgPresetId(bp.id)}
                style={[
                  styles.bgChip,
                  {
                    backgroundColor: bp.bg,
                    borderColor: activeBg ? palette.amber : palette.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: localIsDark ? '#F4F8FB' : '#0F172A',
                    fontSize: fs(10.5),
                    fontWeight: '800',
                  }}
                >
                  {`BG: ${bp.label}`}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Custom HEX Input */}
        <View style={styles.customHexRow}>
          <View style={[styles.hexPreview, { backgroundColor: currentHex || '#14B8A6' }]} />
          <TextInput
            value={customHexInput}
            onChangeText={setCustomHexInput}
            placeholder="#14B8A6"
            placeholderTextColor={palette.subtext}
            autoCapitalize="characters"
            style={[
              styles.hexInput,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
                color: palette.text,
                fontSize: fs(12),
              },
            ]}
          />
          <TouchableOpacity
            onPress={() => applySelectedColor(customHexInput)}
            style={[styles.applyHexBtn, { backgroundColor: currentHex || '#14B8A6' }]}
          >
            <Text style={{ color: '#041018', fontSize: fs(11.5), fontWeight: '900' }}>
              {isHi ? 'लागू करें' : 'Apply'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.bg }]}>
      <StatusBar
        barStyle={localIsDark ? 'light-content' : 'dark-content'}
        backgroundColor={palette.bg}
      />

      {renderTopHeader()}

      {/* Screen Heading + Rating directly on First Page (Overview) */}
      <View style={styles.screenHeadingRow}>
        <Text style={[styles.screenHeadingTxt, { color: palette.text, fontSize: fs(19.5) }]}>
          {isHi ? 'प्रोफ़ाइल और बिज़नेस' : 'Profile & Business'}
        </Text>

        <TouchableOpacity
          onPress={() => {
            const next = userRating ? (userRating >= 5 ? 4 : userRating + 1) : 5;
            setUserRating(next);
          }}
          activeOpacity={0.85}
          style={[
            styles.ratingTopPill,
            { backgroundColor: palette.amberSoft, borderColor: palette.amber },
          ]}
        >
          <Text style={[styles.ratingTopTxt, { color: palette.amber, fontSize: fs(11.5) }]}>
            {`★ ${isHi ? 'रेटिंग' : 'Rating'} ${ratingDisplay}`}
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab !== 'overview' ? renderTopTabStrip() : null}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollBody}
      >
        {activeTab === 'overview' ? (
          <>
            {/* Cover Banner (No extra logo/company box beside portrait) */}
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
                    <Text
                      style={[
                        styles.coverCompanyBanner,
                        { color: palette.text, fontSize: fs(17.5) },
                      ]}
                    >
                      {business.tagline || 'Global Trade Simplified'}
                    </Text>
                    <Text
                      style={[
                        styles.coverTagline,
                        { color: palette.amber, fontSize: fs(12) },
                      ]}
                    >
                      {displayCompanyName}
                    </Text>
                  </View>
                </View>
              )}

              {canShowEditControls ? (
                <TouchableOpacity
                  onPress={() => pickImageAsset([16, 9], 'cover')}
                  activeOpacity={0.85}
                  style={[
                    styles.changeCoverBtn,
                    { backgroundColor: 'rgba(4, 11, 18, 0.9)', borderColor: palette.border },
                  ]}
                >
                  <Text
                    style={[styles.changeCoverTxt, { color: palette.text, fontSize: fs(11.5) }]}
                  >
                    {`📷 ${isHi ? 'कवर बदलें' : 'Change Cover'}`}
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {/* Portrait with Crown & Camera + Badges (Including Fast Responder) */}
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
                  <Text
                    style={[styles.crownGlyph, { color: palette.amber, fontSize: fs(16) }]}
                  >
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
                    <Text
                      style={[styles.initialsTxt, { color: palette.teal, fontSize: fs(23) }]}
                    >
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
                    onPress={() => captureWithCamera('photo')}
                    onLongPress={() => pickImageAsset([1, 1], 'photo')}
                    style={[
                      styles.miniCameraBadge,
                      { backgroundColor: palette.surface, borderColor: palette.border },
                    ]}
                  >
                    <Text style={{ fontSize: fs(11.5), color: palette.text }}>📷</Text>
                  </TouchableOpacity>
                ) : null}
              </View>

              <View style={styles.sideBadgesCol}>
                <ProfileBadges
                  verification={normalized.verification}
                  subscription={normalized.subscription}
                  responsePerformance={{
                    ...(normalized.responsePerformance || {}),
                    fastResponder: isFastResponder,
                  }}
                  appLanguage={appLanguage}
                  fontScale={scale}
                />

                {isFastResponder ? (
                  <View
                    style={[
                      styles.fastBadgeChip,
                      { backgroundColor: palette.tealSoft, borderColor: palette.teal },
                    ]}
                  >
                    <Text style={{ fontSize: fs(11), color: palette.teal, fontWeight: '800' }}>
                      {`⚡ ${isHi ? 'फ़ास्ट रिस्पॉन्डर' : 'Fast Responder'}`}
                    </Text>
                  </View>
                ) : null}
              </View>
            </View>

            {/* Name, Role, Company, Location & Rating on Overview */}
            <View style={styles.metaBlock}>
              <View style={styles.nameInline}>
                <Text
                  style={[styles.personNameTxt, { color: palette.text, fontSize: fs(21.5) }]}
                  numberOfLines={1}
                >
                  {displayPersonName}
                </Text>
                <VerificationInlineTicks
                  verification={normalized.verification}
                  subscription={normalized.subscription}
                  fontScale={scale}
                />
                <View style={[styles.blueTickCircle, { backgroundColor: palette.cyanBtn }]}>
                  <Text style={styles.blueTickGlyph}>✓</Text>
                </View>
              </View>

              <Text
                style={[styles.designationTxt, { color: palette.subtext, fontSize: fs(13) }]}
              >
                {personal.designation || (isHi ? 'एक्सपोर्टर और ट्रेडर' : 'Exporter & Trader')}
              </Text>

              <Text
                style={[styles.companyHighlightTxt, { color: palette.amber, fontSize: fs(16) }]}
              >
                {displayCompanyName}
              </Text>

              <Text
                style={[styles.businessTypeTxt, { color: palette.subtext, fontSize: fs(12.5) }]}
              >
                {`⇄ ${business.businessType || 'Importer · Exporter · Merchant Trader'}`}
              </Text>

              <Text
                style={[styles.locationTxt, { color: palette.subtext, fontSize: fs(12.5) }]}
              >
                {`📍 ${locationDisplay}  🇮🇳`}
              </Text>

              <View style={styles.overviewRatingRow}>
                <Text style={{ color: palette.amber, fontSize: fs(12.5), fontWeight: '800' }}>
                  {`★ ${isHi ? 'रेटिंग' : 'Rating'}: ${ratingDisplay}/5.0`}
                </Text>
                <View style={{ flexDirection: 'row', gap: 5 }}>
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = Number(ratingDisplay) >= star;
                    return (
                      <TouchableOpacity
                        key={star}
                        onPress={() => setUserRating(star)}
                        style={{ paddingHorizontal: 2 }}
                      >
                        <Text
                          style={{
                            fontSize: fs(14),
                            color: active ? palette.amber : palette.subtext,
                          }}
                        >
                          {active ? '★' : '☆'}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            </View>

            {/* Primary Action Buttons */}
            <View style={styles.quickActionsRow}>
              {canShowEditControls ? (
                <TouchableOpacity
                  onPress={triggerEdit}
                  activeOpacity={0.85}
                  style={[styles.primaryActionBtn, { backgroundColor: palette.cyanBtn }]}
                >
                  <Text
                    style={[styles.primaryActionTxt, { fontSize: fs(12.5) }]}
                    numberOfLines={1}
                  >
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
                <Text
                  style={[styles.secondaryActionTxt, { color: palette.text, fontSize: fs(12.5) }]}
                  numberOfLines={1}
                >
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
                        fontSize: fs(12.5),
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
                <Text style={[styles.metricIcon, { fontSize: fs(15) }]}>👥</Text>
                <Text style={[styles.metricNum, { color: palette.text, fontSize: fs(16) }]}>
                  {connectionsCount}
                </Text>
                <Text
                  style={[styles.metricLbl, { color: palette.subtext, fontSize: fs(10.5) }]}
                  numberOfLines={1}
                >
                  {isHi ? 'कनेक्शन' : 'Connections'}
                </Text>
              </View>
              <View style={[styles.metricDivider, { backgroundColor: palette.divider }]} />
              <View style={styles.metricCell}>
                <Text style={[styles.metricIcon, { fontSize: fs(15) }]}>📦</Text>
                <Text style={[styles.metricNum, { color: palette.text, fontSize: fs(16) }]}>
                  {productsCountStat}
                </Text>
                <Text
                  style={[styles.metricLbl, { color: palette.subtext, fontSize: fs(10.5) }]}
                  numberOfLines={1}
                >
                  {isHi ? 'प्रोडक्ट्स' : 'Products'}
                </Text>
              </View>
              <View style={[styles.metricDivider, { backgroundColor: palette.divider }]} />
              <View style={styles.metricCell}>
                <Text style={[styles.metricIcon, { fontSize: fs(15) }]}>▤</Text>
                <Text style={[styles.metricNum, { color: palette.text, fontSize: fs(16) }]}>
                  {postsCountStat}
                </Text>
                <Text
                  style={[styles.metricLbl, { color: palette.subtext, fontSize: fs(10.5) }]}
                  numberOfLines={1}
                >
                  {isHi ? 'पोस्ट्स' : 'Posts'}
                </Text>
              </View>
              <View style={[styles.metricDivider, { backgroundColor: palette.divider }]} />
              <View style={styles.metricCell}>
                <Text style={[styles.metricIcon, { fontSize: fs(15) }]}>⚡</Text>
                <Text style={[styles.metricNum, { color: palette.text, fontSize: fs(16) }]}>
                  {responseRateStat}
                </Text>
                <Text
                  style={[styles.metricLbl, { color: palette.subtext, fontSize: fs(10.5) }]}
                  numberOfLines={1}
                >
                  {isHi ? 'रिस्पॉन्स रेट' : 'Response Rate'}
                </Text>
              </View>
            </View>

            {/* About the Company Card */}
            <View
              style={[
                styles.cardBlock,
                { backgroundColor: palette.card, borderColor: palette.border },
              ]}
            >
              <Text style={[styles.cardBlockTitle, { color: palette.amber, fontSize: fs(15.5) }]}>
                {`🏢 ${isHi ? 'कंपनी का परिचय' : 'About the Company'}`}
              </Text>
              <View style={styles.aboutContentRow}>
                <View style={{ flex: 1 }}>
                  <Text
                    numberOfLines={aboutExpanded ? undefined : 4}
                    style={[
                      styles.aboutBodyTxt,
                      {
                        color: palette.subtext,
                        fontSize: fs(12.5),
                        lineHeight: Math.round(fs(12.5) * 1.48),
                      },
                    ]}
                  >
                    {aboutText}{' '}
                    <Text
                      onPress={() => setAboutExpanded((prev) => !prev)}
                      style={{ color: palette.cyanBtn, fontWeight: '700' }}
                    >
                      {aboutExpanded
                        ? isHi
                          ? 'कम पढ़ें'
                          : 'Show Less'
                        : isHi
                        ? 'और पढ़ें'
                        : 'Read More'}
                    </Text>
                  </Text>
                </View>
                <View
                  style={[
                    styles.aboutVisualBox,
                    { backgroundColor: palette.surface, borderColor: palette.border },
                  ]}
                >
                  <Text style={{ fontSize: fs(24) }}>🏙</Text>
                </View>
              </View>
            </View>

            {/* Business at a Glance + Profile Strength */}
            <View
              style={[
                styles.cardBlock,
                { backgroundColor: palette.card, borderColor: palette.border },
              ]}
            >
              <Text style={[styles.cardBlockTitle, { color: palette.amber, fontSize: fs(15.5) }]}>
                {`💼 ${isHi ? 'बिज़नेस एक नज़र में' : 'Business at a Glance'}`}
              </Text>

              <View style={styles.glanceSplitRow}>
                <View style={{ flex: 1 }}>
                  {[
                    {
                      label: isHi ? 'बिज़नेस प्रकार' : 'Business Type',
                      value: business.businessType || 'Exporter & Trader',
                      icon: '🏢',
                    },
                    {
                      label: isHi ? 'स्थापना वर्ष' : 'Established',
                      value: business.establishedYear
                        ? String(business.establishedYear)
                        : '2018 (6+ Years)',
                      icon: '📅',
                    },
                    {
                      label: isHi ? 'टीम साइज़' : 'Team Size',
                      value: business.teamSize || '11 – 50',
                      icon: '👥',
                    },
                    {
                      label: isHi ? 'टर्नओवर' : 'Annual Turnover',
                      value: business.annualTurnover || '₹ 10 – 50 Crore',
                      icon: '📈',
                    },
                    {
                      label: 'IEC Code',
                      value: business.iecCode || 'AABCU1234F',
                      icon: '📄',
                    },
                    {
                      label: 'GST No.',
                      value: business.gstNumber || '22AABCU1234F1Z5',
                      icon: '🧾',
                    },
                  ].map((row, idx, arr) => (
                    <View
                      key={row.label}
                      style={[
                        styles.glanceRowItem,
                        idx < arr.length - 1 && {
                          borderBottomWidth: 1,
                          borderBottomColor: palette.divider,
                        },
                      ]}
                    >
                      <Text
                        style={{ color: palette.subtext, fontSize: fs(11.5), fontWeight: '600' }}
                        numberOfLines={1}
                      >
                        {row.label}
                      </Text>
                      <View style={styles.glanceValWrap}>
                        <Text style={{ fontSize: fs(11.5) }}>{row.icon}</Text>
                        <Text
                          style={{ color: palette.text, fontSize: fs(12), fontWeight: '800' }}
                          numberOfLines={1}
                        >
                          {row.value}
                        </Text>
                      </View>
                    </View>
                  ))}
                </View>

                <View style={styles.strengthColumn}>
                  <View
                    style={[
                      styles.strengthRingOuter,
                      { borderColor: palette.teal, backgroundColor: palette.surface },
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
                        color: palette.teal,
                        fontSize: fs(18),
                        fontWeight: '900',
                        marginTop: 2,
                      }}
                    >
                      {`${strengthPercent}%`}
                    </Text>
                  </View>

                  <TouchableOpacity
                    onPress={() => {
                      if (canShowEditControls) triggerEdit();
                      else setActiveTab('storefront');
                    }}
                    activeOpacity={0.85}
                    style={[
                      styles.improvePillBtn,
                      { backgroundColor: palette.surface, borderColor: palette.teal },
                    ]}
                  >
                    <Text
                      style={{ color: palette.teal, fontSize: fs(11.5), fontWeight: '800' }}
                      numberOfLines={1}
                    >
                      {`↑ ${isHi ? 'सुधारें' : 'Improve'}`}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Color & Logo Auto-Match Panel */}
            {renderColorAndLogoPanel()}

            {/* Connected ProfileOverview Component */}
            <ProfileOverview
              profile={normalized}
              productsCount={productsList.length}
              canEdit={canShowEditControls}
              onImproveProfile={triggerEdit}
              onOpenStorefront={() => setActiveTab('storefront')}
              isDark={localIsDark}
              themeColors={palette}
              appLanguage={appLanguage}
              fontScale={scale}
            />
          </>
        ) : null}

        {activeTab === 'storefront' ? (
          <View style={styles.storefrontStack}>
            {renderColorAndLogoPanel()}

            {/* Our Storefront Card */}
            <View
              style={[
                styles.cardBlock,
                { backgroundColor: palette.card, borderColor: palette.border },
              ]}
            >
              <View style={styles.cardHeaderRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardBlockTitle, { color: palette.text, fontSize: fs(16) }]}>
                    {`🏪 ${isHi ? 'हमारा स्टोरफ़्रंट' : 'Our Storefront'}`}
                  </Text>
                  <Text style={[styles.cardBlockSub, { color: palette.subtext, fontSize: fs(12) }]}>
                    {isHi
                      ? 'हमारे प्रोडक्ट्स · क्षमताएँ · ग्लोबल बायर्स के लिए'
                      : 'Our Products · Capabilities · For Global Buyers'}
                  </Text>
                </View>
                <TouchableOpacity onPress={handleShareProfile}>
                  <Text style={{ color: palette.amber, fontSize: fs(17), fontWeight: '800' }}>↗</Text>
                </TouchableOpacity>
              </View>

              <View
                style={[
                  styles.storeBannerBox,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <Text style={[styles.storeBannerLine, { color: palette.text, fontSize: fs(15) }]}>
                  {isHi ? 'एग्रो कमोडिटीज़' : 'Agro Commodities'}
                </Text>
                <Text style={[styles.storeBannerLine, { color: palette.text, fontSize: fs(14) }]}>
                  {isHi ? 'फ़ूड प्रोडक्ट्स' : 'Food Products'}
                </Text>
                <Text style={[styles.storeBannerLine, { color: palette.amber, fontSize: fs(12.5) }]}>
                  {isHi ? 'इंडस्ट्रियल रॉ मटेरियल' : 'Industrial Raw Materials'}
                </Text>
              </View>

              <View style={styles.trustGrid}>
                {[
                  {
                    id: 'qa',
                    icon: '🛡',
                    label: isHi ? 'क्वालिटी सुनिश्चित' : 'Quality Assured',
                    color: palette.amber,
                  },
                  {
                    id: 'er',
                    icon: '🚢',
                    label: isHi ? 'एक्सपोर्ट रेडी' : 'Export Ready',
                    color: palette.cyanBtn,
                  },
                  {
                    id: 'bs',
                    icon: '📦',
                    label: isHi ? 'बल्क सप्लाई' : 'Bulk Supply',
                    color: palette.amber,
                  },
                  {
                    id: 'gd',
                    icon: '🌐',
                    label: isHi ? 'ग्लोबल डिलीवरी' : 'Global Delivery',
                    color: palette.teal,
                  },
                ].map((item) => (
                  <View
                    key={item.id}
                    style={[
                      styles.trustPill,
                      { backgroundColor: palette.surface, borderColor: palette.border },
                    ]}
                  >
                    <Text style={{ fontSize: fs(13.5), color: item.color }}>{item.icon}</Text>
                    <Text
                      style={[styles.trustPillTxt, { color: palette.text, fontSize: fs(11.5) }]}
                      numberOfLines={1}
                    >
                      {item.label}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Product Categories */}
            <View
              style={[
                styles.cardBlock,
                { backgroundColor: palette.card, borderColor: palette.border },
              ]}
            >
              <View style={styles.cardHeaderRow}>
                <Text style={[styles.cardBlockTitle, { color: palette.text, fontSize: fs(15) }]}>
                  {`▤ ${isHi ? 'प्रोडक्ट कैटेगरीज़' : 'Product Categories'}`}
                </Text>
                <TouchableOpacity onPress={() => setActiveTab('products')}>
                  <Text style={{ color: palette.cyanBtn, fontSize: fs(12.5), fontWeight: '700' }}>
                    {isHi ? 'सभी देखें →' : 'View All →'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.catGrid}>
                {DEFAULT_CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    onPress={() => setActiveTab('products')}
                    style={[
                      styles.catTile,
                      { backgroundColor: palette.surface, borderColor: palette.border },
                    ]}
                  >
                    <Text style={{ fontSize: fs(16), marginBottom: 3 }}>{cat.icon}</Text>
                    <Text
                      style={[styles.catTileTxt, { color: palette.text, fontSize: fs(11.5) }]}
                      numberOfLines={1}
                    >
                      {isHi ? cat.nameHi : cat.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Featured Products */}
            <View
              style={[
                styles.cardBlock,
                { backgroundColor: palette.card, borderColor: palette.border },
              ]}
            >
              <View style={styles.cardHeaderRow}>
                <Text style={[styles.cardBlockTitle, { color: palette.text, fontSize: fs(15) }]}>
                  {`🔖 ${isHi ? 'फ़ीचर्ड प्रोडक्ट्स' : 'Featured Products'}`}
                </Text>
                <TouchableOpacity onPress={() => setActiveTab('products')}>
                  <Text style={{ color: palette.cyanBtn, fontSize: fs(12.5), fontWeight: '700' }}>
                    {isHi ? 'सभी देखें →' : 'View All →'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.featuredRow}>
                {(productsList.length > 0 ? productsList.slice(0, 2) : DEFAULT_FEATURED).map(
                  (prod, idx) => {
                    const pId = prod.id || `fp_${idx}`;
                    const isLiked = Boolean(likedIds[pId]);
                    const pImg =
                      prod.imageUrl || (Array.isArray(prod.images) && prod.images[0]) || null;
                    return (
                      <View
                        key={pId}
                        style={[
                          styles.featuredCard,
                          { backgroundColor: palette.surface, borderColor: palette.border },
                        ]}
                      >
                        <View style={[styles.featuredThumb, { backgroundColor: palette.card }]}>
                          {pImg ? (
                            <Image
                              source={{ uri: pImg }}
                              style={styles.featuredImgFill}
                              resizeMode="cover"
                            />
                          ) : null}
                          <TouchableOpacity onPress={() => toggleLike(pId)} style={styles.heartBtn}>
                            <Text
                              style={{
                                fontSize: fs(14),
                                color: isLiked ? '#F87171' : palette.subtext,
                              }}
                            >
                              {isLiked ? '♥' : '♡'}
                            </Text>
                          </TouchableOpacity>
                        </View>
                        <Text
                          style={[styles.featuredTitle, { color: palette.text, fontSize: fs(12.5) }]}
                          numberOfLines={1}
                        >
                          {prod.productName || prod.name}
                        </Text>
                        <Text
                          style={[
                            styles.featuredSub,
                            { color: palette.subtext, fontSize: fs(11) },
                          ]}
                          numberOfLines={1}
                        >
                          {prod.minimumOrderQuantity
                            ? `MOQ: ${prod.minimumOrderQuantity}`
                            : prod.subtitle || 'Export Quality'}
                        </Text>
                      </View>
                    );
                  }
                )}
              </View>
            </View>

            {/* Store Details */}
            <View
              style={[
                styles.cardBlock,
                { backgroundColor: palette.card, borderColor: palette.border },
              ]}
            >
              <Text
                style={[
                  styles.cardBlockTitle,
                  { color: palette.text, fontSize: fs(15), marginBottom: 4 },
                ]}
              >
                {`🏪 ${isHi ? 'स्टोर विवरण' : 'Store Details'}`}
              </Text>

              <View style={[styles.storeDetailRow, { borderBottomColor: palette.divider }]}>
                <Text style={{ color: palette.subtext, fontSize: fs(12) }}>
                  {isHi ? 'स्टोर URL' : 'Store URL'}
                </Text>
                <Text
                  style={{ color: palette.cyanBtn, fontSize: fs(12), fontWeight: '700' }}
                  numberOfLines={1}
                >
                  {storeUrl.replace(/^https?:\/\//, '')}
                </Text>
              </View>

              <View style={[styles.storeDetailRow, { borderBottomColor: palette.divider }]}>
                <Text style={{ color: palette.subtext, fontSize: fs(12) }}>
                  {isHi ? 'एक्सपोर्ट मार्केट्स' : 'Export Markets'}
                </Text>
                <Text
                  style={{ color: palette.text, fontSize: fs(12), fontWeight: '700' }}
                  numberOfLines={1}
                >
                  {business.exportMarkets || 'UAE, Saudi Arabia, Bangladesh +12'}
                </Text>
              </View>

              <View style={[styles.storeDetailRow, { borderBottomColor: palette.divider }]}>
                <Text style={{ color: palette.subtext, fontSize: fs(12) }}>
                  {isHi ? 'सप्लाई क्षमता' : 'Supply Capacity'}
                </Text>
                <Text
                  style={{ color: palette.text, fontSize: fs(12), fontWeight: '700' }}
                  numberOfLines={1}
                >
                  {business.supplyCapacity || 'Bulk | Container | Year-round'}
                </Text>
              </View>

              <View style={styles.storeDetailRow}>
                <Text style={{ color: palette.subtext, fontSize: fs(12) }}>MOQ</Text>
                <Text
                  style={{ color: palette.text, fontSize: fs(12), fontWeight: '700' }}
                  numberOfLines={1}
                >
                  {business.moqSummary || 'As per product & destination'}
                </Text>
              </View>
            </View>

            {/* Dual CTA Buttons */}
            <View style={styles.dualCtaRow}>
              <TouchableOpacity
                onPress={() =>
                  handleSharePayload(
                    `${isHi ? 'इन्क्वायरी' : 'Enquiry'} — ${displayCompanyName} (${storeUrl})`,
                    storeUrl
                  )
                }
                style={[styles.enquiryBtn, { backgroundColor: palette.cyanBtn }]}
              >
                <Text style={[styles.enquiryBtnTxt, { fontSize: fs(13) }]} numberOfLines={1}>
                  {`✉ ${isHi ? 'इन्क्वायरी भेजें' : 'Send Enquiry'}`}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleShareProfile}
                style={[
                  styles.fullStoreBtn,
                  { backgroundColor: palette.card, borderColor: palette.amber },
                ]}
              >
                <Text
                  style={[styles.fullStoreBtnTxt, { color: palette.amber, fontSize: fs(13) }]}
                  numberOfLines={1}
                >
                  {`↗ ${isHi ? 'पूरा स्टोर देखें' : 'View Full Store'}`}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Connected StorefrontPreview Component */}
            <StorefrontPreview
              profile={normalized}
              products={productsList}
              isBetaMode={isBetaMode}
              isDark={localIsDark}
              themeColors={palette}
              appLanguage={appLanguage}
              fontScale={scale}
              onShareWebStore={onShareStore || handleShareProfile}
              onExportCatalogPdf={onExportCatalogPdf}
              onExportTwoPageProfilePdf={onExportTwoPageProfilePdf}
              onQuickAddProduct={onQuickAddProduct || (() => pickImageAsset([4, 3], 'product'))}
              onAskSetuAi={onAskSetuAi}
            />
          </View>
        ) : null}

        {activeTab === 'products' ? (
          <View style={styles.storefrontStack}>
            <View
              style={[
                styles.cardBlock,
                { backgroundColor: palette.card, borderColor: palette.border },
              ]}
            >
              <Text style={[styles.cardBlockTitle, { color: palette.amber, fontSize: fs(15.5) }]}>
                {`📦 ${isHi ? 'कैटलॉग व मीडिया टूल्स' : 'Catalog & Media Tools'}`}
              </Text>

              <View style={styles.mediaActionsGrid}>
                <TouchableOpacity
                  onPress={() => pickImageAsset([4, 3], 'product')}
                  style={[
                    styles.mediaToolBtn,
                    { backgroundColor: palette.surface, borderColor: palette.teal },
                  ]}
                >
                  <Text style={{ color: palette.teal, fontSize: fs(11.5), fontWeight: '800' }}>
                    {`🖼 ${isHi ? 'इमेज पिकर' : 'Image Picker'}`}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => captureWithCamera('product')}
                  style={[
                    styles.mediaToolBtn,
                    { backgroundColor: palette.surface, borderColor: palette.amber },
                  ]}
                >
                  <Text style={{ color: palette.amber, fontSize: fs(11.5), fontWeight: '800' }}>
                    {`📷 ${isHi ? 'कैमरा' : 'Camera'}`}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={pickVideoAsset}
                  style={[
                    styles.mediaToolBtn,
                    { backgroundColor: palette.surface, borderColor: palette.cyanBtn },
                  ]}
                >
                  <Text style={{ color: palette.cyanBtn, fontSize: fs(11.5), fontWeight: '800' }}>
                    {`🎬 ${isHi ? 'वीडियो पिकर' : 'Video Picker'}`}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleShareProfile}
                  style={[
                    styles.mediaToolBtn,
                    { backgroundColor: palette.surface, borderColor: palette.border },
                  ]}
                >
                  <Text style={{ color: palette.text, fontSize: fs(11.5), fontWeight: '800' }}>
                    {`⇄ ${isHi ? 'कैटलॉग शेयर' : 'Share Catalog'}`}
                  </Text>
                </TouchableOpacity>
              </View>

              {mediaClips.length > 0 ? (
                <View style={{ gap: 6, marginTop: 4 }}>
                  <Text style={{ color: palette.subtext, fontSize: fs(11.5), fontWeight: '700' }}>
                    {isHi ? 'जुड़े हुए वीडियो:' : 'Attached Videos:'}
                  </Text>
                  {mediaClips.map((vc) => (
                    <Text key={vc.id} style={{ color: palette.text, fontSize: fs(12) }}>
                      {`▶ ${vc.title}`}
                    </Text>
                  ))}
                </View>
              ) : null}

              {productsList.length > 0 ? (
                productsList.map((prod, idx) => (
                  <View
                    key={prod.id || `prod_${idx}`}
                    style={[styles.listRowItem, { borderBottomColor: palette.divider }]}
                  >
                    <Text style={{ color: palette.text, fontSize: fs(13.5), fontWeight: '800' }}>
                      {prod.productName || prod.name}
                    </Text>
                    {prod.minimumOrderQuantity ? (
                      <Text style={{ color: palette.subtext, fontSize: fs(12), marginTop: 2 }}>
                        {`MOQ: ${prod.minimumOrderQuantity}`}
                      </Text>
                    ) : null}
                  </View>
                ))
              ) : (
                <Text style={{ color: palette.subtext, fontSize: fs(13) }}>
                  {isHi
                    ? 'अभी कोई प्रोडक्ट कैटलॉग में नहीं जोड़ा गया है।'
                    : 'No products added to catalog yet.'}
                </Text>
              )}
            </View>
          </View>
        ) : null}

        {activeTab === 'documents' ? (
          <View style={styles.storefrontStack}>
            <View
              style={[
                styles.cardBlock,
                { backgroundColor: palette.card, borderColor: palette.border },
              ]}
            >
              <View style={styles.mediaActionsGrid}>
                <TouchableOpacity
                  onPress={pickDocumentAsset}
                  style={[
                    styles.mediaToolBtn,
                    { backgroundColor: palette.surface, borderColor: palette.amber },
                  ]}
                >
                  <Text style={{ color: palette.amber, fontSize: fs(11.5), fontWeight: '800' }}>
                    {`📎 ${isHi ? 'डॉक्यूमेंट पिकर' : 'Document Picker'}`}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleShareProfile}
                  style={[
                    styles.mediaToolBtn,
                    { backgroundColor: palette.surface, borderColor: palette.teal },
                  ]}
                >
                  <Text style={{ color: palette.teal, fontSize: fs(11.5), fontWeight: '800' }}>
                    {`⇄ ${isHi ? 'शेयर करें' : 'Share Docs'}`}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <DocumentShowcase
              documents={documentsList}
              hasActivity={hasRecordedActivity}
              isVisitorView={isOwnProfile === false || isVisitorPreview}
              onSelectDocument={onSelectDocument}
              onUploadDocument={onUploadDocument || pickDocumentAsset}
              onRequestAccess={onRequestDocumentAccess}
              onShareSummary={onShareDocumentSummary || handleShareProfile}
              isDark={localIsDark}
              themeColors={palette}
              appLanguage={appLanguage}
              fontScale={scale}
            />
          </View>
        ) : null}

        {activeTab === 'activity' ? (
          <View style={styles.activityStack}>
            <ActivityStats
              stats={statsForActivity}
              responsePerformance={normalized.responsePerformance}
              hasUploadedDocuments={hasUploadedDocs}
              isDark={localIsDark}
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
                <Text style={[styles.cardBlockTitle, { color: palette.amber, fontSize: fs(15) }]}>
                  {`★ ${isHi ? 'इन-ऐप रेटिंग और रिव्यूज़' : 'In-App Ratings & Reviews'}`}
                </Text>
                <Text style={{ color: palette.teal, fontSize: fs(13.5), fontWeight: '900' }}>
                  {`★ ${ratingDisplay} (${reviewsList.length})`}
                </Text>
              </View>

              {reviewsList.length > 0 ? (
                reviewsList.map((rev, idx) => (
                  <View
                    key={rev.id || `rev_${idx}`}
                    style={[styles.listRowItem, { borderBottomColor: palette.divider }]}
                  >
                    <Text style={{ color: palette.text, fontSize: fs(13), fontWeight: '800' }}>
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
                <Text style={{ color: palette.subtext, fontSize: fs(12.5) }}>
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
            <Text style={[styles.cardBlockTitle, { color: palette.amber, fontSize: fs(15) }]}>
              {`⋯ ${isHi ? 'अतिरिक्त विकल्प, QR व मीडिया' : 'More Options, QR & Media'}`}
            </Text>

            <ProfileIdentity
              profile={normalized}
              isDark={localIsDark}
              themeColors={palette}
              appLanguage={appLanguage}
              fontScale={scale}
            />

            {/* In-App QR Card + Download / Share */}
            <View
              style={[
                styles.qrCard,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <Text style={{ color: palette.text, fontSize: fs(13), fontWeight: '800' }}>
                {isHi ? 'स्टोर QR कोड' : 'Store QR Code'}
              </Text>
              <View style={styles.qrWhiteFrame}>
                <Image
                  source={{ uri: qrImageUrl }}
                  style={{ width: 164, height: 164 }}
                  resizeMode="contain"
                />
              </View>
              <Text
                style={{ color: palette.subtext, fontSize: fs(11), textAlign: 'center' }}
                numberOfLines={1}
              >
                {storeUrl}
              </Text>
              <View style={{ flexDirection: 'row', gap: 8, width: '100%' }}>
                <TouchableOpacity
                  onPress={handleDownloadOrShareQr}
                  style={[
                    styles.qrActionBtn,
                    { backgroundColor: palette.amber },
                  ]}
                >
                  <Text style={{ color: '#041018', fontSize: fs(11.5), fontWeight: '900' }}>
                    {`⬇ ${isHi ? 'डाउनलोड / शेयर QR' : 'Download / Share QR'}`}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleShareProfile}
                  style={[
                    styles.qrActionBtn,
                    {
                      backgroundColor: palette.card,
                      borderColor: palette.teal,
                      borderWidth: 1,
                    },
                  ]}
                >
                  <Text style={{ color: palette.teal, fontSize: fs(11.5), fontWeight: '800' }}>
                    {`⇄ ${isHi ? 'लिंक शेयर' : 'Share Link'}`}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.mediaActionsGrid}>
              <TouchableOpacity
                onPress={() => pickImageAsset([1, 1], 'photo')}
                style={[
                  styles.mediaToolBtn,
                  { backgroundColor: palette.surface, borderColor: palette.teal },
                ]}
              >
                <Text style={{ color: palette.teal, fontSize: fs(11.5), fontWeight: '800' }}>
                  {`🖼 ${isHi ? 'फ़ोटो चुनें' : 'Pick Photo'}`}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => captureWithCamera('photo')}
                style={[
                  styles.mediaToolBtn,
                  { backgroundColor: palette.surface, borderColor: palette.amber },
                ]}
              >
                <Text style={{ color: palette.amber, fontSize: fs(11.5), fontWeight: '800' }}>
                  {`📷 ${isHi ? 'कैमरा फ़ोटो' : 'Take Photo'}`}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={pickVideoAsset}
                style={[
                  styles.mediaToolBtn,
                  { backgroundColor: palette.surface, borderColor: palette.cyanBtn },
                ]}
              >
                <Text style={{ color: palette.cyanBtn, fontSize: fs(11.5), fontWeight: '800' }}>
                  {`🎬 ${isHi ? 'वीडियो जोड़ें' : 'Pick Video'}`}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={pickDocumentAsset}
                style={[
                  styles.mediaToolBtn,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <Text style={{ color: palette.text, fontSize: fs(11.5), fontWeight: '800' }}>
                  {`📎 ${isHi ? 'फ़ाइल चुनें' : 'Pick Doc'}`}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}
      </ScrollView>

      {/* Bottom Navigation Bar (Normal Tabs, No '+' Button) */}
      <View
        style={[
          styles.bottomNavWrap,
          { backgroundColor: palette.dockBg, borderTopColor: palette.border },
        ]}
      >
        {BOTTOM_TABS.map((tab) => {
          const isSelected = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              activeOpacity={0.85}
              style={[
                styles.bottomTabBtn,
                isSelected && {
                  backgroundColor: palette.amber,
                },
              ]}
            >
              <Text
                style={{
                  fontSize: fs(15.5),
                  color: isSelected ? '#041018' : palette.subtext,
                  fontWeight: '800',
                }}
              >
                {tab.icon}
              </Text>
              <Text
                style={{
                  fontSize: fs(10),
                  color: isSelected ? '#041018' : palette.subtext,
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderBottomWidth: 1,
    gap: 9,
  },
  backTouch: { padding: 4 },
  backGlyph: { fontWeight: '800' },
  brandBadge: {
    width: 32,
    height: 32,
    borderRadius: 9,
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
    paddingHorizontal: 15,
    paddingTop: 12,
    paddingBottom: 6,
    gap: 8,
  },
  screenHeadingTxt: { fontWeight: '900' },
  ratingTopPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  ratingTopTxt: { fontWeight: '900' },
  topTabStrip: {
    marginHorizontal: 14,
    marginBottom: 8,
    borderRadius: 13,
    borderWidth: 1,
    maxHeight: 56,
  },
  topTabStripContent: {
    paddingHorizontal: 6,
    paddingVertical: 5,
    gap: 4,
    alignItems: 'center',
  },
  topTabItem: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  scrollBody: { paddingHorizontal: 14, paddingTop: 4, gap: 14, paddingBottom: 106 },
  coverBox: {
    height: 182,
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
    padding: 18,
  },
  coverBannerRight: { alignItems: 'flex-end', gap: 4 },
  coverCompanyBanner: { fontWeight: '900', textAlign: 'right' },
  coverTagline: { fontWeight: '700', textAlign: 'right' },
  changeCoverBtn: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  changeCoverTxt: { fontWeight: '700' },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: -28,
    paddingHorizontal: 4,
  },
  portraitRing: {
    width: 98,
    height: 98,
    borderRadius: 49,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  crownGlyph: { position: 'absolute', top: -16, fontWeight: '900' },
  portraitImg: { width: 90, height: 90, borderRadius: 45 },
  initialsCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialsTxt: { fontWeight: '900' },
  miniCameraBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideBadgesCol: { flex: 1, marginTop: 30, alignItems: 'flex-end', gap: 6 },
  fastBadgeChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  metaBlock: { gap: 4, paddingHorizontal: 2 },
  nameInline: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  personNameTxt: { fontWeight: '900', flexShrink: 1 },
  blueTickCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blueTickGlyph: { color: '#FFFFFF', fontSize: 11, fontWeight: '900' },
  designationTxt: { fontWeight: '600' },
  companyHighlightTxt: { fontWeight: '800', marginTop: 1 },
  businessTypeTxt: { fontWeight: '600' },
  locationTxt: { fontWeight: '600' },
  overviewRatingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  quickActionsRow: { flexDirection: 'row', gap: 8 },
  primaryActionBtn: {
    flex: 1,
    paddingVertical: 11,
    paddingHorizontal: 8,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryActionTxt: { color: '#041018', fontWeight: '900' },
  secondaryActionBtn: {
    flex: 1,
    paddingVertical: 11,
    paddingHorizontal: 8,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryActionTxt: { fontWeight: '800' },
  metricsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 15,
    borderWidth: 1,
    paddingVertical: 12,
  },
  metricCell: { flex: 1, alignItems: 'center', gap: 3 },
  metricIcon: { fontWeight: '800' },
  metricNum: { fontWeight: '900' },
  metricLbl: { fontWeight: '600' },
  metricDivider: { width: 1, height: 38 },
  cardBlock: {
    borderRadius: 15,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  cardBlockTitle: { fontWeight: '800' },
  cardBlockSub: { fontWeight: '500', marginTop: 2 },
  aboutContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  aboutBodyTxt: { fontWeight: '500' },
  aboutVisualBox: {
    width: 80,
    height: 80,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glanceSplitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  glanceRowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    gap: 8,
  },
  glanceValWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
  },
  strengthColumn: {
    alignItems: 'center',
    gap: 8,
  },
  strengthRingOuter: {
    width: 88,
    height: 88,
    borderRadius: 44,
    borderWidth: 3.5,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 6,
  },
  improvePillBtn: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  autoMatchPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 7,
  },
  modeToggleChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  scopeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  scopeBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
  },
  swatchGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  swatchChip: {
    width: '31.5%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 9,
    borderWidth: 1,
  },
  swatchDot: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
  },
  bgChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  customHexRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  hexPreview: {
    width: 32,
    height: 32,
    borderRadius: 8,
  },
  hexInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontWeight: '700',
  },
  applyHexBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  storefrontStack: { gap: 14 },
  storeBannerBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 15,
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
    paddingHorizontal: 10,
    paddingVertical: 9,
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
    borderRadius: 11,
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
    padding: 9,
    gap: 5,
  },
  featuredThumb: {
    height: 94,
    borderRadius: 9,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    padding: 6,
  },
  featuredImgFill: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  heartBtn: { padding: 2, zIndex: 2 },
  featuredTitle: { fontWeight: '800' },
  featuredSub: { fontWeight: '500' },
  storeDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 9,
    borderBottomWidth: 1,
    gap: 10,
  },
  dualCtaRow: { flexDirection: 'row', gap: 10 },
  enquiryBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  enquiryBtnTxt: { color: '#041018', fontWeight: '900' },
  fullStoreBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullStoreBtnTxt: { fontWeight: '900' },
  qrCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    alignItems: 'center',
    gap: 8,
  },
  qrWhiteFrame: {
    backgroundColor: '#FFFFFF',
    padding: 8,
    borderRadius: 12,
  },
  qrActionBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mediaActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  mediaToolBtn: {
    width: '48.5%',
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  activityStack: { gap: 14 },
  listRowItem: { paddingVertical: 9, borderBottomWidth: 1 },
  bottomNavWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    paddingVertical: 7,
    borderTopWidth: 1,
  },
  bottomTabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    borderRadius: 11,
    gap: 2,
  },
});
