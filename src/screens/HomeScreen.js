// src/screens/HomeScreen.js

import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from 'react-native';

let ThemeMod = null;
try {
  ThemeMod = require('../src/theme/tradeSetuuTheme');
} catch (e1) {
  try {
    ThemeMod = require('../../src/src/theme/tradeSetuuTheme');
  } catch (e2) {
    ThemeMod = null;
  }
}

const POST_TYPE_FILTERS = ['All', 'Sell Offer', 'Buy Requirement', 'Logistics', 'Sponsored'];

const FALLBACK_DARK = {
  bg: '#0C141D',
  card: '#151F29',
  pill: '#1A2736',
  border: '#243547',
  text: '#E7EDF2',
  sub: '#9AA8B6',
  accent: '#1AB3A6',
  accentSoft: 'rgba(26, 179, 166, 0.16)',
  gold: '#C9B89A',
  wa: '#16A34A',
};

const FALLBACK_LIGHT = {
  bg: '#E4E8EC',
  card: '#F2F4F7',
  pill: '#D9DFE5',
  border: '#C3CCD5',
  text: '#1F2933',
  sub: '#52606D',
  accent: '#0F8A80',
  accentSoft: 'rgba(15, 138, 128, 0.14)',
  gold: '#9C855C',
  wa: '#15803D',
};

function resolveHomeTheme(isDark) {
  const base = isDark ? FALLBACK_DARK : FALLBACK_LIGHT;
  const raw = isDark
    ? ThemeMod?.DARK_THEME || ThemeMod?.darkTheme
    : ThemeMod?.LIGHT_THEME || ThemeMod?.lightTheme;

  if (!raw || typeof raw !== 'object') return base;
  return {
    ...base,
    ...raw,
    bg: raw.bg || base.bg,
    card: raw.card || raw.surface || base.card,
    pill: raw.pill || raw.pillBg || base.pill,
    border: raw.border || base.border,
    text: raw.text || base.text,
    sub: raw.sub || raw.subtext || base.sub,
    accent: raw.accent || base.accent,
    accentSoft: raw.accentSoft || base.accentSoft,
    gold: raw.gold || base.gold,
    wa: raw.wa || base.wa,
  };
}

