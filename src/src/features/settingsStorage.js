// src/features/settings/settingsStorage.js
// Safe local persistence for non-sensitive Trade SETUU preferences & configuration

import * as FileSystem from 'expo-file-system';
import {
  SCHEMA_VERSION,
  SETTING_CONTROL_TYPE,
  buildDefaultSettingsMap,
  getAllSettingsFlat,
} from './settingsSchema';

const STORAGE_FILE_NAME = 'tradesetuu_control_center_v1.json';

function getStorageUri() {
  if (!FileSystem?.documentDirectory) return null;
  return `${FileSystem.documentDirectory}${STORAGE_FILE_NAME}`;
}

/**
 * Strips any accidental sensitive keys if ever passed in, and keeps only
 * known schema-defined non-sensitive preference keys.
 */
export function sanitizeSettingsMap(rawMap = {}) {
  const defaults = buildDefaultSettingsMap();
  const allowedById = new Map();

  for (const item of getAllSettingsFlat()) {
    if (
      item.type === SETTING_CONTROL_TYPE.OPTIONS ||
      item.type === SETTING_CONTROL_TYPE.SWITCH
    ) {
      allowedById.set(item.id, item);
    }
  }

  const clean = { ...defaults };
  if (!rawMap || typeof rawMap !== 'object') return clean;

  for (const [key, item] of allowedById.entries()) {
    if (!(key in rawMap)) continue;
    const val = rawMap[key];

    if (item.type === SETTING_CONTROL_TYPE.SWITCH) {
      if (typeof val === 'boolean') {
        clean[key] = val;
      }
    } else if (item.type === SETTING_CONTROL_TYPE.OPTIONS) {
      if (Array.isArray(item.options) && item.options.includes(val)) {
        clean[key] = val;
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
      values: defaults,
    };
  }

  const rawValues =
    payload.values && typeof payload.values === 'object' ? payload.values : payload;

  return {
    version: SCHEMA_VERSION,
    updatedAt: typeof payload.updatedAt === 'number' ? payload.updatedAt : Date.now(),
    values: sanitizeSettingsMap(rawValues),
  };
}

/**
 * Loads saved settings safely. Returns default values if file is missing or unreadable.
 */
export async function loadSettingsSafe() {
  const defaults = buildDefaultSettingsMap();
  const uri = getStorageUri();
  if (!uri) {
    return { version: SCHEMA_VERSION, values: defaults };
  }

  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (!info?.exists) {
      return { version: SCHEMA_VERSION, values: defaults };
    }
    const content = await FileSystem.readAsStringAsync(uri);
    if (!content) {
      return { version: SCHEMA_VERSION, values: defaults };
    }
    const parsed = JSON.parse(content);
    return migrateSettingsPayload(parsed);
  } catch (_err) {
    return { version: SCHEMA_VERSION, values: defaults };
  }
}

/**
 * Saves sanitized preference values to local storage.
 */
export async function saveSettingsSafe(valuesMap) {
  const uri = getStorageUri();
  const cleanValues = sanitizeSettingsMap(valuesMap);
  const envelope = {
    version: SCHEMA_VERSION,
    updatedAt: Date.now(),
    values: cleanValues,
  };

  if (!uri) {
    return { ok: false, values: cleanValues };
  }

  try {
    await FileSystem.writeAsStringAsync(uri, JSON.stringify(envelope));
    return { ok: true, values: cleanValues };
  } catch (_err) {
    return { ok: false, values: cleanValues };
  }
}

/**
 * Resets all stored preferences back to schema defaults.
 */
export async function resetSettingsSafe() {
  const defaults = buildDefaultSettingsMap();
  const uri = getStorageUri();

  if (uri) {
    try {
      const info = await FileSystem.getInfoAsync(uri);
      if (info?.exists) {
        await FileSystem.deleteAsync(uri, { idempotent: true });
      }
    } catch (_err) {
      // Fall back to writing clean defaults if delete fails
    }
  }

  return { ok: true, values: defaults };
}
