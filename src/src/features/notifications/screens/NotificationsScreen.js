// src/features/notifications/screens/NotificationsScreen.js

import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ScrollView,
  SafeAreaView,
  StyleSheet,
  Modal,
  Switch,
  BackHandler,
  TextInput,
} from 'react-native';
import {
  DEFAULT_NOTIFICATION_PREFS,
  NOTIFICATION_TYPES,
  fetchNotificationsSafe,
  loadNotificationPrefsSafe,
  saveNotificationPrefsSafe,
} from '../services/notificationService';

const TYPES = {
  MESSAGES: NOTIFICATION_TYPES?.MESSAGES || 'messages',
  TRADE_UPDATES: NOTIFICATION_TYPES?.TRADE_UPDATES || 'trade_updates',
  MARKET_ALERTS: NOTIFICATION_TYPES?.MARKET_ALERTS || 'market_alerts',
  NETWORK: NOTIFICATION_TYPES?.NETWORK || 'network',
};

const BASE_PREFS = {
  [TYPES.MESSAGES]: true,
  [TYPES.TRADE_UPDATES]: true,
  [TYPES.MARKET_ALERTS]: true,
  [TYPES.NETWORK]: true,
  sirenAlerts: true,
  radarOnly: false,
  watchHsnText: '',
  watchCountriesText: '',
};

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: TYPES.MESSAGES, label: 'Messages' },
  { id: TYPES.TRADE_UPDATES, label: 'Trade & Radar' },
  { id: TYPES.MARKET_ALERTS, label: 'Market Alerts' },
  { id: TYPES.NETWORK, label: 'Network' },
];

function parseCsvList(raw = '') {
  return String(raw || '')
    .split(',')
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);
}

function matchesRadar(notif, hsnList, countryList) {
  if (!hsnList.length && !countryList.length) return false;
  const hay = `${notif?.title || ''} ${notif?.body || ''} ${notif?.hsn || ''} ${
    notif?.country || ''
  }`.toUpperCase();

  const hsnHit = hsnList.some((code) => hay.includes(code));
  const countryHit = countryList.some((cty) => hay.includes(cty));
  return hsnHit || countryHit;
}

