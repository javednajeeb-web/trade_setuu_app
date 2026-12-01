// src/src/components/MarketShareCardModal.js

import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Share,
  Linking,
  Alert,
  Image,
} from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Clipboard from 'expo-clipboard';

const WHATSAPP_NUMBER = '+91 9340532672';

const CARD_IMAGES = {
  quick: require('../../../file_00000000c41082118f118bf88808ecbb.png'),
  bulletin: require('../../../file_000000006fe48207bb340a7ef5bc25bf.png'),
  full: require('../../../file_00000000797482118872b233f5eb3e69.png'),
};

function formatNum(n) {
  const num = Number(n);
  if (!Number.isFinite(num)) return String(n || '0');
  return num.toLocaleString('en-IN');
}

function getFormattedDate(lang = 'hi') {
  try {
    const d = new Date();
    return d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  } catch (e) {
    return '2026';
  }
}

async function prepareShareableImageUri(modeKey) {
  const sourceModule = CARD_IMAGES[modeKey] || CARD_IMAGES.quick;
  const resolved = Image.resolveAssetSource(sourceModule);
  const remoteOrAssetUri = resolved?.uri;
  if (!remoteOrAssetUri) {
    throw new Error('ASSET_URI_NOT_FOUND');
  }

  if (remoteOrAssetUri.startsWith('file://')) {
    return remoteOrAssetUri;
  }

  const baseDir = FileSystem.cacheDirectory;
  if (!baseDir) {
    throw new Error('NO_CACHE_DIRECTORY');
  }

  const targetUri = `${baseDir}tradesetuu_${modeKey}.png`;
  const downloadRes = await FileSystem.downloadAsync(remoteOrAssetUri, targetUri);
  if (!downloadRes?.uri) {
    throw new Error('DOWNLOAD_FAILED');
  }
  return downloadRes.uri;
}

