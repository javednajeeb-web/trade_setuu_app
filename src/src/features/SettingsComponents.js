// src/features/settings/SettingsComponents.js
// Reusable UI components for Trade SETUU Account Control Center

import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  Modal,
  StyleSheet,
} from 'react-native';
import {
  SETTING_CONTROL_TYPE,
  SETTING_STATUS,
  STATUS_META,
} from './settingsSchema';

const DEFAULT_AMBER_DARK = '#E6B65C';
const DEFAULT_AMBER_DARK_SOFT = 'rgba(230, 182, 92, 0.16)';
const DEFAULT_AMBER_LIGHT = '#C98A1A';
const DEFAULT_AMBER_LIGHT_SOFT = 'rgba(201, 138, 26, 0.14)';

function resolveAmberPalette(themeColors, isDark) {
  const amber =
    themeColors?.amber || (isDark ? DEFAULT_AMBER_DARK : DEFAULT_AMBER_LIGHT);
  const amberSoft =
    themeColors?.amberSoft ||
    (isDark ? DEFAULT_AMBER_DARK_SOFT : DEFAULT_AMBER_LIGHT_SOFT);
  return { amber, amberSoft };
}

export function ControlSectionHeader({
  number,
  title,
  scope,
  accentColor,
  subtextColor,
  isInnerDepth = false,
  amberColor,
}) {
  const headerColor = isInnerDepth && amberColor ? amberColor : accentColor;
  return (
    <View style={styles.sectionHeaderWrap}>
      <View style={styles.sectionHeaderLeft}>
        <Text style={[styles.sectionHeaderText, { color: headerColor }]}>
          {number} · {title}
        </Text>
      </View>
      {scope ? (
        <View
          style={[
            styles.scopePill,
            isInnerDepth && amberColor ? { borderColor: amberColor, borderWidth: 1 } : null,
          ]}
        >
          <Text style={[styles.scopePillTxt, { color: subtextColor }]}>{scope}</Text>
        </View>
      ) : null}
    </View>
  );
}

export function StatusBadge({ status, themeColors, isDark = true }) {
  const meta = STATUS_META[status] || STATUS_META[SETTING_STATUS.UI_ONLY];
  const badgeBg =
    themeColors?.pillBg ||
    (isDark ? 'rgba(25, 40, 62, 0.65)' : 'rgba(239, 234, 224, 0.9)');
  return (
    <View
      style={[
        styles.statusBadge,
        {
          borderColor: meta.badgeColor,
          backgroundColor: badgeBg,
        },
      ]}
    >
      <Text style={[styles.statusBadgeTxt, { color: meta.badgeColor }]}>
        {meta.shortLabel}
      </Text>
    </View>
  );
}

