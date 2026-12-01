// src/features/notifications/screens/NotificationsScreen.js

import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Modal,
  Switch,
  BackHandler,
} from 'react-native';
import {
  DEMO_NOTIFICATIONS,
  DEFAULT_NOTIFICATION_PREFS,
  NOTIFICATION_TYPES,
  fetchNotificationsSafe,
} from '../services/notificationService';

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: NOTIFICATION_TYPES.MESSAGES, label: 'Messages' },
  { id: NOTIFICATION_TYPES.TRADE_UPDATES, label: 'Trade Updates' },
  { id: NOTIFICATION_TYPES.MARKET_ALERTS, label: 'Market Alerts' },
  { id: NOTIFICATION_TYPES.NETWORK, label: 'Network' },
];

export default function NotificationsScreen({
  visible = true,
  onClose,
  onNavigateTarget,
}) {
  const [items, setItems] = useState(DEMO_NOTIFICATIONS);
  const [activeTab, setActiveTab] = useState('all');
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [prefs, setPrefs] = useState(DEFAULT_NOTIFICATION_PREFS);

  useEffect(() => {
    let mounted = true;
    fetchNotificationsSafe().then((res) => {
      if (mounted && Array.isArray(res?.items)) {
        setItems(res.items);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (prefsOpen) {
        setPrefsOpen(false);
        return true;
      }
      onClose?.();
      return true;
    });
    return () => sub.remove();
  }, [visible, prefsOpen, onClose]);

  const unreadCount = useMemo(
    () => items.filter((n) => !n.read).length,
    [items]
  );

  const visibleItems = useMemo(() => {
    return items.filter((n) => {
      if (prefs[n.type] === false) return false;
      if (activeTab === 'all') return true;
      return n.type === activeTab;
    });
  }, [items, activeTab, prefs]);

  if (!visible) return null;

  const handleMarkAllRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handlePressItem = (notif) => {
    setItems((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    );
    if (notif.target && onNavigateTarget) {
      onNavigateTarget(notif.target);
    }
  };

  const togglePref = (key) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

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
            <Text style={styles.sub}>Trade, Messages, Market & Network Alerts</Text>
          </View>

          <TouchableOpacity onPress={() => setPrefsOpen(true)} style={styles.iconBtn}>
            <Text style={styles.iconBtnTxt}>⚙</Text>
          </TouchableOpacity>
        </View>

        {/* Tabs + Mark All Read */}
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

        <View style={styles.actionsStrip}>
          <Text style={styles.countNote}>
            Showing {visibleItems.length} alert{visibleItems.length === 1 ? '' : 's'}
          </Text>
          <TouchableOpacity onPress={handleMarkAllRead}>
            <Text style={styles.markReadTxt}>Mark all as read</Text>
          </TouchableOpacity>
        </View>

        {/* Notifications List */}
        <FlatList
          data={visibleItems}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>No notifications here</Text>
              <Text style={styles.emptySub}>
                New trade enquiries, messages, and alerts will appear here.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() => handlePressItem(item)}
              style={[styles.card, !item.read && styles.cardUnread]}
            >
              <View style={styles.cardTop}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.timeTxt}>{item.timeLabel}</Text>
                  {!item.read ? <View style={styles.amberDot} /> : null}
                </View>
              </View>
              <Text style={styles.cardBody} numberOfLines={2}>
                {item.body}
              </Text>
            </TouchableOpacity>
          )}
        />

        {/* Notification Preferences Modal */}
        <Modal visible={prefsOpen} transparent animationType="fade">
          <View style={styles.modalBackdrop}>
            <View style={styles.prefsBox}>
              <View style={styles.prefsHeader}>
                <Text style={styles.prefsTitle}>Notification Preferences</Text>
                <TouchableOpacity onPress={() => setPrefsOpen(false)}>
                  <Text style={styles.iconBtnTxt}>✕</Text>
                </TouchableOpacity>
              </View>

              {[
                { key: 'messages', label: 'Messages & Replies' },
                { key: 'trade_updates', label: 'Trade & Deal Updates' },
                { key: 'market_alerts', label: 'Market & Price Alerts' },
                { key: 'network', label: 'Network & Connect Requests' },
              ].map((row) => (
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

              <View style={styles.pushNote}>
                <Text style={styles.pushNoteTxt}>
                  Background Push Alerts: Ready in structure for next phase.
                </Text>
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
  markReadTxt: { color: '#F59E0B', fontSize: 11.5, fontWeight: '800' },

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
    borderColor: 'rgba(245, 158, 11, 0.55)',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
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
  emptySub: { color: '#8FA8B8', fontSize: 12, textAlign: 'center', marginTop: 6 },

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 9, 14, 0.75)',
    justifyContent: 'center',
    padding: 18,
  },
  prefsBox: {
    backgroundColor: '#111C28',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#233B52',
    gap: 12,
  },
  prefsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  prefsTitle: { color: '#FFFFFF', fontSize: 15.5, fontWeight: '900' },
  prefRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  prefLabel: { color: '#D7E4EE', fontSize: 13, fontWeight: '700' },
  pushNote: {
    backgroundColor: 'rgba(26, 179, 166, 0.1)',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(26, 179, 166, 0.35)',
  },
  pushNoteTxt: { color: '#1AB3A6', fontSize: 11, fontWeight: '700' },
});
