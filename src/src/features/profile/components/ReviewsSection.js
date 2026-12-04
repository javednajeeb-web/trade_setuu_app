/**
 * Trade SETUU — Reviews Section Component
 * File: src/src/features/profile/components/ReviewsSection.js
 *
 * Displays verified trade partner ratings & reviews cleanly without
 * fabricated scores or synthetic testimonials.
 */

import React, { useMemo, useCallback } from 'react';
import { View, Text, StyleSheet } from 'react-native';

const REVIEW_STRINGS = {
  English: {
    title: 'Trade Reviews & Rating',
    reviewsLabel: 'Reviews',
    noRatingYet: 'No ratings recorded yet',
    emptyTitle: 'No verified reviews yet',
    emptySub: 'Completed and verified trade interactions will appear here.',
    verifiedPartner: 'Verified Trade Partner',
  },
  हिन्दी: {
    title: 'ट्रेड रिव्यू और रेटिंग',
    reviewsLabel: 'रिव्यू',
    noRatingYet: 'अभी कोई रेटिंग दर्ज नहीं है',
    emptyTitle: 'अभी कोई सत्यापित रिव्यू नहीं है',
    emptySub: 'सत्यापित ट्रेड डील्स और पार्टनर फीडबैक यहाँ दिखाई देंगे।',
    verifiedPartner: 'सत्यापित ट्रेड पार्टनर',
  },
};

function getReviewStrings(appLanguage) {
  return REVIEW_STRINGS[appLanguage] || REVIEW_STRINGS.English;
}

export default function ReviewsSection({
  ratingSummary = null,
  reviews = [],
  isDark = true,
  themeColors = null,
  appLanguage = 'English',
  fontScale = 1,
  style,
}) {
  const scale = typeof fontScale === 'number' && fontScale > 0 ? fontScale : 1;
  const fs = useCallback((sz) => Math.round(sz * scale), [scale]);
  const strings = useMemo(() => getReviewStrings(appLanguage), [appLanguage]);

  const palette = useMemo(() => {
    if (themeColors) return themeColors;
    return isDark
      ? {
          card: '#151F29',
          surface: '#101923',
          border: '#243547',
          text: '#E7EDF2',
          subtext: '#9AA8B6',
          accent: '#1AB3A6',
          starColor: '#FACC15',
          verifiedBg: 'rgba(26, 179, 166, 0.14)',
        }
      : {
          card: '#F2F4F7',
          surface: '#ECEFF2',
          border: '#C3CCD5',
          text: '#1F2933',
          subtext: '#52606D',
          accent: '#0F8A80',
          starColor: '#D97706',
          verifiedBg: 'rgba(15, 138, 128, 0.12)',
        };
  }, [themeColors, isDark]);

  const list = Array.isArray(reviews) ? reviews : [];
  const averageRating =
    typeof ratingSummary?.averageRating === 'number' && !Number.isNaN(ratingSummary.averageRating)
      ? ratingSummary.averageRating.toFixed(1)
      : null;
  const totalReviews =
    typeof ratingSummary?.totalReviews === 'number' && !Number.isNaN(ratingSummary.totalReviews)
      ? ratingSummary.totalReviews
      : list.length;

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

        {averageRating ? (
          <View
            style={[
              styles.ratingBadge,
              { backgroundColor: palette.surface, borderColor: palette.border },
            ]}
          >
            <Text style={[styles.starTxt, { color: palette.starColor, fontSize: fs(13) }]}>
              {`★ ${averageRating}`}
            </Text>
            <Text style={[styles.countTxt, { color: palette.subtext, fontSize: fs(11.5) }]}>
              {`(${totalReviews} ${strings.reviewsLabel})`}
            </Text>
          </View>
        ) : (
          <Text style={[styles.noRatingTxt, { color: palette.subtext, fontSize: fs(11.5) }]}>
            {strings.noRatingYet}
          </Text>
        )}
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
        <View style={styles.list}>
          {list.map((rev, idx) => {
            const id = rev?.id || `rev_${idx}`;
            const reviewer = rev?.reviewerName || 'Trade Partner';
            const company = rev?.companyName ? ` · ${rev.companyName}` : '';
            const score =
              typeof rev?.rating === 'number' && !Number.isNaN(rev.rating)
                ? `★ ${rev.rating.toFixed(1)}`
                : '';

            return (
              <View
                key={id}
                style={[
                  styles.reviewCard,
                  { backgroundColor: palette.surface, borderColor: palette.border },
                ]}
              >
                <View style={styles.reviewTop}>
                  <Text
                    style={[styles.reviewerName, { color: palette.text, fontSize: fs(12.5) }]}
                    numberOfLines={1}
                  >
                    {`${reviewer}${company}`}
                  </Text>
                  {score ? (
                    <Text style={[styles.scoreTxt, { color: palette.starColor, fontSize: fs(12) }]}>
                      {score}
                    </Text>
                  ) : null}
                </View>

                {rev?.isVerifiedDeal ? (
                  <View style={[styles.verifiedTag, { backgroundColor: palette.verifiedBg }]}>
                    <Text style={[styles.verifiedTagTxt, { color: palette.accent, fontSize: fs(10.5) }]}>
                      {`✓ ${strings.verifiedPartner}`}
                    </Text>
                  </View>
                ) : null}

                {rev?.comment ? (
                  <Text
                    style={[
                      styles.commentTxt,
                      {
                        color: palette.subtext,
                        fontSize: fs(12),
                        lineHeight: Math.round(fs(12) * 1.4),
                      },
                    ]}
                  >
                    {rev.comment}
                  </Text>
                ) : null}
              </View>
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
    gap: 8,
    flexWrap: 'wrap',
  },
  title: {
    fontWeight: '800',
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  starTxt: {
    fontWeight: '900',
  },
  countTxt: {
    fontWeight: '600',
  },
  noRatingTxt: {
    fontWeight: '600',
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
  list: {
    gap: 8,
  },
  reviewCard: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 11,
    gap: 5,
  },
  reviewTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  reviewerName: {
    fontWeight: '800',
    flex: 1,
  },
  scoreTxt: {
    fontWeight: '900',
  },
  verifiedTag: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  verifiedTagTxt: {
    fontWeight: '800',
  },
  commentTxt: {
    fontWeight: '500',
  },
});
