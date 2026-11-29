// src/screens/CreatePostScreen.js

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Switch,
  Alert,
  BackHandler,
  StyleSheet,
  Platform,
} from 'react-native';
import { DARK_THEME, LIGHT_THEME } from '../src/theme/tradeSetuuTheme';

const POST_TYPES = ['Sell Offer', 'Buy Requirement', 'Logistics'];
const STAMP_OPTIONS = ['Verified Trade Stamp', 'Urgent / Priority', 'Direct Mill / Fleet'];

export default function CreatePostScreen({
  isDark = true,
  onClose,
  onPublishPost,
}) {
  const T = isDark ? DARK_THEME : LIGHT_THEME;

  const [postType, setPostType] = useState('Sell Offer');
  const [headline, setHeadline] = useState('');
  const [details, setDetails] = useState('');
  const [specQty, setSpecQty] = useState('');
  const [specRouteOrPort, setSpecRouteOrPort] = useState('');
  const [specRateOrTerms, setSpecRateOrTerms] = useState('');

  const [enableStamp, setEnableStamp] = useState(true);
  const [selectedStamp, setSelectedStamp] = useState(STAMP_OPTIONS[0]);
  const [attachedMedia, setAttachedMedia] = useState([]);

  useEffect(() => {
    const onBack = () => {
      if (typeof onClose === 'function') {
        onClose();
        return true;
      }
      return false;
    };
    const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => sub.remove();
  }, [onClose]);

  const handleAttach = (kind) => {
    const labelMap = {
      image: 'Image attached (ready)',
      video: 'Video attached (ready)',
      pdf: 'PDF document attached (ready)',
    };
    const nextItem = {
      id: `${kind}-${Date.now()}`,
      type: kind,
      label: labelMap[kind] || 'Attachment ready',
    };
    setAttachedMedia((prev) => [...prev.filter((m) => m.type !== kind), nextItem]);
    Alert.alert('Attachment Added', nextItem.label);
  };

  const handlePublish = () => {
    const cleanTitle = headline.trim();
    const cleanDetails = details.trim();

    if (!cleanTitle && !cleanDetails) {
      Alert.alert('Missing Details', 'Please enter a headline or post details.');
      return;
    }

    const stampTag = enableStamp ? `\n\n[Stamp: ${selectedStamp}]` : '';
    const finalDesc = `${cleanDetails}${stampTag}`.trim();

    const newPost = {
      id: `p-${Date.now()}`,
      post_type: postType,
      title: cleanTitle || `${postType} Update`,
      desc: finalDesc,
      qty: specQty.trim() || 'As per inquiry',
      port: specRouteOrPort.trim() || 'EXIM / Domestic Route',
      price: specRateOrTerms.trim() || 'Negotiable / Best Quote',
      stamp: enableStamp ? selectedStamp : '',
      media: attachedMedia[0] || null,
    };

    if (typeof onPublishPost === 'function') {
      onPublishPost(newPost);
    }
    if (typeof onClose === 'function') {
      onClose();
    }
  };

  return (
    <SafeAreaView
      style={[
        styles.safe,
        { backgroundColor: T.bg, paddingTop: Platform.OS === 'android' ? 6 : 0 },
      ]}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: T.card, borderBottomColor: T.border }]}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onClose}
          style={[styles.hdrBtn, { backgroundColor: T.pill, borderColor: T.border }]}
        >
          <Text style={[styles.hdrBtnTxt, { color: T.text }]}>← Back</Text>
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: T.text }]}>Create Post</Text>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handlePublish}
          style={[styles.publishBtn, { backgroundColor: T.accent }]}
        >
          <Text style={styles.publishBtnTxt}>Publish</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Post Type */}
        <View style={styles.typeRow}>
          {POST_TYPES.map((tp) => {
            const active = postType === tp;
            return (
              <TouchableOpacity
                key={tp}
                activeOpacity={0.85}
                onPress={() => setPostType(tp)}
                style={[
                  styles.typeChip,
                  { backgroundColor: T.card, borderColor: T.border },
                  active && { backgroundColor: T.accentSoft, borderColor: T.accent },
                ]}
              >
                <Text
                  style={[
                    styles.typeChipTxt,
                    { color: T.text },
                    active && { color: T.accent, fontWeight: '800' },
                  ]}
                >
                  {tp}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Headline */}
        <View style={[styles.card, { backgroundColor: T.card, borderColor: T.border }]}>
          <Text style={[styles.label, { color: T.text }]}>Headline</Text>
          <TextInput
            value={headline}
            onChangeText={setHeadline}
            placeholder="Write clear headline (commodity, route, or requirement)..."
            placeholderTextColor={T.muted}
            style={[
              styles.input,
              { backgroundColor: T.surface, borderColor: T.border, color: T.text },
            ]}
          />

          {/* Single Large Details Box */}
          <Text style={[styles.label, { color: T.text, marginTop: 12 }]}>Post Details</Text>
          <TextInput
            value={details}
            onChangeText={setDetails}
            placeholder="Write full details in one place—specs, packing, loading point, schedule, payment terms, or #hashtags..."
            placeholderTextColor={T.muted}
            multiline
            textAlignVertical="top"
            style={[
              styles.largeDetailsBox,
              { backgroundColor: T.surface, borderColor: T.border, color: T.text },
            ]}
          />
        </View>

        {/* Separate Specification Box */}
        <View style={[styles.card, { backgroundColor: T.card, borderColor: T.border }]}>
          <Text style={[styles.label, { color: T.text }]}>Specification</Text>
          <Text style={[styles.subLabel, { color: T.subtext }]}>
            Key quick figures for trade or logistics
          </Text>

          <TextInput
            value={specQty}
            onChangeText={setSpecQty}
            placeholder="Quantity / Load (e.g., 1,000 MT or 22-Wheeler Fleet)"
            placeholderTextColor={T.muted}
            style={[
              styles.input,
              { backgroundColor: T.surface, borderColor: T.border, color: T.text, marginTop: 8 },
            ]}
          />

          <TextInput
            value={specRouteOrPort}
            onChangeText={setSpecRouteOrPort}
            placeholder="Port / Corridor (e.g., FOB JNPT or Raipur -> Vizag)"
            placeholderTextColor={T.muted}
            style={[
              styles.input,
              { backgroundColor: T.surface, borderColor: T.border, color: T.text, marginTop: 8 },
            ]}
          />

          <TextInput
            value={specRateOrTerms}
            onChangeText={setSpecRateOrTerms}
            placeholder="Target Rate / Terms (e.g., USD 465/MT or ₹2,150/MT)"
            placeholderTextColor={T.muted}
            style={[
              styles.input,
              { backgroundColor: T.surface, borderColor: T.border, color: T.text, marginTop: 8 },
            ]}
          />
        </View>

        {/* Stamp Option */}
        <View style={[styles.card, { backgroundColor: T.card, borderColor: T.border }]}>
          <View style={styles.stampHeaderRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.label, { color: T.text }]}>Post Stamp</Text>
              <Text style={[styles.subLabel, { color: T.subtext }]}>
                Attach a stamp mark to your post
              </Text>
            </View>
            <Switch
              value={enableStamp}
              onValueChange={setEnableStamp}
              trackColor={{ false: T.pill, true: T.accent }}
              thumbColor="#FFFFFF"
            />
          </View>

          {enableStamp ? (
            <View style={styles.stampChipsRow}>
              {STAMP_OPTIONS.map((st) => {
                const active = selectedStamp === st;
                return (
                  <TouchableOpacity
                    key={st}
                    activeOpacity={0.85}
                    onPress={() => setSelectedStamp(st)}
                    style={[
                      styles.stampChip,
                      { backgroundColor: T.pill, borderColor: T.border },
                      active && { backgroundColor: T.accentSoft, borderColor: T.accent },
                    ]}
                  >
                    <Text
                      style={[
                        styles.stampChipTxt,
                        { color: T.text },
                        active && { color: T.accent, fontWeight: '800' },
                      ]}
                    >
                      {st}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : null}
        </View>

        {/* Upload Image, Video, PDF */}
        <View style={[styles.card, { backgroundColor: T.card, borderColor: T.border }]}>
          <Text style={[styles.label, { color: T.text }]}>Upload Media / Document</Text>
          <View style={styles.uploadRow}>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handleAttach('image')}
              style={[styles.uploadBtn, { backgroundColor: T.pill, borderColor: T.border }]}
            >
              <Text style={[styles.uploadTxt, { color: T.text }]}>🖼 Upload Image</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handleAttach('video')}
              style={[styles.uploadBtn, { backgroundColor: T.pill, borderColor: T.border }]}
            >
              <Text style={[styles.uploadTxt, { color: T.text }]}>🎥 Upload Video</Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handleAttach('pdf')}
              style={[styles.uploadBtn, { backgroundColor: T.pill, borderColor: T.border }]}
            >
              <Text style={[styles.uploadTxt, { color: T.text }]}>📄 Upload PDF</Text>
            </TouchableOpacity>
          </View>

          {attachedMedia.map((m) => (
            <View
              key={m.id}
              style={[styles.attachedRow, { backgroundColor: T.accentSoft, borderColor: T.accent }]}
            >
              <Text style={[styles.attachedTxt, { color: T.text }]}>{m.label}</Text>
              <TouchableOpacity
                onPress={() => setAttachedMedia((prev) => prev.filter((item) => item.id !== m.id))}
              >
                <Text style={{ color: T.danger, fontSize: 12, fontWeight: '800' }}>Remove</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  hdrBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  hdrBtnTxt: { fontSize: 12.5, fontWeight: '700' },
  headerTitle: { fontSize: 16, fontWeight: '900' },
  publishBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  publishBtnTxt: { color: '#FFFFFF', fontSize: 12.5, fontWeight: '900' },
  scroll: { padding: 12, paddingBottom: 32, gap: 12 },
  typeRow: { flexDirection: 'row', gap: 8 },
  typeChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  typeChipTxt: { fontSize: 12, fontWeight: '700' },
  card: { borderRadius: 14, borderWidth: 1, padding: 14 },
  label: { fontSize: 14, fontWeight: '800' },
  subLabel: { fontSize: 11.5, marginTop: 2 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 13.5,
    marginTop: 6,
  },
  largeDetailsBox: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 13.5,
    lineHeight: 20,
    minHeight: 155,
    marginTop: 6,
  },
  stampHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stampChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  stampChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  stampChipTxt: { fontSize: 11.5, fontWeight: '700' },
  uploadRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
  },
  uploadBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  uploadTxt: { fontSize: 11.5, fontWeight: '800', textAlign: 'center' },
  attachedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 9,
    borderWidth: 1,
  },
  attachedTxt: { fontSize: 12, fontWeight: '700' },
});
