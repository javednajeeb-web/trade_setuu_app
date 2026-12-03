// src/features/connect/screens/ConnectHomeScreen.js

import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Modal,
  BackHandler,
} from 'react-native';
import { fetchConversationsSafe } from '../services/connectService';
import ChatConversationScreen from './ChatConversationScreen';

// Beta mode: all features open so users build the habit;
// flip to 'LIVE_TIERED' before launch to gate selected features behind plans.
export const SETU_DESK_MODE = 'BETA_ALL_FREE';

export const SETU_DESK_FEATURES = {
  scheduledFollowups: true,
  autoWelcomeMessage: true,
};

const FILTER_TABS = [
  { id: 'all', label: 'All' },
  { id: 'buyers_sellers', label: 'Buyers & Sellers' },
  { id: 'logistics', label: 'Logistics' },
  { id: 'pinned', label: 'Pinned' },
  { id: 'unread', label: 'Unread' },
];

const INITIAL_NETWORK_LIST = [
  {
    id: 'net-1',
    name: 'UA EXIM Overseas',
    role: 'Agri Exporter • Raipur, IN',
    category: 'buyers_sellers',
    dealTag: 'Agri Trade Desk',
    status: 'connected',
  },
  {
    id: 'net-2',
    name: 'Al Noor Agro Dubai',
    role: 'Commodity Importer • UAE',
    category: 'buyers_sellers',
    dealTag: 'Import Enquiry',
    status: 'connected',
  },
  {
    id: 'net-3',
    name: 'Dakar Grain Trading',
    role: 'Rice & Maize Buyer • Senegal',
    category: 'buyers_sellers',
    dealTag: 'Bulk Grain Desk',
    status: 'pending_request',
  },
];

