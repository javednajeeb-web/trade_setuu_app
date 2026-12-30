// src/features/settings/settingsStorage.js
// Safe local persistence for non-sensitive Trade SETUU preferences & configuration

import * as FileSystem from 'expo-file-system';
import {
  SCHEMA_VERSION,
  SETTING_CONTROL_TYPE,
  buildDefaultSettingsMap,
  getAllSettingsFlat,
} from './settingsSchema';

let LegacyFileSystem = null;
try {
  LegacyFileSystem = require('expo-file-system/legacy');
} catch (_e) {
  LegacyFileSystem = null;
}

const FS =
  typeof FileSystem?.writeAsStringAsync === 'function'
    ? FileSystem
    : LegacyFileSystem || FileSystem;

const STORAGE_FILE_NAME = 'tradesetuu_control_center_v1.json';
const MAX_STRING_LEN = 240;

const EDITABLE_STRING_ACTION_IDS = new Set([
  'focusCorridors',
  'priorityHsn',
  'defaultPorts',
]);

let memoryCache = null;
let writeQueue = Promise.resolve();
let cachedAllowedById = null;
let cachedSchemaVersion = null;

function enqueueFileOp(op) {
  const next = writeQueue.then(op, op);
  writeQueue = next.catch(() => {});
  return next;
}

function getStorageUri() {
  const docDir = FS?.documentDirectory || FileSystem?.documentDirectory;
  if (!docDir) return null;
  return `${docDir}${STORAGE_FILE_NAME}`;
}

function isOptionControl(type) {
  return (
    type === SETTING_CONTROL_TYPE?.OPTIONS ||
    type === SETTING_CONTROL_TYPE?.SELECT ||
    type === 'options' ||
    type === 'select'
  );
}

function getAllowedSettingsMap() {
  if (cachedAllowedById && cachedSchemaVersion === SCHEMA_VERSION) {
    return cachedAllowedById;
  }
  const map = new Map();
  for (const item of getAllSettingsFlat()) {
    if (item?.id) map.set(item.id, item);
  }
  cachedAllowedById = map;
  cachedSchemaVersion = SCHEMA_VERSION;
  return map;
}

function normalizeThemeMode(val) {
  if (typeof val !== 'string') return null;
  const lower = val.trim().toLowerCase();
  if (lower === 'dark') return 'Dark';
  if (lower === 'light') return 'Light';
  if (lower === 'system') return 'System';
  return val.trim().slice(0, 32);
}

/**
 * Strips any accidental sensitive keys if ever passed in, and keeps only
 * known schema-defined non-sensitive preference keys (plus editable trade strings).
 */
export function sanitizeSettingsMap(rawMap = {}) {
  const defaults = buildDefaultSettingsMap();
  const allowedById = getAllowedSettingsMap();

  const clean = { ...defaults };
  if (!rawMap || typeof rawMap !== 'object') return clean;

  for (const [key, item] of allowedById.entries()) {
    if (!(key in rawMap)) continue;
    const val = rawMap[key];

    if (item.type === SETTING_CONTROL_TYPE.SWITCH || item.type === 'switch') {
      if (typeof val === 'boolean') {
        clean[key] = val;
      }
    } else if (isOptionControl(item.type)) {
      if (key === 'themeMode') {
        const normalized = normalizeThemeMode(val);
        if (normalized) {
          clean[key] =
            Array.isArray(item.options) && item.options.includes(normalized)
              ? normalized
              : val;
        }
      } else if (Array.isArray(item.options) && item.options.includes(val)) {
        clean[key] = val;
      } else if (typeof val === 'string' && val.trim().length > 0) {
        clean[key] = val.trim().slice(0, MAX_STRING_LEN);
      }
    } else if (
      (item.type === SETTING_CONTROL_TYPE.ACTION || item.type === 'action') &&
      EDITABLE_STRING_ACTION_IDS.has(key)
    ) {
      if (typeof val === 'string') {
        const trimmed = val.trim().slice(0, MAX_STRING_LEN);
        clean[key] = trimmed.length > 0 ? trimmed : item.defaultValue;
      }
    }
  }

  return clean;
}

/**
 * Migrates older or partial payloads cleanly to current SCHEMA_VERSION.
 */
