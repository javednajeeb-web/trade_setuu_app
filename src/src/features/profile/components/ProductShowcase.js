/**
 * Trade SETUU — Product Showcase Component
 * File: src/src/features/profile/components/ProductShowcase.js
 *
 * Renders business product/commodity listings with clean card hierarchy,
 * optional price display based on storefront settings, and item press hook.
 */

import React, { useMemo, useCallback } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

const PRODUCT_STRINGS = {
  English: {
    title: 'Products & Commodities',
    emptyTitle: 'No products listed yet',
    emptySub: 'Add commodities or trade products to showcase your supply catalog.',
    moqLabel: 'MOQ',
    capacityLabel: 'Supply',
    originLabel: 'Origin',
    quoteOnly: 'Quote on Request',
    viewDetails: 'Details',
  },
  हिन्दी: {
    title: 'प्रोडक्ट्स और कमोडिटीज़',
    emptyTitle: 'अभी कोई प्रोडक्ट नहीं जोड़ा गया है',
    emptySub: 'अपनी सप्लाई कैटलॉग दिखाने के लिए कमोडिटी या ट्रेड प्रोडक्ट्स जोड़ें।',
    moqLabel: 'MOQ',
    capacityLabel: 'सप्लाई',
    originLabel: 'ओरिजिन',
    quoteOnly: 'कोटेशन अनुरोध पर',
    viewDetails: 'विवरण',
  },
};

function getProductStrings(appLanguage) {
  return PRODUCT_STRINGS[appLanguage] || PRODUCT_STRINGS.English;
}

export default function ProductShowcase({
  products = [],
  showProductPrices = false,
  onSelectProduct,
  isDark = true,
  themeColors = null,
  appLanguage = 'English',
  fontScale = 1,
  style,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const strings = useMemo(() => getProductStrings(appLanguage), [appLanguage]);

  const palette = useMemo(() => {
    if (themeColors) return themeColors;
    return isDark
      ? {
          card: '#151F29',
          surface: '#101923',
          border: '#243547',
          divider: '#1F2D3B',
          text: '#E7EDF2',
          subtext: '#9AA8B6',
          accent: '#1AB3A6',
          accentSoft: 'rgba(26, 179, 166, 0.16)',
        }
      : {
          card: '#F2F4F7',
          surface: '#ECEFF2',
          border: '#C3CCD5',
          divider: '#D2D9E0',
          text: '#1F2933',
          subtext: '#52606D',
          accent: '#0F8A80',
          accentSoft: 'rgba(15, 138, 128, 0.14)',
        };
  }, [themeColors, isDark]);

  const list = Array.isArray(products) ? products : [];

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: palette.card, borderColor: palette.border },
        style,
      ]}
    >
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: palette.text, fontSize: fs(14.5) }]}>
          {strings.title}
        </Text>
        <Text style={[styles.countBadge, { color: palette.accent, fontSize: fs(12) }]}>
          {String(list.length)}
        </Text>
      </View>

      {list.length === 0 ? (
        <View
          style={[
            styles.emptyBox,
            { backgroundColor: palette.surface, borderColor: palette.border },
          ]}
        >
          <Text style={[styles.emptyTitle, { color: palette.text, fontSize: fs(13) }]}>
            {strings.emptyTitle}
          </Text>
          <Text style={[styles.emptySub, { color: palette.subtext, fontSize: fs(11.5) }]}>
            {strings.emptySub}
          </Text>
        </View>
      ) : (
        <View style={styles.grid}>
          {list.map((item, idx) => {
            const id = item?.id || `prod_${idx}`;
            const name = item?.productName || item?.name || `Product ${idx + 1}`;
            const subMeta = [item?.category, item?.variety, item?.grade]
              .filter(Boolean)
              .join(' · ');
            const imageUri =
              (Array.isArray(item?.images) && item.images[0]) ||
              item?.imageUrl ||
              null;

            const priceText =
              showProductPrices && item?.price
                ? String(item.price)
                : strings.quoteOnly;

            return (
              <TouchableOpacity
                key={id}
                activeOpacity={0.84}
                onPress={() => {
                  if (typeof onSelectProduct === 'function') {
                    onSelectProduct(item, idx);
                  }
                }}
                style={[
                  styles.productCard,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                {imageUri ? (
                  <Image
                    source={{ uri: imageUri }}
                    style={styles.productImg}
                    resizeMode="cover"
                  />
                ) : (
                  <View
                    style={[
                      styles.placeholderImg,
                      { backgroundColor: palette.accentSoft },
                    ]}
                  >
                    <Text style={[styles.placeholderChar, { color: palette.accent, fontSize: fs(20) }]}>
                      {name.slice(0, 2).toUpperCase()}
                    </Text>
                  </View>
                )}

                <View style={styles.cardBody}>
                  <Text
                    style={[styles.productName, { color: palette.text, fontSize: fs(13) }]}
                    numberOfLines={1}
                  >
                    {name}
                  </Text>

                  {subMeta ? (
                    <Text
                      style={[styles.productMeta, { color: palette.subtext, fontSize: fs(11) }]}
                      numberOfLines={1}
                    >
                      {subMeta}
                    </Text>
                  ) : null}

                  <Text
                    style={[styles.priceTxt, { color: palette.accent, fontSize: fs(11.5) }]}
                    numberOfLines={1}
                  >
                    {priceText}
                  </Text>

                  {item?.minimumOrderQuantity ? (
                    <Text
                      style={[styles.extraTxt, { color: palette.subtext, fontSize: fs(10.5) }]}
                      numberOfLines={1}
                    >
                      {`${strings.moqLabel}: ${item.minimumOrderQuantity}`}
                    </Text>
                  ) : null}

                  {item?.supplyCapacity ? (
                    <Text
                      style={[styles.extraTxt, { color: palette.subtext, fontSize: fs(10.5) }]}
                      numberOfLines={1}
                    >
                      {`${strings.capacityLabel}: ${item.supplyCapacity}`}
                    </Text>
                  ) : null}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    fontWeight: '800',
  },
  countBadge: {
    fontWeight: '900',
  },
  emptyBox: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  emptyTitle: {
    fontWeight: '800',
  },
  emptySub: {
    fontWeight: '500',
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  productCard: {
    width: '48.4%',
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  productImg: {
    width: '100%',
    height: 98,
  },
  placeholderImg: {
    width: '100%',
    height: 98,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderChar: {
    fontWeight: '900',
  },
  cardBody: {
    padding: 9,
    gap: 3,
  },
  productName: {
    fontWeight: '800',
  },
  productMeta: {
    fontWeight: '600',
  },
  priceTxt: {
    fontWeight: '800',
    marginTop: 2,
  },
  extraTxt: {
    fontWeight: '500',
  },
});