export default function MarketShareCardModal({
  visible,
  item,
  onClose,
  onOpenFullReport,
}) {
  const [shareMode, setShareMode] = useState('quick'); // 'quick' | 'bulletin' | 'full'
  const [lang, setLang] = useState('hi'); // 'hi' | 'en'
  const [sharingImage, setSharingImage] = useState(false);

  const reportData = useMemo(() => {
    if (!item) return null;

    const rate = Number(item.currentRate || item.modalPrice || 2800);
    const delta = Number(item.delta || 80);
    const pct = Number(item.pct || 2.94);
    const isUp = delta >= 0;
    const sign = isUp ? '+' : '';
    const unit = item.unit || '₹ / क्विंटल';
    const minRate = Number(item.minRate || Math.round(rate * 0.97));
    const maxRate = Number(item.maxRate || Math.round(rate * 1.02));
    const avgRate = Number(item.avgRate || Math.round((minRate + maxRate) / 2));
    const arrival = item.arrival || '2,850 क्विंटल (+4.8%)';
    const arrivalEn = item.arrivalEn || '2,850 Quintals (+4.8%)';
    const market = item.market || 'गुलाब बाग मंडी, बिहार';
    const name = item.name || 'मक्का (Yellow Maize)';
    const category = String(item.category || 'COMMODITY').toUpperCase();

    const outlookHi = isUp
      ? 'मध्यम तेजी (Mildly Positive) — फीड व पोल्ट्री मांग स्थिर रहने और सीमित आवक से निकट अवधि में भाव को सहारा।'
      : 'स्थिर से दबाव (Range-bound) — नई आवक और स्थानीय मांग के संतुलन पर नजर रखें।';
    const outlookEn = isUp
      ? 'Mildly Positive — Steady feed & poultry demand with balanced arrivals supporting near-term prices.'
      : 'Range-bound / Cautious — Watch fresh arrivals and spot buyer demand.';

    const footerHi = [
      '━━━━━━━━━━━━━━━━━━',
      '🌐 *TRADE SETUU*',
      '*Global Trade & Logistics Ecosystem*',
      'Connect • Trade • Ship • Grow',
      '',
      'भारत से वैश्विक बाजार तक — कृषि उत्पाद, कमोडिटी, इम्पोर्ट-एक्सपोर्ट, व्यापारिक अवसर और लॉजिस्टिक्स की जानकारी एक ही इकोसिस्टम में।',
      '',
      '📱 *Trade SETUU App*',
      'Global Import • Export • Trade • Logistics OS',
      '',
      '📩 *APK / App Demo / Early Access के लिए WhatsApp करें:*',
      `📞 *${WHATSAPP_NUMBER}*`,
      '',
      '_नोट: यह रिपोर्ट उपलब्ध बाजार सूचनाओं पर आधारित सांकेतिक जानकारी है। वास्तविक सौदे से पहले संबंधित मंडी या स्रोत से ताजा भाव, गुणवत्ता और शर्तों की पुष्टि अवश्य करें।_',
    ].join('\n');

    const footerEn = [
      '━━━━━━━━━━━━━━━━━━',
      '🌐 *TRADE SETUU*',
      '*Global Trade & Logistics Ecosystem*',
      'Connect • Trade • Ship • Grow',
      '',
      'From India to Global Markets — Agri Commodities, Import-Export, Trade Opportunities & Logistics in one ecosystem.',
      '',
      '📱 *Trade SETUU App*',
      'Global Import • Export • Trade • Logistics OS',
      '',
      '📩 *WhatsApp for APK / App Demo / Early Access:*',
      `📞 *${WHATSAPP_NUMBER}*`,
      '',
      '_Disclaimer: Indicative market information based on available trade updates. Verify live rates, quality, and terms with the respective mandi/source before trade decisions._',
    ].join('\n');

    const quickHi = [
      `📊 *TRADE SETUU | Market Insight Card*`,
      `📅 तारीख: ${getFormattedDate('hi')}`,
      '',
      `🌾 *कमोडिटी:* ${name}`,
      `📍 *मंडी / बाजार:* ${market}`,
      `💰 *मॉडल भाव:* ₹${formatNum(rate)} (${unit})`,
      `📈 *बदलाव:* ${isUp ? '▲' : '▼'} ${sign}${pct}% (₹${sign}${formatNum(delta)})`,
      `• न्यूनतम भाव: ₹${formatNum(minRate)} | अधिकतम भाव: ₹${formatNum(maxRate)}`,
      `• औसत भाव: ₹${formatNum(avgRate)} | आज की आवक: ${arrival}`,
      '',
      `🎯 *मुख्य निष्कर्ष (Market Insight):*`,
      `• फीड और प्रोसेसिंग सेक्टर से मांग सक्रिय बनी हुई है।`,
      `• आवक और स्थानीय उठाव में संतुलन बना हुआ है।`,
      `• संभावित रुझान: ${outlookHi}`,
      '',
      footerHi,
    ].join('\n');

    const quickEn = [
      `📊 *TRADE SETUU | Market Insight Card*`,
      `📅 Date: ${getFormattedDate('en')}`,
      '',
      `🌾 *Commodity:* ${name}`,
      `📍 *Market:* ${market}`,
      `💰 *Modal Rate:* ₹${formatNum(rate)} (${unit})`,
      `📈 *Change:* ${isUp ? '▲' : '▼'} ${sign}${pct}% (₹${sign}${formatNum(delta)})`,
      `• Min: ₹${formatNum(minRate)} | Max: ₹${formatNum(maxRate)} | Avg: ₹${formatNum(avgRate)}`,
      `• Arrivals: ${arrivalEn}`,
      '',
      `🎯 *Key Market Insight:*`,
      `• Steady buying interest from feed & processing buyers.`,
      `• Balanced mandi arrivals keeping spot sentiment supported.`,
      `• Short-term Outlook: ${outlookEn}`,
      '',
      footerEn,
    ].join('\n');

    const bulletinHi = [
      `🗓️ *TRADE SETUU | दैनिक मंडी बाजार बुलेटिन*`,
      `📅 *दिनांक:* ${getFormattedDate('hi')} | *क्षेत्र:* भारत`,
      '',
      `🌾 *कमोडिटी:* ${name} (${market})`,
      `💰 *मॉडल भाव:* ₹${formatNum(rate)} / क्विंटल (${isUp ? '▲' : '▼'} ${sign}${pct}%)`,
      '',
      `📊 *1. प्रमुख मंडियों के भाव (₹/क्विंटल)*`,
      `• ${market}: ₹${formatNum(rate)} (${sign}${pct}%)`,
      `• पूर्णिया (बिहार): ₹${formatNum(Math.round(rate * 0.996))}`,
      `• कटिहार (बिहार): ₹${formatNum(Math.round(rate * 0.989))}`,
      `• सहरसा (बिहार): ₹${formatNum(Math.round(rate * 0.985))}`,
      `• मुज़फ्फरपुर (बिहार): ₹${formatNum(Math.round(rate * 0.988))}`,
      '',
      `🏅 *2. गुणवत्ता अनुसार भाव रेंज*`,
      `• FAQ (सामान्य): ₹${formatNum(minRate)} – ₹${formatNum(rate)}`,
      `• अच्छी गुणवत्ता: ₹${formatNum(rate)} – ₹${formatNum(maxRate)}`,
      `• प्रीमियम / ड्राई: ₹${formatNum(maxRate)} – ₹${formatNum(Math.round(maxRate * 1.015))}`,
      '',
      `🚛 *3. आवक एवं बाजार आउटलुक*`,
      `• आज की आवक: ${arrival}`,
      `• संभावित रुझान (अगले 2–4 सप्ताह): ${outlookHi}`,
      '',
      `⚠️ *व्यापारियों के लिए सुझाव:* खरीद-बिक्री से पहले संबंधित मंडी से ताजा भाव, नमी और सफाई की जांच अवश्य करें।`,
      '',
      footerHi,
    ].join('\n');

    const bulletinEn = [
      `🗓️ *TRADE SETUU | Daily Mandi Market Bulletin*`,
      `📅 *Date:* ${getFormattedDate('en')} | *Region:* India`,
      '',
      `🌾 *Commodity:* ${name} (${market})`,
      `💰 *Modal Price:* ₹${formatNum(rate)} / Quintal (${isUp ? '▲' : '▼'} ${sign}${pct}%)`,
      '',
      `📊 *1. Key Mandi Comparison (₹/Quintal)*`,
      `• ${market}: ₹${formatNum(rate)} (${sign}${pct}%)`,
      `• Purnia (Bihar): ₹${formatNum(Math.round(rate * 0.996))}`,
      `• Katihar (Bihar): ₹${formatNum(Math.round(rate * 0.989))}`,
      `• Saharsa (Bihar): ₹${formatNum(Math.round(rate * 0.985))}`,
      `• Muzaffarpur (Bihar): ₹${formatNum(Math.round(rate * 0.988))}`,
      '',
      `🏅 *2. Grade-Wise Price Range*`,
      `• FAQ Standard: ₹${formatNum(minRate)} – ₹${formatNum(rate)}`,
      `• Good Quality: ₹${formatNum(rate)} – ₹${formatNum(maxRate)}`,
      `• Premium / Dry: ₹${formatNum(maxRate)} – ₹${formatNum(Math.round(maxRate * 1.015))}`,
      '',
      `🚛 *3. Arrivals & Outlook*`,
      `• Today's Arrivals: ${arrivalEn}`,
      `• Outlook (2–4 Weeks): ${outlookEn}`,
      '',
      `⚠️ *Trade Guidance:* Verify live mandi rates, moisture, and quality parameters before confirming deals.`,
      '',
      footerEn,
    ].join('\n');

    const fullHi = [
      `📈 *TRADE SETUU | व्यापक बाजार विश्लेषण रिपोर्ट*`,
      `*कमोडिटी:* ${name} | *तारीख:* ${getFormattedDate('hi')}`,
      `📍 *प्रमुख बाजार:* ${market}`,
      '',
      `📊 *1. आज का बाजार सारांश*`,
      `• न्यूनतम भाव: ₹${formatNum(minRate)} प्रति क्विंटल`,
      `• अधिकतम भाव: ₹${formatNum(maxRate)} प्रति क्विंटल`,
      `• मॉडल / प्रचलित भाव: ₹${formatNum(rate)} प्रति क्विंटल (${isUp ? '▲' : '▼'} ${sign}${pct}%)`,
      '',
      `🏅 *2. गुणवत्ता के अनुसार भाव*`,
      `• FAQ (सामान्य): ₹${formatNum(minRate)} – ₹${formatNum(rate)}`,
      `• अच्छी गुणवत्ता: ₹${formatNum(rate)} – ₹${formatNum(maxRate)}`,
      `• प्रीमियम / ड्राई: ₹${formatNum(maxRate)} – ₹${formatNum(Math.round(maxRate * 1.015))}`,
      '',
      `📉 *3. अवधि अनुसार मूल्य प्रदर्शन*`,
      `• 7 दिन का बदलाव: ${sign}${pct}% (₹${sign}${formatNum(delta)})`,
      `• बाजार का रुझान: ${isUp ? 'मध्यम तेजी / सकारात्मक' : 'स्थिर / सतर्क'}`,
      '',
      `🚛 *4. आवक, सप्लाई एवं प्रमुख कारण*`,
      `• आज की अनुमानित आवक: ${arrival}`,
      `• प्रमुख खरीददार: फीड उद्योग, पोल्ट्री एवं प्रोसेसर्स`,
      `• बाजार कारक: स्थानीय आवक की गति, फीड व एथेनॉल/प्रोसेसिंग मांग, और परिवहन उपलब्धता`,
      '',
      `🔍 *5. संभावित आउटलुक (अगले 7–15 दिन)*`,
      `• संभावित दायरा: ₹${formatNum(minRate)} – ₹${formatNum(Math.round(maxRate * 1.015))} प्रति क्विंटल`,
      `• विश्लेषण: ${outlookHi}`,
      '',
      `⚠️ *6. व्यापारियों के लिए महत्वपूर्ण बातें*`,
      `• सौदे से पहले संबंधित मंडी से ताजा भाव, नमी, वजन और परिवहन लागत की पुष्टि करें।`,
      `• केवल भाव की तेजी देखकर स्टॉक निर्णय न लें; चरणबद्ध खरीद-बिक्री करें।`,
      '',
      footerHi,
    ].join('\n');

    const fullEn = [
      `📈 *TRADE SETUU | Full Market Analysis Report*`,
      `*Commodity:* ${name} | *Date:* ${getFormattedDate('en')}`,
      `📍 *Primary Market:* ${market}`,
      '',
      `📊 *1. Market Summary*`,
      `• Minimum Rate: ₹${formatNum(minRate)} / Quintal`,
      `• Maximum Rate: ₹${formatNum(maxRate)} / Quintal`,
      `• Modal Price: ₹${formatNum(rate)} / Quintal (${isUp ? '▲' : '▼'} ${sign}${pct}%)`,
      '',
      `🏅 *2. Grade-Wise Pricing*`,
      `• FAQ Standard: ₹${formatNum(minRate)} – ₹${formatNum(rate)}`,
      `• Good Quality: ₹${formatNum(rate)} – ₹${formatNum(maxRate)}`,
      `• Premium / Dry: ₹${formatNum(maxRate)} – ₹${formatNum(Math.round(maxRate * 1.015))}`,
      '',
      `📉 *3. Price Performance & Trend*`,
      `• 7-Day Change: ${sign}${pct}% (₹${sign}${formatNum(delta)})`,
      `• Market Sentiment: ${isUp ? 'Mildly Positive' : 'Stable / Watchful'}`,
      '',
      `🚛 *4. Arrivals, Supply & Drivers*`,
      `• Estimated Arrivals: ${arrivalEn}`,
      `• Active Buyers: Feed Industry, Poultry & Processors`,
      `• Key Drivers: Mandi arrival pace, industrial/feed demand, and regional logistics`,
      '',
      `🔍 *5. Expected Outlook (Next 7–15 Days)*`,
      `• Expected Range: ₹${formatNum(minRate)} – ₹${formatNum(Math.round(maxRate * 1.015))} / Quintal`,
      `• Analysis: ${outlookEn}`,
      '',
      `⚠️ *6. Trade Guidance*`,
      `• Confirm live mandi quotes, moisture, weight, and freight costs before execution.`,
      '',
      footerEn,
    ].join('\n');

    return {
      category,
      drafts: {
        quick: lang === 'hi' ? quickHi : quickEn,
        bulletin: lang === 'hi' ? bulletinHi : bulletinEn,
        full: lang === 'hi' ? fullHi : fullEn,
      },
    };
  }, [item, lang]);

  if (!visible || !item || !reportData) return null;

  const activeDraft = reportData.drafts[shareMode] || reportData.drafts.quick;
  const activeInfographic = CARD_IMAGES[shareMode] || CARD_IMAGES.quick;

  const handleCopyDraft = async () => {
    try {
      await Clipboard.setStringAsync(activeDraft);
      Alert.alert(
        lang === 'hi' ? 'ड्राफ्ट कॉपी हो गया' : 'Draft Copied',
        lang === 'hi'
          ? 'टेक्स्ट ड्राफ्ट क्लिपबोर्ड में कॉपी हो गया है। अब आप इमेज शेयर करके इसे WhatsApp में पेस्ट कर सकते हैं।'
          : 'Text draft copied to clipboard. You can share the image and paste the draft in WhatsApp.'
      );
    } catch (e) {
      Share.share({ message: activeDraft }).catch(() => {});
    }
  };

  const handleShareImageFile = async () => {
    if (sharingImage) return;
    setSharingImage(true);
    try {
      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        await Share.share({ message: activeDraft });
        return;
      }

      try {
        await Clipboard.setStringAsync(activeDraft);
      } catch (e) {}

      const localUri = await prepareShareableImageUri(shareMode);
      await Sharing.shareAsync(localUri, {
        mimeType: 'image/png',
        dialogTitle:
          lang === 'hi'
            ? 'Trade SETUU इन्फोग्राफिक शेयर करें'
            : 'Share Trade SETUU Infographic',
      });
    } catch (err) {
      Share.share({ message: activeDraft }).catch(() => {});
    } finally {
      setSharingImage(false);
    }
  };

  const handleShareTextOnly = () => {
    Share.share({ message: activeDraft }).catch(() => {});
  };

  const handleEarlyAccessWhatsApp = () => {
    const cleanPhone = WHATSAPP_NUMBER.replace(/[^0-9]/g, '');
    const msg = encodeURIComponent(
      'Namaste Trade SETUU Team, mujhe Trade SETUU App Demo / Early Access / APK chahiye.'
    );
    Linking.openURL(`https://wa.me/${cleanPhone}?text=${msg}`).catch(() => {
      Alert.alert('WhatsApp', `Contact: ${WHATSAPP_NUMBER}`);
    });
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <SafeAreaView style={styles.backdrop}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.brandTitle}>
              TRADE <Text style={{ color: '#14C8B8' }}>SETUU</Text> • SHARE
            </Text>
            <Text style={styles.brandSub}>Global Trade & Logistics Ecosystem</Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            {['hi', 'en'].map((code) => {
              const active = lang === code;
              return (
                <TouchableOpacity
                  key={code}
                  onPress={() => setLang(code)}
                  style={[styles.langBtn, active && styles.langBtnActive]}
                >
                  <Text style={[styles.langBtnTxt, active && { color: '#061318' }]}>
                    {code === 'hi' ? 'हिंदी' : 'EN'}
                  </Text>
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.modeTabsRow}>
          {[
            { id: 'quick', label: 'Quick Card' },
            { id: 'bulletin', label: 'Daily Bulletin' },
            { id: 'full', label: 'Full Report' },
          ].map((tab) => {
            const active = shareMode === tab.id;
            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => setShareMode(tab.id)}
                style={[styles.modeTab, active && styles.modeTabActive]}
              >
                <Text style={[styles.modeTabTxt, active && { color: '#061318' }]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>
              {lang === 'hi' ? 'इन्फोग्राफिक कार्ड प्रीव्यू' : 'Infographic Card Preview'}
            </Text>
            <Image
              source={activeInfographic}
              style={styles.infographicImg}
              resizeMode="contain"
            />

            <View style={styles.unifiedFooter}>
              <Text style={styles.footerBrandTitle}>
                TRADE <Text style={{ color: '#14C8B8' }}>SETUU</Text> • Global Trade & Logistics Ecosystem
              </Text>
              <Text style={styles.footerTagline}>
                Connect • Trade • Ship • Grow • Trade SETUU App (Import • Export • Trade • Logistics OS)
              </Text>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleEarlyAccessWhatsApp}
                style={styles.waCtaBanner}
              >
                <Text style={styles.waCtaSub}>
                  {lang === 'hi'
                    ? 'APK / App Demo / Early Access के लिए WhatsApp करें'
                    : 'WhatsApp for APK / App Demo / Early Access'}
                </Text>
                <Text style={styles.waCtaNumber}>📞 {WHATSAPP_NUMBER}</Text>
              </TouchableOpacity>

              <Text style={styles.disclaimerTxt}>
                {lang === 'hi'
                  ? 'यह बाजार जानकारी सांकेतिक है। वास्तविक व्यापार से पहले संबंधित मंडी/स्रोत से ताजा भाव, गुणवत्ता और शर्तों की पुष्टि करें।'
                  : 'Indicative market information. Verify live rates, quality, and terms with the respective mandi/source before trade decisions.'}
              </Text>
            </View>
          </View>

          <View style={styles.draftPreviewBox}>
            <View style={styles.draftTopRow}>
              <Text style={styles.draftHeaderTxt}>
                {lang === 'hi'
                  ? 'WhatsApp / Share ड्राफ्ट'
                  : 'WhatsApp / Share Draft'}
              </Text>
              <TouchableOpacity onPress={handleCopyDraft} style={styles.copyChip}>
                <Text style={styles.copyChipTxt}>
                  {lang === 'hi' ? 'ड्राफ्ट कॉपी करें' : 'Copy Draft'}
                </Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.draftBodyTxt}>{activeDraft}</Text>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity
              onPress={handleShareImageFile}
              disabled={sharingImage}
              style={[styles.primaryShareBtn, { backgroundColor: '#16A34A' }]}
            >
              <Text style={styles.primaryShareTxt}>
                {sharingImage
                  ? lang === 'hi'
                    ? 'तैयार हो रहा है...'
                    : 'Preparing...'
                  : lang === 'hi'
                    ? 'इमेज शेयर करें'
                    : 'Share Image'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleShareTextOnly}
              style={[styles.primaryShareBtn, { backgroundColor: '#14C8B8' }]}
            >
              <Text style={[styles.primaryShareTxt, { color: '#061318' }]}>
                {lang === 'hi' ? 'टेक्स्ट शेयर करें ↗' : 'Share Text ↗'}
              </Text>
            </TouchableOpacity>
          </View>

          {onOpenFullReport ? (
            <TouchableOpacity
              onPress={() => {
                onClose?.();
                onOpenFullReport?.(item);
              }}
              style={styles.fullReportCta}
            >
              <Text style={styles.fullReportTxt}>
                {lang === 'hi' ? 'ऐप में पूरा विश्लेषण खोलें →' : 'Open In-App Full Analysis →'}
              </Text>
            </TouchableOpacity>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#071117' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1A3444',
    backgroundColor: '#0C1A24',
  },
  brandTitle: { color: '#EBF3F7', fontSize: 14.5, fontWeight: '900' },
  brandSub: { color: '#8FA8B8', fontSize: 9.5, fontWeight: '700' },
  langBtn: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: '#142836',
    borderWidth: 1,
    borderColor: '#234257',
  },
  langBtnActive: { backgroundColor: '#14C8B8', borderColor: '#14C8B8' },
  langBtnTxt: { color: '#EBF3F7', fontSize: 11, fontWeight: '800' },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#142836',
    borderWidth: 1,
    borderColor: '#234257',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeTxt: { color: '#EBF3F7', fontSize: 13, fontWeight: '900' },

  modeTabsRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 9,
    gap: 8,
    backgroundColor: '#0A161E',
    borderBottomWidth: 1,
    borderBottomColor: '#1A3444',
  },
  modeTab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#132532',
    borderWidth: 1,
    borderColor: '#213D50',
    alignItems: 'center',
  },
  modeTabActive: { backgroundColor: '#14C8B8', borderColor: '#14C8B8' },
  modeTabTxt: { color: '#C2D3DE', fontSize: 11.5, fontWeight: '900' },

  scroll: { padding: 14, paddingBottom: 36 },
  card: {
    backgroundColor: '#0F202C',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#1E3C4F',
    padding: 14,
  },
  sectionLabel: { color: '#14C8B8', fontSize: 11, fontWeight: '900', marginBottom: 8 },
  infographicImg: {
    width: '100%',
    height: 460,
    borderRadius: 12,
    backgroundColor: '#08131A',
  },

  unifiedFooter: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#1B3647',
  },
  footerBrandTitle: { color: '#FFFFFF', fontSize: 13, fontWeight: '900', textAlign: 'center' },
  footerTagline: { color: '#94AAB8', fontSize: 10, fontWeight: '700', marginTop: 3, textAlign: 'center' },
  waCtaBanner: {
    backgroundColor: '#16A34A',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  waCtaSub: { color: '#ECFDF5', fontSize: 10.5, fontWeight: '800', textAlign: 'center' },
  waCtaNumber: { color: '#FFFFFF', fontSize: 16, fontWeight: '900', marginTop: 2 },
  disclaimerTxt: {
    color: '#7D95A6',
    fontSize: 10,
    lineHeight: 15,
    marginTop: 9,
    textAlign: 'center',
  },

  draftPreviewBox: {
    backgroundColor: '#0C1A24',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#1E3C4F',
    padding: 12,
    marginTop: 14,
  },
  draftTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  draftHeaderTxt: { color: '#14C8B8', fontSize: 11.5, fontWeight: '900' },
  copyChip: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 7,
    backgroundColor: '#142836',
    borderWidth: 1,
    borderColor: '#234257',
  },
  copyChipTxt: { color: '#EBF3F7', fontSize: 10.5, fontWeight: '800' },
  draftBodyTxt: { color: '#C2D3DE', fontSize: 11.5, lineHeight: 17 },

  actionRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  primaryShareBtn: { flex: 1, borderRadius: 12, paddingVertical: 13, alignItems: 'center' },
  primaryShareTxt: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' },

  fullReportCta: {
    backgroundColor: '#132532',
    borderWidth: 1,
    borderColor: '#234257',
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
    marginTop: 10,
  },
  fullReportTxt: { color: '#14C8B8', fontSize: 12.5, fontWeight: '800' },
});