export function migrateSettingsPayload(payload) {
  const defaults = buildDefaultSettingsMap();

  if (!payload || typeof payload !== 'object') {
    return {
      version: SCHEMA_VERSION,
      updatedAt: Date.now(),
      values: memoryCache ? { ...defaults, ...memoryCache } : defaults,
    };
  }

  const rawValues =
    payload.values && typeof payload.values === 'object' ? payload.values : payload;

  const cleanValues = sanitizeSettingsMap(rawValues);
  memoryCache = { ...cleanValues };

  return {
    version: SCHEMA_VERSION,
    updatedAt: typeof payload.updatedAt === 'number' ? payload.updatedAt : Date.now(),
    values: cleanValues,
  };
}

/**
 * Loads saved settings safely. Returns cached/default values if file is missing or unreadable.
 */
export async function loadSettingsSafe() {
  const defaults = buildDefaultSettingsMap();
  const uri = getStorageUri();

  if (!uri || typeof FS?.getInfoAsync !== 'function') {
    return {
      ok: true,
      memoryOnly: true,
      version: SCHEMA_VERSION,
      values: memoryCache ? { ...defaults, ...memoryCache } : defaults,
    };
  }

  try {
    const info = await FS.getInfoAsync(uri);
    if (!info?.exists) {
      return {
        ok: true,
        version: SCHEMA_VERSION,
        values: memoryCache ? { ...defaults, ...memoryCache } : defaults,
      };
    }
    const content = await FS.readAsStringAsync(uri, { encoding: 'utf8' });
    if (!content) {
      return {
        ok: true,
        version: SCHEMA_VERSION,
        values: memoryCache ? { ...defaults, ...memoryCache } : defaults,
      };
    }
    const parsed = JSON.parse(content);
    return { ok: true, ...migrateSettingsPayload(parsed) };
  } catch (_err) {
    return {
      ok: false,
      version: SCHEMA_VERSION,
      values: memoryCache ? { ...defaults, ...memoryCache } : defaults,
    };
  }
}

/**
 * Saves sanitized preference values to local storage sequentially to avoid race conditions.
 */
export async function saveSettingsSafe(valuesMap) {
  const cleanValues = sanitizeSettingsMap(valuesMap);
  memoryCache = { ...cleanValues };

  const uri = getStorageUri();
  const envelope = {
    version: SCHEMA_VERSION,
    updatedAt: Date.now(),
    values: cleanValues,
  };

  if (!uri || typeof FS?.writeAsStringAsync !== 'function') {
    return { ok: true, values: cleanValues, memoryOnly: true };
  }

  return enqueueFileOp(async () => {
    try {
      await FS.writeAsStringAsync(uri, JSON.stringify(envelope), {
        encoding: 'utf8',
      });
      return { ok: true, values: cleanValues };
    } catch (err) {
      return {
        ok: false,
        values: cleanValues,
        memoryOnly: true,
        error: err?.message || 'Failed to write settings file',
      };
    }
  });
}

/**
 * Resets stored preferences back to schema defaults while optionally preserving themeMode.
 */
export async function resetSettingsSafe(options = {}) {
  const preserveTheme = Boolean(options?.preserveTheme);
  const prevTheme = memoryCache?.themeMode;
  const defaults = buildDefaultSettingsMap();
  const nextDefaults =
    preserveTheme && prevTheme ? { ...defaults, themeMode: prevTheme } : { ...defaults };

  memoryCache = { ...nextDefaults };
  const uri = getStorageUri();

  return enqueueFileOp(async () => {
    if (uri && typeof FS?.deleteAsync === 'function') {
      try {
        await FS.deleteAsync(uri, { idempotent: true });
      } catch (_err) {
        // Ignore delete error and try writing clean defaults
      }
    }

    if (uri && typeof FS?.writeAsStringAsync === 'function') {
      try {
        await FS.writeAsStringAsync(
          uri,
          JSON.stringify({
            version: SCHEMA_VERSION,
            updatedAt: Date.now(),
            values: nextDefaults,
          }),
          { encoding: 'utf8' }
        );
        return { ok: true, values: nextDefaults };
      } catch (err) {
        return {
          ok: false,
          values: nextDefaults,
          memoryOnly: true,
          error: err?.message || 'Failed to reset settings file',
        };
      }
    }

    return { ok: true, values: nextDefaults, memoryOnly: true };
  });
}