export function ControlSettingRow({
  item,
  value,
  isSaving = false,
  AnimatedToggleComponent = null,
  themeColors,
  isDark = true,
  isLast = false,
  isHighlighted = false,
  onToggleSwitch,
  onOpenOptions,
  onTriggerAction,
}) {
  const { amber, amberSoft } = resolveAmberPalette(themeColors, isDark);
  const thumbTint = isDark ? '#F1F5F9' : '#FFFFFF';
  const trackOff = themeColors?.border || (isDark ? '#263852' : '#DDD4C2');
  const isSwitch = item.type === SETTING_CONTROL_TYPE.SWITCH;
  const isOptions = item.type === SETTING_CONTROL_TYPE.OPTIONS;
  const isAction = item.type === SETTING_CONTROL_TYPE.ACTION;

  const displayValue =
    value !== undefined && value !== null && value !== ''
      ? value
      : item.defaultValue;

  const handlePress = () => {
    if (isOptions) {
      onOpenOptions?.(item, displayValue);
    } else if (isAction) {
      onTriggerAction?.(item, displayValue);
    }
  };

  const content = (
    <View
      style={[
        styles.rowWrap,
        !isLast && {
          borderBottomWidth: 1,
          borderBottomColor: themeColors.divider,
        },
        isHighlighted && {
          backgroundColor: amberSoft,
          borderLeftWidth: 3,
          borderLeftColor: amber,
        },
      ]}
    >
      <View style={styles.rowMainCol}>
        <View style={styles.rowTitleLine}>
          <Text
            style={[styles.rowTitle, { color: themeColors.text }]}
            numberOfLines={2}
          >
            {item.title}
          </Text>
          <StatusBadge
            status={item.status}
            themeColors={themeColors}
            isDark={isDark}
          />
        </View>

        {item.subtitle ? (
          <Text style={[styles.rowSub, { color: themeColors.subtext }]}>
            {item.subtitle}
          </Text>
        ) : null}
      </View>

      <View style={styles.rowRightCol}>
        {isSwitch ? (
          AnimatedToggleComponent ? (
            <AnimatedToggleComponent
              value={Boolean(displayValue)}
              disabled={isSaving}
              isDark={isDark}
              accentColor={themeColors.accent}
              trackOffColor={trackOff}
              thumbColor={thumbTint}
              onValueChange={(nextVal) => onToggleSwitch?.(item.id, nextVal)}
            />
          ) : (
            <Switch
              value={Boolean(displayValue)}
              disabled={isSaving}
              onValueChange={(nextVal) => onToggleSwitch?.(item.id, nextVal)}
              trackColor={{ false: trackOff, true: themeColors.accent }}
              thumbColor={thumbTint}
            />
          )
        ) : (
          <>
            {displayValue ? (
              <Text
                style={[
                  styles.rowVal,
                  {
                    color:
                      item.type === SETTING_CONTROL_TYPE.INFO
                        ? themeColors.subtext
                        : themeColors.accent,
                  },
                ]}
                numberOfLines={1}
              >
                {String(displayValue)}
              </Text>
            ) : null}
            {(isOptions || isAction) ? (
              <Text
                style={[
                  styles.chevron,
                  { color: isOptions ? amber : themeColors.subtext },
                ]}
              >
                {isOptions ? '▾' : '›'}
              </Text>
            ) : null}
          </>
        )}
      </View>
    </View>
  );

  if (isOptions || isAction) {
    return (
      <TouchableOpacity activeOpacity={0.74} onPress={handlePress}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

/**
 * Searchable & scrollable popup modal for option selection (supports 40+ global & Indian state languages).
 */
export function OptionPickerModal({
  visible = false,
  title = '',
  subtitle = '',
  options = [],
  selectedValue,
  themeColors,
  isDark = true,
  onSelectOption,
  onClose,
}) {
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!visible) {
      setSearchQuery('');
    }
  }, [visible, title]);

  const showSearch = options.length > 8;

  const filteredOptions = useMemo(() => {
    const q = String(searchQuery || '').trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => String(opt || '').toLowerCase().includes(q));
  }, [options, searchQuery]);

  if (!visible || !themeColors) return null;
  const { amber, amberSoft } = resolveAmberPalette(themeColors, isDark);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPress={onClose}
        style={styles.backdrop}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={() => {}}
          style={[
            styles.pickerCard,
            {
              backgroundColor: themeColors.card,
              borderColor: amber,
            },
          ]}
        >
          <View style={styles.pickerHeader}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text style={[styles.pickerTag, { color: amber }]}>
                SELECT OPTION
              </Text>
              <Text style={[styles.pickerTitle, { color: themeColors.text }]}>
                {title}
              </Text>
              {subtitle ? (
                <Text style={[styles.pickerSub, { color: themeColors.subtext }]}>
                  {subtitle}
                </Text>
              ) : null}
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: themeColors.pillBg }]}
            >
              <Text style={{ color: themeColors.text, fontWeight: '800', fontSize: 13 }}>
                ✕
              </Text>
            </TouchableOpacity>
          </View>

          {showSearch ? (
            <View
              style={[
                styles.searchWrap,
                {
                  backgroundColor: themeColors.pillBg,
                  borderColor: searchQuery ? amber : themeColors.border,
                },
              ]}
            >
              <Text style={{ fontSize: 12, marginRight: 6 }}>🔍</Text>
              <TextInput
                style={[styles.searchInput, { color: themeColors.text }]}
                placeholder="Type to search any language or option..."
                placeholderTextColor={themeColors.subtext}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCorrect={false}
              />
              {searchQuery.length > 0 ? (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Text style={{ color: themeColors.subtext, fontWeight: '800', fontSize: 12, paddingHorizontal: 4 }}>
                    ✕
                  </Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}

          <ScrollView
            style={styles.optionsScroll}
            contentContainerStyle={styles.optionsList}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={true}
          >
            {filteredOptions.length === 0 ? (
              <View style={styles.emptySearchBox}>
                <Text style={{ color: themeColors.subtext, fontSize: 12.5 }}>
                  No matching option found for "{searchQuery}"
                </Text>
              </View>
            ) : (
              filteredOptions.map((opt) => {
                const active = selectedValue === opt;
                return (
                  <TouchableOpacity
                    key={opt}
                    activeOpacity={0.8}
                    onPress={() => {
                      onSelectOption?.(opt);
                      onClose?.();
                    }}
                    style={[
                      styles.optionRow,
                      {
                        backgroundColor: active ? amberSoft : themeColors.pillBg,
                        borderColor: active ? amber : themeColors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.optionLabel, { color: themeColors.text }]}>
                      {opt}
                    </Text>
                    <Text
                      style={[
                        styles.optionMark,
                        { color: active ? amber : themeColors.subtext },
                      ]}
                    >
                      {active ? '● Selected' : '○'}
                    </Text>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  sectionHeaderWrap: {
    marginTop: 14,
    marginBottom: 7,
    paddingHorizontal: 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionHeaderLeft: { flex: 1, paddingRight: 8 },
  sectionHeaderText: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 0.65,
  },
  scopePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: 'rgba(148, 163, 184, 0.12)',
  },
  scopePillTxt: { fontSize: 10, fontWeight: '700' },

  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
    borderWidth: 1,
  },
  statusBadgeTxt: { fontSize: 9.5, fontWeight: '800' },

  rowWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 56,
  },
  rowMainCol: { flex: 1, paddingRight: 10 },
  rowTitleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  rowTitle: { fontSize: 14, fontWeight: '700' },
  rowSub: { fontSize: 11.5, marginTop: 2.5, lineHeight: 16.5 },
  rowRightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    maxWidth: '45%',
  },
  rowVal: { fontSize: 12, fontWeight: '700', marginRight: 5 },
  chevron: { fontSize: 17, fontWeight: '700', lineHeight: 20 },

  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(6, 11, 20, 0.72)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  pickerCard: {
    borderRadius: 16,
    borderWidth: 1.2,
    padding: 16,
    maxHeight: '82%',
  },
  pickerHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  pickerTag: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.7,
    marginBottom: 2,
  },
  pickerTitle: { fontSize: 15.5, fontWeight: '900' },
  pickerSub: { fontSize: 11.5, marginTop: 2, lineHeight: 16.5 },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 38,
    marginTop: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 12.5,
    paddingVertical: 0,
  },
  optionsScroll: {
    marginTop: 10,
    maxHeight: 330,
  },
  optionsList: { gap: 8, paddingBottom: 4 },
  emptySearchBox: {
    paddingVertical: 18,
    alignItems: 'center',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 13,
    paddingVertical: 11,
    borderRadius: 11,
    borderWidth: 1,
  },
  optionLabel: { fontSize: 13, fontWeight: '700', flex: 1, paddingRight: 8 },
  optionMark: { fontSize: 11.5, fontWeight: '800' },
});
