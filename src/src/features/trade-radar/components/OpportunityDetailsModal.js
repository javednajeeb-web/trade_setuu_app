/**
 * Trade SETUU — Trade Radar Opportunity Details Modal (Screen 03)
 * File: src/src/features/trade-radar/components/OpportunityDetailsModal.js
 */

import React, { useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { VERIFICATION_STATUS_MAP } from '../config/radarConfig';

export default function OpportunityDetailsModal({
  opportunity = null,
  visible = false,
  isSaved = false,
  onClose,
  onToggleSave,
  onSendEnquiry,
  onConnect,
  onReport,
  isDark = true,
  palette = null,
  appLanguage = 'English',
  fontScale = 1,
}) {
  const isHi = appLanguage === 'हिन्दी';
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);

  const T = useMemo(() => {
    const p = palette || {};
    if (isDark) {
      return {
        bg: p.bg || '#181C20',
        card: p.cards?.default?.bg || p.card || '#20262C',
        innerCard: p.cards?.inner?.bg || p.surface || '#20262C',
        innerBorder: p.cards?.inner?.border || 'rgba(230, 182, 92, 0.34)',
        pill: p.pill || '#283038',
        border: p.border || '#35404A',
        text: p.text || '#F1F4F7',
        sub: p.sub || p.subtext || '#A6B2BE',
        teal: p.accent || p.teal || '#17A99B',
        tealSoft: p.accentSoft || 'rgba(23, 169, 155, 0.16)',
        amber: p.amber || p.gold || '#E6B65C',
        amberSoft: p.amberSoft || 'rgba(230, 182, 92, 0.16)',
        btnText: p.button?.primaryText || '#071716',
      };
    }
    return {
      bg: p.bg || '#E5E8EC',
      card: p.cards?.default?.bg || p.card || '#F7F9FA',
      innerCard: p.cards?.inner?.bg || p.surface || '#F7F9FA',
      innerBorder: p.cards?.inner?.border || 'rgba(196, 139, 36, 0.36)',
      pill: p.pill || '#EEF1F4',
      border: p.border || '#CFD6DE',
      text: p.text || '#1B2229',
      sub: p.sub || p.subtext || '#52606E',
      teal: p.accent || p.teal || '#0E8A7E',
      tealSoft: p.accentSoft || 'rgba(14, 138, 126, 0.12)',
      amber: p.amber || p.gold || '#C48B24',
      amberSoft: p.amberSoft || 'rgba(196, 139, 36, 0.13)',
      btnText: p.button?.primaryText || '#FFFFFF',
    };
  }, [isDark, palette]);

  if (!visible || !opportunity) return null;

  const verKey = String(opportunity.verificationStatus || 'unavailable').toLowerCase();
  const verInfo = VERIFICATION_STATUS_MAP[verKey] || VERIFICATION_STATUS_MAP.unavailable;

  const detailRows = [
    { label: isHi ? 'कमोडिटी / प्रोडक्ट' : 'Commodity / Product', val: opportunity.commodity || opportunity.product },
    { label: 'HSN Code', val: opportunity.hsnCode },
    {
      label: isHi ? 'मात्रा' : 'Quantity',
      val: opportunity.quantity
        ? `${opportunity.quantity}${opportunity.unit ? ` ${opportunity.unit}` : ''}`
        : '',
    },
    { label: isHi ? 'मूल्य' : 'Price', val: opportunity.price },
    { label: isHi ? 'मूल देश' : 'Country of Origin', val: opportunity.originCountry },
    {
      label: isHi ? 'गंतव्य / देश' : 'Destination / Country',
      val: opportunity.destination || opportunity.country || opportunity.location,
    },
    { label: isHi ? 'पैकेजिंग' : 'Packaging', val: opportunity.packaging },
    { label: isHi ? 'पेमेंट शर्तें' : 'Payment Terms', val: opportunity.paymentTerms },
    { label: isHi ? 'डिलीवरी शर्तें' : 'Delivery Terms', val: opportunity.deliveryTerms },
    { label: isHi ? 'प्रकाशित तिथि' : 'Posted Date', val: opportunity.postedDate },
    { label: isHi ? 'समाप्ति तिथि' : 'Expiry Date', val: opportunity.expiryDate },
    { label: isHi ? 'स्रोत' : 'Source', val: opportunity.source },
  ].filter((r) => Boolean(r.val));

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: T.card, borderColor: T.innerBorder }]}>
          <View style={[styles.topBar, { borderBottomColor: T.border }]}>
            <Text style={[styles.headerTitle, { color: T.text, fontSize: fs(16) }]} numberOfLines={1}>
              {isHi ? 'अपॉर्चुनिटी विवरण' : 'Opportunity Details'}
            </Text>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: T.pill }]}
            >
              <Text style={{ color: T.text, fontSize: fs(12), fontWeight: '800' }}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            <View style={styles.badgeRow}>
              {opportunity.type || opportunity.category ? (
                <View style={[styles.badge, { backgroundColor: T.amberSoft, borderColor: T.amber }]}>
                  <Text style={{ color: T.amber, fontSize: fs(10.5), fontWeight: '800' }}>
                    {opportunity.type || opportunity.category}
                  </Text>
                </View>
              ) : null}
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor: verKey === 'verified' ? T.tealSoft : T.amberSoft,
                    borderColor: verKey === 'verified' ? T.teal : T.amber,
                  },
                ]}
              >
                <Text
                  style={{
                    color: verKey === 'verified' ? T.teal : T.amber,
                    fontSize: fs(10.5),
                    fontWeight: '800',
                  }}
                >
                  {isHi ? verInfo.hi : verInfo.en}
                </Text>
              </View>
            </View>

            <Text style={[styles.title, { color: T.text, fontSize: fs(17) }]}>
              {opportunity.title || (isHi ? 'ट्रेड अपॉर्चुनिटी' : 'Trade Opportunity')}
            </Text>

            {opportunity.counterpartyName ? (
              <Text style={{ color: T.sub, fontSize: fs(12), fontWeight: '600' }}>
                {`${isHi ? 'पार्टी' : 'Counterparty'}: ${opportunity.counterpartyName}`}
              </Text>
            ) : null}

            {opportunity.description ? (
              <View style={[styles.descBox, { backgroundColor: T.pill, borderColor: T.border }]}>
                <Text style={{ color: T.text, fontSize: fs(12.5), lineHeight: Math.round(fs(12.5) * 1.5) }}>
                  {opportunity.description}
                </Text>
              </View>
            ) : null}

            <View style={styles.rowsWrap}>
              {detailRows.map((row) => (
                <View
                  key={row.label}
                  style={[styles.kvRow, { backgroundColor: T.innerCard, borderColor: T.border }]}
                >
                  <Text style={{ color: T.sub, fontSize: fs(11.5), fontWeight: '600' }}>
                    {row.label}
                  </Text>
                  <Text style={{ color: T.text, fontSize: fs(12), fontWeight: '800' }}>
                    {String(row.val)}
                  </Text>
                </View>
              ))}
            </View>
          </ScrollView>

          <View style={[styles.footerActions, { borderTopColor: T.border }]}>
            <TouchableOpacity
              onPress={() => onToggleSave?.(opportunity.id, opportunity)}
              style={[
                styles.smallBtn,
                {
                  backgroundColor: isSaved ? T.amberSoft : T.pill,
                  borderColor: isSaved ? T.amber : T.border,
                },
              ]}
            >
              <Text style={{ color: isSaved ? T.amber : T.text, fontSize: fs(11.5), fontWeight: '800' }}>
                {isSaved ? (isHi ? 'सेव्ड ✓' : 'Saved ✓') : isHi ? 'सेव' : 'Save'}
              </Text>
            </TouchableOpacity>

            {typeof onConnect === 'function' ? (
              <TouchableOpacity
                onPress={() => onConnect(opportunity)}
                style={[styles.smallBtn, { backgroundColor: T.pill, borderColor: T.border }]}
              >
                <Text style={{ color: T.text, fontSize: fs(11.5), fontWeight: '800' }}>
                  {isHi ? 'कनेक्ट' : 'Connect'}
                </Text>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity
              onPress={() => onSendEnquiry?.(opportunity)}
              style={[styles.primaryEnquiryBtn, { backgroundColor: T.teal }]}
            >
              <Text style={{ color: T.btnText, fontSize: fs(12.5), fontWeight: '900' }}>
                {isHi ? '✉ सेंड इंक्वायरी' : '✉ Send Enquiry'}
              </Text>
            </TouchableOpacity>
          </View>

          {typeof onReport === 'function' ? (
            <TouchableOpacity
              onPress={() => onReport(opportunity)}
              style={styles.reportLink}
            >
              <Text style={{ color: T.sub, fontSize: fs(11), fontWeight: '700' }}>
                {isHi ? 'अपॉर्चुनिटी रिपोर्ट करें' : 'Report Opportunity'}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.78)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '88%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    paddingTop: 12,
    paddingBottom: 14,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontWeight: '900',
  },
  closeBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: {
    padding: 16,
    gap: 10,
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 7,
    borderWidth: 1,
  },
  title: {
    fontWeight: '900',
  },
  descBox: {
    padding: 11,
    borderRadius: 10,
    borderWidth: 1,
  },
  rowsWrap: {
    gap: 6,
  },
  kvRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 9,
    borderWidth: 1,
    gap: 10,
  },
  footerActions: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  smallBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryEnquiryBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reportLink: {
    alignItems: 'center',
    paddingTop: 8,
  },
});
