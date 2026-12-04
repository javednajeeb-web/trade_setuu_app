/**
 * Trade SETUU — Profile & Business Edit Screen
 * File: src/src/features/profile/screens/ProfileEditScreen.js
 *
 * Full-screen editor for personal/business details, identity mode,
 * logo & personal photo picker, visibility & storefront toggles,
 * product quick-add/management, and SETU AI draft/polish support.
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
    mediaTitle: 'Logo & Profile Photo',
    pickLogo: 'Choose Logo',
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
    stateLabel: 'State',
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
    businessEmailLabel: 'Business Email',
    businessPhoneLabel: 'Business Phone',
    productsTitle: 'Products in Catalog',
    productNamePh: 'Product name (e.g., 1121 Sella Rice)',
    productMoqPh: 'MOQ (e.g., 25 MT)',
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
    mediaTitle: 'लोगो और प्रोफ़ाइल फ़ोटो',
    pickLogo: 'लोगो चुनें',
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
    stateLabel: 'राज्य',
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
    businessEmailLabel: 'बिज़नेस ईमेल',
    businessPhoneLabel: 'बिज़नेस फ़ोन',
    productsTitle: 'कैटलॉग प्रोडक्ट्स',
    productNamePh: 'प्रोडक्ट नाम (जैसे 1121 Sella Rice)',
    productMoqPh: 'MOQ (जैसे 25 MT)',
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
  const [aiDraft, setAiDraft] = useState('');

  const palette = useMemo(() => {
    if (themeColors) return themeColors;
    return isDark
      ? {
          bg: '#0B131C',
          card: '#151F29',
          surface: '#101923',
          border: '#243547',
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
          text: '#1F2933',
          subtext: '#52606D',
          accent: '#0F8A80',
          accentSoft: 'rgba(15, 138, 128, 0.14)',
        };
  }, [themeColors, isDark]);

  const pickImageFor = useCallback(async (target) => {
    try {
      const ImagePicker = await import('expo-image-picker');
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm?.granted) {
        Alert.alert(strings.mediaTitle, 'Media permission is required.');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions?.Images || ['images'],
        allowsEditing: true,
        aspect: target === 'logo' ? [1, 1] : [4, 4],
        quality: 0.85,
      });
      if (!res?.canceled && res?.assets?.[0]?.uri) {
        const uri = res.assets[0].uri;
        if (target === 'logo') {
          setBusiness((prev) => ({ ...prev, logoUrl: uri }));
        } else {
          setPersonal((prev) => ({ ...prev, photoUrl: uri }));
        }
      }
    } catch (_e) {
      Alert.alert(strings.mediaTitle, 'Unable to open image picker.');
    }
  }, [strings]);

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
    };
    setProducts((prev) => [...prev, item]);
    setNewProdName('');
    setNewProdMoq('');
  }, [newProdName, newProdMoq]);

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
  }, [initial, identityMode, personal, business, visibility, storefront, products, onSave]);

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

      {/* Header */}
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
          style={[styles.savePill, { backgroundColor: palette.accent }]}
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
          <Text style={[styles.sectionTitle, { color: palette.text, fontSize: fs(14) }]}>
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
                      backgroundColor: active ? palette.accentSoft : palette.surface,
                      borderColor: active ? palette.accent : palette.border,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: active ? palette.accent : palette.text,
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

        {/* Logo & Personal Photo */}
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.sectionTitle, { color: palette.text, fontSize: fs(14) }]}>
            {strings.mediaTitle}
          </Text>
          <View style={styles.mediaRow}>
            <View style={styles.mediaBox}>
              {business.logoUrl ? (
                <Image source={{ uri: business.logoUrl }} style={styles.thumb} />
              ) : (
                <View style={[styles.thumbPlaceholder, { backgroundColor: palette.surface }]}>
                  <Text style={{ color: palette.subtext, fontSize: fs(11) }}>Logo</Text>
                </View>
              )}
              <TouchableOpacity
                onPress={() => pickImageFor('logo')}
                style={[styles.smallBtn, { borderColor: palette.border, backgroundColor: palette.surface }]}
              >
                <Text style={{ color: palette.text, fontSize: fs(11.5), fontWeight: '700' }}>
                  {strings.pickLogo}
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
                style={[styles.smallBtn, { borderColor: palette.border, backgroundColor: palette.surface }]}
              >
                <Text style={{ color: palette.text, fontSize: fs(11.5), fontWeight: '700' }}>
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
              trackColor={{ false: palette.border, true: palette.accent }}
            />
          </View>
        </View>

        {/* Personal Details */}
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.sectionTitle, { color: palette.text, fontSize: fs(14) }]}>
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
          <Text style={[styles.sectionTitle, { color: palette.text, fontSize: fs(14) }]}>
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
              style={[styles.aiBtn, { borderColor: palette.accent }]}
            >
              <Text style={{ color: palette.accent, fontSize: fs(11.5), fontWeight: '800' }}>
                {`🤖 ${strings.aiDraftBtn}`}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleAiAction('polish')}
              style={[styles.aiBtn, { borderColor: palette.accent }]}
            >
              <Text style={{ color: palette.accent, fontSize: fs(11.5), fontWeight: '800' }}>
                {`✨ ${strings.aiPolishBtn}`}
              </Text>
            </TouchableOpacity>
          </View>

          {aiDraft ? (
            <View
              style={[
                styles.aiBox,
                { backgroundColor: palette.surface, borderColor: palette.accent },
              ]}
            >
              <Text style={{ color: palette.accent, fontSize: fs(11.5), fontWeight: '800' }}>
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
                style={[styles.applyBtn, { backgroundColor: palette.accent }]}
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

        {/* Products Quick Manager */}
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.sectionTitle, { color: palette.text, fontSize: fs(14) }]}>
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
          <TouchableOpacity
            onPress={handleAddProduct}
            style={[styles.addBtn, { backgroundColor: palette.accent }]}
          >
            <Text style={{ color: '#061318', fontSize: fs(12), fontWeight: '900' }}>
              {strings.addProductBtn}
            </Text>
          </TouchableOpacity>

          {products.map((p, i) => (
            <View
              key={p.id || `p_${i}`}
              style={[
                styles.prodRow,
                { backgroundColor: palette.surface, borderColor: palette.border },
              ]}
            >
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
              <TouchableOpacity onPress={() => handleRemoveProduct(p.id)}>
                <Text style={{ color: '#F87171', fontSize: fs(11.5), fontWeight: '800' }}>
                  {strings.removeBtn}
                </Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {/* Storefront & Privacy */}
        <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
          <Text style={[styles.sectionTitle, { color: palette.text, fontSize: fs(14) }]}>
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
              trackColor={{ false: palette.border, true: palette.accent }}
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
              trackColor={{ false: palette.border, true: palette.accent }}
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
              trackColor={{ false: palette.border, true: palette.accent }}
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
              trackColor={{ false: palette.border, true: palette.accent }}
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
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 4,
  },
});
