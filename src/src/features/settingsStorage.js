// src/features/settings/settingsStorage.js
// Safe local persistence for non-sensitive Trade SETUU preferences & configuration
// Uses AsyncStorage (primary) with expo-file-system fallback

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import {
  SCHEMA_VERSION,
  SETTING_CONTROL_TYPE,
  buildDefaultSettingsMap,
  getAllSettingsFlat,
} from './settingsSchema';

const STORAGE_KEY = '@tradesetuu_control_center_v1';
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

function enqueueOp(op) {
  const next = writeQueue.then(op, op);
  writeQueue = next.catch(() => {});
  return next;
}

function getStorageUri() {
  const docDir = FileSystem?.documentDirectory;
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

export async function loadSettingsSafe() {
  const defaults = buildDefaultSettingsMap();

  // 1. Try AsyncStorage first
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ok: true, ...migrateSettingsPayload(parsed) };
    }
  } catch (_e) {
    // Fall through to FileSystem
  }

  // 2. Fallback to expo-file-system
  const uri = getStorageUri();
  if (uri && typeof FileSystem?.getInfoAsync === 'function') {
    try {
      const info = await FileSystem.getInfoAsync(uri);
      if (info?.exists) {
        const content = await FileSystem.readAsStringAsync(uri, { encoding: 'utf8' });
        if (content) {
          const parsed = JSON.parse(content);
          const migrated = migrateSettingsPayload(parsed);
          // Sync back to AsyncStorage
          AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(migrated)).catch(() => {});
          return { ok: true, ...migrated };
        }
      }
    } catch (_err) {
      // Ignore and return cache/defaults
    }
  }

  return {
    ok: true,
    version: SCHEMA_VERSION,
    values: memoryCache ? { ...defaults, ...memoryCache } : defaults,
  };
}

export async function saveSettingsSafe(valuesMap) {
  const cleanValues = sanitizeSettingsMap(valuesMap);
  memoryCache = { ...cleanValues };

  const envelope = {
    version: SCHEMA_VERSION,
    updatedAt: Date.now(),
    values: cleanValues,
  };
  const serialized = JSON.stringify(envelope);

  return enqueueOp(async () => {
    let saved = false;

    // 1. Save to AsyncStorage
    try {
      await AsyncStorage.setItem(STORAGE_KEY, serialized);
      saved = true;
    } catch (_e) {}

    // 2. Mirror to FileSystem
    const uri = getStorageUri();
    if (uri && typeof FileSystem?.writeAsStringAsync === 'function') {
      try {
        await FileSystem.writeAsStringAsync(uri, serialized, { encoding: 'utf8' });
        saved = true;
      } catch (_err) {}
    }

    return { ok: saved, values: cleanValues, memoryOnly: !saved };
  });
}

export async function resetSettingsSafe(options = {}) {
  const preserveTheme = Boolean(options?.preserveTheme);
  const prevTheme = memoryCache?.themeMode;
  const defaults = buildDefaultSettingsMap();
  const nextDefaults =
    preserveTheme && prevTheme ? { ...defaults, themeMode: prevTheme } : { ...defaults };

  memoryCache = { ...nextDefaults };
  const serialized = JSON.stringify({
    version: SCHEMA_VERSION,
    updatedAt: Date.now(),
    values: nextDefaults,
  });

  return enqueueOp(async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, serialized);
    } catch (_e) {}

    const uri = getStorageUri();
    if (uri && typeof FileSystem?.writeAsStringAsync === 'function') {
      try {
        await FileSystem.writeAsStringAsync(uri, serialized, { encoding: 'utf8' });
      } catch (_err) {}
    }

    return { ok: true, values: nextDefaults };
  });
}
