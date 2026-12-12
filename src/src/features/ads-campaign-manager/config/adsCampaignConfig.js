/**
 * Trade SETUU — Ads & Campaign Manager Configuration (v1.0)
 * File: src/src/features/ads-campaign-manager/config/adsCampaignConfig.js
 *
 * Module: My Business
 * Core Rules:
 * - No duplicate product/feed/business/wallet/notification engines
 * - Clear separation of Sponsored vs. Organic discovery/ranking
 * - Extensible architecture for future formats, targeting, billing & admin controls
 */

export const ADS_CAMPAIGN_OBJECTIVES = [
  {
    id: 'product_promotion',
    labelEn: 'Product Promotion',
    labelHi: 'उत्पाद प्रचार (Product Promotion)',
    descEn: 'Promote existing products to buyers and importers.',
    descHi: 'मौजूदा उत्पादों को खरीदारों व इम्पोर्टर्स के सामने प्रमोट करें।',
  },
  {
    id: 'sponsored_listing',
    labelEn: 'Sponsored Listing',
    labelHi: 'स्पॉन्सर्ड लिस्टिंग (Sponsored Listing)',
    descEn: 'Highlight existing product or service listings in discovery.',
    descHi: 'मौजूदा प्रोडक्ट या सर्विस लिस्टिंग को डिस्कवरी में हाइलाइट करें।',
  },
  {
    id: 'sponsored_feed_post',
    labelEn: 'Sponsored Feed Post',
    labelHi: 'स्पॉन्सर्ड फ़ीड पोस्ट',
    descEn: 'Promote an eligible Trade Feed post, offer, or update.',
    descHi: 'मौजूदा ट्रेड फ़ीड पोस्ट या ऑफर को स्पॉन्सर्ड रूप में दिखाएँ।',
  },
  {
    id: 'service_promotion',
    labelEn: 'Service Promotion',
    labelHi: 'सर्विस प्रमोशन (Logistics / Trade)',
    descEn: 'Promote freight, inspection, customs, or trade services.',
    descHi: 'फ़्रेट, इंस्पेक्शन या ट्रेड सर्विसेज़ का प्रचार करें।',
  },
  {
    id: 'business_profile_promotion',
    labelEn: 'Business Profile Promotion',
    labelHi: 'बिज़नेस प्रोफ़ाइल प्रमोशन',
    descEn: 'Increase visibility of your verified business profile.',
    descHi: 'अपने बिज़नेस प्रोफ़ाइल की दृश्यता बढ़ाएँ।',
  },
  {
    id: 'brand_awareness',
    labelEn: 'Brand Awareness',
    labelHi: 'ब्रांड अवेयरनेस',
    descEn: 'Build brand recall across target trade markets.',
    descHi: 'लक्षित व्यापारिक बाज़ारों में ब्रांड पहचान बनाएँ।',
  },
  {
    id: 'lead_generation',
    labelEn: 'Lead Generation',
    labelHi: 'लीड जनरेशन (Enquiries)',
    descEn: 'Collect trade enquiries and buyer/supplier interest.',
    descHi: 'इंक्वायरी और संभावित व्यापारिक संपर्क प्राप्त करें।',
  },
  {
    id: 'search_promotion',
    labelEn: 'Search Promotion',
    labelHi: 'सर्च प्रमोशन',
    descEn: 'Appear in labelled sponsored search positions.',
    descHi: 'लेबल-युक्त स्पॉन्सर्ड सर्च पोजीशन में दिखें।',
  },
];

export const ADS_FORMATS_PHASE_1 = [
  {
    id: 'sponsored_listings',
    activeInPhase1: true,
    labelEn: 'Sponsored Listings',
    labelHi: 'स्पॉन्सर्ड लिस्टिंग्स',
    descEn: 'Promote existing product or service listings with clear Sponsored label.',
    descHi: 'स्पॉन्सर्ड लेबल के साथ मौजूदा प्रोडक्ट या सर्विस लिस्टिंग प्रमोट करें।',
    defaultCta: 'View Product',
  },
  {
    id: 'sponsored_feed_posts',
    activeInPhase1: true,
    labelEn: 'Sponsored Feed Posts',
    labelHi: 'स्पॉन्सर्ड फ़ीड पोस्ट्स',
    descEn: 'Boost eligible existing Trade Feed posts in feed placements.',
    descHi: 'मौजूदा ट्रेड फ़ीड पोस्ट को फ़ीड प्लेसमेंट में प्रमोट करें।',
    defaultCta: 'Send Enquiry',
  },
  {
    id: 'banner_display_ads',
    activeInPhase1: true,
    labelEn: 'Banner & Display Ads',
    labelHi: 'बैनर व डिस्प्ले विज्ञापन',
    descEn: 'Display approved banner creatives in designated ad placements.',
    descHi: 'निर्धारित प्लेसमेंट में स्वीकृत बैनर क्रिएटिव दिखाएँ।',
    defaultCta: 'Learn More',
  },
];

export const ADS_FUTURE_FORMATS = [
  'sponsored_search_results',
  'lead_generation_campaigns',
  'sponsored_category_placement',
  'sponsored_business_profiles',
  'sponsored_trade_events',
  'video_advertisements',
];

