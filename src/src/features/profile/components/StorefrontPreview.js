/**
 * Trade SETUU — Digital Storefront & 2-Page Quick Company Profile Component
 * File: src/src/features/profile/components/StorefrontPreview.js
 */

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Modal,
  StyleSheet,
  Share,
  Linking,
  Alert,
} from 'react-native';

const DEFAULT_PRODUCTS = [
  {
    id: 'def_basmati',
    name: '1121 Sella Basmati Rice',
    category: 'Rice',
    spec: 'Extra Long Grain · Sortex Clean · Moisture <12.5%',
    moq: '1 x 20ft FCL (24 MT)',
    priceLabel: 'FOB Quote on Request',
    img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&q=75',
  },
  {
    id: 'def_parboiled',
    name: 'Non-Basmati Parboiled Rice',
    category: 'Rice',
    spec: '5% Broken · Silky Polish · Export Grade',
    moq: '1 x 20ft FCL (25 MT)',
    priceLabel: 'FOB / CIF Quote on Request',
    img: 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6?auto=format&fit=crop&w=600&q=75',
  },
  {
    id: 'def_maize',
    name: 'Yellow Maize (Feed & Starch)',
    category: 'Maize',
    spec: 'Moisture <14% · Aflatoxin <20ppb · Bulk/Bagged',
    moq: '500 MT',
    priceLabel: 'CIF / FOB Quote on Request',
    img: 'https://images.unsplash.com/photo-1551754655-cd27e38d2076?auto=format&fit=crop&w=600&q=75',
  },
  {
    id: 'def_turmeric',
    name: 'Turmeric (Whole & Powder)',
    category: 'Turmeric',
    spec: 'High Curcumin · Sun-Dried · Food Grade',
    moq: '5 MT',
    priceLabel: 'On Enquiry',
    img: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=600&q=75',
  },
  {
    id: 'def_spices',
    name: 'Export Spices & Whole Masala',
    category: 'Spices',
    spec: 'Cleaned & Graded · Export Packaging Ready',
    moq: '2 MT',
    priceLabel: 'On Enquiry',
    img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=75',
  },
];

const STOREFRONT_STRINGS = {
  English: {
    headerTitle: 'Digital Storefront',
    headerSub: 'Verified export showcase, product specifications & buyer connect',
    storeUrlLabel: 'Storefront Link',
    copyOrShareUrl: 'Share Link',
    productsHeading: 'Products & Specifications',
    moqLabel: 'MOQ',
    capacityTitle: 'Supply & Trade Terms',
    monthlyCapacityLabel: 'Monthly Supply Capacity',
    paymentTermsLabel: 'Payment & Delivery Terms',
    sendEnquiry: 'Send Enquiry',
    viewCatalogPdf: 'View Catalog PDF',
    exportCatalogPdf: 'Share Catalog PDF',
    openTwoPageProfile: '2-Page Company Profile',
    modalTitle: 'Quick Company Profile (Max 2 Pages)',
    modalSub: 'Tailor a crisp 2-page profile for a specific buyer inquiry',
    themeLabel: 'Trade SETUU Theme',
    pageOneHeading: 'Page 1 · Company Snapshot',
    overviewInputLabel: 'Editable Company Overview',
    overviewPlaceholder: 'Describe your core business, export/import focus, and strengths...',
    askAiDraft: 'SETU AI Draft',
    askAiPolish: 'SETU AI Polish',
    aiSuggestionTitle: 'SETU AI Suggestion Ready',
    applyOneClick: 'OK · Apply Directly',
    dismissAi: 'Dismiss',
    pageTwoHeading: 'Page 2 · Products, Capacity & Terms',
    selectProductsLabel: 'Select Products / Varieties for Buyer',
    quickAddPlaceholder: 'Quick add product/variety (e.g., 1121 Sella Basmati)...',
    quickAddBtn: '+ Add',
    capacityInputLabel: 'Monthly Supply Capacity',
    capacityPlaceholder: 'e.g., 500 MT / Month or 20 Containers / Month',
    paymentInputLabel: 'Payment & Trade Terms',
    paymentTermsPlaceholder: 'e.g., LC at Sight, 30% Advance + 70% against BL, FOB/CIF',
    previewTwoPage: 'Preview 2-Page Layout',
    exportTwoPagePdf: 'Generate 2-Page PDF',
    noProductsYet: 'No products added yet. Use Quick Add above to include items.',
    enquirySentTitle: 'Enquiry Ready',
  },
  हिन्दी: {
    headerTitle: 'डिजिटल स्टोरफ़्रंट',
    headerSub: 'सत्यापित एक्सपोर्ट शोकेस, प्रोडक्ट स्पेसिफिकेशन और बायर कनेक्ट',
    storeUrlLabel: 'स्टोरफ़्रंट लिंक',
    copyOrShareUrl: 'लिंक शेयर करें',
    productsHeading: 'प्रोडक्ट्स और स्पेसिफिकेशन्स',
    moqLabel: 'MOQ',
    capacityTitle: 'सप्लाई और ट्रेड शर्तें',
    monthlyCapacityLabel: 'मासिक सप्लाई क्षमता',
    paymentTermsLabel: 'पेमेंट और डिलीवरी शर्तें',
    sendEnquiry: 'इन्क्वायरी भेजें',
    viewCatalogPdf: 'कैटलॉग PDF देखें',
    exportCatalogPdf: 'कैटलॉग PDF शेयर करें',
    openTwoPageProfile: '2-पेज कंपनी प्रोफ़ाइल',
    modalTitle: 'क्विक कंपनी प्रोफ़ाइल (अधिकतम 2 पेज)',
    modalSub: 'बायर की खास मांग के हिसाब से 2-पेज की सटीक प्रोफ़ाइल तैयार करें',
    themeLabel: 'Trade SETUU थीम',
    pageOneHeading: 'पेज 1 · कंपनी परिचय',
    overviewInputLabel: 'एडिटेबल कंपनी ओवरव्यू',
    overviewPlaceholder: 'अपनी कंपनी, मुख्य कमोडिटी और बिज़नेस क्षमता लिखें...',
    askAiDraft: 'SETU AI ड्राफ़्ट',
    askAiPolish: 'SETU AI पॉलिश',
    aiSuggestionTitle: 'SETU AI सुझाव तैयार है',
    applyOneClick: 'OK · सीधे लागू करें',
    dismissAi: 'हटाएँ',
    pageTwoHeading: 'पेज 2 · प्रोडक्ट्स, क्षमता और शर्तें',
    selectProductsLabel: 'बायर के लिए प्रोडक्ट्स / वैरायटी चुनें',
    quickAddPlaceholder: 'नया प्रोडक्ट/वैरायटी जोड़ें (जैसे 1121 Sella Rice)...',
    quickAddBtn: '+ जोड़ें',
    capacityInputLabel: 'मासिक सप्लाई क्षमता (Monthly Capacity)',
    capacityPlaceholder: 'जैसे 500 MT / माह या 20 कंटेनर / माह',
    paymentInputLabel: 'पेमेंट और ट्रेड शर्तें',
    paymentTermsPlaceholder: 'जैसे LC at Sight, 30% Advance + 70% BL, FOB/CIF',
    previewTwoPage: '2-पेज प्रीव्यू देखें',
    exportTwoPagePdf: '2-पेज PDF बनाएँ',
    noProductsYet: 'अभी कोई प्रोडक्ट नहीं है। ऊपर Quick Add से जोड़ें।',
    enquirySentTitle: 'इन्क्वायरी तैयार',
  },
};

