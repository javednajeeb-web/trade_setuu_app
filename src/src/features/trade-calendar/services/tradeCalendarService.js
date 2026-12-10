/**
 * Trade SETUU — Trade Calendar Aggregation & Status Service
 * File: src/src/features/trade-calendar/services/tradeCalendarService.js
 */

import { formatLocalDateKey } from '../config/calendarConfig';

export function deriveEventStatus(event, todayKey = formatLocalDateKey(new Date())) {
  if (!event || typeof event !== 'object') return 'upcoming';
  const rawStatus = String(event.status || '').toLowerCase();
  if (rawStatus === 'completed' || rawStatus === 'cancelled') {
    return rawStatus;
  }

  const dateKey = String(event.date_key || '');
  if (!dateKey) return rawStatus || 'upcoming';

  if (dateKey === todayKey) return 'due_today';
  if (dateKey < todayKey) return 'overdue';
  if (rawStatus === 'rescheduled') return 'rescheduled';
  return 'upcoming';
}

export function mergeAndDeduplicateEvents(
  userEvents = [],
  externalEvents = [],
  todayKey = formatLocalDateKey(new Date())
) {
  const map = new Map();
  const list = [
    ...(Array.isArray(externalEvents) ? externalEvents : []),
    ...(Array.isArray(userEvents) ? userEvents : []),
  ];

  list.forEach((ev, idx) => {
    if (!ev || typeof ev !== 'object') return;
    const dedupKey =
      ev.source_event_id ||
      ev.event_id ||
      `${ev.source_module || 'cal'}_${ev.source_record_id || idx}_${ev.date_key || ''}`;

    const normalized = {
      ...ev,
      event_id: ev.event_id || dedupKey,
      event_type: ev.event_type || 'personal_business',
      event_title: String(ev.event_title || 'Untitled Event').trim(),
      description: String(ev.description || '').trim(),
      date_key: String(ev.date_key || todayKey),
      start_time: String(ev.start_time || '09:00'),
      end_time: String(ev.end_time || ''),
      is_all_day: Boolean(ev.is_all_day),
      priority: String(ev.priority || 'normal').toLowerCase(),
      source_module: ev.source_module || 'trade_calendar',
      source_record_id: ev.source_record_id || '',
      counterparty: ev.counterparty || '',
      country: ev.country || '',
      reminder_lead: ev.reminder_lead || '30m',
      repeat_rule: ev.repeat_rule || 'none',
    };

    normalized.status = deriveEventStatus(normalized, todayKey);
    map.set(dedupKey, normalized);
  });

  return Array.from(map.values()).sort((a, b) => {
    if (a.date_key !== b.date_key) {
      return String(a.date_key).localeCompare(String(b.date_key));
    }
    return String(a.start_time || '').localeCompare(String(b.start_time || ''));
  });
}

export function filterCalendarEvents(
  events = [],
  {
    category = 'all',
    searchQuery = '',
    country = '',
    priority = 'all',
    status = 'all',
  } = {}
) {
  const q = String(searchQuery || '').trim().toLowerCase();
  const cFilter = String(country || '').trim().toLowerCase();

  return (Array.isArray(events) ? events : []).filter((ev) => {
    if (!ev) return false;
    if (category && category !== 'all' && ev.event_type !== category) {
      return false;
    }
    if (priority && priority !== 'all' && ev.priority !== priority) {
      return false;
    }
    if (status && status !== 'all' && ev.status !== status) {
      return false;
    }
    if (cFilter && !String(ev.country || '').toLowerCase().includes(cFilter)) {
      return false;
    }
    if (q) {
      const hay = [
        ev.event_title,
        ev.description,
        ev.counterparty,
        ev.country,
        ev.source_record_id,
        ev.source_module,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function getMonthGridCells(year, monthIndex) {
  const firstDay = new Date(year, monthIndex, 1);
  const startWeekday = firstDay.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, monthIndex, 0).getDate();

  const cells = [];

  for (let i = startWeekday - 1; i >= 0; i -= 1) {
    const dayNum = daysInPrevMonth - i;
    const dt = new Date(year, monthIndex - 1, dayNum);
    cells.push({
      key: formatLocalDateKey(dt),
      dayNumber: dayNum,
      inMonth: false,
      date: dt,
    });
  }

  for (let d = 1; d <= daysInMonth; d += 1) {
    const dt = new Date(year, monthIndex, d);
    cells.push({
      key: formatLocalDateKey(dt),
      dayNumber: d,
      inMonth: true,
      date: dt,
    });
  }

  const remaining = (7 - (cells.length % 7)) % 7;
  for (let n = 1; n <= remaining; n += 1) {
    const dt = new Date(year, monthIndex + 1, n);
    cells.push({
      key: formatLocalDateKey(dt),
      dayNumber: n,
      inMonth: false,
      date: dt,
    });
  }

  return cells;
}

export function getWeekDaysAroundDate(dateKey, todayKey = formatLocalDateKey(new Date())) {
  const parts = String(dateKey || todayKey).split('-').map(Number);
  const anchor =
    parts.length === 3 && !parts.some(Number.isNaN)
      ? new Date(parts[0], parts[1] - 1, parts[2])
      : new Date();
  const dayOfWeek = anchor.getDay();
  const sunday = new Date(
    anchor.getFullYear(),
    anchor.getMonth(),
    anchor.getDate() - dayOfWeek
  );

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sunday.getFullYear(), sunday.getMonth(), sunday.getDate() + i);
    return {
      key: formatLocalDateKey(d),
      dayNumber: d.getDate(),
      weekdayShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()],
      date: d,
    };
  });
}
