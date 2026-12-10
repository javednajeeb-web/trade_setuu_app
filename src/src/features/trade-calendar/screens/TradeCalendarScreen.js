/**
 * Trade SETUU — Screen 05: Trade Calendar Screen (Phase 1 Foundation)
 * File: src/src/features/trade-calendar/screens/TradeCalendarScreen.js
 *
 * International Trade & Business Planning Calendar:
 * - Month, Week, Day & Agenda views
 * - 6 event categories + search & filter controls
 * - Add / Edit / Complete / Delete personal reminders & buyer/supplier follow-ups
 * - Event detail modal with source module navigation (no duplicate record stores)
 */

import React, { useState, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Modal,
  Alert,
} from 'react-native';
import {
  CALENDAR_VIEW_MODES,
  CALENDAR_CATEGORIES,
  CALENDAR_PRIORITIES,
  REMINDER_LEAD_OPTIONS,
  REPEAT_OPTIONS,
  FOLLOWED_COUNTRIES,
  formatLocalDateKey,
  buildSeedCalendarEvents,
} from '../config/calendarConfig';
import {
  mergeAndDeduplicateEvents,
  filterCalendarEvents,
  getMonthGridCells,
  getWeekDaysAroundDate,
} from '../services/tradeCalendarService';

const MONTH_NAMES_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTH_NAMES_HI = [
  'जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
  'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर',
];

const WEEKDAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const SOURCE_LABELS = {
  trade_calendar: { en: 'Trade Calendar', hi: 'ट्रेड कैलेंडर' },
  setu_desk: { en: 'Setu Desk', hi: 'सेतु डेस्क' },
  docforge: { en: 'DocForge', hi: 'डॉकफोर्ज' },
  logistics: { en: 'Logistics Hub', hi: 'लॉजिस्टिक्स हब' },
  wallet: { en: 'Wallet & Escrow', hi: 'वॉलेट व एस्क्रो' },
};