export default function ConnectHomeScreen({ visible = true, onClose }) {
  const [conversations, setConversations] = useState([]);
  const [messagesByConv, setMessagesByConv] = useState({});
  const [activeConvId, setActiveConvId] = useState(null);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dataSource, setDataSource] = useState('beta');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [networkList, setNetworkList] = useState(INITIAL_NETWORK_LIST);

  useEffect(() => {
    let mounted = true;
    fetchConversationsSafe?.()
      .then((res) => {
        if (!mounted || !res) return;
        if (Array.isArray(res.conversations)) {
          setConversations(res.conversations);
        }
        if (res.source) {
          setDataSource(res.source);
        }
      })
      .catch(() => {
        // Clean beta fallback without dummy threads
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (drawerOpen) {
        setDrawerOpen(false);
        return true;
      }
      if (activeConvId) {
        setActiveConvId(null);
        return true;
      }
      onClose?.();
      return true;
    });
    return () => sub.remove();
  }, [visible, drawerOpen, activeConvId, onClose]);

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return conversations.filter((c) => {
      if (activeFilter === 'buyers_sellers' && c.category !== 'buyers_sellers') return false;
      if (activeFilter === 'logistics' && c.category !== 'logistics') return false;
      if (activeFilter === 'pinned' && !c.pinned) return false;
      if (activeFilter === 'unread' && !((c.unreadCount || 0) > 0)) return false;

      if (!q) return true;
      return (
        String(c.name || '').toLowerCase().includes(q) ||
        String(c.dealTag || '').toLowerCase().includes(q) ||
        String(c.roleTag || '').toLowerCase().includes(q) ||
        String(c.lastMessage || '').toLowerCase().includes(q)
      );
    });
  }, [conversations, activeFilter, searchQuery]);

  if (!visible) return null;

  const activeConversation = conversations.find((c) => c.id === activeConvId) || null;

  const handleOpenChat = (conv) => {
    setConversations((prev) =>
      prev.map((item) => (item.id === conv.id ? { ...item, unreadCount: 0 } : item))
    );
    setActiveConvId(conv.id);
  };

  const handleAcceptRequest = (netId) => {
    const target = networkList.find((n) => n.id === netId);
    setNetworkList((prev) =>
      prev.map((n) => (n.id === netId ? { ...n, status: 'connected' } : n))
    );

    if (target) {
      const convId = `conv-${target.id}`;
      setConversations((prev) => {
        if (prev.some((c) => c.id === convId)) return prev;
        return [
          {
            id: convId,
            name: target.name,
            roleTag: target.role,
            category: target.category || 'buyers_sellers',
            dealTag: target.dealTag || 'Active Desk Thread',
            lastMessage: SETU_DESK_FEATURES.autoWelcomeMessage
              ? 'Connected on Setu Desk. Welcome message ready.'
              : 'Connected on Setu Desk. Start your conversation.',
            timeLabel: 'Now',
            unreadCount: 0,
            pinned: false,
            online: false,
          },
          ...prev,
        ];
      });
    }
  };

  if (activeConversation) {
    return (
      <Modal visible={visible} animationType="slide">
        <ChatConversationScreen
          conversation={activeConversation}
          messages={messagesByConv[activeConversation.id] || []}
          onBack={() => setActiveConvId(null)}
          onMessagesChange={(updater) => {
            setMessagesByConv((prev) => {
              const current = prev[activeConversation.id] || [];
              const next = typeof updater === 'function' ? updater(current) : updater;
              const last = next[next.length - 1];
              if (last) {
                setConversations((cList) =>
                  cList.map((c) =>
                    c.id === activeConversation.id
                      ? {
                          ...c,
                          lastMessage: last.text || c.lastMessage,
                          timeLabel: last.timeLabel || 'Just now',
                        }
                      : c
                  )
                );
              }
              return { ...prev, [activeConversation.id]: next };
            });
          }}
        />
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide">
      <SafeAreaView style={styles.container}>
        {/* Top Bar */}
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => setDrawerOpen(true)} style={styles.menuBtn}>
            <Text style={styles.menuTxt}>☰</Text>
          </TouchableOpacity>

          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={styles.title}>
                Setu <Text style={{ color: '#1AB3A6' }}>Desk</Text>
              </Text>
              <View style={styles.modeTag}>
                <Text style={styles.modeTagTxt}>
                  {dataSource === 'supabase' ? 'LIVE' : 'BETA'}
                </Text>
              </View>
            </View>
            <Text style={styles.subTitle}>Trade & Logistics Conversation Table</Text>
          </View>

          {onClose ? (
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Search */}
        <View style={styles.searchWrap}>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search company, commodity, route or deal..."
            placeholderTextColor="#7D95A6"
            style={styles.searchInput}
          />
        </View>

        {/* Filter Chips */}
        <View style={styles.tabsRow}>
          <FlatList
            horizontal
            data={FILTER_TABS}
            keyExtractor={(t) => t.id}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item: tab }) => {
              const active = activeFilter === tab.id;
              return (
                <TouchableOpacity
                  onPress={() => setActiveFilter(tab.id)}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                >
                  <Text style={[styles.filterTxt, active && { color: '#061318' }]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            }}
          />
        </View>

        {/* Conversation List */}
        <FlatList
          data={filteredConversations}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>No active conversations yet</Text>
              <Text style={styles.emptySub}>
                Open the menu to accept or start trade connections—your live chats will appear here.
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const initials = String(item.name || 'SD')
              .split(' ')
              .slice(0, 2)
              .map((w) => w[0])
              .join('')
              .toUpperCase();

            return (
              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => handleOpenChat(item)}
                style={styles.threadCard}
              >
                <View style={styles.avatar}>
                  <Text style={styles.avatarTxt}>{initials}</Text>
                  {item.online ? <View style={styles.onlineDot} /> : null}
                </View>

                <View style={{ flex: 1 }}>
                  <View style={styles.threadTop}>
                    <Text style={styles.threadName} numberOfLines={1}>
                      {item.name}
                    </Text>
                    {item.timeLabel ? (
                      <Text style={styles.threadTime}>{item.timeLabel}</Text>
                    ) : null}
                  </View>

                  <View style={styles.dealTagRow}>
                    <Text style={styles.dealTagTxt} numberOfLines={1}>
                      {item.dealTag || 'Trade Thread'}
                    </Text>
                    {item.pinned ? <Text style={styles.pinTxt}>📌</Text> : null}
                  </View>

                  <View style={styles.threadBottom}>
                    <Text style={styles.lastMsgTxt} numberOfLines={1}>
                      {item.lastMessage || 'Start chatting'}
                    </Text>
                    {(item.unreadCount || 0) > 0 ? (
                      <View style={styles.unreadBadge}>
                        <Text style={styles.unreadTxt}>{item.unreadCount}</Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
        />

        {/* Side Drawer: Connected Network & Requests */}
        <Modal visible={drawerOpen} transparent animationType="fade">
          <View style={styles.drawerBackdrop}>
            <View style={styles.drawerPanel}>
              <View style={styles.drawerHeader}>
                <Text style={styles.drawerTitle}>Setu Network</Text>
                <TouchableOpacity onPress={() => setDrawerOpen(false)}>
                  <Text style={styles.closeTxt}>✕</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.drawerSub}>
                Trade Connections & Pending Requests
              </Text>

              <FlatList
                data={networkList}
                keyExtractor={(n) => n.id}
                contentContainerStyle={{ gap: 10, paddingTop: 12 }}
                renderItem={({ item: partner }) => (
                  <View style={styles.networkCard}>
                    <Text style={styles.networkName}>{partner.name}</Text>
                    <Text style={styles.networkRole}>{partner.role}</Text>
                    {partner.status === 'pending_request' ? (
                      <TouchableOpacity
                        onPress={() => handleAcceptRequest(partner.id)}
                        style={styles.acceptBtn}
                      >
                        <Text style={styles.acceptBtnTxt}>Accept Connect Request</Text>
                      </TouchableOpacity>
                    ) : (
                      <Text style={styles.connectedTag}>● Connected Partner</Text>
                    )}
                  </View>
                )}
              />

              <View style={styles.roadmapCard}>
                <Text style={styles.roadmapTitle}>Setu Desk Beta</Text>
                <Text style={styles.roadmapSub}>
                  Direct buyer, supplier & logistics threads ready for live testing
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => setDrawerOpen(false)}
            />
          </View>
        </Modal>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0C141D' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 11,
    backgroundColor: '#111C28',
    borderBottomWidth: 1,
    borderBottomColor: '#1E3246',
    gap: 10,
  },
  menuBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#162534',
    borderWidth: 1,
    borderColor: '#253D52',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTxt: { color: '#1AB3A6', fontSize: 17, fontWeight: '900' },
  title: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
  subTitle: { color: '#8FA8B8', fontSize: 10.5, fontWeight: '600', marginTop: 1 },
  modeTag: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(26, 179, 166, 0.16)',
    borderWidth: 1,
    borderColor: '#1AB3A6',
  },
  modeTagTxt: { color: '#1AB3A6', fontSize: 9, fontWeight: '900' },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: '#162534',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeTxt: { color: '#EBF3F7', fontSize: 14, fontWeight: '900' },

  searchWrap: { paddingHorizontal: 14, paddingTop: 10, paddingBottom: 6 },
  searchInput: {
    height: 40,
    borderRadius: 11,
    backgroundColor: '#131F2C',
    borderWidth: 1,
    borderColor: '#22374C',
    paddingHorizontal: 12,
    color: '#FFFFFF',
    fontSize: 13,
  },

  tabsRow: { paddingHorizontal: 14, paddingVertical: 8 },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 18,
    backgroundColor: '#142230',
    borderWidth: 1,
    borderColor: '#22384E',
    marginRight: 8,
  },
  filterChipActive: { backgroundColor: '#1AB3A6', borderColor: '#1AB3A6' },
  filterTxt: { color: '#C5D5E0', fontSize: 11.5, fontWeight: '800' },

  listContent: { paddingHorizontal: 14, paddingBottom: 28, gap: 10 },
  threadCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#121E2B',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1E3347',
    gap: 11,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#172A3A',
    borderWidth: 1,
    borderColor: '#1AB3A6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarTxt: { color: '#1AB3A6', fontSize: 15, fontWeight: '900' },
  onlineDot: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 11,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#22C55E',
    borderWidth: 2,
    borderColor: '#121E2B',
  },
  threadTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  threadName: { color: '#FFFFFF', fontSize: 14.5, fontWeight: '900', flex: 1 },
  threadTime: { color: '#839AA8', fontSize: 10.5, fontWeight: '700' },
  dealTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 3,
  },
  dealTagTxt: { color: '#F59E0B', fontSize: 11, fontWeight: '800', flex: 1 },
  pinTxt: { fontSize: 11, marginLeft: 6 },
  threadBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
    gap: 8,
  },
  lastMsgTxt: { color: '#9FB3C2', fontSize: 12.5, flex: 1 },
  unreadBadge: {
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#F59E0B',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadTxt: { color: '#061318', fontSize: 10.5, fontWeight: '900' },

  emptyBox: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 20 },
  emptyTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '900' },
  emptySub: { color: '#8FA8B8', fontSize: 12, textAlign: 'center', marginTop: 6 },

  drawerBackdrop: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(4, 9, 14, 0.72)',
  },
  drawerPanel: {
    width: '80%',
    maxWidth: 330,
    backgroundColor: '#101B26',
    borderRightWidth: 1,
    borderRightColor: '#21384D',
    padding: 16,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  drawerTitle: { color: '#FFFFFF', fontSize: 17, fontWeight: '900' },
  drawerSub: { color: '#8FA8B8', fontSize: 11, marginTop: 3 },
  networkCard: {
    backgroundColor: '#152332',
    borderRadius: 12,
    padding: 11,
    borderWidth: 1,
    borderColor: '#233B52',
  },
  networkName: { color: '#FFFFFF', fontSize: 13.5, fontWeight: '900' },
  networkRole: { color: '#9FB3C2', fontSize: 11, marginTop: 2 },
  acceptBtn: {
    marginTop: 8,
    backgroundColor: '#F59E0B',
    borderRadius: 8,
    paddingVertical: 6,
    alignItems: 'center',
  },
  acceptBtnTxt: { color: '#061318', fontSize: 11, fontWeight: '900' },
  connectedTag: { color: '#1AB3A6', fontSize: 11, fontWeight: '800', marginTop: 6 },

  roadmapCard: {
    marginTop: 14,
    padding: 11,
    borderRadius: 12,
    backgroundColor: 'rgba(26, 179, 166, 0.1)',
    borderWidth: 1,
    borderColor: '#1AB3A6',
  },
  roadmapTitle: { color: '#1AB3A6', fontSize: 12.5, fontWeight: '900' },
  roadmapSub: { color: '#C5D5E0', fontSize: 11, marginTop: 2 },
});
