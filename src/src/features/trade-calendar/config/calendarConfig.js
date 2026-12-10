/**
 * Trade SETUU — Trade Calendar Configuration
 * File: src/src/features/trade-calendar/config/calendarConfig.js
 */

export const CALENDAR_VIEW_MODES = [
  { id: 'month', labelEn: 'Month', labelHi: 'महीना' },
  { id: 'week', labelEn: 'Week', labelHi: 'सप्ताह' },
  { id: 'day', labelEn: 'Day', labelHi: 'दिन' },
  { id: 'agenda', labelEn: 'Agenda', labelHi: 'एजेंडा' },
];

export const CALENDAR_CATEGORIES = [
  {
    id: 'all',
    labelEn: 'All Events',
    labelHi: 'सभी इवेंट्स',
    icon: '◈',
    tone: 'teal',
  },
  {
    id: 'personal_business',
    labelEn: 'Personal & Follow-ups',
    labelHi: 'बिज़नेस व फॉलो-अप',
    icon: '✓',
    tone: 'teal',
  },
  {
    id: 'trade_events',
    labelEn: 'Trade Events',
    labelHi: 'ट्रेड इवेंट्स',
    icon: '🌐',
    tone: 'amber',
  },
  {
    id: 'shipment_logistics',
    labelEn: 'Shipment & Logistics',
    labelHi: 'शिपमेंट व लॉजिस्टिक्स',
    icon: '🚢',
    tone: 'teal',
  },
  {
    id: 'documents_compliance',
    labelEn: 'Docs & Compliance',
    labelHi: 'डॉक्यूमेंट्स व कम्प्लायंस',
    icon: '📄',
    tone: 'amber',
  },
  {
    id: 'payments_financial',
    labelEn: 'Payments & Escrow',
    labelHi: 'पेमेंट व एस्क्रो',
    icon: '💳',
    tone: 'amber',
  },
  {
    id: 'country_holidays',
    labelEn: 'Country & Holidays',
    labelHi: 'देश व छुट्टियाँ',
    icon: '🏛',
    tone: 'slate',
  },
];

export const CALENDAR_PRIORITIES = [
  { id: 'critical', labelEn: 'Critical', labelHi: 'अत्यंत ज़रूरी', tone: 'danger' },
  { id: 'high', labelEn: 'High', labelHi: 'ऊँची', tone: 'amber' },
  { id: 'normal', labelEn: 'Normal', labelHi: 'सामान्य', tone: 'teal' },
  { id: 'low', labelEn: 'Low', labelHi: 'कम', tone: 'slate' },
];

export const CALENDAR_STATUSES = [
  { id: 'upcoming', labelEn: 'Upcoming', labelHi: 'आगामी' },
  { id: 'due_today', labelEn: 'Due Today', labelHi: 'आज देय' },
  { id: 'overdue', labelEn: 'Overdue', labelHi: 'समय सीमा पार' },
  { id: 'completed', labelEn: 'Completed', labelHi: 'पूर्ण' },
  { id: 'rescheduled', labelEn: 'Rescheduled', labelHi: 'पुनर्निर्धारित' },
  { id: 'cancelled', labelEn: 'Cancelled', labelHi: 'रद्द' },
];

export const REMINDER_LEAD_OPTIONS = [
  { id: 'at_time', labelEn: 'At event time', labelHi: 'इवेंट के समय' },
  { id: '15m', labelEn: '15 minutes before', labelHi: '15 मिनट पहले' },
  { id: '30m', labelEn: '30 minutes before', labelHi: '30 मिनट पहले' },
  { id: '1h', labelEn: '1 hour before', labelHi: '1 घंटा पहले' },
  { id: '1d', labelEn: '1 day before', labelHi: '1 दिन पहले' },
  { id: '3d', labelEn: '3 days before', labelHi: '3 दिन पहले' },
  { id: '7d', labelEn: '7 days before', labelHi: '7 दिन पहले' },
];

export const REPEAT_OPTIONS = [
  { id: 'none', labelEn: 'Does not repeat', labelHi: 'दोहराएँ नहीं' },
  { id: 'daily', labelEn: 'Daily', labelHi: 'प्रतिदिन' },
  { id: 'weekly', labelEn: 'Weekly', labelHi: 'साप्ताहिक' },
  { id: 'monthly', labelEn: 'Monthly', labelHi: 'मासिक' },
  { id: 'yearly', labelEn: 'Yearly', labelHi: 'वार्षिक' },
];