const PROFILE_THEMES = [
  { id: 'setuu_teal_amber', label: 'Teal & Soft Amber', bg: '#091822', border: '#F59E0B', accent: '#14B8A6' },
  { id: 'executive_navy', label: 'Executive Navy', bg: '#10192B', border: '#F59E0B', accent: '#2DD4BF' },
  { id: 'gold_prestige', label: 'Soft Amber Prestige', bg: '#1A1610', border: '#F59E0B', accent: '#F59E0B' },
];

function getStrings(appLanguage) {
  return STOREFRONT_STRINGS[appLanguage] || STOREFRONT_STRINGS.English;
}

function sanitizeSlug(raw) {
  return (
    String(raw || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'uaexim'
  );
}

export default function StorefrontPreview({
  profile = {},
  products = [],
  isVisitorView = false,
  isDark = true,
  themeColors = null,
  appLanguage = 'English',
  fontScale = 1,
  onSendEnquiry,
  onShareWebStore,
  onExportCatalogPdf,
  onExportTwoPageProfilePdf,
  onQuickAddProduct,
  onAskSetuAi,
  style,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const strings = useMemo(() => getStrings(appLanguage), [appLanguage]);

  const business = profile?.business || {};
  const storefront = profile?.storefront || {};
  const visibility = profile?.visibility || {};

  const slug = sanitizeSlug(storefront.slug || business.companyName || 'uaexim');
  const shareableStoreUrl = `https://tradesetuu.com/store/${slug}`;
  const uniqueProfileQrPayload = `tradesetuu://profile/${slug}`;
  const uniqueDeskQrPayload = `tradesetuu://setu-desk/${slug}`;

  const [builderOpen, setBuilderOpen] = useState(false);
  const [selectedThemeId, setSelectedThemeId] = useState('setuu_teal_amber');
  const [customOverview, setCustomOverview] = useState(business.description || '');
  const [monthlyCapacity, setMonthlyCapacity] = useState(business.supplyCapacity || '');
  const [paymentTerms, setPaymentTerms] = useState(business.paymentTerms || '');
  const [quickItemText, setQuickItemText] = useState('');
  const [localAddedItems, setLocalAddedItems] = useState([]);
  const [selectedItemIds, setSelectedItemIds] = useState({});
  const [aiSuggestedText, setAiSuggestedText] = useState('');
  const [aiTargetField, setAiTargetField] = useState('overview');
  const [showTwoPagePreview, setShowTwoPagePreview] = useState(false);

  useEffect(() => {
    if (!customOverview && business.description) {
      setCustomOverview(business.description);
    }
  }, [business.description, customOverview]);

  useEffect(() => {
    if (!monthlyCapacity && business.supplyCapacity) {
      setMonthlyCapacity(business.supplyCapacity);
    }
  }, [business.supplyCapacity, monthlyCapacity]);

  useEffect(() => {
    if (!paymentTerms && business.paymentTerms) {
      setPaymentTerms(business.paymentTerms);
    }
  }, [business.paymentTerms, paymentTerms]);

  const palette = useMemo(() => {
    const base = isDark
      ? {
          card: '#0C1E2C',
          surface: '#091722',
          pillBg: '#122738',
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
          card: '#FFFFFF',
          surface: '#E9EEF3',
          pillBg: '#DCE4EC',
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
    const mergedAccent = themeColors.teal || themeColors.accent || base.teal;
    const mergedAmber = themeColors.amber || themeColors.gold || base.amber;
    return {
      ...base,
      ...themeColors,
      teal: mergedAccent,
      tealSoft: themeColors.tealSoft || themeColors.accentSoft || base.tealSoft,
      amber: mergedAmber,
      amberSoft: themeColors.amberSoft || base.amberSoft,
      accent: mergedAccent,
      accentSoft: themeColors.accentSoft || base.accentSoft,
    };
  }, [themeColors, isDark]);

  const displayProducts = useMemo(() => {
    const sourceList =
      Array.isArray(products) && products.length > 0 ? products : DEFAULT_PRODUCTS;
    return sourceList.map((p, i) => {
      const fallback = DEFAULT_PRODUCTS[i % DEFAULT_PRODUCTS.length];
      const showPrice = storefront.showProductPrices !== false;
      return {
        id: p.id || `prod_${i}`,
        name: p.productName || p.name || fallback.name,
        category: p.category || fallback.category,
        spec:
          p.spec ||
          p.description ||
          [p.variety, p.grade].filter(Boolean).join(' · ') ||
          fallback.spec,
        moq: p.moq || fallback.moq,
        priceLabel: showPrice
          ? p.price || p.priceLabel || fallback.priceLabel
          : 'Quote on Request',
        img: p.imageUrl || p.img || fallback.img,
      };
    });
  }, [products, storefront.showProductPrices]);

  const combinedItems = useMemo(() => {
    const base = displayProducts.map((p) => ({
      id: p.id,
      name: p.name,
      meta: [p.category, p.moq].filter(Boolean).join(' · '),
    }));
    return [...base, ...localAddedItems];
  }, [displayProducts, localAddedItems]);

  const activeTheme = useMemo(
    () => PROFILE_THEMES.find((t) => t.id === selectedThemeId) || PROFILE_THEMES[0],
    [selectedThemeId]
  );

  const toggleItemSelection = (itemId) => {
    setSelectedItemIds((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  const handleQuickAdd = () => {
    const trimmed = quickItemText.trim();
    if (!trimmed) return;
    const newItem = {
      id: `quick_${Date.now()}`,
      name: trimmed,
      meta: 'Custom added for buyer profile',
    };
    setLocalAddedItems((prev) => [...prev, newItem]);
    setSelectedItemIds((prev) => ({ ...prev, [newItem.id]: true }));
    setQuickItemText('');
    if (typeof onQuickAddProduct === 'function') {
      onQuickAddProduct(newItem);
    }
  };

  const handleRequestAiHelp = async (mode, field = 'overview') => {
    setAiTargetField(field);
    if (typeof onAskSetuAi === 'function') {
      try {
        const result = await onAskSetuAi({
          mode,
          field,
          companyName: business.companyName || '',
          currentText: field === 'overview' ? customOverview : paymentTerms,
          selectedItems: combinedItems.filter((it) => selectedItemIds[it.id]),
        });
        if (result) {
          setAiSuggestedText(String(result));
          return;
        }
      } catch (_e) {}
    }

    const companyLabel = business.companyName || 'UA EXIM Overseas';
    const selectedNames = combinedItems
      .filter((it) => selectedItemIds[it.id])
      .map((it) => it.name)
      .join(', ');

    if (field === 'overview') {
      const draft =
        mode === 'polish' && customOverview.trim()
          ? `${customOverview.trim()} Committed to consistent export quality, transparent documentation, and timely global dispatch.`
          : `${companyLabel} is an international trade enterprise specializing in quality-assured supply${
              selectedNames ? ` of ${selectedNames}` : ''
            }, backed by reliable sourcing, compliance readiness, and responsive buyer support.`;
      setAiSuggestedText(draft);
    } else {
      setAiSuggestedText(
        'Standard Trade Terms: Irrevocable LC at Sight or 30% Advance + 70% against scanned Bill of Lading (BL). Inspection & quality certificate provided prior to shipment.'
      );
    }
  };

  const handleApplyAiSuggestion = () => {
    if (!aiSuggestedText) return;
    if (aiTargetField === 'overview') {
      setCustomOverview(aiSuggestedText);
    } else if (aiTargetField === 'terms') {
      setPaymentTerms(aiSuggestedText);
    }
    setAiSuggestedText('');
  };

  const handleShareUrlPress = async () => {
    if (typeof onShareWebStore === 'function') {
      onShareWebStore(shareableStoreUrl);
      return;
    }
    try {
      await Share.share({
        message: `${business.companyName || 'Trade SETUU Storefront'}: ${shareableStoreUrl}`,
        url: shareableStoreUrl,
      });
    } catch (_e) {}
  };

  const handleEnquiryPress = (productItem = null) => {
    const companyName = business.companyName || 'UA EXIM Overseas';
    const enquiryPayload = {
      companyName,
      storeUrl: shareableStoreUrl,
      product: productItem || null,
    };
    if (typeof onSendEnquiry === 'function') {
      onSendEnquiry(enquiryPayload);
      return;
    }
    const text = productItem
      ? `Hello ${companyName}, enquiry regarding ${productItem.name} (${productItem.moq}). Store: ${shareableStoreUrl}`
      : `Hello ${companyName}, trade enquiry via ${shareableStoreUrl}`;

    if (visibility.businessPhone !== 'private' && business.businessPhone) {
      const cleanPhone = String(business.businessPhone).replace(/[^0-9]/g, '');
      if (cleanPhone) {
        Linking.openURL(
          `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`
        ).catch(() => {});
        return;
      }
    }
    Alert.alert(strings.enquirySentTitle, text);
  };

  const handleCatalogPdfPress = () => {
    const payload = {
      type: 'FULL_CATALOG_PDF',
      companyName: business.companyName || 'UA EXIM Overseas',
      storeUrl: shareableStoreUrl,
      products: displayProducts,
      lastPage: {
        storeUrl: shareableStoreUrl,
        profileQr: uniqueProfileQrPayload,
        deskQr: uniqueDeskQrPayload,
      },
    };
    if (typeof onExportCatalogPdf === 'function') {
      onExportCatalogPdf(payload);
      return;
    }
    Alert.alert(
      isVisitorView ? strings.viewCatalogPdf : strings.exportCatalogPdf,
      `${business.companyName || 'UA EXIM Overseas'} · ${displayProducts.length} products`
    );
  };

  const handleExportTwoPage = () => {
    const chosen = combinedItems.filter((it) => selectedItemIds[it.id]);
    const payload = {
      type: 'TWO_PAGE_COMPANY_PROFILE_PDF',
      maxPages: 2,
      theme: activeTheme,
      page1: {
        companyName: business.companyName || '',
        logoUrl: business.logoUrl || null,
        overview: customOverview,
        establishedYear: business.establishedYear || null,
        location: [business.city, business.country].filter(Boolean).join(', '),
      },
      page2: {
        products: chosen.length > 0 ? chosen : combinedItems,
        monthlyCapacity: monthlyCapacity.trim(),
        paymentTerms: paymentTerms.trim(),
        profileQr: uniqueProfileQrPayload,
        deskQr: uniqueDeskQrPayload,
      },
    };
    if (typeof onExportTwoPageProfilePdf === 'function') {
      onExportTwoPageProfilePdf(payload);
      return;
    }
    Alert.alert(
      strings.exportTwoPagePdf,
      `${business.companyName || 'Company'} · ${chosen.length || combinedItems.length} items`
    );
  };

  const capacityText =
    monthlyCapacity || business.supplyCapacity || '500+ MT / Month · Export Ready';
  const termsText =
    paymentTerms ||
    business.paymentTerms ||
    'FOB / CIF · LC at Sight or Advance + BL against Inspection';

  return (
    <View style={[styles.wrap, style]}>
      <View
        style={[
          styles.card,
          { backgroundColor: palette.card, borderColor: palette.border },
        ]}
      >
        <Text style={[styles.sectionTitle, { color: palette.amber, fontSize: fs(15.5) }]}>
          {strings.headerTitle}
        </Text>
        <Text style={[styles.sectionSub, { color: palette.subtext, fontSize: fs(12) }]}>
          {strings.headerSub}
        </Text>

        {/* Store URL Pill */}
        <View
          style={[
            styles.urlBox,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={[styles.urlLabel, { color: palette.subtext, fontSize: fs(10.5) }]}>
              {strings.storeUrlLabel}
            </Text>
            <Text
              style={[styles.urlValue, { color: palette.teal, fontSize: fs(12) }]}
              numberOfLines={1}
            >
              {shareableStoreUrl}
            </Text>
          </View>
          {!isVisitorView ? (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleShareUrlPress}
              style={[styles.urlShareBtn, { backgroundColor: palette.teal }]}
            >
              <Text style={[styles.urlShareBtnTxt, { fontSize: fs(11.5) }]}>
                {strings.copyOrShareUrl}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Visual Product Cards */}
        <Text style={[styles.subHeading, { color: palette.text, fontSize: fs(13.5) }]}>
          {strings.productsHeading}
        </Text>

        <View style={styles.productList}>
          {displayProducts.map((prod) => (
            <View
              key={prod.id}
              style={[
                styles.productCard,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
              <Image
                source={{ uri: prod.img }}
                style={styles.productThumb}
                resizeMode="cover"
              />
              <View style={styles.productInfo}>
                <View style={styles.productTopRow}>
                  <Text
                    style={[styles.productName, { color: palette.text, fontSize: fs(13) }]}
                    numberOfLines={1}
                  >
                    {prod.name}
                  </Text>
                  <Text
                    style={[styles.productPrice, { color: palette.amber, fontSize: fs(11) }]}
                    numberOfLines={1}
                  >
                    {prod.priceLabel}
                  </Text>
                </View>

                <Text
                  style={[styles.productSpec, { color: palette.subtext, fontSize: fs(11) }]}
                  numberOfLines={2}
                >
                  {prod.spec}
                </Text>

                <View style={styles.productBottomRow}>
                  <Text
                    style={[styles.productMoq, { color: palette.teal, fontSize: fs(11) }]}
                    numberOfLines={1}
                  >
                    {`${strings.moqLabel}: ${prod.moq}`}
                  </Text>

                  {isVisitorView ? (
                    <TouchableOpacity
                      onPress={() => handleEnquiryPress(prod)}
                      style={[styles.miniEnquiryBtn, { backgroundColor: palette.teal }]}
                    >
                      <Text style={[styles.miniEnquiryTxt, { fontSize: fs(10.5) }]}>
                        {strings.sendEnquiry}
                      </Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Supply Capacity & Trade Terms */}
        <View
          style={[
            styles.termsBox,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.termsHeading, { color: palette.amber, fontSize: fs(12.5) }]}>
            {strings.capacityTitle}
          </Text>
          <View style={styles.termsLine}>
            <Text style={{ color: palette.subtext, fontSize: fs(11.5) }}>
              {strings.monthlyCapacityLabel}
            </Text>
            <Text
              style={{ color: palette.text, fontSize: fs(11.5), fontWeight: '800' }}
              numberOfLines={1}
            >
              {capacityText}
            </Text>
          </View>
          <View style={[styles.termsLine, { marginTop: 6 }]}>
            <Text style={{ color: palette.subtext, fontSize: fs(11.5) }}>
              {strings.paymentTermsLabel}
            </Text>
            <Text
              style={{ color: palette.text, fontSize: fs(11.5), fontWeight: '700', flex: 1, textAlign: 'right' }}
              numberOfLines={2}
            >
              {termsText}
            </Text>
          </View>
        </View>

        {/* Mode-aware CTA Buttons: Visitor vs Owner */}
        {isVisitorView ? (
          <View style={styles.actionRow}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleCatalogPdfPress}
              style={[
                styles.secondaryActionBtn,
                { backgroundColor: palette.tealSoft, borderColor: palette.teal },
              ]}
            >
              <Text style={[styles.secondaryActionTxt, { color: palette.teal, fontSize: fs(12) }]}>
                {`📄 ${strings.viewCatalogPdf}`}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handleEnquiryPress(null)}
              style={[styles.primaryActionBtn, { backgroundColor: palette.amber }]}
            >
              <Text style={[styles.primaryActionTxt, { fontSize: fs(12) }]}>
                {`✉ ${strings.sendEnquiry}`}
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.actionRow}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={handleCatalogPdfPress}
              style={[
                styles.secondaryActionBtn,
                { backgroundColor: palette.tealSoft, borderColor: palette.teal },
              ]}
            >
              <Text style={[styles.secondaryActionTxt, { color: palette.teal, fontSize: fs(12) }]}>
                {`▤ ${strings.exportCatalogPdf}`}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => setBuilderOpen(true)}
              style={[styles.primaryActionBtn, { backgroundColor: palette.amber }]}
            >
              <Text style={[styles.primaryActionTxt, { fontSize: fs(12) }]}>
                {`✎ ${strings.openTwoPageProfile}`}
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Owner-only 2-Page Company Profile Builder Modal */}
      {!isVisitorView ? (
        <Modal
          visible={builderOpen}
          animationType="slide"
          transparent
          onRequestClose={() => setBuilderOpen(false)}
        >
          <View style={styles.modalBackdrop}>
            <View
              style={[
                styles.modalSheet,
                { backgroundColor: palette.card, borderColor: palette.border },
              ]}
            >
              <View style={[styles.modalHeader, { borderBottomColor: palette.divider }]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.modalTitle, { color: palette.amber, fontSize: fs(15.5) }]}>
                    {strings.modalTitle}
                  </Text>
                  <Text style={[styles.modalSub, { color: palette.subtext, fontSize: fs(11.5) }]}>
                    {strings.modalSub}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setBuilderOpen(false)}
                  style={[styles.closePill, { backgroundColor: palette.surface }]}
                >
                  <Text style={[styles.closePillTxt, { color: palette.text, fontSize: fs(13) }]}>
                    ✕
                  </Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.modalBody}
              >
                <Text style={[styles.fieldLabel, { color: palette.amber, fontSize: fs(12) }]}>
                  {strings.themeLabel}
                </Text>
                <View style={styles.themeRow}>
                  {PROFILE_THEMES.map((th) => {
                    const active = th.id === selectedThemeId;
                    return (
                      <TouchableOpacity
                        key={th.id}
                        onPress={() => setSelectedThemeId(th.id)}
                        style={[
                          styles.themeChip,
                          {
                            backgroundColor: th.bg,
                            borderColor: active ? th.border : palette.border,
                            borderWidth: active ? 2 : 1,
                          },
                        ]}
                      >
                        <Text
                          style={{ color: '#FFFFFF', fontSize: fs(10.5), fontWeight: '800' }}
                          numberOfLines={1}
                        >
                          {th.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View
                  style={[
                    styles.pageBlock,
                    { backgroundColor: palette.surface, borderColor: palette.border },
                  ]}
                >
                  <Text style={[styles.pageBlockHeader, { color: palette.teal, fontSize: fs(13) }]}>
                    {strings.pageOneHeading}
                  </Text>

                  <Text style={[styles.fieldLabel, { color: palette.subtext, fontSize: fs(11.5) }]}>
                    {strings.overviewInputLabel}
                  </Text>
                  <TextInput
                    value={customOverview}
                    onChangeText={setCustomOverview}
                    placeholder={strings.overviewPlaceholder}
                    placeholderTextColor={palette.subtext}
                    multiline
                    style={[
                      styles.textArea,
                      {
                        color: palette.text,
                        backgroundColor: palette.card,
                        borderColor: palette.border,
                        fontSize: fs(12.5),
                      },
                    ]}
                  />

                  <View style={styles.aiBtnRow}>
                    <TouchableOpacity
                      onPress={() => handleRequestAiHelp('draft', 'overview')}
                      style={[
                        styles.aiMiniBtn,
                        { borderColor: palette.teal, backgroundColor: palette.tealSoft },
                      ]}
                    >
                      <Text style={[styles.aiMiniBtnTxt, { color: palette.teal, fontSize: fs(11.5) }]}>
                        {`🤖 ${strings.askAiDraft}`}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleRequestAiHelp('polish', 'overview')}
                      style={[
                        styles.aiMiniBtn,
                        { borderColor: palette.amber, backgroundColor: palette.amberSoft },
                      ]}
                    >
                      <Text style={[styles.aiMiniBtnTxt, { color: palette.amber, fontSize: fs(11.5) }]}>
                        {`✨ ${strings.askAiPolish}`}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {aiSuggestedText ? (
                    <View
                      style={[
                        styles.aiSuggestionCard,
                        { backgroundColor: palette.card, borderColor: palette.amber },
                      ]}
                    >
                      <Text
                        style={[
                          styles.aiSuggestionHead,
                          { color: palette.amber, fontSize: fs(11.5) },
                        ]}
                      >
                        {strings.aiSuggestionTitle}
                      </Text>
                      <Text
                        style={[
                          styles.aiSuggestionBody,
                          { color: palette.text, fontSize: fs(12) },
                        ]}
                      >
                        {aiSuggestedText}
                      </Text>
                      <View style={styles.aiSuggestionActions}>
                        <TouchableOpacity
                          onPress={handleApplyAiSuggestion}
                          style={[styles.applyBtn, { backgroundColor: palette.teal }]}
                        >
                          <Text style={[styles.applyBtnTxt, { fontSize: fs(11.5) }]}>
                            {strings.applyOneClick}
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => setAiSuggestedText('')}
                          style={styles.dismissBtn}
                        >
                          <Text style={{ color: palette.subtext, fontSize: fs(11.5), fontWeight: '700' }}>
                            {strings.dismissAi}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ) : null}
                </View>

                <View
                  style={[
                    styles.pageBlock,
                    { backgroundColor: palette.surface, borderColor: palette.border },
                  ]}
                >
                  <Text style={[styles.pageBlockHeader, { color: palette.amber, fontSize: fs(13) }]}>
                    {strings.pageTwoHeading}
                  </Text>

                  <Text style={[styles.fieldLabel, { color: palette.subtext, fontSize: fs(11.5) }]}>
                    {strings.selectProductsLabel}
                  </Text>

                  <View style={styles.quickAddRow}>
                    <TextInput
                      value={quickItemText}
                      onChangeText={setQuickItemText}
                      placeholder={strings.quickAddPlaceholder}
                      placeholderTextColor={palette.subtext}
                      style={[
                        styles.quickInput,
                        {
                          color: palette.text,
                          backgroundColor: palette.card,
                          borderColor: palette.border,
                          fontSize: fs(12),
                        },
                      ]}
                    />
                    <TouchableOpacity
                      onPress={handleQuickAdd}
                      style={[styles.quickAddBtn, { backgroundColor: palette.amber }]}
                    >
                      <Text style={[styles.quickAddBtnTxt, { fontSize: fs(12) }]}>
                        {strings.quickAddBtn}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  {combinedItems.length === 0 ? (
                    <Text style={[styles.emptyTxt, { color: palette.subtext, fontSize: fs(11.5) }]}>
                      {strings.noProductsYet}
                    </Text>
                  ) : (
                    <View style={styles.itemsWrap}>
                      {combinedItems.map((item) => {
                        const checked = Boolean(selectedItemIds[item.id]);
                        return (
                          <TouchableOpacity
                            key={item.id}
                            onPress={() => toggleItemSelection(item.id)}
                            style={[
                              styles.itemChip,
                              {
                                backgroundColor: checked ? palette.tealSoft : palette.card,
                                borderColor: checked ? palette.teal : palette.border,
                              },
                            ]}
                          >
                            <Text
                              style={{
                                color: checked ? palette.teal : palette.text,
                                fontSize: fs(12),
                                fontWeight: '700',
                              }}
                            >
                              {`${checked ? '☑' : '☐'} ${item.name}`}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}

                  <Text
                    style={[
                      styles.fieldLabel,
                      { color: palette.subtext, fontSize: fs(11.5), marginTop: 10 },
                    ]}
                  >
                    {strings.capacityInputLabel}
                  </Text>
                  <TextInput
                    value={monthlyCapacity}
                    onChangeText={setMonthlyCapacity}
                    placeholder={strings.capacityPlaceholder}
                    placeholderTextColor={palette.subtext}
                    style={[
                      styles.singleInput,
                      {
                        color: palette.text,
                        backgroundColor: palette.card,
                        borderColor: palette.border,
                        fontSize: fs(12.5),
                      },
                    ]}
                  />

                  <Text
                    style={[
                      styles.fieldLabel,
                      { color: palette.subtext, fontSize: fs(11.5), marginTop: 10 },
                    ]}
                  >
                    {strings.paymentInputLabel}
                  </Text>
                  <TextInput
                    value={paymentTerms}
                    onChangeText={setPaymentTerms}
                    placeholder={strings.paymentTermsPlaceholder}
                    placeholderTextColor={palette.subtext}
                    multiline
                    style={[
                      styles.textArea,
                      {
                        color: palette.text,
                        backgroundColor: palette.card,
                        borderColor: palette.border,
                        fontSize: fs(12.5),
                      },
                    ]}
                  />
                  <View style={styles.aiBtnRow}>
                    <TouchableOpacity
                      onPress={() => handleRequestAiHelp('draft', 'terms')}
                      style={[
                        styles.aiMiniBtn,
                        { borderColor: palette.amber, backgroundColor: palette.amberSoft },
                      ]}
                    >
                      <Text style={[styles.aiMiniBtnTxt, { color: palette.amber, fontSize: fs(11.5) }]}>
                        {`🤖 ${strings.askAiDraft}`}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {showTwoPagePreview ? (
                  <View
                    style={[
                      styles.previewCard,
                      {
                        backgroundColor: activeTheme.bg,
                        borderColor: activeTheme.border,
                      },
                    ]}
                  >
                    <Text style={{ color: activeTheme.accent, fontSize: fs(12), fontWeight: '900' }}>
                      {`PAGE 1 / 2 · ${business.companyName || 'Company Profile'}`}
                    </Text>
                    <Text style={{ color: '#F0F6FA', fontSize: fs(12), marginTop: 4 }}>
                      {customOverview || strings.overviewPlaceholder}
                    </Text>
                    <View style={styles.previewDivider} />
                    <Text style={{ color: activeTheme.border, fontSize: fs(12), fontWeight: '900' }}>
                      PAGE 2 / 2 · PRODUCTS, CAPACITY & TERMS
                    </Text>
                    <Text style={{ color: '#F0F6FA', fontSize: fs(11.5), marginTop: 4 }}>
                      {`Items: ${
                        combinedItems
                          .filter((it) => selectedItemIds[it.id])
                          .map((it) => it.name)
                          .join(', ') || 'All listed products'
                      }`}
                    </Text>
                    {monthlyCapacity ? (
                      <Text style={{ color: '#CBD5E1', fontSize: fs(11.5), marginTop: 2 }}>
                        {`Capacity: ${monthlyCapacity}`}
                      </Text>
                    ) : null}
                    {paymentTerms ? (
                      <Text style={{ color: '#CBD5E1', fontSize: fs(11.5), marginTop: 2 }}>
                        {`Terms: ${paymentTerms}`}
                      </Text>
                    ) : null}
                    <Text style={{ color: activeTheme.accent, fontSize: fs(10.5), marginTop: 6 }}>
                      {`QR: ${uniqueDeskQrPayload} · ${uniqueProfileQrPayload}`}
                    </Text>
                  </View>
                ) : null}

                <View style={styles.actionRow}>
                  <TouchableOpacity
                    onPress={() => setShowTwoPagePreview((v) => !v)}
                    style={[
                      styles.secondaryActionBtn,
                      { backgroundColor: palette.tealSoft, borderColor: palette.teal },
                    ]}
                  >
                    <Text
                      style={[styles.secondaryActionTxt, { color: palette.teal, fontSize: fs(12) }]}
                    >
                      {strings.previewTwoPage}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={handleExportTwoPage}
                    style={[styles.primaryActionBtn, { backgroundColor: palette.amber }]}
                  >
                    <Text style={[styles.primaryActionTxt, { fontSize: fs(12) }]}>
                      {strings.exportTwoPagePdf}
                    </Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 11,
  },
  sectionTitle: {
    fontWeight: '900',
  },
  sectionSub: {
    fontWeight: '500',
  },
  urlBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    gap: 10,
  },
  urlLabel: {
    fontWeight: '700',
  },
  urlValue: {
    fontWeight: '800',
    marginTop: 2,
  },
  urlShareBtn: {
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 9,
  },
  urlShareBtnTxt: {
    color: '#06121C',
    fontWeight: '900',
  },
  subHeading: {
    fontWeight: '800',
    marginTop: 2,
  },
  productList: {
    gap: 9,
  },
  productCard: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 9,
    gap: 10,
    alignItems: 'center',
  },
  productThumb: {
    width: 72,
    height: 72,
    borderRadius: 10,
  },
  productInfo: {
    flex: 1,
    gap: 3,
  },
  productTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  productName: {
    fontWeight: '800',
    flex: 1,
  },
  productPrice: {
    fontWeight: '800',
  },
  productSpec: {
    fontWeight: '500',
  },
  productBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 2,
  },
  productMoq: {
    fontWeight: '700',
    flex: 1,
  },
  miniEnquiryBtn: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 7,
  },
  miniEnquiryTxt: {
    color: '#06121C',
    fontWeight: '900',
  },
  termsBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 11,
  },
  termsHeading: {
    fontWeight: '800',
    marginBottom: 6,
  },
  termsLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  primaryActionBtn: {
    flex: 1,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryActionTxt: {
    color: '#06121C',
    fontWeight: '900',
  },
  secondaryActionBtn: {
    flex: 1,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryActionTxt: {
    fontWeight: '800',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 8, 14, 0.72)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    maxHeight: '90%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    gap: 10,
  },
  modalTitle: {
    fontWeight: '900',
  },
  modalSub: {
    fontWeight: '500',
    marginTop: 2,
  },
  closePill: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closePillTxt: {
    fontWeight: '800',
  },
  modalBody: {
    padding: 14,
    gap: 10,
    paddingBottom: 28,
  },
  fieldLabel: {
    fontWeight: '700',
  },
  themeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  themeChip: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  pageBlock: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 8,
  },
  pageBlockHeader: {
    fontWeight: '900',
  },
  textArea: {
    minHeight: 74,
    borderRadius: 10,
    borderWidth: 1,
    padding: 10,
    textAlignVertical: 'top',
  },
  singleInput: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  aiBtnRow: {
    flexDirection: 'row',
    gap: 8,
  },
  aiMiniBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  aiMiniBtnTxt: {
    fontWeight: '800',
  },
  aiSuggestionCard: {
    borderRadius: 11,
    borderWidth: 1,
    padding: 10,
    gap: 6,
  },
  aiSuggestionHead: {
    fontWeight: '900',
  },
  aiSuggestionBody: {
    fontWeight: '500',
  },
  aiSuggestionActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 2,
  },
  applyBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  applyBtnTxt: {
    color: '#061318',
    fontWeight: '900',
  },
  dismissBtn: {
    paddingVertical: 6,
  },
  quickAddRow: {
    flexDirection: 'row',
    gap: 8,
  },
  quickInput: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  quickAddBtn: {
    paddingHorizontal: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickAddBtnTxt: {
    color: '#061318',
    fontWeight: '900',
  },
  emptyTxt: {
    fontWeight: '500',
  },
  itemsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  itemChip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
  },
  previewCard: {
    borderRadius: 13,
    borderWidth: 1.5,
    padding: 12,
  },
  previewDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.14)',
    marginVertical: 8,
  },
});