export default function NotificationsScreen({
  visible = true,
  onClose,
  onNavigateTarget,
  initialPrefs = null,
  onPrefsChange,
}) {
  const mergedDefaults = useMemo(
    () => ({
      ...BASE_PREFS,
      ...(DEFAULT_NOTIFICATION_PREFS || {}),
      ...(initialPrefs || {}),
    }),
    [initialPrefs]
  );

  const [items, setItems] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [prefs, setPrefs] = useState(mergedDefaults);
  const [activeSirenAlert, setActiveSirenAlert] = useState(null);

  useEffect(() => {
    if (!initialPrefs || typeof initialPrefs !== 'object') return;
    setPrefs((prev) => ({
      ...prev,
      ...initialPrefs,
    }));
  }, [initialPrefs]);

  useEffect(() => {
    if (!visible) return;
    let mounted = true;

    Promise.resolve(loadNotificationPrefsSafe())
      .then((pRes) => {
        if (mounted && pRes?.prefs && typeof pRes.prefs === 'object') {
          setPrefs((prev) => ({ ...prev, ...pRes.prefs }));
        }
      })
      .catch(() => {});

    if (typeof fetchNotificationsSafe === 'function') {
      Promise.resolve(fetchNotificationsSafe())
        .then((res) => {
          if (!mounted || !res) return;
          const list = Array.isArray(res.items) ? res.items : [];
          setItems(list);

          if (res.prefs && typeof res.prefs === 'object') {
            setPrefs((prev) => ({ ...prev, ...res.prefs }));
          }

          const urgentItem = list.find(
            (n) => !n.read && (n.isSiren || n.priority === 'urgent')
          );
          if (urgentItem) {
            setActiveSirenAlert(urgentItem);
          }
        })
        .catch(() => {
          if (mounted) setItems([]);
        });
    }

    return () => {
      mounted = false;
    };
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (activeSirenAlert) {
        setActiveSirenAlert(null);
        return true;
      }
      if (prefsOpen) {
        setPrefsOpen(false);
        return true;
      }
      onClose?.();
      return true;
    });
    return () => sub.remove();
  }, [visible, activeSirenAlert, prefsOpen, onClose]);

  const watchHsnList = useMemo(
    () => parseCsvList(prefs.watchHsnText),
    [prefs.watchHsnText]
  );
  const watchCountryList = useMemo(
    () => parseCsvList(prefs.watchCountriesText),
    [prefs.watchCountriesText]
  );

  const unreadCount = useMemo(
    () => items.filter((n) => !n.read).length,
    [items]
  );

  const visibleItems = useMemo(() => {
    return items.filter((n) => {
      if (prefs[n.type] === false) return false;
      if ((n.isSiren || n.priority === 'urgent') && prefs.sirenAlerts === false) {
        return false;
      }
      if (activeTab !== 'all' && n.type !== activeTab) {
        return false;
      }
      if (prefs.radarOnly && (watchHsnList.length > 0 || watchCountryList.length > 0)) {
        return matchesRadar(n, watchHsnList, watchCountryList);
      }
      return true;
    });
  }, [items, activeTab, prefs, watchHsnList, watchCountryList]);

  if (!visible) return null;

  const persistPrefs = (nextPrefs) => {
    setPrefs(nextPrefs);
    onPrefsChange?.(nextPrefs);
    if (typeof saveNotificationPrefsSafe === 'function') {
      Promise.resolve(saveNotificationPrefsSafe(nextPrefs)).catch(() => {});
    }
  };

  const togglePref = (key) => {
    persistPrefs({ ...prefs, [key]: !prefs[key] });
  };

  const handleMarkAllRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleClearAll = () => {
    setItems([]);
  };

  const handlePressItem = (notif) => {
    setItems((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    );
    if (notif.target && onNavigateTarget) {
      onNavigateTarget(notif.target);
    }
  };

  const categoryRows = [
    { key: TYPES.MESSAGES, label: 'Messages & Replies' },
    { key: TYPES.TRADE_UPDATES, label: 'Trade, Policy & Radar Updates' },
    { key: TYPES.MARKET_ALERTS, label: 'Market & Price Alerts' },
    { key: TYPES.NETWORK, label: 'Network & Connect Requests' },
  ];

  return (
    <Modal visible={visible} animationType="slide">
      <SafeAreaView style={styles.container}>
        {/* Top Header */}
        <View style={styles.header}>
          {onClose ? (
            <TouchableOpacity onPress={onClose} style={styles.iconBtn}>
              <Text style={styles.iconBtnTxt}>←</Text>
            </TouchableOpacity>
          ) : null}

          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={styles.title}>Notifications</Text>
              {unreadCount > 0 ? (
                <View style={styles.unreadPill}>
                  <Text style={styles.unreadPillTxt}>{unreadCount} Unread</Text>
                </View>
              ) : null}
            </View>
            <Text style={styles.sub}>
              {watchHsnList.length > 0 || watchCountryList.length > 0
                ? `Radar Active: ${watchHsnList.join(', ') || 'All HSN'} • ${
                    watchCountryList.join(', ') || 'All Countries'
                  }`
                : 'Trade, Policy Siren, Market & Network Alerts'}
            </Text>
          </View>

          <TouchableOpacity onPress={() => setPrefsOpen(true)} style={styles.iconBtn}>
            <Text style={styles.iconBtnTxt}>⚙</Text>
          </TouchableOpacity>
        </View>

        {/* Filter Tabs */}
        <View style={styles.tabBar}>
          <FlatList
            horizontal
            data={FILTER_TABS}
            keyExtractor={(t) => t.id}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item: tab }) => {
              const active = activeTab === tab.id;
              return (
                <TouchableOpacity
                  onPress={() => setActiveTab(tab.id)}
                  style={[styles.tabChip, active && styles.tabChipActive]}
                >
                  <Text style={[styles.tabTxt, active && { color: '#061318' }]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />
        </View>

        {/* Action Strip */}
        <View style={styles.actionsStrip}>
          <Text style={styles.countNote}>
            Showing {visibleItems.length} alert{visibleItems.length === 1 ? '' : 's'}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            {items.length > 0 ? (
              <>
                <TouchableOpacity onPress={handleMarkAllRead}>
                  <Text style={styles.markReadTxt}>Mark all read</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleClearAll}>
                  <Text style={styles.clearTxt}>Clear</Text>
                </TouchableOpacity>
              </>
            ) : null}
          </View>
        </View>

        {/* Alerts List */}
        <FlatList
          data={visibleItems}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>No notifications yet</Text>
              <Text style={styles.emptySub}>
                DGFT/EXIM policy sirens, HSN radar alerts, messages, and price updates will
                appear here.
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const isSiren = Boolean(item.isSiren || item.priority === 'urgent');
            const isRadarHit = matchesRadar(item, watchHsnList, watchCountryList);
            return (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => handlePressItem(item)}
                style={[
                  styles.card,
                  !item.read && styles.cardUnread,
                  isSiren && styles.cardSiren,
                ]}
              >
                <View style={styles.cardTop}>
                  <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    {isSiren ? (
                      <View style={styles.sirenBadge}>
                        <Text style={styles.sirenBadgeTxt}>🚨 POLICY SIREN</Text>
                      </View>
                    ) : null}
                    {isRadarHit ? (
                      <View style={styles.radarBadge}>
                        <Text style={styles.radarBadgeTxt}>RADAR</Text>
                      </View>
                    ) : null}
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={styles.timeTxt}>{item.timeLabel || ''}</Text>
                    {!item.read ? <View style={styles.amberDot} /> : null}
                  </View>
                </View>

                <Text style={styles.cardBody} numberOfLines={2}>
                  {item.body}
                </Text>
              </TouchableOpacity>
            );
          }}
        />

        {/* Preferences & HSN Radar Modal */}
        <Modal visible={prefsOpen} transparent animationType="fade">
          <View style={styles.modalBackdrop}>
            <View style={styles.prefsBox}>
              <View style={styles.prefsHeader}>
                <Text style={styles.prefsTitle}>Notification & Radar Preferences</Text>
                <TouchableOpacity onPress={() => setPrefsOpen(false)}>
                  <Text style={styles.iconBtnTxt}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ gap: 9, paddingBottom: 4 }}
              >
                {categoryRows.map((row) => (
                  <View key={row.key} style={styles.prefRow}>
                    <Text style={styles.prefLabel}>{row.label}</Text>
                    <Switch
                      value={Boolean(prefs[row.key])}
                      onValueChange={() => togglePref(row.key)}
                      trackColor={{ false: '#23384D', true: '#1AB3A6' }}
                      thumbColor="#FFFFFF"
                    />
                  </View>
                ))}

                <View style={styles.divider} />

                <View style={styles.prefRow}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <Text style={styles.prefLabel}>DGFT / EXIM Policy Siren Alert</Text>
                    <Text style={styles.prefHint}>
                      Highlight urgent trade/duty/policy announcements
                    </Text>
                  </View>
                  <Switch
                    value={Boolean(prefs.sirenAlerts)}
                    onValueChange={() => togglePref('sirenAlerts')}
                    trackColor={{ false: '#23384D', true: '#F59E0B' }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                <Text style={styles.fieldLabel}>HSN Codes Watchlist (comma separated)</Text>
                <TextInput
                  style={styles.input}
                  value={prefs.watchHsnText}
                  onChangeText={(txt) => persistPrefs({ ...prefs, watchHsnText: txt })}
                  placeholder="e.g. 1006, 100590, 0908"
                  placeholderTextColor="#6E8799"
                />

                <Text style={styles.fieldLabel}>Target Countries (comma separated)</Text>
                <TextInput
                  style={styles.input}
                  value={prefs.watchCountriesText}
                  onChangeText={(txt) => persistPrefs({ ...prefs, watchCountriesText: txt })}
                  placeholder="e.g. UAE, Senegal, Gambia, China"
                  placeholderTextColor="#6E8799"
                />

                <View style={styles.prefRow}>
                  <Text style={styles.prefLabel}>Show Only HSN / Country Radar Matches</Text>
                  <Switch
                    value={Boolean(prefs.radarOnly)}
                    onValueChange={() => togglePref('radarOnly')}
                    trackColor={{ false: '#23384D', true: '#1AB3A6' }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                <TouchableOpacity
                  onPress={() => setPrefsOpen(false)}
                  style={styles.doneBtn}
                >
                  <Text style={styles.doneBtnTxt}>Save & Done</Text>
                </TouchableOpacity>
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Urgent DGFT / EXIM Siren Popup */}
        <Modal visible={Boolean(activeSirenAlert)} transparent animationType="fade">
          <View style={styles.modalBackdrop}>
            <View style={styles.sirenModalBox}>
              <Text style={styles.sirenModalTag}>🚨 URGENT TRADE & POLICY SIREN</Text>
              <Text style={styles.sirenModalTitle}>
                {activeSirenAlert?.title || 'Regulatory Announcement'}
              </Text>
              <Text style={styles.sirenModalBody}>
                {activeSirenAlert?.body || ''}
              </Text>

              <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
                <TouchableOpacity
                  style={styles.sirenDismissBtn}
                  onPress={() => setActiveSirenAlert(null)}
                >
                  <Text style={styles.sirenDismissTxt}>Dismiss</Text>
                </TouchableOpacity>

                {activeSirenAlert?.target && onNavigateTarget ? (
                  <TouchableOpacity
                    style={styles.sirenOpenBtn}
                    onPress={() => {
                      const target = activeSirenAlert.target;
                      setActiveSirenAlert(null);
                      onNavigateTarget(target);
                    }}
                  >
                    <Text style={styles.sirenOpenTxt}>View Details</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0C141D' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    backgroundColor: '#111C28',
    borderBottomWidth: 1,
    borderBottomColor: '#1E3246',
    gap: 10,
  },
  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#162534',
    borderWidth: 1,
    borderColor: '#253D52',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnTxt: { color: '#EBF3F7', fontSize: 15, fontWeight: '900' },
  title: { color: '#FFFFFF', fontSize: 16.5, fontWeight: '900' },
  sub: { color: '#8FA8B8', fontSize: 10.5, fontWeight: '600', marginTop: 1 },
  unreadPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: 'rgba(245, 158, 11, 0.18)',
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  unreadPillTxt: { color: '#F59E0B', fontSize: 10, fontWeight: '900' },

  tabBar: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 6 },
  tabChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 18,
    backgroundColor: '#142230',
    borderWidth: 1,
    borderColor: '#22384E',
    marginRight: 8,
  },
  tabChipActive: { backgroundColor: '#1AB3A6', borderColor: '#1AB3A6' },
  tabTxt: { color: '#C5D5E0', fontSize: 11.5, fontWeight: '800' },

  actionsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  countNote: { color: '#839AA8', fontSize: 11, fontWeight: '700' },
  markReadTxt: { color: '#1AB3A6', fontSize: 11.5, fontWeight: '800' },
  clearTxt: { color: '#F59E0B', fontSize: 11.5, fontWeight: '800' },

  listContent: { paddingHorizontal: 14, paddingBottom: 28, gap: 10 },
  card: {
    backgroundColor: '#121E2B',
    borderRadius: 13,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1E3347',
  },
  cardUnread: {
    backgroundColor: '#142333',
    borderColor: 'rgba(26, 179, 166, 0.55)',
  },
  cardSiren: {
    borderColor: '#F59E0B',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sirenBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.18)',
    borderColor: '#F59E0B',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  sirenBadgeTxt: { color: '#F59E0B', fontSize: 9.5, fontWeight: '900' },
  radarBadge: {
    backgroundColor: 'rgba(26, 179, 166, 0.18)',
    borderColor: '#1AB3A6',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  radarBadgeTxt: { color: '#1AB3A6', fontSize: 9.5, fontWeight: '900' },
  cardTitle: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '900', flex: 1 },
  timeTxt: { color: '#839AA8', fontSize: 10.5, fontWeight: '700' },
  amberDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#F59E0B',
  },
  cardBody: { color: '#B4C6D4', fontSize: 12, marginTop: 5, lineHeight: 17 },

  emptyBox: { alignItems: 'center', paddingVertical: 44, paddingHorizontal: 20 },
  emptyTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '900' },
  emptySub: { color: '#8FA8B8', fontSize: 12, textAlign: 'center', marginTop: 6, lineHeight: 18 },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 9, 14, 0.78)',
    justifyContent: 'center',
    padding: 18,
  },
  prefsBox: {
    backgroundColor: '#111C28',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#233B52',
    maxHeight: '86%',
  },
  prefsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  prefsTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '900' },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  prefLabel: { color: '#D7E4EE', fontSize: 12.5, fontWeight: '700' },
  prefHint: { color: '#839AA8', fontSize: 10.5, marginTop: 1 },
  divider: {
    height: 1,
    backgroundColor: '#20364B',
    marginVertical: 2,
  },
  fieldLabel: { color: '#9BB2C2', fontSize: 11, fontWeight: '800', marginTop: 2 },
  input: {
    backgroundColor: '#0C141D',
    borderWidth: 1,
    borderColor: '#253D52',
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 7,
    color: '#FFFFFF',
    fontSize: 12,
  },
  doneBtn: {
    marginTop: 6,
    backgroundColor: '#1AB3A6',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  doneBtnTxt: { color: '#061318', fontSize: 13, fontWeight: '900' },

  sirenModalBox: {
    backgroundColor: '#131C26',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1.5,
    borderColor: '#F59E0B',
  },
  sirenModalTag: { color: '#F59E0B', fontSize: 11, fontWeight: '900', letterSpacing: 0.4 },
  sirenModalTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '900', marginTop: 6 },
  sirenModalBody: { color: '#C8D6E0', fontSize: 13, lineHeight: 19, marginTop: 8 },
  sirenDismissBtn: {
    flex: 1,
    backgroundColor: '#1A2736',
    borderWidth: 1,
    borderColor: '#2B4055',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  sirenDismissTxt: { color: '#D7E4EE', fontSize: 12.5, fontWeight: '800' },
  sirenOpenBtn: {
    flex: 1,
    backgroundColor: '#F59E0B',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  sirenOpenTxt: { color: '#091118', fontSize: 12.5, fontWeight: '900' },
});