export default function TradeCalendarScreen({
  profile = null,
  externalEvents = [],
  onOpenSourceModule,
  isDark = true,
  themeColors = null,
  palette = null,
  appLanguage = 'English',
  fontScale = 1,
}) {
  const isHi = appLanguage === 'हिन्दी';
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);

  const activeTheme = palette || themeColors || {};

  const T = useMemo(() => {
    if (isDark) {
      return {
        bg: activeTheme.bg || '#181C20',
        card: activeTheme.cards?.default?.bg || activeTheme.card || '#20262C',
        innerCard: activeTheme.cards?.inner?.bg || activeTheme.surface || '#20262C',
        innerBorder: activeTheme.cards?.inner?.border || 'rgba(230, 182, 92, 0.34)',
        pill: activeTheme.pill || '#283038',
        border: activeTheme.border || '#35404A',
        text: activeTheme.text || '#F1F4F7',
        sub: activeTheme.sub || activeTheme.subtext || '#A6B2BE',
        teal: activeTheme.accent || activeTheme.teal || '#17A99B',
        tealSoft: activeTheme.accentSoft || activeTheme.tealSoft || 'rgba(23, 169, 155, 0.16)',
        amber: activeTheme.amber || activeTheme.gold || '#E6B65C',
        amberSoft: activeTheme.amberSoft || 'rgba(230, 182, 92, 0.16)',
        danger: activeTheme.danger || '#F87171',
        dangerSoft: activeTheme.dangerSoft || 'rgba(248, 113, 113, 0.16)',
        btnText: activeTheme.button?.primaryText || '#071716',
      };
    }
    return {
      bg: activeTheme.bg || '#E5E8EC',
      card: activeTheme.cards?.default?.bg || activeTheme.card || '#F7F9FA',
      innerCard: activeTheme.cards?.inner?.bg || activeTheme.surface || '#F7F9FA',
      innerBorder: activeTheme.cards?.inner?.border || 'rgba(196, 139, 36, 0.36)',
      pill: activeTheme.pill || '#EEF1F4',
      border: activeTheme.border || '#CFD6DE',
      text: activeTheme.text || '#1B2229',
      sub: activeTheme.sub || activeTheme.subtext || '#52606E',
      teal: activeTheme.accent || activeTheme.teal || '#0E8A7E',
      tealSoft: activeTheme.accentSoft || activeTheme.tealSoft || 'rgba(14, 138, 126, 0.12)',
      amber: activeTheme.amber || activeTheme.gold || '#C48B24',
      amberSoft: activeTheme.amberSoft || 'rgba(196, 139, 36, 0.13)',
      danger: activeTheme.danger || '#DC2626',
      dangerSoft: activeTheme.dangerSoft || 'rgba(220, 38, 38, 0.12)',
      btnText: activeTheme.button?.primaryText || '#FFFFFF',
    };
  }, [isDark, activeTheme]);

  const todayObj = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => formatLocalDateKey(todayObj), [todayObj]);

  const [viewMode, setViewMode] = useState('month'); // 'month' | 'week' | 'day' | 'agenda'
  const [cursorYear, setCursorYear] = useState(todayObj.getFullYear());
  const [cursorMonth, setCursorMonth] = useState(todayObj.getMonth());
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('');

  const [userEvents, setUserEvents] = useState(() => buildSeedCalendarEvents(todayObj));
  const [selectedEvent, setSelectedEvent] = useState(null);

  // Add / Edit Reminder Modal State
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('personal_business');
  const [formDateKey, setFormDateKey] = useState(todayKey);
  const [formStartTime, setFormStartTime] = useState('10:00');
  const [formCounterparty, setFormCounterparty] = useState('');
  const [formCountry, setFormCountry] = useState(
    profile?.business?.country || 'India'
  );
  const [formPriority, setFormPriority] = useState('normal');
  const [formReminderLead, setFormReminderLead] = useState('30m');
  const [formRepeatRule, setFormRepeatRule] = useState('none');
  const [formNotes, setFormNotes] = useState('');

  const allEvents = useMemo(
    () => mergeAndDeduplicateEvents(userEvents, externalEvents, todayKey),
    [userEvents, externalEvents, todayKey]
  );

  const filteredEvents = useMemo(
    () =>
      filterCalendarEvents(allEvents, {
        category: selectedCategory,
        searchQuery,
        country: selectedCountry,
      }),
    [allEvents, selectedCategory, searchQuery, selectedCountry]
  );

  const eventsByDateMap = useMemo(() => {
    const map = new Map();
    filteredEvents.forEach((ev) => {
      const k = ev.date_key;
      if (!k) return;
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(ev);
    });
    return map;
  }, [filteredEvents]);

  const monthCells = useMemo(
    () => getMonthGridCells(cursorYear, cursorMonth),
    [cursorYear, cursorMonth]
  );

  const weekDays = useMemo(
    () => getWeekDaysAroundDate(selectedDateKey, todayKey),
    [selectedDateKey, todayKey]
  );

  const selectedDayEvents = useMemo(
    () => eventsByDateMap.get(selectedDateKey) || [],
    [eventsByDateMap, selectedDateKey]
  );

  const todayEvents = useMemo(
    () => eventsByDateMap.get(todayKey) || [],
    [eventsByDateMap, todayKey]
  );

  const upcomingAgendaEvents = useMemo(() => {
    if (viewMode === 'agenda') {
      return filteredEvents.filter((ev) => ev.status !== 'cancelled');
    }
    return filteredEvents
      .filter((ev) => ev.date_key >= todayKey && ev.status !== 'cancelled')
      .slice(0, 8);
  }, [filteredEvents, viewMode, todayKey]);

  const handleShiftMonth = useCallback(
    (deltaMonths) => {
      const next = new Date(cursorYear, cursorMonth + deltaMonths, 1);
      setCursorYear(next.getFullYear());
      setCursorMonth(next.getMonth());
      setSelectedDateKey(formatLocalDateKey(next));
    },
    [cursorYear, cursorMonth]
  );

  const handleJumpToday = useCallback(() => {
    const now = new Date();
    const key = formatLocalDateKey(now);
    setCursorYear(now.getFullYear());
    setCursorMonth(now.getMonth());
    setSelectedDateKey(key);
  }, []);

  const openNewReminderModal = useCallback(
    (presetDateKey = selectedDateKey) => {
      setEditingEventId(null);
      setFormTitle('');
      setFormCategory('personal_business');
      setFormDateKey(presetDateKey || todayKey);
      setFormStartTime('10:00');
      setFormCounterparty('');
      setFormCountry(profile?.business?.country || 'India');
      setFormPriority('normal');
      setFormReminderLead('30m');
      setFormRepeatRule('none');
      setFormNotes('');
      setEditorOpen(true);
    },
    [selectedDateKey, todayKey, profile]
  );

  const openEditReminderModal = useCallback((ev) => {
    if (!ev) return;
    setEditingEventId(ev.event_id);
    setFormTitle(ev.event_title || '');
    setFormCategory(ev.event_type || 'personal_business');
    setFormDateKey(ev.date_key || todayKey);
    setFormStartTime(ev.start_time || '10:00');
    setFormCounterparty(ev.counterparty || '');
    setFormCountry(ev.country || 'India');
    setFormPriority(ev.priority || 'normal');
    setFormReminderLead(ev.reminder_lead || '30m');
    setFormRepeatRule(ev.repeat_rule || 'none');
    setFormNotes(ev.description || '');
    setSelectedEvent(null);
    setEditorOpen(true);
  }, [todayKey]);

  const handleSaveReminder = useCallback(() => {
    const cleanTitle = String(formTitle || '').trim();
    if (!cleanTitle) {
      Alert.alert(
        isHi ? 'शीर्षक ज़रूरी है' : 'Title Required',
        isHi ? 'कृपया इवेंट या फॉलो-अप का शीर्षक दर्ज करें।' : 'Please enter an event or follow-up title.'
      );
      return;
    }

    const cleanDate = /^\d{4}-\d{2}-\d{2}$/.test(String(formDateKey || '').trim())
      ? String(formDateKey).trim()
      : todayKey;

    if (editingEventId) {
      setUserEvents((prev) =>
        prev.map((item) =>
          item.event_id === editingEventId
            ? {
                ...item,
                event_title: cleanTitle,
                event_type: formCategory,
                date_key: cleanDate,
                start_time: formStartTime || '10:00',
                counterparty: String(formCounterparty || '').trim(),
                country: String(formCountry || '').trim(),
                priority: formPriority,
                reminder_lead: formReminderLead,
                repeat_rule: formRepeatRule,
                description: String(formNotes || '').trim(),
                status: item.status === 'completed' ? 'completed' : 'rescheduled',
              }
            : item
        )
      );
    } else {
      const newEv = {
        event_id: `usr_${Date.now()}`,
        event_type: formCategory,
        event_title: cleanTitle,
        description: String(formNotes || '').trim(),
        date_key: cleanDate,
        start_time: formStartTime || '10:00',
        end_time: '',
        is_all_day: false,
        priority: formPriority,
        status: cleanDate === todayKey ? 'due_today' : 'upcoming',
        source_module: 'trade_calendar',
        source_record_id: '',
        counterparty: String(formCounterparty || '').trim(),
        country: String(formCountry || '').trim(),
        reminder_lead: formReminderLead,
        repeat_rule: formRepeatRule,
        is_user_created: true,
      };
      setUserEvents((prev) => [newEv, ...prev]);
    }

    setSelectedDateKey(cleanDate);
    setEditorOpen(false);
  }, [
    formTitle,
    formDateKey,
    formCategory,
    formStartTime,
    formCounterparty,
    formCountry,
    formPriority,
    formReminderLead,
    formRepeatRule,
    formNotes,
    editingEventId,
    todayKey,
    isHi,
  ]);

  const handleMarkCompleted = useCallback((eventId) => {
    if (!eventId) return;
    setUserEvents((prev) =>
      prev.map((ev) => (ev.event_id === eventId ? { ...ev, status: 'completed' } : ev))
    );
    setSelectedEvent((prev) =>
      prev && prev.event_id === eventId ? { ...prev, status: 'completed' } : prev
    );
  }, []);

  const handleDeleteReminder = useCallback(
    (eventId) => {
      if (!eventId) return;
      Alert.alert(
        isHi ? 'रिमाइंडर हटाएँ?' : 'Delete Reminder?',
        isHi
          ? 'यह केवल कैलेंडर रिमाइंडर हटाएगा; मूल रिकॉर्ड प्रभावित नहीं होगा।'
          : 'This removes the calendar reminder only; original source records remain untouched.',
        [
          { text: isHi ? 'रद्द करें' : 'Cancel', style: 'cancel' },
          {
            text: isHi ? 'हटाएँ' : 'Delete',
            style: 'destructive',
            onPress: () => {
              setUserEvents((prev) => prev.filter((ev) => ev.event_id !== eventId));
              setSelectedEvent(null);
            },
          },
        ]
      );
    },
    [isHi]
  );

  const getPriorityStyle = (prio) => {
    const p = String(prio || 'normal').toLowerCase();
    if (p === 'critical') return { color: T.danger, bg: T.dangerSoft };
    if (p === 'high') return { color: T.amber, bg: T.amberSoft };
    return { color: T.teal, bg: T.tealSoft };
  };

  const getCategoryMeta = (catId) =>
    CALENDAR_CATEGORIES.find((c) => c.id === catId) || CALENDAR_CATEGORIES[1];

  const monthLabel = `${
    isHi ? MONTH_NAMES_HI[cursorMonth] : MONTH_NAMES_EN[cursorMonth]
  } ${cursorYear}`;

  const renderEventRowCard = (ev) => {
    const cat = getCategoryMeta(ev.event_type);
    const pStyle = getPriorityStyle(ev.priority);
    const isDone = ev.status === 'completed';
    const srcInfo = SOURCE_LABELS[ev.source_module] || SOURCE_LABELS.trade_calendar;

    return (
      <TouchableOpacity
        key={ev.event_id}
        activeOpacity={0.85}
        onPress={() => setSelectedEvent(ev)}
        style={[
          styles.eventCard,
          {
            backgroundColor: T.card,
            borderColor: ev.status === 'overdue' ? T.danger : T.border,
          },
        ]}
      >
        <View style={styles.eventCardTop}>
          <View style={styles.eventBadgeGroup}>
            <View style={[styles.catBadge, { backgroundColor: T.tealSoft, borderColor: T.teal }]}>
              <Text style={{ color: T.teal, fontSize: fs(10), fontWeight: '800' }}>
                {`${cat.icon} ${isHi ? cat.labelHi : cat.labelEn}`}
              </Text>
            </View>
            <View style={[styles.prioBadge, { backgroundColor: pStyle.bg, borderColor: pStyle.color }]}>
              <Text style={{ color: pStyle.color, fontSize: fs(9.5), fontWeight: '800' }}>
                {String(ev.priority || 'normal').toUpperCase()}
              </Text>
            </View>
          </View>

          <Text style={{ color: isDone ? T.teal : T.sub, fontSize: fs(10.5), fontWeight: '800' }}>
            {isDone ? (isHi ? '✓ पूर्ण' : '✓ Done') : ev.date_key}
          </Text>
        </View>

        <Text
          style={[
            styles.eventTitleTxt,
            {
              color: T.text,
              fontSize: fs(13.5),
              textDecorationLine: isDone ? 'line-through' : 'none',
            },
          ]}
          numberOfLines={2}
        >
          {ev.event_title}
        </Text>

        <View style={styles.eventMetaBottom}>
          <Text style={{ color: T.sub, fontSize: fs(11) }} numberOfLines={1}>
            {`${ev.is_all_day ? (isHi ? 'पूरा दिन' : 'All Day') : ev.start_time || '09:00'}${
              ev.counterparty ? ` • ${ev.counterparty}` : ''
            }${ev.country ? ` (${ev.country})` : ''}`}
          </Text>
          <Text style={{ color: T.amber, fontSize: fs(10), fontWeight: '700' }}>
            {isHi ? srcInfo.hi : srcInfo.en}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: T.bg }}
      contentContainerStyle={styles.scrollBody}
      showsVerticalScrollIndicator={false}
    >
      {/* 1. Header, Month Switcher & Add Reminder */}
      <View style={[styles.topCard, { backgroundColor: T.card, borderColor: T.border }]}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.screenTitle, { color: T.text, fontSize: fs(20) }]}>
              {isHi ? 'ट्रेड कैलेंडर' : 'Trade Calendar'}
            </Text>
            <Text style={[styles.screenSub, { color: T.sub, fontSize: fs(11.5) }]}>
              {isHi
                ? 'व्यापार, शिपमेंट, डॉक्यूमेंट्स व ट्रेड इवेंट्स प्लानर'
                : 'International Trade & Business Planning Calendar'}
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => openNewReminderModal(selectedDateKey)}
            style={[styles.addBtn, { backgroundColor: T.teal }]}
          >
            <Text style={{ color: T.btnText, fontSize: fs(12), fontWeight: '900' }}>
              {isHi ? '+ रिमाइंडर' : '+ Reminder'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.monthNavRow}>
          <TouchableOpacity
            onPress={() => handleShiftMonth(-1)}
            style={[styles.navArrowBtn, { backgroundColor: T.pill, borderColor: T.border }]}
          >
            <Text style={{ color: T.text, fontSize: fs(13), fontWeight: '800' }}>‹</Text>
          </TouchableOpacity>

          <Text style={[styles.monthTitleTxt, { color: T.text, fontSize: fs(15) }]}>
            {monthLabel}
          </Text>

          <View style={{ flexDirection: 'row', gap: 6 }}>
            <TouchableOpacity
              onPress={handleJumpToday}
              style={[styles.todayPillBtn, { backgroundColor: T.amberSoft, borderColor: T.amber }]}
            >
              <Text style={{ color: T.amber, fontSize: fs(11), fontWeight: '800' }}>
                {isHi ? 'आज' : 'Today'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleShiftMonth(1)}
              style={[styles.navArrowBtn, { backgroundColor: T.pill, borderColor: T.border }]}
            >
              <Text style={{ color: T.text, fontSize: fs(13), fontWeight: '800' }}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* View Mode Selector (Month / Week / Day / Agenda) */}
        <View style={[styles.modeBar, { backgroundColor: T.pill, borderColor: T.border }]}>
          {CALENDAR_VIEW_MODES.map((m) => {
            const active = viewMode === m.id;
            return (
              <TouchableOpacity
                key={m.id}
                onPress={() => setViewMode(m.id)}
                style={[styles.modeChip, active && { backgroundColor: T.teal }]}
              >
                <Text
                  style={{
                    color: active ? T.btnText : T.text,
                    fontSize: fs(11.5),
                    fontWeight: '800',
                  }}
                >
                  {isHi ? m.labelHi : m.labelEn}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* 2. Search & Category Filter */}
      <View style={[styles.filterCard, { backgroundColor: T.card, borderColor: T.border }]}>
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={
            isHi
              ? 'इवेंट, बायर/सप्लायर, देश या डॉक्यूमेंट खोजें...'
              : 'Search event, buyer/supplier, country or ref...'
          }
          placeholderTextColor={T.sub}
          style={[
            styles.searchInp,
            { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12) },
          ]}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
          {CALENDAR_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                onPress={() => setSelectedCategory(cat.id)}
                style={[
                  styles.catChip,
                  {
                    backgroundColor: active ? T.tealSoft : T.pill,
                    borderColor: active ? T.teal : T.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: active ? T.teal : T.text,
                    fontSize: fs(11),
                    fontWeight: '800',
                  }}
                >
                  {`${cat.icon} ${isHi ? cat.labelHi : cat.labelEn}`}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* 3. Active Calendar View (Month / Week / Day) */}
      {viewMode === 'month' ? (
        <View style={[styles.gridCard, { backgroundColor: T.card, borderColor: T.border }]}>
          <View style={styles.weekdayRow}>
            {WEEKDAY_HEADERS.map((wd) => (
              <Text
                key={wd}
                style={[styles.weekdayTxt, { color: T.sub, fontSize: fs(10.5) }]}
              >
                {wd}
              </Text>
            ))}
          </View>

          <View style={styles.monthGrid}>
            {monthCells.map((cell) => {
              const isToday = cell.key === todayKey;
              const isSelected = cell.key === selectedDateKey;
              const dayList = eventsByDateMap.get(cell.key) || [];
              const hasEvents = dayList.length > 0;

              return (
                <TouchableOpacity
                  key={cell.key}
                  activeOpacity={0.8}
                  onPress={() => setSelectedDateKey(cell.key)}
                  style={[
                    styles.dayCell,
                    {
                      backgroundColor: isSelected ? T.tealSoft : T.pill,
                      borderColor: isSelected ? T.teal : isToday ? T.amber : T.border,
                      opacity: cell.inMonth ? 1 : 0.45,
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: isSelected ? T.teal : isToday ? T.amber : T.text,
                      fontSize: fs(12),
                      fontWeight: isSelected || isToday ? '900' : '700',
                    }}
                  >
                    {cell.dayNumber}
                  </Text>
                  <View style={styles.dotsRow}>
                    {dayList.slice(0, 3).map((ev, i) => (
                      <View
                        key={`${cell.key}_${i}`}
                        style={[
                          styles.dot,
                          {
                            backgroundColor:
                              ev.priority === 'critical'
                                ? T.danger
                                : ev.event_type === 'trade_events' ||
                                  ev.event_type === 'documents_compliance'
                                ? T.amber
                                : T.teal,
                          },
                        ]}
                      />
                    ))}
                    {!hasEvents ? <View style={styles.dotPlaceholder} /> : null}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ) : null}

      {viewMode === 'week' ? (
        <View style={[styles.gridCard, { backgroundColor: T.card, borderColor: T.border }]}>
          <View style={styles.weekRow}>
            {weekDays.map((wd) => {
              const isSelected = wd.key === selectedDateKey;
              const isToday = wd.key === todayKey;
              const cnt = (eventsByDateMap.get(wd.key) || []).length;
              return (
                <TouchableOpacity
                  key={wd.key}
                  onPress={() => setSelectedDateKey(wd.key)}
                  style={[
                    styles.weekCol,
                    {
                      backgroundColor: isSelected ? T.tealSoft : T.pill,
                      borderColor: isSelected ? T.teal : isToday ? T.amber : T.border,
                    },
                  ]}
                >
                  <Text style={{ color: T.sub, fontSize: fs(10), fontWeight: '700' }}>
                    {wd.weekdayShort}
                  </Text>
                  <Text
                    style={{
                      color: isSelected ? T.teal : T.text,
                      fontSize: fs(13),
                      fontWeight: '900',
                    }}
                  >
                    {wd.dayNumber}
                  </Text>
                  <Text style={{ color: T.amber, fontSize: fs(9.5), fontWeight: '800' }}>
                    {cnt > 0 ? `${cnt}` : '·'}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ) : null}

      {/* 4. Selected Date / Today's Events or Agenda List */}
      {viewMode !== 'agenda' ? (
        <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: T.text, fontSize: fs(15) }]}>
              {selectedDateKey === todayKey
                ? isHi
                  ? `आज के इवेंट्स (${todayEvents.length})`
                  : `Today's Events (${todayEvents.length})`
                : `${isHi ? 'चयनित तिथि' : 'Selected Date'}: ${selectedDateKey}`}
            </Text>
            <TouchableOpacity onPress={() => openNewReminderModal(selectedDateKey)}>
              <Text style={{ color: T.teal, fontSize: fs(11.5), fontWeight: '800' }}>
                {isHi ? '+ यहाँ जोड़ें' : '+ Add on Date'}
              </Text>
            </TouchableOpacity>
          </View>

          {selectedDayEvents.length === 0 ? (
            <View style={[styles.emptyBox, { backgroundColor: T.innerCard, borderColor: T.innerBorder }]}>
              <Text style={{ color: T.text, fontSize: fs(12.5), fontWeight: '800' }}>
                {isHi ? 'इस दिन कोई इवेंट शेड्यूल नहीं है' : 'No events scheduled on this date'}
              </Text>
              <Text style={{ color: T.sub, fontSize: fs(11), marginTop: 2 }}>
                {isHi
                  ? 'फ़ॉलो-अप या रिमाइंडर जोड़ने के लिए "+ रिमाइंडर" दबाएँ।'
                  : 'Tap "+ Reminder" to add a buyer follow-up or business reminder.'}
              </Text>
            </View>
          ) : (
            <View style={styles.listGap}>{selectedDayEvents.map(renderEventRowCard)}</View>
          )}
        </View>
      ) : null}

      <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
        <View style={styles.sectionHead}>
          <Text style={[styles.sectionTitle, { color: T.text, fontSize: fs(15) }]}>
            {viewMode === 'agenda'
              ? isHi
                ? `पूरा एजेंडा (${upcomingAgendaEvents.length})`
                : `Full Agenda (${upcomingAgendaEvents.length})`
              : isHi
              ? 'आगामी बिज़नेस एक्टिविटीज़'
              : 'Upcoming Business Activities'}
          </Text>
          {selectedCountry ? (
            <TouchableOpacity onPress={() => setSelectedCountry('')}>
              <Text style={{ color: T.amber, fontSize: fs(11), fontWeight: '800' }}>
                {`${selectedCountry} ✕`}
              </Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {upcomingAgendaEvents.length === 0 ? (
          <View style={[styles.emptyBox, { backgroundColor: T.innerCard, borderColor: T.innerBorder }]}>
            <Text style={{ color: T.text, fontSize: fs(12.5), fontWeight: '800' }}>
              {isHi ? 'कोई आगामी इवेंट नहीं मिला' : 'No upcoming events match current filter'}
            </Text>
          </View>
        ) : (
          <View style={styles.listGap}>{upcomingAgendaEvents.map(renderEventRowCard)}</View>
        )}
      </View>

      {/* 5. Country Calendar Quick Selector */}
      <View style={[styles.sectionCard, { backgroundColor: T.card, borderColor: T.border }]}>
        <Text style={[styles.sectionTitle, { color: T.text, fontSize: fs(14) }]}>
          {isHi ? 'देश अनुसार ट्रेड व हॉलिडे कैलेंडर' : 'Country Trade & Holiday Calendar'}
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.countryRow}>
          {FOLLOWED_COUNTRIES.map((cnt) => {
            const active = selectedCountry === cnt;
            return (
              <TouchableOpacity
                key={cnt}
                onPress={() => setSelectedCountry(active ? '' : cnt)}
                style={[
                  styles.countryChip,
                  {
                    backgroundColor: active ? T.amberSoft : T.pill,
                    borderColor: active ? T.amber : T.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: active ? T.amber : T.text,
                    fontSize: fs(11),
                    fontWeight: '800',
                  }}
                >
                  {cnt}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Event Detail Modal */}
      <Modal
        visible={Boolean(selectedEvent)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedEvent(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { backgroundColor: T.card, borderColor: T.innerBorder }]}>
            {selectedEvent ? (
              <>
                <Text style={[styles.modalTitle, { color: T.text, fontSize: fs(16) }]}>
                  {selectedEvent.event_title}
                </Text>
                <Text style={{ color: T.teal, fontSize: fs(11.5), fontWeight: '800' }}>
                  {`${selectedEvent.date_key} • ${
                    selectedEvent.is_all_day ? 'All Day' : selectedEvent.start_time || '09:00'
                  } • ${String(selectedEvent.status || '').toUpperCase()}`}
                </Text>

                {selectedEvent.counterparty || selectedEvent.country ? (
                  <Text style={{ color: T.sub, fontSize: fs(12), marginTop: 4 }}>
                    {[selectedEvent.counterparty, selectedEvent.country]
                      .filter(Boolean)
                      .join(' • ')}
                  </Text>
                ) : null}

                {selectedEvent.description ? (
                  <Text style={{ color: T.text, fontSize: fs(12.5), marginTop: 8, lineHeight: 18 }}>
                    {selectedEvent.description}
                  </Text>
                ) : null}

                <View style={styles.modalBtnRow}>
                  {selectedEvent.status !== 'completed' ? (
                    <TouchableOpacity
                      onPress={() => handleMarkCompleted(selectedEvent.event_id)}
                      style={[styles.primaryModalBtn, { backgroundColor: T.teal }]}
                    >
                      <Text style={{ color: T.btnText, fontSize: fs(12), fontWeight: '900' }}>
                        {isHi ? '✓ पूर्ण मार्क करें' : '✓ Mark Completed'}
                      </Text>
                    </TouchableOpacity>
                  ) : null}

                  <TouchableOpacity
                    onPress={() => openEditReminderModal(selectedEvent)}
                    style={[styles.secondaryModalBtn, { backgroundColor: T.pill, borderColor: T.border }]}
                  >
                    <Text style={{ color: T.text, fontSize: fs(12), fontWeight: '800' }}>
                      {isHi ? 'संपादित करें' : 'Edit'}
                    </Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.modalBtnRow}>
                  {selectedEvent.source_module &&
                  selectedEvent.source_module !== 'trade_calendar' &&
                  typeof onOpenSourceModule === 'function' ? (
                    <TouchableOpacity
                      onPress={() => {
                        const mod = selectedEvent.source_module;
                        setSelectedEvent(null);
                        onOpenSourceModule(mod, selectedEvent);
                      }}
                      style={[styles.secondaryModalBtn, { backgroundColor: T.amberSoft, borderColor: T.amber }]}
                    >
                      <Text style={{ color: T.amber, fontSize: fs(11.5), fontWeight: '800' }}>
                        {isHi ? 'मूल मॉड्यूल खोलें →' : 'Open Source Module →'}
                      </Text>
                    </TouchableOpacity>
                  ) : null}

                  <TouchableOpacity
                    onPress={() => handleDeleteReminder(selectedEvent.event_id)}
                    style={[styles.secondaryModalBtn, { backgroundColor: T.dangerSoft, borderColor: T.danger }]}
                  >
                    <Text style={{ color: T.danger, fontSize: fs(11.5), fontWeight: '800' }}>
                      {isHi ? 'हटाएँ' : 'Delete'}
                    </Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  onPress={() => setSelectedEvent(null)}
                  style={{ marginTop: 12, alignItems: 'center' }}
                >
                  <Text style={{ color: T.sub, fontSize: fs(12), fontWeight: '700' }}>
                    {isHi ? 'बंद करें' : 'Close'}
                  </Text>
                </TouchableOpacity>
              </>
            ) : null}
          </View>
        </View>
      </Modal>

      {/* Add / Edit Reminder Modal */}
      <Modal
        visible={editorOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setEditorOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
            <View style={[styles.modalCard, { backgroundColor: T.card, borderColor: T.innerBorder }]}>
              <Text style={[styles.modalTitle, { color: T.text, fontSize: fs(16) }]}>
                {editingEventId
                  ? isHi
                    ? 'रिमाइंडर संपादित करें'
                    : 'Edit Reminder'
                  : isHi
                  ? 'नया रिमाइंडर / फॉलो-अप जोड़ें'
                  : 'Add Reminder / Follow-up'}
              </Text>

              <TextInput
                value={formTitle}
                onChangeText={setFormTitle}
                placeholder={
                  isHi
                    ? 'शीर्षक (उदा. ABC Trading चावल कोटेशन फॉलो-अप)'
                    : 'Event title (e.g., Buyer follow-up on rice quote)'
                }
                placeholderTextColor={T.sub}
                style={[styles.modalInp, { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12.5) }]}
              />

              <Text style={[styles.fieldLbl, { color: T.sub, fontSize: fs(11) }]}>
                {isHi ? 'कैटेगरी' : 'Category'}
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
                {CALENDAR_CATEGORIES.filter((c) => c.id !== 'all').map((cat) => {
                  const active = formCategory === cat.id;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      onPress={() => setFormCategory(cat.id)}
                      style={[
                        styles.smallChip,
                        {
                          backgroundColor: active ? T.tealSoft : T.pill,
                          borderColor: active ? T.teal : T.border,
                        },
                      ]}
                    >
                      <Text style={{ color: active ? T.teal : T.text, fontSize: fs(10.5), fontWeight: '800' }}>
                        {isHi ? cat.labelHi : cat.labelEn}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <View style={{ flexDirection: 'row', gap: 8 }}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.fieldLbl, { color: T.sub, fontSize: fs(11) }]}>
                    {isHi ? 'तारीख (YYYY-MM-DD)' : 'Date (YYYY-MM-DD)'}
                  </Text>
                  <TextInput
                    value={formDateKey}
                    onChangeText={setFormDateKey}
                    placeholder="2026-12-15"
                    placeholderTextColor={T.sub}
                    style={[styles.modalInp, { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
                  />
                </View>
                <View style={{ width: 96 }}>
                  <Text style={[styles.fieldLbl, { color: T.sub, fontSize: fs(11) }]}>
                    {isHi ? 'समय' : 'Time'}
                  </Text>
                  <TextInput
                    value={formStartTime}
                    onChangeText={setFormStartTime}
                    placeholder="10:00"
                    placeholderTextColor={T.sub}
                    style={[styles.modalInp, { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
                  />
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TextInput
                  value={formCounterparty}
                  onChangeText={setFormCounterparty}
                  placeholder={isHi ? 'बायर / सप्लायर' : 'Buyer / Supplier'}
                  placeholderTextColor={T.sub}
                  style={[styles.modalInp, { flex: 1, backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
                />
                <TextInput
                  value={formCountry}
                  onChangeText={setFormCountry}
                  placeholder={isHi ? 'देश' : 'Country'}
                  placeholderTextColor={T.sub}
                  style={[styles.modalInp, { width: 110, backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12) }]}
                />
              </View>

              <Text style={[styles.fieldLbl, { color: T.sub, fontSize: fs(11) }]}>
                {isHi ? 'प्राथमिकता (Priority)' : 'Priority'}
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {CALENDAR_PRIORITIES.map((pr) => {
                  const active = formPriority === pr.id;
                  return (
                    <TouchableOpacity
                      key={pr.id}
                      onPress={() => setFormPriority(pr.id)}
                      style={[
                        styles.smallChip,
                        {
                          backgroundColor: active ? T.amberSoft : T.pill,
                          borderColor: active ? T.amber : T.border,
                        },
                      ]}
                    >
                      <Text style={{ color: active ? T.amber : T.text, fontSize: fs(10.5), fontWeight: '800' }}>
                        {isHi ? pr.labelHi : pr.labelEn}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.fieldLbl, { color: T.sub, fontSize: fs(11) }]}>
                {isHi ? 'रिमाइंडर समय व दोहराव' : 'Reminder & Repeat'}
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 6 }}>
                {REMINDER_LEAD_OPTIONS.map((opt) => {
                  const active = formReminderLead === opt.id;
                  return (
                    <TouchableOpacity
                      key={opt.id}
                      onPress={() => setFormReminderLead(opt.id)}
                      style={[
                        styles.smallChip,
                        {
                          backgroundColor: active ? T.tealSoft : T.pill,
                          borderColor: active ? T.teal : T.border,
                        },
                      ]}
                    >
                      <Text style={{ color: active ? T.teal : T.text, fontSize: fs(10), fontWeight: '800' }}>
                        {isHi ? opt.labelHi : opt.labelEn}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
                {REPEAT_OPTIONS.map((rep) => {
                  const active = formRepeatRule === rep.id;
                  return (
                    <TouchableOpacity
                      key={rep.id}
                      onPress={() => setFormRepeatRule(rep.id)}
                      style={[
                        styles.smallChip,
                        {
                          backgroundColor: active ? T.amberSoft : T.pill,
                          borderColor: active ? T.amber : T.border,
                        },
                      ]}
                    >
                      <Text style={{ color: active ? T.amber : T.text, fontSize: fs(10), fontWeight: '800' }}>
                        {isHi ? rep.labelHi : rep.labelEn}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <TextInput
                value={formNotes}
                onChangeText={setFormNotes}
                placeholder={isHi ? 'नोट्स / संदर्भ (उदा. QT-2026-014)' : 'Notes / Reference (e.g., QT-2026-014)'}
                placeholderTextColor={T.sub}
                multiline
                style={[styles.modalInp, { backgroundColor: T.pill, color: T.text, borderColor: T.border, fontSize: fs(12), minHeight: 58 }]}
              />

              <View style={styles.modalBtnRow}>
                <TouchableOpacity
                  onPress={() => setEditorOpen(false)}
                  style={[styles.secondaryModalBtn, { backgroundColor: T.pill, borderColor: T.border }]}
                >
                  <Text style={{ color: T.text, fontSize: fs(12), fontWeight: '700' }}>
                    {isHi ? 'रद्द करें' : 'Cancel'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleSaveReminder}
                  style={[styles.primaryModalBtn, { backgroundColor: T.teal }]}
                >
                  <Text style={{ color: T.btnText, fontSize: fs(12.5), fontWeight: '900' }}>
                    {isHi ? 'सेव करें' : 'Save Event'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollBody: {
    padding: 13,
    paddingBottom: 110,
    gap: 11,
  },
  topCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  screenTitle: {
    fontWeight: '900',
  },
  screenSub: {
    fontWeight: '500',
    marginTop: 2,
  },
  addBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
  },
  monthNavRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navArrowBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthTitleTxt: {
    fontWeight: '800',
  },
  todayPillBtn: {
    paddingHorizontal: 10,
    height: 30,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeBar: {
    flexDirection: 'row',
    borderRadius: 10,
    borderWidth: 1,
    padding: 3,
    gap: 4,
  },
  modeChip: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: 'center',
  },
  filterCard: {
    borderRadius: 13,
    borderWidth: 1,
    padding: 10,
    gap: 8,
  },
  searchInp: {
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  catScroll: {
    gap: 6,
  },
  catChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  gridCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 10,
    gap: 8,
  },
  weekdayRow: {
    flexDirection: 'row',
  },
  weekdayTxt: {
    flex: 1,
    textAlign: 'center',
    fontWeight: '800',
  },
  monthGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  dayCell: {
    width: '13.4%',
    minHeight: 46,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
    gap: 3,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 3,
    height: 6,
    alignItems: 'center',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  dotPlaceholder: {
    width: 5,
    height: 5,
  },
  weekRow: {
    flexDirection: 'row',
    gap: 5,
  },
  weekCol: {
    flex: 1,
    borderRadius: 10,
    borderWidth: 1,
    paddingVertical: 8,
    alignItems: 'center',
    gap: 3,
  },
  sectionCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    gap: 9,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitle: {
    fontWeight: '800',
  },
  listGap: {
    gap: 8,
  },
  eventCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 11,
    gap: 5,
  },
  eventCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  eventBadgeGroup: {
    flexDirection: 'row',
    gap: 5,
    flexWrap: 'wrap',
    flex: 1,
  },
  catBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  prioBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  eventTitleTxt: {
    fontWeight: '800',
  },
  eventMetaBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  emptyBox: {
    borderRadius: 11,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
  },
  countryRow: {
    gap: 6,
  },
  countryChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.78)',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 7,
  },
  modalTitle: {
    fontWeight: '900',
    marginBottom: 4,
  },
  fieldLbl: {
    fontWeight: '700',
    marginBottom: 3,
  },
  modalInp: {
    borderWidth: 1,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 7,
  },
  smallChip: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 6,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  primaryModalBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: 'center',
  },
  secondaryModalBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