export const FOLLOWED_COUNTRIES = [
  'India',
  'UAE',
  'Saudi Arabia',
  'Nepal',
  'Bangladesh',
  'Thailand',
  'China',
  'Singapore',
  'United Kingdom',
  'United States',
];

export function formatLocalDateKey(dateObj = new Date()) {
  const d = dateObj instanceof Date ? dateObj : new Date(dateObj);
  if (Number.isNaN(d.getTime())) return '';
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function buildSeedCalendarEvents(todayDate = new Date()) {
  const base = todayDate instanceof Date ? todayDate : new Date(todayDate);
  const shiftDateKey = (offsetDays) => {
    const next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offsetDays);
    return formatLocalDateKey(next);
  };

  return [
    {
      event_id: 'seed_followup_1',
      event_type: 'personal_business',
      event_title: 'Buyer Follow-up: Gulf Agro Trading (Rice Quotation)',
      description: 'Confirm FOB JNPT/Vizag pricing and SGS inspection terms for 500 MT parboiled rice.',
      date_key: shiftDateKey(0),
      start_time: '11:30',
      end_time: '12:00',
      is_all_day: false,
      priority: 'high',
      status: 'due_today',
      source_module: 'setu_desk',
      source_record_id: 'QT-2026-014',
      counterparty: 'Gulf Agro Trading',
      country: 'UAE',
      reminder_lead: '30m',
      repeat_rule: 'none',
      is_user_created: false,
    },
    {
      event_id: 'seed_logistics_1',
      event_type: 'shipment_logistics',
      event_title: 'Container Stuffing & Mill Dispatch Cut-off',
      description: 'Verify 22-wheeler fleet loading and customs/port gate slot coordination.',
      date_key: shiftDateKey(2),
      start_time: '09:00',
      end_time: '10:30',
      is_all_day: false,
      priority: 'critical',
      status: 'upcoming',
      source_module: 'logistics',
      source_record_id: 'SHP-2026-089',
      counterparty: 'Jebel Ali Corridor',
      country: 'UAE',
      reminder_lead: '1d',
      repeat_rule: 'none',
      is_user_created: false,
    },
    {
      event_id: 'seed_doc_1',
      event_type: 'documents_compliance',
      event_title: 'Proforma Invoice Validity & LC Draft Review',
      description: 'Review PI validity window and buyer LC draft terms before final dispatch.',
      date_key: shiftDateKey(4),
      start_time: '16:00',
      end_time: '16:30',
      is_all_day: false,
      priority: 'high',
      status: 'upcoming',
      source_module: 'docforge',
      source_record_id: 'PI-2026-031',
      counterparty: 'Asia Grain Importers',
      country: 'Singapore',
      reminder_lead: '1d',
      repeat_rule: 'none',
      is_user_created: false,
    },
    {
      event_id: 'seed_event_1',
      event_type: 'trade_events',
      event_title: 'Gulfood & Agri-Commodity Buyer-Seller Meet',
      description: 'International food & agriculture trade exhibition and buyer sourcing schedule.',
      date_key: shiftDateKey(7),
      start_time: '10:00',
      end_time: '18:00',
      is_all_day: true,
      priority: 'normal',
      status: 'upcoming',
      source_module: 'trade_calendar',
      source_record_id: 'EVT-INTL-2027',
      counterparty: 'International Trade Desk',
      country: 'UAE',
      reminder_lead: '3d',
      repeat_rule: 'none',
      is_user_created: false,
    },
    {
      event_id: 'seed_holiday_1',
      event_type: 'country_holidays',
      event_title: 'Regional Bank & Trade Office Holiday Notice',
      description: 'Check bank clearing & port/customs office working status for scheduled settlements.',
      date_key: shiftDateKey(10),
      start_time: '00:00',
      end_time: '23:59',
      is_all_day: true,
      priority: 'low',
      status: 'upcoming',
      source_module: 'trade_calendar',
      source_record_id: 'HOL-IN-REG',
      counterparty: 'Country Calendar',
      country: 'India',
      reminder_lead: '1d',
      repeat_rule: 'none',
      is_user_created: false,
    },
  ];
}
