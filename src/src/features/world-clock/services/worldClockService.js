/**
 * Trade SETUU — World Clock Service (v1.0)
 * File: src/src/features/world-clock/services/worldClockService.js
 *
 * Handles:
 * - Live time & date formatting for any IANA timeZone
 * - Custom reference time conversion across zones
 * - Business hours overlap calculation (no duplicate calendar/logistics logic)
 * - Pin/unpin watchlist helper
 */

export function formatZoneClock(zone, nowDate = new Date(), locale = 'en-IN') {
  const tz = zone?.timeZone || 'UTC';
  try {
    const timeStr = new Intl.DateTimeFormat(locale, {
      timeZone: tz,
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(nowDate);

    const dateStr = new Intl.DateTimeFormat(locale, {
      timeZone: tz,
      weekday: 'short',
      day: '2-digit',
      month: 'short',
    }).format(nowDate);

    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: tz,
      hour: '2-digit',
      hour12: false,
    }).formatToParts(nowDate);

    const hourPart = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
    const bh = zone?.businessHours || { start: 9, end: 18 };
    const isBusinessOpen = hourPart >= bh.start && hourPart < bh.end;

    return {
      timeStr,
      dateStr,
      hour24: hourPart,
      isBusinessOpen,
    };
  } catch (_e) {
    return {
      timeStr: '--:--',
      dateStr: '--',
      hour24: 0,
      isBusinessOpen: false,
    };
  }
}

export function convertReferenceHour(baseHour24, baseTimeZone, targetTimeZone, refDate = new Date()) {
  const safeHour = Math.min(23, Math.max(0, Number(baseHour24) || 0));
  const candidate = new Date(refDate.getTime());
  candidate.setHours(safeHour, 0, 0, 0);

  try {
    const formatted = new Intl.DateTimeFormat('en-IN', {
      timeZone: targetTimeZone || 'UTC',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(candidate);

    const dayLabel = new Intl.DateTimeFormat('en-IN', {
      timeZone: targetTimeZone || 'UTC',
      weekday: 'short',
    }).format(candidate);

    return `${formatted} (${dayLabel})`;
  } catch (_e) {
    return '--:--';
  }
}

export function computeBusinessOverlapHours(zones = []) {
  const list = Array.isArray(zones) ? zones.filter((z) => z?.timeZone) : [];
  if (list.length < 2) {
    return {
      overlappingUtcHours: [],
      summaryText: 'Select at least 2 zones to check overlap.',
    };
  }

  // Check each hour of a standard UTC day (0..23)
  const matchingHours = [];
  for (let utcH = 0; utcH < 24; utcH += 1) {
    const probe = new Date(Date.UTC(2026, 11, 12, utcH, 0, 0));
    const allOpen = list.every((z) => {
      const info = formatZoneClock(z, probe, 'en-GB');
      const bh = z.businessHours || { start: 9, end: 18 };
      return info.hour24 >= bh.start && info.hour24 < bh.end;
    });
    if (allOpen) {
      matchingHours.push(utcH);
    }
  }

  if (matchingHours.length === 0) {
    return {
      overlappingUtcHours: [],
      summaryText: 'No direct common working hour overlap across all selected zones.',
    };
  }

  const first = matchingHours[0];
  const last = (matchingHours[matchingHours.length - 1] + 1) % 24;
  return {
    overlappingUtcHours: matchingHours,
    summaryText: `${matchingHours.length} common working hr(s) overlap (${String(first).padStart(
      2,
      '0'
    )}:00–${String(last).padStart(2, '0')}:00 UTC approx.).`,
  };
}

export function togglePinnedZone(pinnedIds = [], zoneId) {
  const list = Array.isArray(pinnedIds) ? pinnedIds : [];
  if (!zoneId) return list;
  if (list.includes(zoneId)) {
    return list.filter((id) => id !== zoneId);
  }
  return [zoneId, ...list];
}