export const CAMPAIGN_STATUSES = [
  { id: 'all', labelEn: 'All', labelHi: 'सभी' },
  { id: 'draft', labelEn: 'Draft', labelHi: 'ड्राफ्ट' },
  { id: 'pending_approval', labelEn: 'Pending Approval', labelHi: 'अनुमोदन लंबित' },
  { id: 'approved', labelEn: 'Approved', labelHi: 'स्वीकृत' },
  { id: 'scheduled', labelEn: 'Scheduled', labelHi: 'शेड्यूल्ड' },
  { id: 'active', labelEn: 'Active', labelHi: 'सक्रिय' },
  { id: 'paused', labelEn: 'Paused', labelHi: 'रुका हुआ' },
  { id: 'completed', labelEn: 'Completed', labelHi: 'पूर्ण' },
  { id: 'rejected', labelEn: 'Rejected', labelHi: 'अस्वीकृत' },
  { id: 'suspended', labelEn: 'Suspended', labelHi: 'निलंबित' },
  { id: 'archived', labelEn: 'Archived', labelHi: 'संग्रहीत' },
];

export const BIDDING_MODELS = [
  { id: 'cpc', labelEn: 'CPC (Cost Per Click)', labelHi: 'CPC (प्रति क्लिक लागत)' },
  { id: 'cpm', labelEn: 'CPM (Cost Per 1,000 Impressions)', labelHi: 'CPM (प्रति 1,000 इंप्रेशन)' },
  { id: 'fixed_duration', labelEn: 'Fixed Duration', labelHi: 'फिक्स्ड अवधि (Fixed Duration)' },
];

export const AD_PLACEMENTS = [
  { id: 'trade_feed', labelEn: 'Home / Trade Feed', labelHi: 'होम / ट्रेड फ़ीड' },
  { id: 'product_discovery', labelEn: 'Product Discovery', labelHi: 'प्रोडक्ट डिस्कवरी' },
  { id: 'service_discovery', labelEn: 'Service Discovery', labelHi: 'सर्विस डिस्कवरी' },
  { id: 'search_results', labelEn: 'Search Results', labelHi: 'सर्च परिणाम' },
  { id: 'category_pages', labelEn: 'Category / Industry Pages', labelHi: 'कैटेगरी / इंडस्ट्री पेज' },
];

export const TARGET_COUNTRIES = [
  'Global',
  'India',
  'UAE',
  'Saudi Arabia',
  'Singapore',
  'Vietnam',
  'Malaysia',
  'United Kingdom',
  'United States',
];

export const TARGET_BUSINESS_ROLES = [
  'Importer',
  'Exporter',
  'Manufacturer',
  'Supplier',
  'Buyer',
  'Trader',
  'Freight Forwarder',
  'Transporter',
];

export const TARGET_INDUSTRIES = [
  'Agriculture',
  'Rice & Grains',
  'Food & Beverages',
  'Spices',
  'Machinery',
  'Textiles',
  'Logistics & Shipping',
  'Chemicals & Petroleum',
];

export const CTA_OPTIONS = [
  'View Product',
  'Send Enquiry',
  'Contact Supplier',
  'Explore Service',
  'View Business',
  'Learn More',
];

export const AD_ACCOUNTING_CATEGORIES = [
  'Campaign Spend',
  'Advertising Credits',
  'Taxes',
  'Refunds',
  'Adjustments',
  'Platform Advertising Revenue',
];

export function buildInitialCampaigns(companyName = 'UA EXIM Overseas') {
  return [
    {
      campaign_id: 'cmp_seed_1',
      name: `${companyName} — Parboiled Rice Export Push`,
      objective_id: 'product_promotion',
      format_id: 'sponsored_listings',
      source_type: 'product_catalogue',
      source_record_id: 'PRD-RICE-1006',
      headline: 'Sortex Non-Basmati Parboiled Rice — Ready for Export',
      description: '5% broken mill supply with inspection & port dispatch support.',
      cta: 'View Product',
      placement_id: 'product_discovery',
      bidding_model: 'cpc',
      bid_amount: 12,
      daily_budget: 500,
      total_budget: 5000,
      amount_spent: 1440,
      currency: 'INR',
      start_date: '2026-12-01',
      end_date: '2026-12-31',
      status: 'active',
      impressions: 18400,
      clicks: 120,
      enquiries: 9,
      ad_label: 'Sponsored',
      audience: {
        countries: ['UAE', 'Singapore'],
        roles: ['Importer', 'Buyer'],
        industries: ['Rice & Grains', 'Food & Beverages'],
      },
    },
    {
      campaign_id: 'cmp_seed_2',
      name: `${companyName} — Feed Grade Maize Lead Drive`,
      objective_id: 'lead_generation',
      format_id: 'sponsored_feed_posts',
      source_type: 'trade_feed_post',
      source_record_id: 'p2',
      headline: 'Yellow Maize Supply — Quality & Port Coordination',
      description: 'Connect with verified supply & logistics desk for bulk lots.',
      cta: 'Send Enquiry',
      placement_id: 'trade_feed',
      bidding_model: 'cpm',
      bid_amount: 85,
      daily_budget: 400,
      total_budget: 3000,
      amount_spent: 0,
      currency: 'INR',
      start_date: '2026-12-15',
      end_date: '2026-12-25',
      status: 'pending_approval',
      impressions: 0,
      clicks: 0,
      enquiries: 0,
      ad_label: 'Sponsored',
      audience: {
        countries: ['India', 'Malaysia', 'Vietnam'],
        roles: ['Importer', 'Trader'],
        industries: ['Agriculture', 'Rice & Grains'],
      },
    },
  ];
}
