import React from 'react';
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
  unreadChats = 2,
  onOpenNotifications,
  unreadNotifs = 3,
  onOpenSettings,
  isDark = true,
  theme,
}) {
  const darkMode = typeof isDark === 'boolean' ? isDark : theme !== 'light';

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
        placeholder: '#94A3B8',
        btnBg: 'rgba(255,255,255,0.07)',
        backTxt: '#C9B89A',
        badgeBg: '#0D9488',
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
        placeholder: '#52606D',
        btnBg: 'rgba(15, 23, 42, 0.06)',
        backTxt: '#0F8A80',
        badgeBg: '#0F8A80',
      };

  const renderLogo = (showMenuIndicator = false) => (
    <View style={styles.logoWrap}>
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
          resizeMode="contain"
        />
      </View>

      {showMenuIndicator ? (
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
      ) : null}
    </View>
  );

  if (onBack) {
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
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: palette.btnBg }]}
          onPress={onBack}
          activeOpacity={0.8}
        >
          <Text style={[styles.backTxt, { color: palette.backTxt }]}>
            ← Back
          </Text>
        </TouchableOpacity>

        <View style={styles.subCenter}>
          {renderLogo(false)}
          <Text
            style={[styles.subTitle, { color: palette.text }]}
            numberOfLines={1}
          >
            {title}
          </Text>
        </View>

        <TouchableOpacity
          style={[styles.iconBtn, { backgroundColor: palette.btnBg }]}
          onPress={onOpenSettings}
          activeOpacity={0.8}
        >
          <Text style={styles.iconTxt}>⚙️</Text>
        </TouchableOpacity>
      </View>
    );
  }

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
      <TouchableOpacity
        onPress={onOpenMenu}
        activeOpacity={0.8}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
      >
        {renderLogo(true)}
      </TouchableOpacity>

      <View
        style={[
          styles.searchBox,
          {
            backgroundColor: palette.searchBg,
            borderColor: palette.searchBorder,
          },
        ]}
      >
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={[styles.searchInput, { color: palette.text }]}
          placeholder="Search products, ports, RFQs..."
          placeholderTextColor={palette.placeholder}
          value={searchQuery}
          onChangeText={onChangeSearch}
        />
      </View>

      <View style={styles.rightActions}>
        <TouchableOpacity
          style={[styles.iconBtn, { backgroundColor: palette.btnBg }]}
          onPress={onOpenChat}
          activeOpacity={0.8}
        >
          <Text style={styles.iconTxt}>💬</Text>
          {unreadChats > 0 && (
            <View style={[styles.badge, { backgroundColor: palette.badgeBg }]}>
              <Text style={styles.badgeTxt}>{unreadChats}</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.iconBtn, { backgroundColor: palette.btnBg }]}
          onPress={onOpenNotifications}
          activeOpacity={0.8}
        >
          <Text style={styles.iconTxt}>🔔</Text>
          {unreadNotifs > 0 && (
            <View style={[styles.badge, { backgroundColor: palette.badgeBg }]}>
              <Text style={styles.badgeTxt}>{unreadNotifs}</Text>
            </View>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.iconBtn, { backgroundColor: palette.btnBg }]}
          onPress={onOpenSettings}
          activeOpacity={0.8}
        >
          <Text style={styles.iconTxt}>⚙️</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D1B2A',
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  logoWrap: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  logoCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    overflow: 'hidden',
    backgroundColor: '#09131E',
    borderWidth: 1,
    borderColor: 'rgba(20, 184, 166, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 38,
    height: 38,
  },
  menuMiniTag: {
    position: 'absolute',
    bottom: -1,
    right: -2,
    width: 15,
    height: 15,
    borderRadius: 7.5,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuMiniTxt: {
    color: '#FFFFFF',
    fontSize: 8,
    fontWeight: '900',
    lineHeight: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16263A',
    borderRadius: 18,
    paddingHorizontal: 10,
    height: 36,
    marginHorizontal: 8,
    borderWidth: 1,
    borderColor: '#253952',
  },
  searchIcon: { fontSize: 12, marginRight: 6 },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 12,
    paddingVertical: 0,
  },
  rightActions: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.07)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 5,
    position: 'relative',
  },
  iconTxt: { fontSize: 14 },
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
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 8,
    marginRight: 8,
  },
  backTxt: { color: '#C9B89A', fontSize: 12, fontWeight: '800' },
  subCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  subTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    marginLeft: 9,
    flex: 1,
  },
});
