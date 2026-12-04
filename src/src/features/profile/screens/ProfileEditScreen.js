/**
 * Trade SETUU — Profile & Business Edit Screen
 * File: src/src/features/profile/screens/ProfileEditScreen.js
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  Switch,
  StyleSheet,
  Alert,
  StatusBar,
} from 'react-native';

import {
  PROFILE_IDENTITY_MODES,
  createNormalizedProfile,
} from '../data/profileSchema';

const EDIT_STRINGS = {
  English: {
    screenTitle: 'Edit Profile & Business',
    saveBtn: 'Save',
    cancelBtn: 'Cancel',
    identityModeTitle: 'Identity Display Mode',
    modeBoth: 'Personal + Business',
    modePersonal: 'Personal Only',
    modeBusiness: 'Business Only',
    mediaTitle: 'Cover & Profile Photo',
    pickCover: 'Choose Cover',
    pickPhoto: 'Choose Photo',
    showPhotoLabel: 'Show Personal Photo on Profile',
    personalTitle: 'Personal Details',
    fullNameLabel: 'Full Name',
    designationLabel: 'Role / Designation',
    businessTitle: 'Business Details',
    companyNameLabel: 'Company / Trade Name',
    businessTypeLabel: 'Business Type (Exporter, Trader, Manufacturer...)',
    taglineLabel: 'Tagline',
    descriptionLabel: 'Business Overview / About',
    cityLabel: 'City',
    countryLabel: 'Country',
    websiteLabel: 'Website',
    aiDraftBtn: 'SETU AI Draft',
    aiPolishBtn: 'SETU AI Polish',
    aiReadyLabel: 'SETU AI Draft Ready',
    applyBtn: 'OK · Apply',
    storefrontTitle: 'Storefront & Privacy',
    storeSlugLabel: 'Storefront URL Slug',
    showPricesLabel: 'Show Product Prices publicly',
    showContactLabel: 'Show Contact Details in Storefront',
    publicEmailLabel: 'Make Business Email Public',
    publicPhoneLabel: 'Make Business Phone Public',
    productsTitle: 'Products in Catalog',
    productNamePh: 'Product name (e.g., 1121 Sella Rice)',
    productMoqPh: 'MOQ (e.g., 25 MT)',
    pickProdImg: 'Product Image',
    changeProdImg: 'Change Image',
    addProductBtn: '+ Add Product',
    removeBtn: 'Remove',
  },
  हिन्दी: {
    screenTitle: 'प्रोफ़ाइल और बिज़नेस एडिट करें',
    saveBtn: 'सेव करें',
    cancelBtn: 'रद्द करें',
    identityModeTitle: 'पहचान डिस्प्ले मोड',
    modeBoth: 'पर्सनल + बिज़नेस',
    modePersonal: 'सिर्फ़ पर्सनल',
    modeBusiness: 'सिर्फ़ बिज़नेस',
    mediaTitle: 'कवर और प्रोफ़ाइल फ़ोटो',
    pickCover: 'कवर चुनें',
    pickPhoto: 'फ़ोटो चुनें',
    showPhotoLabel: 'प्रोफ़ाइल पर पर्सनल फ़ोटो दिखाएँ',
    personalTitle: 'व्यक्तिगत विवरण',
    fullNameLabel: 'पूरा नाम',
    designationLabel: 'पद / भूमिका',
    businessTitle: 'बिज़नेस विवरण',
    companyNameLabel: 'कंपनी / ट्रेड नाम',
    businessTypeLabel: 'बिज़नेस प्रकार (एक्सपोर्टर, ट्रेडर, मैन्युफ़ैक्चरर...)',
    taglineLabel: 'टैगलाइन',
    descriptionLabel: 'बिज़नेस ओवरव्यू / परिचय',
    cityLabel: 'शहर',
    countryLabel: 'देश',
    websiteLabel: 'वेबसाइट',
    aiDraftBtn: 'SETU AI ड्राफ़्ट',
    aiPolishBtn: 'SETU AI पॉलिश',
    aiReadyLabel: 'SETU AI सुझाव तैयार है',
    applyBtn: 'OK · लागू करें',
    storefrontTitle: 'स्टोरफ़्रंट और प्राइवेसी',
    storeSlugLabel: 'स्टोरफ़्रंट URL स्लग',
    showPricesLabel: 'प्रोडक्ट रेट सार्वजनिक दिखाएँ',
    showContactLabel: 'स्टोरफ़्रंट में कॉन्टैक्ट दिखाएँ',
    publicEmailLabel: 'बिज़नेस ईमेल पब्लिक करें',
    publicPhoneLabel: 'बिज़नेस फ़ोन पब्लिक करें',
    productsTitle: 'कैटलॉग प्रोडक्ट्स',
    productNamePh: 'प्रोडक्ट नाम (जैसे 1121 Sella Rice)',
    productMoqPh: 'MOQ (जैसे 25 MT)',
    pickProdImg: 'प्रोडक्ट इमेज',
    changeProdImg: 'इमेज बदलें',
    addProductBtn: '+ प्रोडक्ट जोड़ें',
    removeBtn: 'हटाएँ',
  },
};

function getEditStrings(appLanguage) {
  return EDIT_STRINGS[appLanguage] || EDIT_STRINGS.English;
}

export default function ProfileEditScreen({
  profile: rawProfile = {},
  isDark = true,
  themeColors = null,
  appLanguage = 'English',
  fontScale = 1,
  onCancel,
  onSave,
  onProfileChange,
  onAskSetuAi,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const strings = useMemo(() => getEditStrings(appLanguage), [appLanguage]);

  const initial = useMemo(() => createNormalizedProfile(rawProfile), [rawProfile]);

  const [identityMode, setIdentityMode] = useState(initial.identityMode);
  const [personal, setPersonal] = useState(initial.personal);
  const [business, setBusiness] = useState(initial.business);
  const [visibility, setVisibility] = useState(initial.visibility);
  const [storefront, setStorefront] = useState(initial.storefront);
  const [products, setProducts] = useState(initial.products);

  const [newProdName, setNewProdName] = useState('');
  const [newProdMoq, setNewProdMoq] = useState('');
  const [newProdImageUrl, setNewProdImageUrl] = useState(null);
  const [aiDraft, setAiDraft] = useState('');

  const palette = useMemo(() => {
    if (themeColors) {
      return {
        teal: themeColors.accent || '#14B8A6',
        tealSoft: themeColors.accentSoft || 'rgba(20, 184, 166, 0.16)',
        amber: themeColors.gold || '#F59E0B',
        amberSoft: 'rgba(245, 158, 11, 0.16)',
        ...themeColors,
        accent: themeColors.accent || '#14B8A6',
        accentSoft: themeColors.accentSoft || 'rgba(20, 184, 166, 0.16)',
      };
    }
    return isDark
      ? {
          bg: '#06121C',
          card: '#0C1E2C',
          surface: '#091722',
          border: '#1B3A4E',
          text: '#F0F6FA',
          subtext: '#95AEC0',
          accent: '#14B8A6',
          accentSoft: 'rgba(20, 184, 166, 0.16)',
          teal: '#14B8A6',
          tealSoft: 'rgba(20, 184, 166, 0.16)',
          amber: '#F59E0B',
          amberSoft: 'rgba(245, 158, 11, 0.16)',
        }
      : {
          bg: '#F4F7FA',
          card: '#FFFFFF',
          surface: '#E9EEF3',
          border: '#CBD5E1',
          text: '#0F172A',
          subtext: '#475569',
          accent: '#0F8A80',
          accentSoft: 'rgba(15, 138, 128, 0.14)',
          teal: '#0F8A80',
          tealSoft: 'rgba(15, 138, 128, 0.14)',
          amber: '#D97706',
          amberSoft: 'rgba(217, 119, 6, 0.14)',
        };
  }, [themeColors, isDark]);

  const pickImageUri = useCallback(
    async (aspect = [1, 1]) => {
      try {
        const ImagePicker = await import('expo-image-picker');
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm?.granted) {
          Alert.alert(strings.mediaTitle, 'Media permission is required.');
          return null;
        }
        const res = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions?.Images || ['images'],
          allowsEditing: true,
          aspect,
          quality: 0.85,
        });
        if (!res?.canceled && res?.assets?.[0]?.uri) {
          return res.assets[0].uri;
        }
        return null;
      } catch (_e) {
        Alert.alert(strings.mediaTitle, 'Unable to open image picker.');
        return null;
      }
    },
    [strings.mediaTitle]
  );

  const pickImageFor = useCallback(
    async (target) => {
      const uri = await pickImageUri(target === 'cover' ? [16, 9] : [1, 1]);
      if (!uri) return;
      if (target === 'cover') {
        setBusiness((prev) => ({ ...prev, coverImageUrl: uri }));
      } else if (target === 'new_product') {
        setNewProdImageUrl(uri);
      } else {
        setPersonal((prev) => ({ ...prev, photoUrl: uri }));
      }
    },
    [pickImageUri]
  );

  const handlePickProductImage = useCallback(
    async (prodId) => {
      const uri = await pickImageUri([4, 3]);
      if (!uri) return;
      setProducts((prev) =>
        prev.map((p) =>
          p.id === prodId
            ? { ...p, imageUrl: uri, images: [uri] }
            : p
        )
      );
    },
    [pickImageUri]
  );

  const handleAiAction = useCallback(
    async (mode) => {
      if (typeof onAskSetuAi === 'function') {
        const reply = await onAskSetuAi({
          mode,
          field: 'businessDescription',
          companyName: business.companyName,
          currentText: business.description,
        });
        if (reply) {
          setAiDraft(String(reply));
          return;
        }
      }

      const name = business.companyName || 'Our enterprise';
      const loc = [business.city, business.country].filter(Boolean).join(', ');
      if (mode === 'polish' && business.description?.trim()) {
        setAiDraft(
          `${business.description.trim()} Focused on reliable sourcing, quality consistency, and transparent trade execution.`
        );
      } else {
        setAiDraft(
          `${name}${loc ? ` (${loc})` : ''} operates in B2B trade and supply, delivering dependable product quality, clear specifications, and timely dispatch.`
        );
      }
    },
    [onAskSetuAi, business]
  );

  const handleAddProduct = useCallback(() => {
    const trimmed = newProdName.trim();
    if (!trimmed) return;
    const item = {
      id: `prod_${Date.now()}`,
      productName: trimmed,
      minimumOrderQuantity: newProdMoq.trim(),
      imageUrl: newProdImageUrl || null,
      images: newProdImageUrl ? [newProdImageUrl] : [],
    };
    setProducts((prev) => [...prev, item]);
    setNewProdName('');
    setNewProdMoq('');
    setNewProdImageUrl(null);
  }, [newProdName, newProdMoq, newProdImageUrl]);

  const handleRemoveProduct = useCallback((id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const handleSavePress = useCallback(() => {
    const updated = createNormalizedProfile({
      ...initial,
      identityMode,
      personal,
      business,
      visibility,
      storefront,
      products,
      activityStats: {
        ...(initial.activityStats || {}),
        productsCount: products.length,
      },
    });
    if (typeof onSave === 'function') {
      onSave(updated);
    }
    if (typeof onProfileChange === 'function') {
      onProfileChange(updated);
    }
  }, [
    initial,
    identityMode,
    personal,
    business,
    visibility,
    storefront,
    products,
    onSave,
    onProfileChange,
  ]);

  const inputStyle = [
    styles.input,
    {
      backgroundColor: palette.surface,
      borderColor: palette.border,
      color: palette.text,
      fontSize: fs(12.5),
    },
  ];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: palette.bg }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={palette.bg}
      />

      <View
        style={[
          styles.topBar,
          { backgroundColor: palette.card, borderBottomColor: palette.border },
        ]}
      >
        <TouchableOpacity
          onPress={() => {
            if (typeof onCancel === 'function') onCancel();
          }}
          style={styles.headerBtn}
        >
          <Text style={[styles.cancelTxt, { color: palette.subtext, fontSize: fs(13) }]}>
            {strings.cancelBtn}
          </Text>
        </TouchableOpacity>

        <Text
          style={[styles.headerTitle, { color: palette.text, fontSize: fs(15) }]}
          numberOfLines={1}
        >
          {strings.screenTitle}
        </Text>

        <TouchableOpacity
          onPress={handleSavePress}
          style={[styles.savePill, { backgroundColor: palette.amber }]}
        >
          <Text style={[styles.saveTxt, { fontSize: fs(12.5) }]}>
            {strings.saveBtn}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* Identity Mode */}
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.sectionTitle, { color: palette.amber, fontSize: fs(14) }]}>
            {strings.identityModeTitle}
          </Text>
          <View style={styles.modeRow}>
            {[
              { id: PROFILE_IDENTITY_MODES.BOTH, label: strings.modeBoth },
              { id: PROFILE_IDENTITY_MODES.PERSONAL, label: strings.modePersonal },
              { id: PROFILE_IDENTITY_MODES.BUSINESS, label: strings.modeBusiness },
            ].map((m) => {
              const active = identityMode === m.id;
              return (
                <TouchableOpacity
                  key={m.id}
                  onPress={() => setIdentityMode(m.id)}
                  style={[
                    styles.modeChip,
                    {
                      backgroundColor: active ? palette.amberSoft : palette.surface,
                      borderColor: active ? palette.amber : palette.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? palette.amber : palette.text,
                      fontSize: fs(11.5),
                      fontWeight: '800',
                    }}
                    numberOfLines={1}
                  >
                    {m.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Cover & Profile Photo */}
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.sectionTitle, { color: palette.amber, fontSize: fs(14) }]}>
            {strings.mediaTitle}
          </Text>
          <View style={styles.mediaRow}>
            <View style={styles.mediaBox}>
              {business.coverImageUrl ? (
                <Image source={{ uri: business.coverImageUrl }} style={styles.thumb} />
              ) : (
                <View style={[styles.thumbPlaceholder, { backgroundColor: palette.surface }]}>
                  <Text style={{ color: palette.subtext, fontSize: fs(11) }}>Cover</Text>
                </View>
              )}
              <TouchableOpacity
                onPress={() => pickImageFor('cover')}
                style={[styles.smallBtn, { borderColor: palette.amber, backgroundColor: palette.amberSoft }]}
              >
                <Text style={{ color: palette.amber, fontSize: fs(11.5), fontWeight: '700' }}>
                  {strings.pickCover}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.mediaBox}>
              {personal.photoUrl ? (
                <Image source={{ uri: personal.photoUrl }} style={styles.thumb} />
              ) : (
                <View style={[styles.thumbPlaceholder, { backgroundColor: palette.surface }]}>
                  <Text style={{ color: palette.subtext, fontSize: fs(11) }}>Photo</Text>
                </View>
              )}
              <TouchableOpacity
                onPress={() => pickImageFor('photo')}
                style={[styles.smallBtn, { borderColor: palette.teal, backgroundColor: palette.tealSoft }]}
              >
                <Text style={{ color: palette.teal, fontSize: fs(11.5), fontWeight: '700' }}>
                  {strings.pickPhoto}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.switchRow}>
            <Text style={[styles.switchLabel, { color: palette.text, fontSize: fs(12.5) }]}>
              {strings.showPhotoLabel}
            </Text>
            <Switch
              value={personal.showPersonalPhoto !== false}
              onValueChange={(val) =>
                setPersonal((prev) => ({ ...prev, showPersonalPhoto: val }))
              }
              trackColor={{ false: palette.border, true: palette.teal }}
            />
          </View>
        </View>

        {/* Personal Details */}
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.sectionTitle, { color: palette.amber, fontSize: fs(14) }]}>
            {strings.personalTitle}
          </Text>
          <Text style={[styles.label, { color: palette.subtext, fontSize: fs(11.5) }]}>
            {strings.fullNameLabel}
          </Text>
          <TextInput
            value={personal.fullName}
            onChangeText={(t) => setPersonal((p) => ({ ...p, fullName: t }))}
            placeholderTextColor={palette.subtext}
            style={inputStyle}
          />
          <Text style={[styles.label, { color: palette.subtext, fontSize: fs(11.5) }]}>
            {strings.designationLabel}
          </Text>
          <TextInput
            value={personal.designation}
            onChangeText={(t) => setPersonal((p) => ({ ...p, designation: t }))}
            placeholderTextColor={palette.subtext}
            style={inputStyle}
          />
        </View>

        {/* Business Details + SETU AI */}
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.sectionTitle, { color: palette.amber, fontSize: fs(14) }]}>
            {strings.businessTitle}
          </Text>

          <Text style={[styles.label, { color: palette.subtext, fontSize: fs(11.5) }]}>
            {strings.companyNameLabel}
          </Text>
          <TextInput
            value={business.companyName}
            onChangeText={(t) => setBusiness((b) => ({ ...b, companyName: t }))}
            placeholderTextColor={palette.subtext}
            style={inputStyle}
          />

          <Text style={[styles.label, { color: palette.subtext, fontSize: fs(11.5) }]}>
            {strings.businessTypeLabel}
          </Text>
          <TextInput
            value={business.businessType}
            onChangeText={(t) => setBusiness((b) => ({ ...b, businessType: t }))}
            placeholderTextColor={palette.subtext}
            style={inputStyle}
          />

          <Text style={[styles.label, { color: palette.subtext, fontSize: fs(11.5) }]}>
            {strings.taglineLabel}
          </Text>
          <TextInput
            value={business.tagline}
            onChangeText={(t) => setBusiness((b) => ({ ...b, tagline: t }))}
            placeholderTextColor={palette.subtext}
            style={inputStyle}
          />

          <Text style={[styles.label, { color: palette.subtext, fontSize: fs(11.5) }]}>
            {strings.descriptionLabel}
          </Text>
          <TextInput
            value={business.description}
            onChangeText={(t) => setBusiness((b) => ({ ...b, description: t }))}
            placeholderTextColor={palette.subtext}
            multiline
            style={[...inputStyle, styles.area]}
          />

          <View style={styles.aiRow}>
            <TouchableOpacity
              onPress={() => handleAiAction('draft')}
              style={[styles.aiBtn, { borderColor: palette.teal, backgroundColor: palette.tealSoft }]}
            >
              <Text style={{ color: palette.teal, fontSize: fs(11.5), fontWeight: '800' }}>
                {`🤖 ${strings.aiDraftBtn}`}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleAiAction('polish')}
              style={[styles.aiBtn, { borderColor: palette.amber, backgroundColor: palette.amberSoft }]}
            >
              <Text style={{ color: palette.amber, fontSize: fs(11.5), fontWeight: '800' }}>
                {`✨ ${strings.aiPolishBtn}`}
              </Text>
            </TouchableOpacity>
          </View>

          {aiDraft ? (
            <View
              style={[
                styles.aiBox,
                { backgroundColor: palette.surface, borderColor: palette.amber },
              ]}
            >
              <Text style={{ color: palette.amber, fontSize: fs(11.5), fontWeight: '800' }}>
                {strings.aiReadyLabel}
              </Text>
              <Text style={{ color: palette.text, fontSize: fs(12), marginTop: 4 }}>
                {aiDraft}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setBusiness((b) => ({ ...b, description: aiDraft }));
                  setAiDraft('');
                }}
                style={[styles.applyBtn, { backgroundColor: palette.teal }]}
              >
                <Text style={{ color: '#061318', fontSize: fs(11.5), fontWeight: '900' }}>
                  {strings.applyBtn}
                </Text>
              </TouchableOpacity>
            </View>
          ) : null}

          <View style={styles.twoCol}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[styles.label, { color: palette.subtext, fontSize: fs(11.5) }]}>
                {strings.cityLabel}
              </Text>
              <TextInput
                value={business.city}
                onChangeText={(t) => setBusiness((b) => ({ ...b, city: t }))}
                style={inputStyle}
              />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[styles.label, { color: palette.subtext, fontSize: fs(11.5) }]}>
                {strings.countryLabel}
              </Text>
              <TextInput
                value={business.country}
                onChangeText={(t) => setBusiness((b) => ({ ...b, country: t }))}
                style={inputStyle}
              />
            </View>
          </View>

          <Text style={[styles.label, { color: palette.subtext, fontSize: fs(11.5) }]}>
            {strings.websiteLabel}
          </Text>
          <TextInput
            value={business.website}
            onChangeText={(t) => setBusiness((b) => ({ ...b, website: t }))}
            style={inputStyle}
          />
        </View>

        {/* Products Quick Manager + Product Image Picker */}
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.sectionTitle, { color: palette.amber, fontSize: fs(14) }]}>
            {strings.productsTitle}
          </Text>
          <View style={styles.twoCol}>
            <TextInput
              value={newProdName}
              onChangeText={setNewProdName}
              placeholder={strings.productNamePh}
              placeholderTextColor={palette.subtext}
              style={[...inputStyle, { flex: 1.4 }]}
            />
            <TextInput
              value={newProdMoq}
              onChangeText={setNewProdMoq}
              placeholder={strings.productMoqPh}
              placeholderTextColor={palette.subtext}
              style={[...inputStyle, { flex: 1 }]}
            />
          </View>

          <View style={styles.prodImgPickerRow}>
            {newProdImageUrl ? (
              <Image source={{ uri: newProdImageUrl }} style={styles.prodThumb} />
            ) : (
              <View style={[styles.prodThumbEmpty, { backgroundColor: palette.surface, borderColor: palette.border }]}>
                <Text style={{ color: palette.subtext, fontSize: fs(10) }}>Img</Text>
              </View>
            )}
            <TouchableOpacity
              onPress={() => pickImageFor('new_product')}
              style={[styles.smallBtn, { borderColor: palette.amber, backgroundColor: palette.amberSoft }]}
            >
              <Text style={{ color: palette.amber, fontSize: fs(11.5), fontWeight: '800' }}>
                {newProdImageUrl ? strings.changeProdImg : strings.pickProdImg}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={handleAddProduct}
            style={[styles.addBtn, { backgroundColor: palette.teal }]}
          >
            <Text style={{ color: '#061318', fontSize: fs(12), fontWeight: '900' }}>
              {strings.addProductBtn}
            </Text>
          </TouchableOpacity>

          {products.map((p, i) => {
            const pImg = p.imageUrl || (Array.isArray(p.images) && p.images[0]) || null;
            return (
              <View
                key={p.id || `p_${i}`}
                style={[
                  styles.prodRow,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                {pImg ? (
                  <Image source={{ uri: pImg }} style={styles.prodThumb} />
                ) : (
                  <View style={[styles.prodThumbEmpty, { backgroundColor: palette.card, borderColor: palette.border }]}>
                    <Text style={{ color: palette.subtext, fontSize: fs(10) }}>Img</Text>
                  </View>
                )}

                <View style={{ flex: 1 }}>
                  <Text style={{ color: palette.text, fontSize: fs(12.5), fontWeight: '700' }}>
                    {p.productName || p.name}
                  </Text>
                  {p.minimumOrderQuantity ? (
                    <Text style={{ color: palette.subtext, fontSize: fs(11) }}>
                      {`MOQ: ${p.minimumOrderQuantity}`}
                    </Text>
                  ) : null}
                </View>

                <TouchableOpacity
                  onPress={() => handlePickProductImage(p.id)}
                  style={{ marginRight: 8 }}
                >
                  <Text style={{ color: palette.amber, fontSize: fs(11), fontWeight: '800' }}>
                    {strings.changeProdImg}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => handleRemoveProduct(p.id)}>
                  <Text style={{ color: '#F87171', fontSize: fs(11.5), fontWeight: '800' }}>
                    {strings.removeBtn}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>

        {/* Storefront & Privacy */}
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.sectionTitle, { color: palette.amber, fontSize: fs(14) }]}>
            {strings.storefrontTitle}
          </Text>

          <Text style={[styles.label, { color: palette.subtext, fontSize: fs(11.5) }]}>
            {strings.storeSlugLabel}
          </Text>
          <TextInput
            value={storefront.slug}
            onChangeText={(t) => setStorefront((s) => ({ ...s, slug: t }))}
            style={inputStyle}
          />

          <View style={styles.switchRow}>
            <Text style={[styles.switchLabel, { color: palette.text, fontSize: fs(12.5) }]}>
              {strings.showPricesLabel}
            </Text>
            <Switch
              value={Boolean(storefront.showProductPrices)}
              onValueChange={(val) =>
                setStorefront((s) => ({ ...s, showProductPrices: val }))
              }
              trackColor={{ false: palette.border, true: palette.teal }}
            />
          </View>

          <View style={styles.switchRow}>
            <Text style={[styles.switchLabel, { color: palette.text, fontSize: fs(12.5) }]}>
              {strings.showContactLabel}
            </Text>
            <Switch
              value={Boolean(storefront.showContactDetails)}
              onValueChange={(val) =>
                setStorefront((s) => ({ ...s, showContactDetails: val }))
              }
              trackColor={{ false: palette.border, true: palette.teal }}
            />
          </View>

          <View style={styles.switchRow}>
            <Text style={[styles.switchLabel, { color: palette.text, fontSize: fs(12.5) }]}>
              {strings.publicEmailLabel}
            </Text>
            <Switch
              value={visibility.businessEmail === 'public'}
              onValueChange={(val) =>
                setVisibility((v) => ({
                  ...v,
                  businessEmail: val ? 'public' : 'private',
                }))
              }
              trackColor={{ false: palette.border, true: palette.teal }}
            />
          </View>

          <View style={styles.switchRow}>
            <Text style={[styles.switchLabel, { color: palette.text, fontSize: fs(12.5) }]}>
              {strings.publicPhoneLabel}
            </Text>
            <Switch
              value={visibility.businessPhone === 'public'}
              onValueChange={(val) =>
                setVisibility((v) => ({
                  ...v,
                  businessPhone: val ? 'public' : 'private',
                }))
              }
              trackColor={{ false: palette.border, true: palette.teal }}
            />
          </View>
        </View>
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
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  headerBtn: {
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  cancelTxt: {
    fontWeight: '700',
  },
  headerTitle: {
    fontWeight: '900',
    flex: 1,
    textAlign: 'center',
  },
  savePill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
  },
  saveTxt: {
    color: '#061318',
    fontWeight: '900',
  },
  scroll: {
    padding: 14,
    gap: 12,
    paddingBottom: 36,
  },
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  sectionTitle: {
    fontWeight: '800',
  },
  label: {
    fontWeight: '600',
    marginTop: 2,
  },
  input: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 9,
  },
  area: {
    minHeight: 76,
    textAlignVertical: 'top',
  },
  modeRow: {
    flexDirection: 'row',
    gap: 7,
    flexWrap: 'wrap',
  },
  modeChip: {
    flex: 1,
    minWidth: 96,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  mediaRow: {
    flexDirection: 'row',
    gap: 12,
  },
  mediaBox: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  thumb: {
    width: 68,
    height: 68,
    borderRadius: 14,
  },
  thumbPlaceholder: {
    width: 68,
    height: 68,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
    gap: 12,
  },
  switchLabel: {
    fontWeight: '600',
    flex: 1,
  },
  aiRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 2,
  },
  aiBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  aiBox: {
    borderRadius: 11,
    borderWidth: 1,
    padding: 10,
    gap: 6,
    marginTop: 4,
  },
  applyBtn: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginTop: 2,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 8,
  },
  prodImgPickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 2,
  },
  prodThumb: {
    width: 44,
    height: 44,
    borderRadius: 8,
  },
  prodThumbEmpty: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    paddingVertical: 9,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 2,
  },
  prodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 9,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 4,
    gap: 8,
  },
});
