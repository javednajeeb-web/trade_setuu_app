import React, { useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  StyleSheet,
} from 'react-native';

const logoSource = require('../../../1795099375380.png');

export default function TradeSetuuHeader({
  searchQuery = '',
  onChangeSearch,
  onOpenMenu,
  onBack,
  title = '',
  onOpenChat,
  unreadChats = 0,
  onOpenNotifications,
  unreadNotifs = 0,
  onOpenSettings,
  isDark = true,
  theme,
  fontScale = 1,
}) {
  const darkMode = typeof isDark === 'boolean' ? isDark : theme !== 'light';
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);

  const palette = darkMode
    ? {
        headerBg: '#0D1B2A',
        border: '#1E293B',
        logoBg: '#09131E',
        logoBorder: 'rgba(20, 184, 166, 0.45)',
        menuTagBg: '#0D9488',
        menuTagBorder: '#0D1B2A',
        searchBg: '#16263A',
        searchBorder: '#253952',
        text: '#FFFFFF',
        subtext: '#94A3B8',
        placeholder: '#94A3B8',
        btnBg: 'rgba(255,255,255,0.07)',
        backTxt: '#C9B89A',
        badgeBg: '#0D9488',
        accent: '#14B8A6',
      }
    : {
        headerBg: '#F2F4F7',
        border: '#C3CCD5',
        logoBg: '#E4E8EC',
        logoBorder: 'rgba(15, 138, 128, 0.5)',
        menuTagBg: '#0F8A80',
        menuTagBorder: '#F2F4F7',
        searchBg: '#FFFFFF',
        searchBorder: '#C3CCD5',
        text: '#1F2933',
        subtext: '#52606D',
        placeholder: '#52606D',
        btnBg: 'rgba(15, 23, 42, 0.06)',
        backTxt: '#0F8A80',
        badgeBg: '#0F8A80',
        accent: '#0F8A80',
      };

  const renderLogo = () => (
    <TouchableOpacity
      onPress={onOpenMenu}
      activeOpacity={0.8}
      hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
      style={styles.logoWrap}
    >
      <View
        style={[
          styles.logoCircle,
          {
            backgroundColor: palette.logoBg,
            borderColor: palette.logoBorder,
          },
        ]}
      >
        <Image
          source={logoSource}
          style={styles.logoImage}
          resizeMode="cover"
        />
      </View>

      <View
        style={[
          styles.menuMiniTag,
          {
            backgroundColor: palette.menuTagBg,
            borderColor: palette.menuTagBorder,
          },
        ]}
      >
        <Text style={styles.menuMiniTxt}>☰</Text>
      </View>
    </TouchableOpacity>
  );

  const renderRightIcons = () => (
    <View style={styles.rightActions}>
      {typeof onOpenChat === 'function' ? (
        <TouchableOpacity
          style={[styles.iconBtn, { backgroundColor: palette.btnBg }]}
          onPress={onOpenChat}
          activeOpacity={0.8}
        >
          <Text style={[styles.iconTxt, { fontSize: fs(13.5) }]}>💬</Text>
          {unreadChats > 0 ? (
            <View style={[styles.badge, { backgroundColor: palette.badgeBg }]}>
              <Text style={styles.badgeTxt}>{unreadChats}</Text>
            </View>
          ) : null}
        </TouchableOpacity>
      ) : null}

      {typeof onOpenNotifications === 'function' ? (
        <TouchableOpacity
          style={[styles.iconBtn, { backgroundColor: palette.btnBg }]}
          onPress={onOpenNotifications}
          activeOpacity={0.8}
        >
          <Text style={[styles.iconTxt, { fontSize: fs(13.5) }]}>🔔</Text>
          {unreadNotifs > 0 ? (
            <View style={[styles.badge, { backgroundColor: palette.badgeBg }]}>
              <Text style={styles.badgeTxt}>{unreadNotifs}</Text>
            </View>
          ) : null}
        </TouchableOpacity>
      ) : null}

      {typeof onOpenSettings === 'function' ? (
        <TouchableOpacity
          style={[styles.iconBtn, { backgroundColor: palette.btnBg }]}
          onPress={onOpenSettings}
          activeOpacity={0.8}
        >
          <Text style={[styles.iconTxt, { fontSize: fs(13.5) }]}>⚙️</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );

  return (
    <View
      style={[
        styles.header,
        {
          backgroundColor: palette.headerBg,
          borderBottomColor: palette.border,
        },
      ]}
    >
      {typeof onBack === 'function' ? (
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: palette.btnBg }]}
          onPress={onBack}
          activeOpacity={0.8}
        >
          <Text style={[styles.backTxt, { color: palette.backTxt, fontSize: fs(14) }]}>
            ←
          </Text>
        </TouchableOpacity>
      ) : null}

      {renderLogo()}

      {typeof onChangeSearch === 'function' ? (
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: palette.searchBg,
              borderColor: palette.searchBorder,
            },
          ]}
        >
          <Text style={[styles.searchIcon, { fontSize: fs(11.5) }]}>🔍</Text>
          <TextInput
            style={[styles.searchInput, { color: palette.text, fontSize: fs(12) }]}
            placeholder="Search products, ports, RFQs..."
            placeholderTextColor={palette.placeholder}
            value={searchQuery}
            onChangeText={onChangeSearch}
          />
          {searchQuery ? (
            <TouchableOpacity onPress={() => onChangeSearch('')}>
              <Text style={{ color: palette.subtext, fontSize: fs(11), fontWeight: '800' }}>
                ✕
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : (
        <View style={styles.subCenter}>
          <Text
            style={[styles.brandTitle, { color: palette.text, fontSize: fs(13.5) }]}
            numberOfLines={1}
          >
            Trade <Text style={{ color: palette.accent }}>SETUU®</Text>
          </Text>
          {title ? (
            <Text
              style={[styles.subTitle, { color: palette.subtext, fontSize: fs(11) }]}
              numberOfLines={1}
            >
              {title}
            </Text>
          ) : null}
        </View>
      )}

      {renderRightIcons()}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D1B2A',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  logoWrap: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  logoCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#09131E',
    borderWidth: 1,
    borderColor: 'rgba(20, 184, 166, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 36,
    height: 36,
  },
  menuMiniTag: {
    position: 'absolute',
    bottom: -1,
    right: -2,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuMiniTxt: {
    color: '#FFFFFF',
    fontSize: 7.5,
    fontWeight: '900',
    lineHeight: 9,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16263A',
    borderRadius: 18,
    paddingHorizontal: 9,
    height: 35,
    marginHorizontal: 7,
    borderWidth: 1,
    borderColor: '#253952',
  },
  searchIcon: { fontSize: 11.5, marginRight: 5 },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 12,
    paddingVertical: 0,
  },
  rightActions: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: {
    width: 31,
    height: 31,
    borderRadius: 15.5,
    backgroundColor: 'rgba(255,255,255,0.07)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
    position: 'relative',
  },
  iconTxt: { fontSize: 13.5 },
  badge: {
    position: 'absolute',
    top: -3,
    right: -3,
    backgroundColor: '#0D9488',
    borderRadius: 8,
    minWidth: 15,
    height: 15,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeTxt: { color: '#FFFFFF', fontSize: 9, fontWeight: '900' },
  backBtn: {
    width: 30,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
  },
  backTxt: { color: '#C9B89A', fontSize: 14, fontWeight: '900' },
  subCenter: {
    flex: 1,
    marginLeft: 9,
    justifyContent: 'center',
  },
  brandTitle: {
    fontWeight: '900',
  },
  subTitle: {
    fontWeight: '600',
    marginTop: 1,
  },
});