function cleanPlainText(input = '') {
  return String(input || '')
    .replace(/<a\b[^>]*>([\s\S]*?)<\/a>/gi, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function defaultSmartMatch(rawQuery = '', targetText = '') {
  const q = String(rawQuery || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  if (!q) return true;

  const hay = String(targetText || '')
    .toLowerCase()
    .replace(/\s+/g, ' ');
  if (!hay) return false;

  if (hay.includes(q)) return true;

  const words = q.split(' ').filter((w) => w.length >= 2);
  if (words.length >= 3) return words.every((w) => hay.includes(w));
  if (q.length >= 3) {
    return words.length > 0 ? words.every((w) => hay.includes(w)) : hay.includes(q);
  }
  return hay.includes(q);
}

function defaultExtractHashtags(text = '') {
  const matches = String(text || '').match(/#[A-Za-z0-9_]+/g);
  return matches ? Array.from(new Set(matches)) : [];
}

function defaultExtractSafeLinks(text = '') {
  if (!text || typeof text !== 'string') return [];
  const rawMatches = text.match(/https?:\/\/[^\s<>"']+/gi) || [];
  return Array.from(new Set(rawMatches)).filter((url) => {
    const clean = url.trim().replace(/[.,;!?)]+$/, '');
    if (!/^https?:\/\//i.test(clean)) return false;
    if (/bit\.ly|tinyurl\.com|t\.co|goo\.gl|rb\.gy/i.test(clean)) return false;
    return true;
  });
}

export default function HomeScreen({
  theme = 'dark',
  isDark: isDarkProp,
  posts = [],
  newsList = [],
  searchQuery = '',
  onResetFilters,
  onSelectNews,
  onShareItem,
  onOpenLink,
  onOpenWhatsApp,
  onOpenComment,
  likedIds = [],
  onToggleLike,
  savedIds = [],
  onToggleSave,
  renderTranslationBlock,
  renderFeedMedia,
  contentBottomPadding = 112,
}) {
  const isDark = typeof isDarkProp === 'boolean' ? isDarkProp : theme !== 'light';

  const [homeSubTab, setHomeSubTab] = useState('feed');
  const [selectedPostType, setSelectedPostType] = useState('All');
  const [activeHashtag, setActiveHashtag] = useState('');
  const [expandedPosts, setExpandedPosts] = useState({});

  const feedScrollRef = useRef(null);
  const scrollOffsetRef = useRef(0);

  const C = resolveHomeTheme(isDark);

  useEffect(() => {
    if (homeSubTab === 'feed' && feedScrollRef.current && scrollOffsetRef.current > 0) {
      const targetY = scrollOffsetRef.current;
      const timer = setTimeout(() => {
        feedScrollRef.current?.scrollTo({ y: targetY, animated: false });
      }, 20);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [homeSubTab]);

  const toggleSeeMore = (postId) => {
    setExpandedPosts((prev) => ({ ...prev, [postId]: !prev[postId] }));
  };

  const visiblePosts = posts.filter((p) => {
    const okType = selectedPostType === 'All' || p.post_type === selectedPostType;
    const combined = `${p.title || ''} ${p.desc || ''} ${p.trader_name || ''} ${p.port || ''} ${p.post_type || ''}`;
    const okTag = !activeHashtag || defaultSmartMatch(activeHashtag, combined);
    const okSearch = !searchQuery.trim() || defaultSmartMatch(searchQuery, combined);
    return okType && okTag && okSearch;
  });

  const visibleNews = newsList.filter((n) => {
    const cleanTitle = cleanPlainText(n.title || '');
    const cleanSummary = cleanPlainText(n.summary || '');
    if (!searchQuery.trim()) return true;
    return defaultSmartMatch(searchQuery, `${cleanTitle} ${cleanSummary} ${n.source || ''}`);
  });

  const handleReset = () => {
    setSelectedPostType('All');
    setActiveHashtag('');
    if (typeof onResetFilters === 'function') onResetFilters();
  };

  return (
    <View style={[styles.root, { backgroundColor: C.bg }]}>
      {/* Top Sub-Tab Switch: Trade Feed | EXIM News */}
      <View style={[styles.toggleBar, { backgroundColor: C.card, borderBottomColor: C.border }]}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setHomeSubTab('feed')}
          style={[
            styles.toggleBtn,
            { backgroundColor: C.pill, borderColor: C.border },
            homeSubTab === 'feed' && { backgroundColor: C.accentSoft, borderColor: C.accent },
          ]}
        >
          <Text
            style={[
              styles.toggleTxt,
              { color: homeSubTab === 'feed' ? C.accent : C.sub },
              homeSubTab === 'feed' && { fontWeight: '800' },
            ]}
          >
            Trade Feed
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setHomeSubTab('news')}
          style={[
            styles.toggleBtn,
            { backgroundColor: C.pill, borderColor: C.border },
            homeSubTab === 'news' && { backgroundColor: C.accentSoft, borderColor: C.accent },
          ]}
        >
          <Text
            style={[
              styles.toggleTxt,
              { color: homeSubTab === 'news' ? C.accent : C.sub },
              homeSubTab === 'news' && { fontWeight: '800' },
            ]}
          >
            EXIM News
          </Text>
        </TouchableOpacity>
      </View>

      {/* Post Type Filter Strip */}
      {homeSubTab === 'feed' && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterStrip}
          style={[styles.filterScroll, { backgroundColor: C.bg, borderBottomColor: C.border }]}
        >
          {POST_TYPE_FILTERS.map((flt) => {
            const active = selectedPostType === flt;
            return (
              <TouchableOpacity
                key={flt}
                activeOpacity={0.85}
                onPress={() => setSelectedPostType(flt)}
                style={[
                  styles.filterChip,
                  { backgroundColor: C.card, borderColor: C.border },
                  active && { backgroundColor: C.accentSoft, borderColor: C.accent },
                ]}
              >
                <Text
                  style={[
                    styles.filterTxt,
                    { color: active ? C.accent : C.sub },
                    active && { fontWeight: '800' },
                  ]}
                >
                  {flt === 'All' ? 'All Posts' : flt}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      )}

      {/* Active Hashtag Filter Banner */}
      {activeHashtag ? (
        <View style={[styles.tagBanner, { backgroundColor: C.accentSoft, borderBottomColor: C.border }]}>
          <Text style={[styles.tagBannerTxt, { color: C.accent }]}>
            Sector Focus: {activeHashtag}
          </Text>
          <TouchableOpacity onPress={() => setActiveHashtag('')}>
            <Text style={styles.clearTagTxt}>Clear ✕</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {/* EXIM News List */}
      {homeSubTab === 'news' ? (
        <ScrollView
          contentContainerStyle={{ paddingBottom: contentBottomPadding }}
          showsVerticalScrollIndicator={false}
        >
          {visibleNews.map((n) => {
            const cleanTitle = cleanPlainText(n.title || '');
            const cleanSummary = cleanPlainText(n.summary || '');
            const cleanNewsItem = { ...n, title: cleanTitle, summary: cleanSummary };

            return (
              <TouchableOpacity
                key={n.id}
                activeOpacity={0.9}
                onPress={() => typeof onSelectNews === 'function' && onSelectNews(cleanNewsItem)}
                style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}
              >
                <View style={styles.rowBetween}>
                  <Text style={{ color: C.accent, fontSize: 12, fontWeight: '800' }}>
                    {n.source} • {n.date}
                  </Text>
                  <TouchableOpacity
                    onPress={() =>
                      typeof onShareItem === 'function' && onShareItem(cleanTitle, cleanSummary)
                    }
                  >
                    <Text style={{ fontSize: 16 }}>📤</Text>
                  </TouchableOpacity>
                </View>

                <Text style={[styles.newsTitle, { color: C.text }]}>{cleanTitle}</Text>
                <Text style={[styles.newsSummary, { color: C.sub }]} numberOfLines={3}>
                  {cleanSummary}
                </Text>

                {typeof renderTranslationBlock === 'function'
                  ? renderTranslationBlock(n.id, cleanTitle, cleanSummary)
                  : null}

                <View style={[styles.newsFooter, { borderTopColor: C.border }]}>
                  <Text style={{ color: C.accent, fontSize: 12.5, fontWeight: '800' }}>
                    Read Complete News Inside App →
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      ) : (
        /* Trade Feed List */
        <ScrollView
          ref={feedScrollRef}
          onScroll={(e) => {
            scrollOffsetRef.current = e.nativeEvent.contentOffset.y;
          }}
          scrollEventThrottle={32}
          contentContainerStyle={{ paddingBottom: contentBottomPadding }}
          showsVerticalScrollIndicator={false}
        >
          {visiblePosts.length === 0 ? (
            <View style={[styles.card, { backgroundColor: C.card, borderColor: C.border, alignItems: 'center' }]}>
              <Text style={{ color: C.text, fontSize: 15, fontWeight: '800' }}>
                No matching trade posts found
              </Text>
              <TouchableOpacity
                style={[styles.resetBtn, { backgroundColor: C.accent }]}
                onPress={handleReset}
              >
                <Text style={styles.resetBtnTxt}>Reset Filters</Text>
              </TouchableOpacity>
            </View>
          ) : (
            visiblePosts.map((post) => {
              const liked = likedIds.includes(post.id);
              const saved = savedIds.includes(post.id);
              const isExpanded = Boolean(expandedPosts[post.id]);
              const bodyText = post.desc || '';
              const isLongText = bodyText.length > 155 || bodyText.split('\n').length > 3;
              const tags = defaultExtractHashtags(`${post.title || ''} ${bodyText}`);
              const safeLinks = defaultExtractSafeLinks(`${post.title || ''} ${bodyText}`);

              return (
                <View
                  key={post.id}
                  style={[styles.card, { backgroundColor: C.card, borderColor: C.border }]}
                >
                  <View style={styles.rowBetween}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                      <View style={[styles.avatarCircle, { backgroundColor: C.accent }]}>
                        <Text style={{ color: '#E7EDF2', fontWeight: '900', fontSize: 13 }}>
                          {post.initials || 'TS'}
                        </Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ color: C.text, fontSize: 15, fontWeight: '800' }}>
                          {post.trader_name}
                        </Text>
                        <Text style={{ color: C.sub, fontSize: 11.5, marginTop: 1 }}>
                          {post.trader_role}
                        </Text>
                      </View>
                    </View>
                    <Text style={[styles.offerPill, { color: C.accent, backgroundColor: C.accentSoft }]}>
                      {post.post_type}
                    </Text>
                  </View>

                  <Text style={[styles.postTitle, { color: C.text }]}>{post.title}</Text>

                  {!!bodyText && (
                    <View style={{ marginTop: 6 }}>
                      <Text
                        style={{ color: C.sub, fontSize: 14, lineHeight: 21 }}
                        numberOfLines={isExpanded ? undefined : 3}
                      >
                        {bodyText}
                      </Text>
                      {isLongText && (
                        <TouchableOpacity
                          onPress={() => toggleSeeMore(post.id)}
                          style={{ marginTop: 4, alignSelf: 'flex-start' }}
                        >
                          <Text style={{ color: C.accent, fontSize: 12.5, fontWeight: '800' }}>
                            {isExpanded ? 'Show less' : 'See more'}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}

                  {safeLinks.length > 0 && (
                    <View style={styles.safeLinkRow}>
                      {safeLinks.map((lnk) => (
                        <TouchableOpacity
                          key={lnk}
                          style={[styles.safeLinkBtn, { backgroundColor: C.pill, borderColor: C.border }]}
                          onPress={() => typeof onOpenLink === 'function' && onOpenLink(lnk)}
                        >
                          <Text style={{ color: C.accent, fontSize: 12, fontWeight: '800' }} numberOfLines={1}>
                            🔗 Open Website / Card →
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}

                  {tags.length > 0 && (
                    <View style={styles.hashtagRow}>
                      {tags.map((tag) => {
                        const selected = activeHashtag.toLowerCase() === tag.toLowerCase();
                        return (
                          <TouchableOpacity
                            key={tag}
                            style={[
                              styles.hashtagChip,
                              { borderColor: C.border, backgroundColor: C.pill },
                              selected && { backgroundColor: C.accent, borderColor: C.accent },
                            ]}
                            onPress={() => setActiveHashtag(selected ? '' : tag)}
                          >
                            <Text
                              style={{
                                color: selected ? '#E7EDF2' : C.accent,
                                fontSize: 11.5,
                                fontWeight: '700',
                              }}
                            >
                              {tag}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  )}

                  {typeof renderTranslationBlock === 'function'
                    ? renderTranslationBlock(post.id, post.title, bodyText)
                    : null}

                  {typeof renderFeedMedia === 'function' ? renderFeedMedia(post.media) : null}

                  <View style={[styles.specStrip, { borderTopColor: C.border, borderBottomColor: C.border }]}>
                    <View style={styles.specCol}>
                      <Text style={{ color: C.sub, fontSize: 10.5, fontWeight: '700' }}>QUANTITY</Text>
                      <Text style={{ color: C.text, fontSize: 13.5, fontWeight: '800', marginTop: 3 }}>
                        {post.qty}
                      </Text>
                    </View>
                    <View
                      style={[
                        styles.specCol,
                        { borderLeftWidth: 1, borderRightWidth: 1, borderColor: C.border, paddingHorizontal: 10 },
                      ]}
                    >
                      <Text style={{ color: C.sub, fontSize: 10.5, fontWeight: '700' }}>PORT / ROUTE</Text>
                      <Text
                        style={{ color: C.text, fontSize: 13.5, fontWeight: '800', marginTop: 3 }}
                        numberOfLines={1}
                      >
                        {post.port}
                      </Text>
                    </View>
                    <View style={[styles.specCol, { paddingLeft: 10 }]}>
                      <Text style={{ color: C.sub, fontSize: 10.5, fontWeight: '700' }}>TARGET RATE</Text>
                      <Text style={{ color: C.accent, fontSize: 13.5, fontWeight: '900', marginTop: 3 }}>
                        {post.price}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.actionRow}>
                    <TouchableOpacity
                      style={styles.actBtn}
                      onPress={() => typeof onToggleLike === 'function' && onToggleLike(post.id)}
                    >
                      <Text style={{ color: liked ? C.accent : C.sub, fontSize: 12.5, fontWeight: '800' }}>
                        {liked ? '❤️ Liked' : '🤍 Like'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.actBtn}
                      onPress={() => typeof onOpenComment === 'function' && onOpenComment(post)}
                    >
                      <Text style={{ color: C.sub, fontSize: 12.5, fontWeight: '800' }}>
                        💬 ({post.comments?.length || 0})
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.actBtn}
                      onPress={() => typeof onToggleSave === 'function' && onToggleSave(post.id)}
                    >
                      <Text style={{ color: saved ? C.gold : C.sub, fontSize: 12.5, fontWeight: '800' }}>
                        {saved ? '🔖 Saved' : '📑 Save'}
                      </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.actBtn}
                      onPress={() =>
                        typeof onShareItem === 'function' &&
                        onShareItem(post.title, `${post.qty} | ${post.port} | ${post.price}`)
                      }
                    >
                      <Text style={{ color: C.sub, fontSize: 12.5, fontWeight: '800' }}>📤 Share</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[styles.waCircle, { backgroundColor: C.wa }]}
                      onPress={() =>
                        typeof onOpenWhatsApp === 'function' &&
                        onOpenWhatsApp(post.phone, `Hi ${post.trader_name}, regarding ${post.title}`)
                      }
                    >
                      <Text style={{ color: '#E7EDF2', fontSize: 11, fontWeight: '900' }}>WA</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  toggleBar: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 10,
    borderBottomWidth: 1,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  toggleTxt: { fontSize: 13, fontWeight: '700' },
  filterScroll: { flexGrow: 0, borderBottomWidth: 1 },
  filterStrip: { paddingHorizontal: 12, paddingVertical: 8, gap: 7 },
  filterChip: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
  },
  filterTxt: { fontSize: 11.5, fontWeight: '700' },
  tagBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  tagBannerTxt: { fontSize: 12, fontWeight: '800' },
  clearTagTxt: { color: '#DC2626', fontSize: 12, fontWeight: '800' },
  card: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 0.75,
    borderBottomWidth: 0.75,
    marginBottom: 12,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  avatarCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  offerPill: {
    fontSize: 11.5,
    fontWeight: '800',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 7,
  },
  postTitle: { fontSize: 16.5, fontWeight: '900', marginTop: 12, lineHeight: 23 },
  newsTitle: { fontSize: 16.5, fontWeight: '900', marginTop: 8, lineHeight: 23 },
  newsSummary: { fontSize: 13.5, marginTop: 6, lineHeight: 20 },
  newsFooter: { marginTop: 12, paddingTop: 10, borderTopWidth: 0.5 },
  safeLinkRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  safeLinkBtn: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    maxWidth: '100%',
  },
  hashtagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  hashtagChip: { borderWidth: 1, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  specStrip: {
    flexDirection: 'row',
    borderTopWidth: 0.6,
    borderBottomWidth: 0.6,
    paddingVertical: 11,
    marginTop: 14,
  },
  specCol: { flex: 1 },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
  },
  actBtn: { paddingVertical: 4, paddingHorizontal: 4 },
  waCircle: {
    width: 31,
    height: 31,
    borderRadius: 15.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetBtn: {
    marginTop: 12,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  resetBtnTxt: { color: '#E7EDF2', fontSize: 12.5, fontWeight: '800' },
});
