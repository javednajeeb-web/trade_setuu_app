import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Share,
  StatusBar,
  Alert,
  Switch,
} from 'react-native';
import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

const DOC_TYPES = [
  { key: 'QUOTE', label: 'QUOTE', fullName: 'Quotation', category: 'commercial' },
  { key: 'PI', label: 'PI', fullName: 'Proforma Invoice', category: 'commercial' },
  { key: 'PO', label: 'PO', fullName: 'Purchase Order', category: 'po' },
  { key: 'SALES_CONTRACT', label: 'SPA / CONTRACT', fullName: 'Sales Contract / SPA', category: 'contract' },
  { key: 'SCO', label: 'SCO', fullName: 'Soft Corporate Offer', category: 'commercial' },
  { key: 'FCO', label: 'FCO', fullName: 'Full Corporate Offer', category: 'commercial' },
  { key: 'LOI', label: 'LOI', fullName: 'Letter of Intent', category: 'intent' },
  { key: 'PPL', label: 'PPL', fullName: 'Proforma Packing List', category: 'logistics' },
  { key: 'INSP_REQ', label: 'INSP REQ', fullName: 'Inspection Request', category: 'logistics' },
  { key: 'SI', label: 'SI', fullName: 'Shipping Instructions', category: 'logistics' },
  { key: 'CI', label: 'CI', fullName: 'Commercial Invoice', category: 'commercial' },
  { key: 'PL', label: 'PL', fullName: 'Final Packing List', category: 'logistics' },
  { key: 'NCNDA', label: 'NCNDA', fullName: 'Non-Circumvention & Non-Disclosure', category: 'legal' },
  { key: 'IMFPA', label: 'IMFPA', fullName: 'Irrevocable Master Fee Protection', category: 'legal' },
];

const LIFECYCLE_STATUSES = [
  'Draft',
  'Sent',
  'Accepted',
  'Converted',
  'Final',
  'Rejected',
];

const TRADE_MODES = ['International / Export', 'Domestic / Local'];
const CURRENCIES = ['USD', 'EUR', 'INR', 'AED'];
const UNITS = ['MT', 'KG', 'Bags', 'Boxes', 'Containers', 'PCS', 'CBM'];
const INCOTERMS_2020 = ['FOB', 'CIF', 'CFR', 'EXW', 'FCA', 'DAP', 'DDP'];

const EXPORT_TAX_MODES = [
  'Export Under LUT / Bond (Zero-Rated)',
  'Export With Payment of IGST',
];

const DOMESTIC_TAX_MODES = [
  'Intra-State (CGST + SGST)',
  'Inter-State (IGST)',
  'Exempt / Nil Rated',
];

const PO_DOMESTIC_PAYMENT_OPTIONS = [
  'Advance',
  'Part Advance + Balance on Delivery',
  'Against Delivery / COD',
  'Credit (7 / 15 / 30 Days)',
  'Custom',
];

const PO_DOMESTIC_DELIVERY_OPTIONS = [
  'LR / Bilty against Dispatch',
  'Door Delivery (Vendor Scope)',
  'Ex-Mill / Ex-Godown Pickup',
  'Freight To-Pay / Paid',
];

const PO_INTL_PAYMENT_OPTIONS = [
  'LC at Sight',
  'Usance LC (30 / 60 / 90 Days)',
  'Advance + Balance against BL Copy',
  '100% TT Advance',
  'CAD / DP',
  'Custom',
];

const DOC_SPECIFIC_FIELDS = {
  QUOTE: [
    { key: 'docRef', label: 'Quotation Number & Issue Date', placeholder: 'e.g. QT-2026-101 | 08 Dec 2026' },
    { key: 'validity', label: 'Valid Until / Validity', placeholder: 'e.g. Valid 7 Days (15 Dec 2026)' },
    { key: 'paymentTerms', label: 'Payment Terms', placeholder: 'e.g. 30% Advance, 70% Irrevocable LC at Sight / TT' },
    { key: 'deliverySchedule', label: 'Delivery / Shipment Schedule', placeholder: 'e.g. Within 15-20 days of order confirmation' },
    { key: 'packingDetails', label: 'Packing & Inspection Terms', placeholder: 'e.g. 50kg PP Bags | SGS inspection at load port' },
    { key: 'notes', label: 'Special Conditions / Notes', placeholder: 'e.g. Prices subject to final confirmation' },
  ],
  PI: [
    { key: 'docRef', label: 'PI Number & Issue Date', placeholder: 'e.g. PI-2026-201 | 08 Dec 2026' },
    { key: 'validity', label: 'PI Valid Until', placeholder: 'e.g. Valid till 18 Dec 2026' },
    { key: 'packingWeight', label: 'Packing Type, Bag Wt, Packages & Net/Gross Wt', placeholder: 'e.g. 50kg PP bags | 10,000 bags | Net 500 MT / Gross 502 MT' },
    { key: 'paymentTerms', label: 'Payment Terms & Schedule', placeholder: 'e.g. 30% Advance on PI, 70% against scanned BL copy' },
    { key: 'deliverySchedule', label: 'Shipment Schedule & Conditions', placeholder: 'e.g. Latest shipment within 21 days from receipt of advance' },
    { key: 'notes', label: 'Additional Commercial Notes', placeholder: 'e.g. Partial shipment allowed / Transshipment not allowed' },
  ],
  SCO: [
    { key: 'docRef', label: 'SCO Reference & Date', placeholder: 'e.g. SCO-2026-12 | 08 Dec 2026' },
    { key: 'indicativeNote', label: 'Indicative Offer / Availability Note', placeholder: 'e.g. Indicative offer subject to availability & market movement' },
    { key: 'paymentTerms', label: 'Indicative Payment Terms', placeholder: 'e.g. LC at Sight / TT' },
    { key: 'deliverySchedule', label: 'Indicative Shipment Window', placeholder: 'e.g. Dec 2026' },
  ],
  FCO: [
    { key: 'docRef', label: 'FCO Reference & Issue Date', placeholder: 'e.g. FCO-2026-28 | 08 Dec 2026' },
    { key: 'validity', label: 'Firm Offer Validity', placeholder: 'e.g. Valid for 5 business days' },
    { key: 'paymentTerms', label: 'Firm Payment & Banking Terms', placeholder: 'e.g. Irrevocable LC / Advance + Balance' },
    { key: 'inspectionTerms', label: 'Inspection & Delivery Schedule', placeholder: 'e.g. SGS inspection; dispatch within 21 days' },
  ],
  LOI: [
    { key: 'docRef', label: 'LOI Reference, Date & Validity', placeholder: 'e.g. LOI-882 | 08 Dec 2026 | Valid 7 Days' },
    { key: 'bindingStatus', label: 'Binding vs. Non-Binding Status', placeholder: 'e.g. Non-Binding Intent / Subject to Final Contract' },
    { key: 'inspectionTerms', label: 'Inspection Requirements', placeholder: 'e.g. SGS / Third-party quality & weight check' },
    { key: 'deliverySchedule', label: 'Target Delivery / Shipment Window', placeholder: 'e.g. Dec 2026 - Jan 2027' },
  ],
  SALES_CONTRACT: [
    { key: 'docRef', label: 'Contract / SPA Ref & Date', placeholder: 'e.g. SC-2026-41 | 08 Dec 2026' },
    { key: 'paymentTerms', label: 'Contract Payment Terms', placeholder: 'e.g. LC at Sight / Advance + TT' },
    { key: 'inspectionTerms', label: 'Quality, Inspection & Delivery Clause', placeholder: 'e.g. SGS inspection; shipment/delivery schedule' },
    { key: 'governingLaw', label: 'Governing Law & Dispute / Arbitration Seat', placeholder: 'e.g. Arbitration / Agreed Jurisdiction (Legal review advised)' },
  ],
  PO: [
    { key: 'docRef', label: 'PO Number, Order Date & Delivery Date', placeholder: 'e.g. PO-5591 | 08 Dec 2026 | Del: 20 Dec 2026' },
    { key: 'billingAddress', label: 'Buyer Billing Address', placeholder: 'e.g. Billing address & GSTIN/Tax ID' },
    { key: 'deliveryAddress', label: 'Buyer Delivery / Plant / Port Address', placeholder: 'e.g. Delivery address / Plant / Port' },
    { key: 'customPaymentNote', label: 'Payment Terms Details / Custom Note', placeholder: 'e.g. Additional payment terms or custom note' },
    { key: 'customDeliveryNote', label: 'LR / Dispatch / Transport Details', placeholder: 'e.g. LR / Bilty no. or dispatch instructions' },
    { key: 'cancellationTerms', label: 'Inspection & Cancellation Terms', placeholder: 'e.g. Quality check & cancellation terms' },
    { key: 'vendorAcceptanceStatus', label: 'Vendor Acceptance Status', placeholder: 'e.g. Pending Confirmation / Confirmed & Accepted' },
    { key: 'vendorConfirmedBy', label: 'Confirmed By / Date & Acknowledgment', placeholder: 'e.g. Received & accepted by Vendor on Date' },
  ],
  PPL: [
    { key: 'docRef', label: 'Proforma PL Ref & Date', placeholder: 'e.g. PPL-2026-07 (Shipment Planning)' },
    { key: 'packageBreakdown', label: 'Planned Packages, Bag/Unit Wt & Containers', placeholder: 'e.g. 10,000 Bags x 50kg | Est. 20x20ft' },
    { key: 'weightCbm', label: 'Estimated Net Wt, Gross Wt & CBM', placeholder: 'e.g. Est. Net 500 MT | Gross 502 MT | CBM' },
  ],
  INSP_REQ: [
    { key: 'docRef', label: 'Inspection Request Ref & Date', placeholder: 'e.g. IR-2026-11 | 08 Dec 2026' },
    { key: 'inspectionAgency', label: 'Preferred Inspection Agency & Scope', placeholder: 'e.g. SGS / Quality, Moisture & Weight Check' },
    { key: 'deliverySchedule', label: 'Inspection Location / Port & Preferred Date', placeholder: 'e.g. Load Port / Mill Warehouse | Date window' },
  ],
  SI: [
    { key: 'docRef', label: 'Shipping Instructions Ref & Date', placeholder: 'e.g. SI-2026-23 | 08 Dec 2026' },
    { key: 'consigneeNotify', label: 'Consignee & Notify Party Details', placeholder: 'e.g. Consignee & Notify Party full details' },
    { key: 'blInstructions', label: 'Carrier, Container Count, Marks & BL Notes', placeholder: 'e.g. Marks, seal/container notes & BL release instructions' },
  ],
  CI: [
    { key: 'docRef', label: 'Commercial Invoice No. & Date', placeholder: 'e.g. CI-309 | 08 Dec 2026' },
    { key: 'blRef', label: 'BL / AWB Ref (Optional for Pre-shipment)', placeholder: 'e.g. Optional / BL-77412' },
    { key: 'consigneeNotify', label: 'Consignee & Notify Party', placeholder: 'e.g. Consignee & Notify Party details' },
    { key: 'bankDetails', label: 'Payment Terms, Bank Details & Declaration', placeholder: 'e.g. Payment terms, Bank/SWIFT & Exporter declaration' },
  ],
  PL: [
    { key: 'docRef', label: 'Final Packing List No., Date & Invoice Ref', placeholder: 'e.g. PL-309 | 08 Dec 2026 | Inv CI-309' },
    { key: 'containerSeal', label: 'Container No(s). & Seal No(s).', placeholder: 'e.g. Container Nos. & Seal Nos.' },
    { key: 'packageBreakdown', label: 'Package Count, Numbering (1-N) & Type', placeholder: 'e.g. Pkg 1-1000 | Bags/Cartons/Pallets' },
    { key: 'weightCbm', label: 'Per-Pkg & Total Net/Gross Wt, LxWxH & CBM', placeholder: 'e.g. Net Wt, Gross Wt, Dimensions, Total CBM & Marks' },
  ],
  NCNDA: [
    { key: 'docRef', label: 'NCNDA Ref & Effective Date', placeholder: 'e.g. NCNDA-2026-09 | 08 Dec 2026' },
    { key: 'protectionPeriod', label: 'Non-Circumvention & Confidentiality Term', placeholder: 'e.g. 24 Months; survival & termination terms' },
    { key: 'protectedScope', label: 'Protected Contacts, Mandate & Exceptions', placeholder: 'e.g. Disclosed buyers/sellers, confidential info & exceptions' },
    { key: 'governingLaw', label: 'Breach Remedies, Governing Law & Arbitration', placeholder: 'e.g. Remedies, law & arbitration (Legal review advised)' },
  ],
  IMFPA: [
    { key: 'docRef', label: 'IMFPA Ref, Date & Linked Contract/PO', placeholder: 'e.g. IMFPA-2026-14 | 08 Dec 2026 | Ref PO/Contract' },
    { key: 'beneficiarySchedule', label: 'Beneficiary / Intermediary & Fee / Share', placeholder: 'e.g. Intermediary name, % or rate/unit & payment share' },
    { key: 'paymentTrigger', label: 'Payment Trigger, Tranches, Due Date & Bank/SWIFT', placeholder: 'e.g. Trigger, tranches, due date & Bank/IBAN/SWIFT' },
    { key: 'governingLaw', label: 'Tax / Withholding, Breach & Governing Law', placeholder: 'e.g. Tax responsibility, default & governing law' },
  ],
};

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const round2 = (n) => Math.round((Number(n || 0) + Number.EPSILON) * 100) / 100;

const parseNum = (val) => {
  const cleaned = String(val || '').replace(/[^0-9.-]/g, '');
  const n = parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
};

const formatMoney = (num, currency = 'USD') => {
  const fixed = round2(num).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${currency} ${fixed}`;
};

const createEmptyProductLine = (seed = {}) => ({
  id: `item_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
  commodity: seed.commodity || '',
  specs: seed.specs || '',
  hsCode: seed.hsCode || '',
  origin: seed.origin || 'India',
  qty: seed.qty || '100',
  unit: seed.unit || 'MT',
  unitPrice: seed.unitPrice || '0',
  gstRate: seed.gstRate || '0',
  packaging: seed.packaging || '',
});

export default function DocForgeMakerScreen({ onBack }) {
  const [docType, setDocType] = useState('QUOTE');
  const [docStatus, setDocStatus] = useState('Draft');
  const [tradeMode, setTradeMode] = useState('International / Export');
  const [linkedRef, setLinkedRef] = useState('');
  const [showLinkedQuoteOnPi, setShowLinkedQuoteOnPi] = useState(true);

  // PO interactive selections
  const [poPaymentChoice, setPoPaymentChoice] = useState('LC at Sight');
  const [poDeliveryChoice, setPoDeliveryChoice] = useState('LR / Bilty against Dispatch');

  // Tax & GST Engine state
  const [taxTreatment, setTaxTreatment] = useState('Export Under LUT / Bond (Zero-Rated)');
  const [lutRef, setLutRef] = useState('');
  const [placeOfSupply, setPlaceOfSupply] = useState('');
  const [showDetailedTaxCols, setShowDetailedTaxCols] = useState(true);

  // Common Company, Party & Commercial Data
  const [commonData, setCommonData] = useState({
    sellerName: 'UA EXIM Overseas',
    sellerAddress: 'Raipur, Chhattisgarh, India',
    sellerRegIds: 'IEC / GSTIN: [Enter Verified IDs]',
    sellerContact: 'export@uaexim.example | +91 98261 00000',
    buyerName: '',
    buyerContactPerson: '',
    buyerAddress: '',
    buyerContact: '',
    buyerTaxId: '',
    currency: 'USD',
    incoterms: 'FOB',
    portLoading: 'JNPT / Vizag',
    portDischarge: '',
    destinationCountry: '',
    freight: '0',
    insurance: '0',
    discount: '0',
    otherCharges: '0',
    advancePercent: '30',
    signatoryName: 'Najeeb Javed',
    signatoryDesignation: 'Export Manager',
  });

  // Dynamic Multi-Product Line Items
  const [lineItems, setLineItems] = useState([
    createEmptyProductLine({
      commodity: 'Indian Non-Basmati Parboiled Rice (5% Broken)',
      specs: 'Sortex clean, silky polish, moisture <14%',
      hsCode: '10063020',
      origin: 'India',
      qty: '500',
      unit: 'MT',
      unitPrice: '455',
      gstRate: '0',
      packaging: '50 Kg PP Bags',
    }),
  ]);

  // PI Beneficiary Banking Details (explicitly toggled)
  const [includeBankDetails, setIncludeBankDetails] = useState(false);
  const [bankInfo, setBankInfo] = useState({
    bankName: '',
    accountHolder: 'UA EXIM Overseas',
    accountNumber: '',
    swiftBic: '',
    ifscBranch: '',
    paymentInstructions: '',
  });

  // Letterhead & Branding controls
  const [showSetuuFooter, setShowSetuuFooter] = useState(true);
  const [verifiedAuthEnabled, setVerifiedAuthEnabled] = useState(false);
  const [verificationRef, setVerificationRef] = useState('');

  // Per-doc-type specific fields + snapshot of original Quotation when converted to PI
  const [docSpecificByType, setDocSpecificByType] = useState({
    QUOTE: {
      docRef: 'QT-2026-101 | 08 Dec 2026',
      validity: 'Valid for 7 Days',
      paymentTerms: '30% Advance, 70% Irrevocable LC at Sight / TT against BL Copy',
      deliverySchedule: 'Within 15–20 days from order confirmation & advance receipt',
      packingDetails: '50 Kg PP Bags | SGS inspection at port of loading',
      notes: '',
    },
  });
  const [savedQuoteSnapshot, setSavedQuoteSnapshot] = useState(null);

  const [previewText, setPreviewText] = useState('');
  const [savedPdfUri, setSavedPdfUri] = useState(null);
  const [savedPdfName, setSavedPdfName] = useState('');
  const [isBusy, setIsBusy] = useState(false);

  const currentDocMeta = useMemo(
    () => DOC_TYPES.find((d) => d.key === docType) || DOC_TYPES[0],
    [docType]
  );

  const isDomestic = tradeMode === 'Domestic / Local';
  const specificFieldDefs = DOC_SPECIFIC_FIELDS[docType] || [];
  const currentSpecific = docSpecificByType[docType] || {};

  // Product-level & Document-level Calculation Engine (Decimal-safe)
  const calcSummary = useMemo(() => {
    const computedLines = lineItems.map((item) => {
      const qtyNum = parseNum(item.qty);
      const rateNum = parseNum(item.unitPrice);
      const taxableAmount = round2(qtyNum * rateNum);
      const rawGstRate = Math.max(0, parseNum(item.gstRate));

      let effectiveTaxRate = 0;
      let cgst = 0;
      let sgst = 0;
      let igst = 0;

      if (isDomestic) {
        if (taxTreatment === 'Intra-State (CGST + SGST)') {
          effectiveTaxRate = rawGstRate;
          const totalLineTax = round2((taxableAmount * effectiveTaxRate) / 100);
          cgst = round2(totalLineTax / 2);
          sgst = round2(totalLineTax - cgst);
        } else if (taxTreatment === 'Inter-State (IGST)') {
          effectiveTaxRate = rawGstRate;
          igst = round2((taxableAmount * effectiveTaxRate) / 100);
        }
      } else if (taxTreatment === 'Export With Payment of IGST') {
        effectiveTaxRate = rawGstRate;
        igst = round2((taxableAmount * effectiveTaxRate) / 100);
      }

      const lineTaxTotal = round2(cgst + sgst + igst);
      const lineFinalTotal = round2(taxableAmount + lineTaxTotal);

      return {
        ...item,
        qtyNum,
        rateNum,
        taxableAmount,
        effectiveTaxRate,
        cgst,
        sgst,
        igst,
        lineTaxTotal,
        lineFinalTotal,
      };
    });

    const subtotal = round2(computedLines.reduce((acc, l) => acc + l.taxableAmount, 0));
    const cgstTotal = round2(computedLines.reduce((acc, l) => acc + l.cgst, 0));
    const sgstTotal = round2(computedLines.reduce((acc, l) => acc + l.sgst, 0));
    const igstTotal = round2(computedLines.reduce((acc, l) => acc + l.igst, 0));
    const totalTaxAmount = round2(cgstTotal + sgstTotal + igstTotal);

    const freightNum = round2(parseNum(commonData.freight));
    const insuranceNum = round2(parseNum(commonData.insurance));
    const otherNum = round2(parseNum(commonData.otherCharges));
    const discountNum = round2(parseNum(commonData.discount));

    const grandTotal = round2(
      subtotal + totalTaxAmount + freightNum + insuranceNum + otherNum - discountNum
    );

    const advPct = Math.min(100, Math.max(0, parseNum(commonData.advancePercent)));
    const advanceAmount = round2((grandTotal * advPct) / 100);
    const balanceAmount = round2(grandTotal - advanceAmount);

    return {
      computedLines,
      subtotal,
      cgstTotal,
      sgstTotal,
      igstTotal,
      totalTaxAmount,
      freightNum,
      insuranceNum,
      otherNum,
      discountNum,
      grandTotal,
      advPct,
      advanceAmount,
      balanceAmount,
    };
  }, [lineItems, commonData, isDomestic, taxTreatment]);

  const updateCommon = (key, val) => {
    setSavedPdfUri(null);
    setCommonData((prev) => ({ ...prev, [key]: val }));
  };

  const updateSpecific = (key, val) => {
    setSavedPdfUri(null);
    setDocSpecificByType((prev) => ({
      ...prev,
      [docType]: {
        ...(prev[docType] || {}),
        [key]: val,
      },
    }));
  };

  const updateLineItem = (id, key, val) => {
    setSavedPdfUri(null);
    setLineItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [key]: val } : item))
    );
  };

  const addLineItem = () => {
    setSavedPdfUri(null);
    setLineItems((prev) => [...prev, createEmptyProductLine({ origin: 'India', unit: 'MT' })]);
  };

  const duplicateLineItem = (item) => {
    setSavedPdfUri(null);
    setLineItems((prev) => [
      ...prev,
      createEmptyProductLine({
        commodity: item.commodity,
        specs: item.specs,
        hsCode: item.hsCode,
        origin: item.origin,
        qty: item.qty,
        unit: item.unit,
        unitPrice: item.unitPrice,
        gstRate: item.gstRate,
        packaging: item.packaging,
      }),
    ]);
  };

  const removeLineItem = (id) => {
    if (lineItems.length <= 1) {
      Alert.alert('Minimum 1 Product', 'At least one product row is required.');
      return;
    }
    setSavedPdfUri(null);
    setLineItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Dedicated Quotation -> Proforma Invoice (PI) Conversion Workflow
  const handleConvertQuotationToPi = () => {
    const quoteFields = docSpecificByType.QUOTE || {};
    const quoteRef = (quoteFields.docRef || '').trim() || 'QT-2026-101';

    // Preserve immutable snapshot of original Quotation
    setSavedQuoteSnapshot({
      docRef: quoteRef,
      status: docStatus === 'Accepted' ? 'Accepted' : 'Converted',
      commonData: { ...commonData },
      lineItems: lineItems.map((l) => ({ ...l })),
      quoteFields: { ...quoteFields },
      taxTreatment,
      lutRef,
    });

    const todayStr = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
    const newPiRef = `PI-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)} | ${todayStr}`;

    setLinkedRef(quoteRef);
    setDocSpecificByType((prev) => ({
      ...prev,
      QUOTE: {
        ...quoteFields,
        docRef: quoteRef,
      },
      PI: {
        docRef: newPiRef,
        validity: 'Valid for 10 Days',
        packingWeight: quoteFields.packingDetails || '',
        paymentTerms: quoteFields.paymentTerms || '30% Advance, 70% against BL Copy',
        deliverySchedule: quoteFields.deliverySchedule || '',
        notes: quoteFields.notes || '',
      },
    }));

    setDocType('PI');
    setDocStatus('Draft');
    setPreviewText('');
    setSavedPdfUri(null);

    Alert.alert(
      'PI Prefilled from Quotation',
      `All buyer details, ${lineItems.length} product(s), pricing, Incoterms, and terms have been carried forward to Proforma Invoice (${newPiRef}). You can review and edit before generating the PI PDF.`
    );
  };

  const handleConvertToDoc = (targetKey) => {
    if (docType === 'QUOTE' && targetKey === 'PI') {
      handleConvertQuotationToPi();
      return;
    }
    const currentRef = (currentSpecific.docRef || '').trim();
    if (currentRef) {
      setLinkedRef(currentRef);
    }
    setDocType(targetKey);
    setPreviewText('');
    setSavedPdfUri(null);
  };

  const getPoTermsSummary = () => {
    const customPay = (currentSpecific.customPaymentNote || '').trim();
    const customDel = (currentSpecific.customDeliveryNote || '').trim();
    const payPart = customPay ? `${poPaymentChoice} (${customPay})` : poPaymentChoice;
    const delPart = isDomestic
      ? customDel
        ? `${poDeliveryChoice} (${customDel})`
        : poDeliveryChoice
      : `Incoterm 2020: ${commonData.incoterms}${customDel ? ` | ${customDel}` : ''}`;
    return `Payment: ${payPart} | Dispatch/Terms: ${delPart}`;
  };

  const getAuthText = () => {
    const refTrim = (verificationRef || '').trim();
    if (verifiedAuthEnabled && refTrim.length > 0) {
      return `Verified Reference: ${refTrim}`;
    }
    if (verifiedAuthEnabled && refTrim.length === 0) {
      return `Verification ID pending — enter valid reference ID`;
    }
    return `Signatory: ${(commonData.signatoryName || 'Authorized Signatory').trim()} (${(commonData.signatoryDesignation || 'Export Manager').trim()})`;
  };

  const buildDraftText = () => {
    const showCommercialBlock =
      currentDocMeta.category === 'commercial' ||
      currentDocMeta.category === 'po' ||
      currentDocMeta.category === 'contract' ||
      currentDocMeta.category === 'intent';

    const productSummaryLines = calcSummary.computedLines.map(
      (l, idx) =>
        `  ${idx + 1}. ${l.commodity || 'Item'} | Qty: ${l.qtyNum} ${l.unit} @ ${formatMoney(l.rateNum, commonData.currency)} = ${formatMoney(l.lineFinalTotal, commonData.currency)}`
    );

    const lines = [
      `=== ${currentDocMeta.fullName.toUpperCase()} (${docType}) ===`,
      `Status: ${docStatus} | Mode: ${tradeMode}`,
      `Doc Ref: ${(currentSpecific.docRef || '').trim() || '—'}`,
      linkedRef ? `Based on Ref: ${linkedRef}` : null,
      `Seller / Issuer: ${(commonData.sellerName || '').trim() || '—'} (${(commonData.sellerAddress || '').trim() || '—'})`,
      `Buyer / Party: ${(commonData.buyerName || '').trim() || '—'} (${(commonData.buyerAddress || '').trim() || '—'})`,
      showCommercialBlock ? `Products (${calcSummary.computedLines.length}):` : null,
      ...(showCommercialBlock ? productSummaryLines : []),
      showCommercialBlock
        ? `Subtotal: ${formatMoney(calcSummary.subtotal, commonData.currency)} | Tax (${taxTreatment}): ${formatMoney(calcSummary.totalTaxAmount, commonData.currency)} | Grand Total: ${formatMoney(calcSummary.grandTotal, commonData.currency)}`
        : null,
      docType === 'PI'
        ? `Payment Split: Advance (${calcSummary.advPct}%): ${formatMoney(calcSummary.advanceAmount, commonData.currency)} | Balance: ${formatMoney(calcSummary.balanceAmount, commonData.currency)}`
        : null,
      `Incoterms 2020: ${commonData.incoterms} | Route: ${(commonData.portLoading || '').trim() || '—'} -> ${(commonData.portDischarge || '').trim() || '—'} (${(commonData.destinationCountry || '').trim() || '—'})`,
      ...specificFieldDefs.map(
        (f) => `${f.label}: ${(currentSpecific[f.key] || '').trim() || '—'}`
      ),
      getAuthText(),
      showSetuuFooter ? 'Generated via DocForge – Trade SETUU' : null,
    ].filter(Boolean);

    return lines.join('\n');
  };

  const buildA4Html = () => {
    const specificRows = specificFieldDefs
      .map(
        (f) => `
        <tr>
          <th>${escapeHtml(f.label)}</th>
          <td>${escapeHtml((currentSpecific[f.key] || '').trim() || '—')}</td>
        </tr>`
      )
      .join('');

    const showCommercialSection =
      currentDocMeta.category === 'commercial' ||
      currentDocMeta.category === 'po' ||
      currentDocMeta.category === 'contract' ||
      currentDocMeta.category === 'intent';

    const showTaxCols = showDetailedTaxCols && (isDomestic || taxTreatment === 'Export With Payment of IGST');

    const productRowsHtml = calcSummary.computedLines
      .map(
        (l, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td>
            <strong>${escapeHtml(l.commodity || '—')}</strong>
            ${l.specs ? `<br/><span class="muted">${escapeHtml(l.specs)}</span>` : ''}
            ${l.packaging ? `<br/><span class="muted">Packing: ${escapeHtml(l.packaging)}</span>` : ''}
          </td>
          <td>
            ${escapeHtml(l.hsCode || '—')}<br/>
            <span class="muted">Origin: ${escapeHtml(l.origin || 'India')}</span>
          </td>
          <td class="num">${escapeHtml(`${l.qtyNum} ${l.unit}`)}</td>
          <td class="num">${escapeHtml(formatMoney(l.rateNum, commonData.currency))}</td>
          ${
            showTaxCols
              ? `<td class="num">${escapeHtml(`${l.effectiveTaxRate}%`)}<br/><span class="muted">${escapeHtml(formatMoney(l.lineTaxTotal, commonData.currency))}</span></td>`
              : ''
          }
          <td class="num"><strong>${escapeHtml(formatMoney(l.lineFinalTotal, commonData.currency))}</strong></td>
        </tr>`
      )
      .join('');

    const taxSummaryHtml = isDomestic
      ? `
        <div class="total-line"><span>Tax Treatment (${escapeHtml(taxTreatment)}${placeOfSupply ? ` · PoS: ${escapeHtml(placeOfSupply)}` : ''})</span><span>${escapeHtml(formatMoney(calcSummary.totalTaxAmount, commonData.currency))}</span></div>
        ${calcSummary.cgstTotal > 0 ? `<div class="total-line muted"><span>CGST Total</span><span>${escapeHtml(formatMoney(calcSummary.cgstTotal, commonData.currency))}</span></div>` : ''}
        ${calcSummary.sgstTotal > 0 ? `<div class="total-line muted"><span>SGST Total</span><span>${escapeHtml(formatMoney(calcSummary.sgstTotal, commonData.currency))}</span></div>` : ''}
        ${calcSummary.igstTotal > 0 ? `<div class="total-line muted"><span>IGST Total</span><span>${escapeHtml(formatMoney(calcSummary.igstTotal, commonData.currency))}</span></div>` : ''}
      `
      : `
        <div class="total-line">
          <span>Export Tax Treatment: ${escapeHtml(taxTreatment)}${lutRef ? ` (LUT Ref: ${escapeHtml(lutRef)})` : ''}</span>
          <span>${escapeHtml(formatMoney(calcSummary.totalTaxAmount, commonData.currency))}</span>
        </div>
      `;

    const piPaymentSplitHtml =
      docType === 'PI'
        ? `
        <div class="pi-split-box">
          <strong>Payment Schedule Breakdown:</strong>
          <div class="total-line" style="margin-top:4px;">
            <span>Advance Payment (${calcSummary.advPct}%)</span>
            <span><strong>${escapeHtml(formatMoney(calcSummary.advanceAmount, commonData.currency))}</strong></span>
          </div>
          <div class="total-line">
            <span>Balance Payment (${round2(100 - calcSummary.advPct)}%)</span>
            <span><strong>${escapeHtml(formatMoney(calcSummary.balanceAmount, commonData.currency))}</strong></span>
          </div>
        </div>`
        : '';

    const bankBlockHtml =
      docType === 'PI' && includeBankDetails
        ? `
        <div class="bank-box">
          <strong>Beneficiary Bank Details:</strong><br/>
          Bank Name: ${escapeHtml(bankInfo.bankName || '—')} | Account Holder: ${escapeHtml(bankInfo.accountHolder || commonData.sellerName || '—')}<br/>
          Account / IBAN: ${escapeHtml(bankInfo.accountNumber || '—')} | SWIFT / BIC: ${escapeHtml(bankInfo.swiftBic || '—')}
          ${bankInfo.ifscBranch ? ` | IFSC / Branch: ${escapeHtml(bankInfo.ifscBranch)}` : ''}
          ${bankInfo.paymentInstructions ? `<br/><span class="muted">Instructions: ${escapeHtml(bankInfo.paymentInstructions)}</span>` : ''}
        </div>`
        : '';

    const poBlockHtml =
      docType === 'PO'
        ? `<div class="notice">
            <strong>PO Terms & Vendor Acceptance:</strong><br/>
            ${escapeHtml(getPoTermsSummary())}<br/>
            <strong>Vendor Acknowledgment:</strong> ${escapeHtml((currentSpecific.vendorAcceptanceStatus || 'Pending Confirmation').trim())} — ${escapeHtml((currentSpecific.vendorConfirmedBy || 'Awaiting signature / stamp / date').trim())}
          </div>`
        : '';

    const hasVerifiedId = verifiedAuthEnabled && (verificationRef || '').trim().length > 0;
    const authBadgeHtml = hasVerifiedId
      ? `<span class="badge verified">VERIFIED REF: ${escapeHtml(verificationRef.trim())}</span>`
      : `<span class="badge plain">ISSUED BY: ${escapeHtml(commonData.sellerName || 'UA EXIM Overseas')}</span>`;

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8" />
          <style>
            @page { size: A4; margin: 14mm; }
            body {
              font-family: Arial, Helvetica, sans-serif;
              color: #0f172a;
              font-size: 11px;
              line-height: 1.42;
              margin: 0;
              padding: 0;
            }
            .letterhead {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
              border-bottom: 2.5px solid #0f766e;
              padding-bottom: 10px;
              margin-bottom: 12px;
            }
            .company-name { font-size: 18px; font-weight: bold; color: #0f172a; letter-spacing: 0.3px; }
            .muted { font-size: 10px; color: #475569; }
            .title-right { text-align: right; }
            .doc-title { font-size: 15px; font-weight: bold; color: #0f766e; text-transform: uppercase; }
            .grid-2 {
              display: flex;
              justify-content: space-between;
              gap: 12px;
              margin-bottom: 12px;
            }
            .party-card {
              flex: 1;
              border: 1px solid #cbd5e1;
              border-radius: 6px;
              padding: 8px 10px;
              background: #f8fafc;
            }
            .party-title { font-weight: bold; font-size: 10.5px; color: #0f766e; margin-bottom: 4px; text-transform: uppercase; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 12px; page-break-inside: auto; }
            thead { display: table-header-group; }
            tr { page-break-inside: avoid; page-break-after: auto; }
            th, td { border: 1px solid #cbd5e1; padding: 6px 7px; text-align: left; vertical-align: top; }
            th { background: #f1f5f9; font-weight: bold; }
            .kv-table th { width: 34%; }
            .num { text-align: right; white-space: nowrap; }
            .totals-box {
              border: 1px solid #cbd5e1;
              border-radius: 6px;
              padding: 9px 11px;
              margin-bottom: 12px;
              background: #ffffff;
              page-break-inside: avoid;
            }
            .total-line { display: flex; justify-content: space-between; margin-bottom: 3px; }
            .grand { font-weight: bold; font-size: 12.5px; border-top: 1.5px solid #0f172a; padding-top: 5px; margin-top: 5px; color: #0f172a; }
            .pi-split-box {
              background: #f0fdfa;
              border: 1px solid #99f6e4;
              border-radius: 6px;
              padding: 8px 10px;
              margin-bottom: 12px;
              page-break-inside: avoid;
            }
            .bank-box {
              background: #f8fafc;
              border: 1px solid #94a3b8;
              border-radius: 6px;
              padding: 8px 10px;
              margin-bottom: 12px;
              page-break-inside: avoid;
            }
            .notice {
              background: #fffbeb;
              border: 1px solid #fde68a;
              color: #78350f;
              padding: 8px 10px;
              border-radius: 6px;
              font-size: 10px;
              margin-bottom: 12px;
              page-break-inside: avoid;
            }
            .footer-auth {
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
              border-top: 1px dashed #94a3b8;
              padding-top: 12px;
              margin-top: 14px;
              page-break-inside: avoid;
            }
            .sign-box {
              text-align: right;
              min-width: 190px;
            }
            .sign-line {
              border-top: 1px solid #334155;
              margin-top: 28px;
              padding-top: 4px;
            }
            .badge {
              display: inline-block;
              padding: 4px 8px;
              border-radius: 4px;
              font-size: 9.5px;
              font-weight: bold;
            }
            .verified { background: #dcfce7; color: #166534; border: 1px solid #86efac; }
            .plain { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; }
            .bottom-note {
              margin-top: 12px;
              font-size: 9.5px;
              color: #64748b;
              text-align: center;
            }
          </style>
        </head>
        <body>
          <div class="letterhead">
            <div>
              <div class="company-name">${escapeHtml(commonData.sellerName || 'UA EXIM Overseas')}</div>
              <div class="muted">${escapeHtml(commonData.sellerAddress || '')}</div>
              <div class="muted">${escapeHtml(commonData.sellerRegIds || '')}</div>
              <div class="muted">${escapeHtml(commonData.sellerContact || '')}</div>
            </div>
            <div class="title-right">
              <div class="doc-title">${escapeHtml(currentDocMeta.fullName)}</div>
              <div class="muted"><strong>Ref:</strong> ${escapeHtml((currentSpecific.docRef || '').trim() || '—')}</div>
              ${
                linkedRef && (docType !== 'PI' || showLinkedQuoteOnPi)
                  ? `<div class="muted"><strong>Based on Quotation / Ref:</strong> ${escapeHtml(linkedRef)}</div>`
                  : ''
              }
              <div class="muted">Status: ${escapeHtml(docStatus)} | ${escapeHtml(tradeMode)}</div>
              <div class="muted">Incoterms 2020: ${escapeHtml(commonData.incoterms)} | Currency: ${escapeHtml(commonData.currency)}</div>
            </div>
          </div>

          <div class="grid-2">
            <div class="party-card">
              <div class="party-title">Seller / Exporter</div>
              <div><strong>${escapeHtml(commonData.sellerName || '—')}</strong></div>
              <div class="muted">${escapeHtml(commonData.sellerAddress || '—')}</div>
              <div class="muted">${escapeHtml(commonData.sellerContact || '')}</div>
            </div>
            <div class="party-card">
              <div class="party-title">Buyer / Consignee</div>
              <div><strong>${escapeHtml(commonData.buyerName || '—')}</strong></div>
              ${commonData.buyerContactPerson ? `<div class="muted">Attn: ${escapeHtml(commonData.buyerContactPerson)}</div>` : ''}
              <div class="muted">${escapeHtml(commonData.buyerAddress || '—')}</div>
              ${commonData.buyerTaxId ? `<div class="muted">Tax / Reg ID: ${escapeHtml(commonData.buyerTaxId)}</div>` : ''}
              <div class="muted">${escapeHtml(commonData.buyerContact || '')}</div>
            </div>
          </div>

          ${
            showCommercialSection
              ? `
          <table>
            <thead>
              <tr>
                <th style="width:28px;">#</th>
                <th>Commodity & Specifications</th>
                <th>HS Code / Origin</th>
                <th class="num">Qty & Unit</th>
                <th class="num">Unit Price</th>
                ${showTaxCols ? '<th class="num">GST / Tax</th>' : ''}
                <th class="num">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${productRowsHtml}
            </tbody>
          </table>

          <div class="totals-box">
            <div class="total-line"><span>Subtotal (${calcSummary.computedLines.length} item${calcSummary.computedLines.length > 1 ? 's' : ''})</span><span>${escapeHtml(formatMoney(calcSummary.subtotal, commonData.currency))}</span></div>
            ${taxSummaryHtml}
            <div class="total-line"><span>Freight / Insurance / Other Charges</span><span>${escapeHtml(formatMoney(calcSummary.freightNum + calcSummary.insuranceNum + calcSummary.otherNum, commonData.currency))}</span></div>
            <div class="total-line"><span>Discount</span><span>- ${escapeHtml(formatMoney(calcSummary.discountNum, commonData.currency))}</span></div>
            <div class="total-line grand"><span>Grand Total (${escapeHtml(commonData.currency)})</span><span>${escapeHtml(formatMoney(calcSummary.grandTotal, commonData.currency))}</span></div>
            <div class="muted" style="margin-top:6px;">
              <strong>Shipment Route:</strong> ${escapeHtml(commonData.portLoading || '—')} → ${escapeHtml(commonData.portDischarge || '—')} (${escapeHtml(commonData.destinationCountry || '—')})
            </div>
          </div>`
              : ''
          }

          ${piPaymentSplitHtml}
          ${bankBlockHtml}

          <table class="kv-table">
            <tbody>
              ${specificRows}
            </tbody>
          </table>

          ${poBlockHtml}

          <div class="footer-auth">
            <div>${authBadgeHtml}</div>
            <div class="sign-box">
              <div class="muted">For ${escapeHtml(commonData.sellerName || 'UA EXIM Overseas')}</div>
              <div class="sign-line">
                <strong>${escapeHtml(commonData.signatoryName || 'Authorized Signatory')}</strong><br/>
                <span class="muted">${escapeHtml(commonData.signatoryDesignation || '')}</span>
              </div>
            </div>
          </div>

          ${showSetuuFooter ? '<div class="bottom-note">Generated via DocForge – Trade SETUU</div>' : ''}
        </body>
      </html>
    `;
  };

  const handleBuildDraft = () => {
    setPreviewText(buildDraftText());
  };

  const createPdfFile = async () => {
    const { uri: tempUri } = await Print.printToFileAsync({
      html: buildA4Html(),
      width: 595,
      height: 842,
    });
    const cleanRef = ((currentSpecific.docRef || '').trim() || Date.now().toString()).replace(
      /[^a-zA-Z0-9_-]/g,
      '_'
    );
    const fileName = `DocForge_${docType}_${docStatus}_${cleanRef}.pdf`;
    const targetUri = `${FileSystem.documentDirectory}${fileName}`;
    await FileSystem.copyAsync({ from: tempUri, to: targetUri });
    setSavedPdfUri(targetUri);
    setSavedPdfName(fileName);
    return { uri: targetUri, fileName };
  };

  const handleShare = async () => {
    const draft = buildDraftText();
    setPreviewText(draft);
    try {
      setIsBusy(true);
      let uri = savedPdfUri;
      if (!uri) {
        const res = await createPdfFile();
        uri = res.uri;
      }
      const canShare = await Sharing.isAvailableAsync();
      if (canShare && uri) {
        await Sharing.shareAsync(uri, {
          mimeType: 'application/pdf',
          dialogTitle: `Share ${currentDocMeta.fullName}`,
          UTI: 'com.adobe.pdf',
        });
        return;
      }
      await Share.share({ message: draft });
    } catch (e) {
      Alert.alert('Share Error', e?.message || 'Unable to share document.');
    } finally {
      setIsBusy(false);
    }
  };

  const handlePrint = async () => {
    const draft = buildDraftText();
    setPreviewText(draft);
    try {
      setIsBusy(true);
      await Print.printAsync({
        html: buildA4Html(),
      });
    } catch (e) {
      Alert.alert('Print Error', e?.message || 'Unable to open printer dialog.');
    } finally {
      setIsBusy(false);
    }
  };

  const showCommercialInputs =
    currentDocMeta.category === 'commercial' ||
    currentDocMeta.category === 'po' ||
    currentDocMeta.category === 'contract' ||
    currentDocMeta.category === 'intent';

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor="#050811" />

      <View style={styles.topBar}>
        {typeof onBack === 'function' ? (
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.backPlaceholder} />
        )}
        <Text style={styles.headerTitle}>DocForge V2</Text>
        <Text style={styles.headerBadge}>{docType}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.subCaption}>
          Multi-Product • Quotation → PI • GST Engine • {docStatus}
        </Text>

        {/* Document Type Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
          {DOC_TYPES.map((item) => {
            const active = item.key === docType;
            return (
              <TouchableOpacity
                key={item.key}
                onPress={() => {
                  setDocType(item.key);
                  setPreviewText('');
                  setSavedPdfUri(null);
                }}
                style={[styles.docTab, active && styles.docTabActive]}
              >
                <Text style={[styles.docTabCode, active && styles.docTabCodeActive]}>{item.label}</Text>
                <Text style={[styles.docTabSub, active && styles.docTabSubActive]} numberOfLines={1}>
                  {item.fullName}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Priority Action Banner: Quotation -> Create Proforma Invoice */}
        {docType === 'QUOTE' ? (
          <View style={styles.priorityCard}>
            <Text style={styles.priorityTitle}>Quotation → Proforma Invoice (PI)</Text>
            <Text style={styles.prioritySub}>
              Buyer confirmed this Quotation? Carry forward all buyer, product, pricing, Incoterms & payment details into a new PI without re-typing.
            </Text>
            <TouchableOpacity
              onPress={handleConvertQuotationToPi}
              style={styles.priorityCtaBtn}
              activeOpacity={0.85}
            >
              <Text style={styles.priorityCtaTxt}>Create Proforma Invoice (PI) →</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {docType === 'PI' && savedQuoteSnapshot ? (
          <View style={styles.linkedNoticeCard}>
            <Text style={styles.linkedNoticeTitle}>
              Prefilled from Quotation: {savedQuoteSnapshot.docRef}
            </Text>
            <Text style={styles.linkedNoticeSub}>
              Edits here update only this PI; your original Quotation remains preserved.
            </Text>
            <View style={styles.switchRow}>
              <Text style={styles.fieldLabel}>Show "Based on Quotation No." on PI PDF</Text>
              <Switch
                value={showLinkedQuoteOnPi}
                onValueChange={(v) => {
                  setShowLinkedQuoteOnPi(v);
                  setSavedPdfUri(null);
                }}
                trackColor={{ false: '#1E293B', true: '#0F766E' }}
                thumbColor={showLinkedQuoteOnPi ? '#2DD4BF' : '#94A3B8'}
              />
            </View>
          </View>
        ) : null}

        {/* Status, Trade Mode & Linked Reference */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>
            {currentDocMeta.fullName} ({docType})
          </Text>

          <Text style={styles.fieldLabel}>Document Status</Text>
          <View style={styles.chipRow}>
            {LIFECYCLE_STATUSES.map((st) => {
              const active = docStatus === st;
              return (
                <TouchableOpacity
                  key={st}
                  onPress={() => {
                    setDocStatus(st);
                    setSavedPdfUri(null);
                  }}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{st}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>Transaction Mode</Text>
          <View style={styles.chipRow}>
            {TRADE_MODES.map((tm) => {
              const active = tradeMode === tm;
              return (
                <TouchableOpacity
                  key={tm}
                  onPress={() => {
                    setTradeMode(tm);
                    const nextDom = tm === 'Domestic / Local';
                    setTaxTreatment(
                      nextDom ? DOMESTIC_TAX_MODES[0] : EXPORT_TAX_MODES[0]
                    );
                    setPoPaymentChoice(
                      nextDom ? PO_DOMESTIC_PAYMENT_OPTIONS[0] : PO_INTL_PAYMENT_OPTIONS[0]
                    );
                    setSavedPdfUri(null);
                  }}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{tm}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.fieldLabel}>Linked Reference (Quotation / Contract / PO No.)</Text>
          <TextInput
            value={linkedRef}
            onChangeText={(txt) => {
              setLinkedRef(txt);
              setSavedPdfUri(null);
            }}
            placeholder="e.g. QT-2026-101"
            placeholderTextColor="#64748B"
            style={styles.input}
          />
        </View>

        {/* Issuing Company & Buyer Details */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>Issuing Company & Buyer Details</Text>

          <Text style={styles.fieldLabel}>Issuing Company Name (Letterhead)</Text>
          <TextInput
            value={commonData.sellerName}
            onChangeText={(t) => updateCommon('sellerName', t)}
            placeholder="e.g. UA EXIM Overseas"
            placeholderTextColor="#64748B"
            style={styles.input}
          />

          <Text style={styles.fieldLabel}>Company Address</Text>
          <TextInput
            value={commonData.sellerAddress}
            onChangeText={(t) => updateCommon('sellerAddress', t)}
            placeholder="Registered address, City, State, Country"
            placeholderTextColor="#64748B"
            style={styles.input}
          />

          <View style={styles.row2}>
            <View style={styles.halfCol}>
              <Text style={styles.fieldLabel}>IEC / GSTIN</Text>
              <TextInput
                value={commonData.sellerRegIds}
                onChangeText={(t) => updateCommon('sellerRegIds', t)}
                placeholder="IEC / GSTIN"
                placeholderTextColor="#64748B"
                style={styles.input}
              />
            </View>
            <View style={styles.halfCol}>
              <Text style={styles.fieldLabel}>Email / Phone</Text>
              <TextInput
                value={commonData.sellerContact}
                onChangeText={(t) => updateCommon('sellerContact', t)}
                placeholder="Email / WhatsApp"
                placeholderTextColor="#64748B"
                style={styles.input}
              />
            </View>
          </View>

          <View style={styles.sectionDivider} />

          <Text style={styles.fieldLabel}>Buyer / Counterparty Company Name</Text>
          <TextInput
            value={commonData.buyerName}
            onChangeText={(t) => updateCommon('buyerName', t)}
            placeholder="Enter Buyer Company Name"
            placeholderTextColor="#64748B"
            style={styles.input}
          />

          <View style={styles.row2}>
            <View style={styles.halfCol}>
              <Text style={styles.fieldLabel}>Contact Person</Text>
              <TextInput
                value={commonData.buyerContactPerson}
                onChangeText={(t) => updateCommon('buyerContactPerson', t)}
                placeholder="Buyer Contact Name"
                placeholderTextColor="#64748B"
                style={styles.input}
              />
            </View>
            <View style={styles.halfCol}>
              <Text style={styles.fieldLabel}>Buyer Email / Phone</Text>
              <TextInput
                value={commonData.buyerContact}
                onChangeText={(t) => updateCommon('buyerContact', t)}
                placeholder="Email / Phone"
                placeholderTextColor="#64748B"
                style={styles.input}
              />
            </View>
          </View>

          <Text style={styles.fieldLabel}>Buyer Address & Country</Text>
          <TextInput
            value={commonData.buyerAddress}
            onChangeText={(t) => updateCommon('buyerAddress', t)}
            placeholder="Buyer full address, City, Country"
            placeholderTextColor="#64748B"
            style={styles.input}
          />

          <Text style={styles.fieldLabel}>Buyer Tax / Registration No. (Optional)</Text>
          <TextInput
            value={commonData.buyerTaxId}
            onChangeText={(t) => updateCommon('buyerTaxId', t)}
            placeholder="VAT / Tax ID / GSTIN"
            placeholderTextColor="#64748B"
            style={styles.input}
          />
        </View>

        {/* Multi-Product Engine + GST & Commercial Calculation */}
        {showCommercialInputs ? (
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardHeading}>
                Products & Line Items ({lineItems.length})
              </Text>
              <TouchableOpacity onPress={addLineItem} style={styles.addProdBtn}>
                <Text style={styles.addProdBtnText}>+ Add Product</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.fieldLabel}>Currency</Text>
            <View style={styles.chipRow}>
              {CURRENCIES.map((cur) => {
                const active = commonData.currency === cur;
                return (
                  <TouchableOpacity
                    key={cur}
                    onPress={() => updateCommon('currency', cur)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{cur}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {calcSummary.computedLines.map((item, idx) => (
              <View key={item.id} style={styles.lineItemCard}>
                <View style={styles.rowBetween}>
                  <Text style={styles.lineItemHeader}>Product #{idx + 1}</Text>
                  <View style={{ flexDirection: 'row', gap: 10 }}>
                    <TouchableOpacity onPress={() => duplicateLineItem(item)}>
                      <Text style={styles.lineActionCopy}>Duplicate</Text>
                    </TouchableOpacity>
                    {lineItems.length > 1 ? (
                      <TouchableOpacity onPress={() => removeLineItem(item.id)}>
                        <Text style={styles.lineActionRemove}>Remove</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>

                <Text style={styles.fieldLabel}>Commodity / Product Name</Text>
                <TextInput
                  value={item.commodity}
                  onChangeText={(t) => updateLineItem(item.id, 'commodity', t)}
                  placeholder="e.g. IR64 Parboiled Rice"
                  placeholderTextColor="#64748B"
                  style={styles.input}
                />

                <Text style={styles.fieldLabel}>Grade / Specifications</Text>
                <TextInput
                  value={item.specs}
                  onChangeText={(t) => updateLineItem(item.id, 'specs', t)}
                  placeholder="e.g. 5% Broken, Sortex Clean, Moisture <14%"
                  placeholderTextColor="#64748B"
                  style={styles.input}
                />

                <View style={styles.row2}>
                  <View style={styles.halfCol}>
                    <Text style={styles.fieldLabel}>HS / HSN Code</Text>
                    <TextInput
                      value={item.hsCode}
                      onChangeText={(t) => updateLineItem(item.id, 'hsCode', t)}
                      placeholder="10063020"
                      placeholderTextColor="#64748B"
                      style={styles.input}
                    />
                  </View>
                  <View style={styles.halfCol}>
                    <Text style={styles.fieldLabel}>Origin</Text>
                    <TextInput
                      value={item.origin}
                      onChangeText={(t) => updateLineItem(item.id, 'origin', t)}
                      placeholder="India"
                      placeholderTextColor="#64748B"
                      style={styles.input}
                    />
                  </View>
                </View>

                <Text style={styles.fieldLabel}>Unit</Text>
                <View style={styles.chipRow}>
                  {UNITS.map((u) => {
                    const active = item.unit === u;
                    return (
                      <TouchableOpacity
                        key={u}
                        onPress={() => updateLineItem(item.id, 'unit', u)}
                        style={[styles.chip, active && styles.chipActive]}
                      >
                        <Text style={[styles.chipText, active && styles.chipTextActive]}>{u}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={styles.row2}>
                  <View style={styles.halfCol}>
                    <Text style={styles.fieldLabel}>Quantity</Text>
                    <TextInput
                      value={item.qty}
                      onChangeText={(t) => updateLineItem(item.id, 'qty', t)}
                      keyboardType="numeric"
                      placeholder="500"
                      placeholderTextColor="#64748B"
                      style={styles.input}
                    />
                  </View>
                  <View style={styles.halfCol}>
                    <Text style={styles.fieldLabel}>Unit Price ({commonData.currency})</Text>
                    <TextInput
                      value={item.unitPrice}
                      onChangeText={(t) => updateLineItem(item.id, 'unitPrice', t)}
                      keyboardType="numeric"
                      placeholder="455"
                      placeholderTextColor="#64748B"
                      style={styles.input}
                    />
                  </View>
                </View>

                <View style={styles.row2}>
                  <View style={styles.halfCol}>
                    <Text style={styles.fieldLabel}>GST Rate (%)</Text>
                    <TextInput
                      value={item.gstRate}
                      onChangeText={(t) => updateLineItem(item.id, 'gstRate', t)}
                      keyboardType="numeric"
                      placeholder="0"
                      placeholderTextColor="#64748B"
                      style={styles.input}
                    />
                  </View>
                  <View style={styles.halfCol}>
                    <Text style={styles.fieldLabel}>Packaging</Text>
                    <TextInput
                      value={item.packaging}
                      onChangeText={(t) => updateLineItem(item.id, 'packaging', t)}
                      placeholder="50 Kg PP Bags"
                      placeholderTextColor="#64748B"
                      style={styles.input}
                    />
                  </View>
                </View>

                <Text style={styles.lineTotalBadge}>
                  Line Total: {formatMoney(item.lineFinalTotal, commonData.currency)}
                </Text>
              </View>
            ))}

            {/* GST & Tax Treatment */}
            <Text style={styles.fieldLabel}>GST / Tax Treatment</Text>
            <View style={styles.chipRow}>
              {(isDomestic ? DOMESTIC_TAX_MODES : EXPORT_TAX_MODES).map((tm) => {
                const active = taxTreatment === tm;
                return (
                  <TouchableOpacity
                    key={tm}
                    onPress={() => {
                      setTaxTreatment(tm);
                      setSavedPdfUri(null);
                    }}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{tm}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {!isDomestic ? (
              <>
                <Text style={styles.fieldLabel}>LUT Reference / Financial Year (Optional)</Text>
                <TextInput
                  value={lutRef}
                  onChangeText={(t) => {
                    setLutRef(t);
                    setSavedPdfUri(null);
                  }}
                  placeholder="e.g. AD220426001234X / FY 2026-27"
                  placeholderTextColor="#64748B"
                  style={styles.input}
                />
              </>
            ) : (
              <>
                <Text style={styles.fieldLabel}>Place of Supply (State)</Text>
                <TextInput
                  value={placeOfSupply}
                  onChangeText={(t) => {
                    setPlaceOfSupply(t);
                    setSavedPdfUri(null);
                  }}
                  placeholder="e.g. Chhattisgarh (22)"
                  placeholderTextColor="#64748B"
                  style={styles.input}
                />
              </>
            )}

            <View style={styles.switchRow}>
              <Text style={styles.fieldLabel}>Show Tax Column in PDF Table</Text>
              <Switch
                value={showDetailedTaxCols}
                onValueChange={(v) => {
                  setShowDetailedTaxCols(v);
                  setSavedPdfUri(null);
                }}
                trackColor={{ false: '#1E293B', true: '#0F766E' }}
                thumbColor={showDetailedTaxCols ? '#2DD4BF' : '#94A3B8'}
              />
            </View>

            {/* Freight, Insurance, Other Charges & Discount */}
            <View style={styles.row2}>
              <View style={styles.halfCol}>
                <Text style={styles.fieldLabel}>Freight ({commonData.currency})</Text>
                <TextInput
                  value={commonData.freight}
                  onChangeText={(t) => updateCommon('freight', t)}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="#64748B"
                  style={styles.input}
                />
              </View>
              <View style={styles.halfCol}>
                <Text style={styles.fieldLabel}>Insurance ({commonData.currency})</Text>
                <TextInput
                  value={commonData.insurance}
                  onChangeText={(t) => updateCommon('insurance', t)}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="#64748B"
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.row2}>
              <View style={styles.halfCol}>
                <Text style={styles.fieldLabel}>Other Charges</Text>
                <TextInput
                  value={commonData.otherCharges}
                  onChangeText={(t) => updateCommon('otherCharges', t)}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="#64748B"
                  style={styles.input}
                />
              </View>
              <View style={styles.halfCol}>
                <Text style={styles.fieldLabel}>Discount</Text>
                <TextInput
                  value={commonData.discount}
                  onChangeText={(t) => updateCommon('discount', t)}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="#64748B"
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.calcBox}>
              <Text style={styles.calcText}>
                Subtotal: {formatMoney(calcSummary.subtotal, commonData.currency)}
              </Text>
              <Text style={styles.calcText}>
                Total Tax: {formatMoney(calcSummary.totalTaxAmount, commonData.currency)}
              </Text>
              <Text style={styles.calcGrand}>
                Grand Total: {formatMoney(calcSummary.grandTotal, commonData.currency)}
              </Text>
            </View>

            {/* PI Advance / Balance Split */}
            {docType === 'PI' ? (
              <View style={styles.piCalcCard}>
                <Text style={styles.fieldLabel}>Advance Payment (%)</Text>
                <TextInput
                  value={commonData.advancePercent}
                  onChangeText={(t) => updateCommon('advancePercent', t)}
                  keyboardType="numeric"
                  placeholder="30"
                  placeholderTextColor="#64748B"
                  style={styles.input}
                />
                <Text style={styles.calcText}>
                  Advance ({calcSummary.advPct}%): {formatMoney(calcSummary.advanceAmount, commonData.currency)}
                </Text>
                <Text style={styles.calcGrand}>
                  Balance ({round2(100 - calcSummary.advPct)}%): {formatMoney(calcSummary.balanceAmount, commonData.currency)}
                </Text>
              </View>
            ) : null}

            {/* Incoterms & Ports */}
            <Text style={styles.fieldLabel}>Incoterms 2020</Text>
            <View style={styles.chipRow}>
              {INCOTERMS_2020.map((inc) => {
                const active = commonData.incoterms === inc;
                return (
                  <TouchableOpacity
                    key={inc}
                    onPress={() => updateCommon('incoterms', inc)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{inc}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.row2}>
              <View style={styles.halfCol}>
                <Text style={styles.fieldLabel}>Loading Port / Origin</Text>
                <TextInput
                  value={commonData.portLoading}
                  onChangeText={(t) => updateCommon('portLoading', t)}
                  placeholder="e.g. JNPT / Vizag"
                  placeholderTextColor="#64748B"
                  style={styles.input}
                />
              </View>
              <View style={styles.halfCol}>
                <Text style={styles.fieldLabel}>Destination Port</Text>
                <TextInput
                  value={commonData.portDischarge}
                  onChangeText={(t) => updateCommon('portDischarge', t)}
                  placeholder="e.g. Jebel Ali / Dakar"
                  placeholderTextColor="#64748B"
                  style={styles.input}
                />
              </View>
            </View>

            <Text style={styles.fieldLabel}>Country of Destination</Text>
            <TextInput
              value={commonData.destinationCountry}
              onChangeText={(t) => updateCommon('destinationCountry', t)}
              placeholder="e.g. UAE / Senegal / Vietnam"
              placeholderTextColor="#64748B"
              style={styles.input}
            />
          </View>
        ) : null}

        {/* PI Beneficiary Bank Details (Explicitly Enabled) */}
        {docType === 'PI' ? (
          <View style={styles.card}>
            <View style={styles.switchRow}>
              <Text style={styles.cardHeading}>Beneficiary Bank Details</Text>
              <Switch
                value={includeBankDetails}
                onValueChange={(v) => {
                  setIncludeBankDetails(v);
                  setSavedPdfUri(null);
                }}
                trackColor={{ false: '#1E293B', true: '#0F766E' }}
                thumbColor={includeBankDetails ? '#2DD4BF' : '#94A3B8'}
              />
            </View>

            {includeBankDetails ? (
              <>
                <Text style={styles.fieldLabel}>Bank Name</Text>
                <TextInput
                  value={bankInfo.bankName}
                  onChangeText={(t) => {
                    setBankInfo((p) => ({ ...p, bankName: t }));
                    setSavedPdfUri(null);
                  }}
                  placeholder="e.g. Union Bank of India"
                  placeholderTextColor="#64748B"
                  style={styles.input}
                />
                <Text style={styles.fieldLabel}>Account Holder Name</Text>
                <TextInput
                  value={bankInfo.accountHolder}
                  onChangeText={(t) => {
                    setBankInfo((p) => ({ ...p, accountHolder: t }));
                    setSavedPdfUri(null);
                  }}
                  placeholder="UA EXIM Overseas"
                  placeholderTextColor="#64748B"
                  style={styles.input}
                />
                <View style={styles.row2}>
                  <View style={styles.halfCol}>
                    <Text style={styles.fieldLabel}>Account No. / IBAN</Text>
                    <TextInput
                      value={bankInfo.accountNumber}
                      onChangeText={(t) => {
                        setBankInfo((p) => ({ ...p, accountNumber: t }));
                        setSavedPdfUri(null);
                      }}
                      placeholder="Account Number"
                      placeholderTextColor="#64748B"
                      style={styles.input}
                    />
                  </View>
                  <View style={styles.halfCol}>
                    <Text style={styles.fieldLabel}>SWIFT / BIC</Text>
                    <TextInput
                      value={bankInfo.swiftBic}
                      onChangeText={(t) => {
                        setBankInfo((p) => ({ ...p, swiftBic: t }));
                        setSavedPdfUri(null);
                      }}
                      placeholder="SWIFT Code"
                      placeholderTextColor="#64748B"
                      style={styles.input}
                    />
                  </View>
                </View>
                <Text style={styles.fieldLabel}>IFSC / Branch & Payment Instructions</Text>
                <TextInput
                  value={bankInfo.ifscBranch}
                  onChangeText={(t) => {
                    setBankInfo((p) => ({ ...p, ifscBranch: t }));
                    setSavedPdfUri(null);
                  }}
                  placeholder="IFSC Code & Branch Name"
                  placeholderTextColor="#64748B"
                  style={styles.input}
                />
              </>
            ) : (
              <Text style={styles.subCaption}>
                Toggle ON to include Beneficiary Bank Details on the PI PDF.
              </Text>
            )}
          </View>
        ) : null}

        {/* PO Clickable Terms Selector */}
        {docType === 'PO' ? (
          <View style={styles.card}>
            <Text style={styles.cardHeading}>
              PO Terms ({isDomestic ? 'Domestic / LR' : 'International / LC & Incoterms 2020'})
            </Text>

            <Text style={styles.fieldLabel}>Select Payment Terms</Text>
            <View style={styles.chipRow}>
              {(isDomestic ? PO_DOMESTIC_PAYMENT_OPTIONS : PO_INTL_PAYMENT_OPTIONS).map((opt) => {
                const active = poPaymentChoice === opt;
                return (
                  <TouchableOpacity
                    key={opt}
                    onPress={() => {
                      setPoPaymentChoice(opt);
                      setSavedPdfUri(null);
                    }}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {isDomestic ? (
              <>
                <Text style={styles.fieldLabel}>Select Domestic Dispatch / LR Terms</Text>
                <View style={styles.chipRow}>
                  {PO_DOMESTIC_DELIVERY_OPTIONS.map((opt) => {
                    const active = poDeliveryChoice === opt;
                    return (
                      <TouchableOpacity
                        key={opt}
                        onPress={() => {
                          setPoDeliveryChoice(opt);
                          setSavedPdfUri(null);
                        }}
                        style={[styles.chip, active && styles.chipActive]}
                      >
                        <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            ) : null}
          </View>
        ) : null}

        {/* Document-Specific Fields */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>{docType} Details & Terms</Text>
          {specificFieldDefs.map((f) => (
            <View key={f.key} style={styles.fieldBlock}>
              <Text style={styles.fieldLabel}>{f.label}</Text>
              <TextInput
                value={currentSpecific[f.key] || ''}
                onChangeText={(txt) => updateSpecific(f.key, txt)}
                placeholder={f.placeholder}
                placeholderTextColor="#64748B"
                style={styles.input}
              />
            </View>
          ))}
        </View>

        {/* Signatory & PDF Branding Controls */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>Signatory & PDF Branding</Text>
          <View style={styles.row2}>
            <View style={styles.halfCol}>
              <Text style={styles.fieldLabel}>Authorized Signatory</Text>
              <TextInput
                value={commonData.signatoryName}
                onChangeText={(t) => updateCommon('signatoryName', t)}
                placeholder="Signatory Name"
                placeholderTextColor="#64748B"
                style={styles.input}
              />
            </View>
            <View style={styles.halfCol}>
              <Text style={styles.fieldLabel}>Designation</Text>
              <TextInput
                value={commonData.signatoryDesignation}
                onChangeText={(t) => updateCommon('signatoryDesignation', t)}
                placeholder="Export Manager"
                placeholderTextColor="#64748B"
                style={styles.input}
              />
            </View>
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.fieldLabel}>Include "Generated via DocForge – Trade SETUU" Footer</Text>
            <Switch
              value={showSetuuFooter}
              onValueChange={(v) => {
                setShowSetuuFooter(v);
                setSavedPdfUri(null);
              }}
              trackColor={{ false: '#1E293B', true: '#0F766E' }}
              thumbColor={showSetuuFooter ? '#2DD4BF' : '#94A3B8'}
            />
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.fieldLabel}>Attach Verification / Certificate Ref ID</Text>
            <Switch
              value={verifiedAuthEnabled}
              onValueChange={(v) => {
                setVerifiedAuthEnabled(v);
                setSavedPdfUri(null);
              }}
              trackColor={{ false: '#1E293B', true: '#0F766E' }}
              thumbColor={verifiedAuthEnabled ? '#2DD4BF' : '#94A3B8'}
            />
          </View>

          {verifiedAuthEnabled ? (
            <>
              <Text style={styles.fieldLabel}>Verification / Certificate ID</Text>
              <TextInput
                value={verificationRef}
                onChangeText={(t) => {
                  setVerificationRef(t);
                  setSavedPdfUri(null);
                }}
                placeholder="Enter certificate / verification ID"
                placeholderTextColor="#64748B"
                style={styles.input}
              />
            </>
          ) : null}
        </View>

        {/* Convert / Carry Data To */}
        <View style={styles.card}>
          <Text style={styles.cardHeading}>Convert / Carry Data To</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {['PI', 'SALES_CONTRACT', 'PO', 'PPL', 'INSP_REQ', 'SI', 'CI', 'PL', 'SCO', 'FCO'].map(
              (target) =>
                target !== docType ? (
                  <TouchableOpacity
                    key={target}
                    onPress={() => handleConvertToDoc(target)}
                    style={styles.convertPill}
                  >
                    <Text style={styles.convertPillText}>→ {target}</Text>
                  </TouchableOpacity>
                ) : null
            )}
          </ScrollView>
        </View>

        {/* Bottom Action Buttons */}
        <View style={styles.btnRow}>
          <TouchableOpacity onPress={handleBuildDraft} style={styles.buildBtn}>
            <Text style={styles.buildBtnText}>Preview Draft</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleShare} disabled={isBusy} style={styles.shareBtn}>
            <Text style={styles.shareBtnText}>Share PDF</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handlePrint} disabled={isBusy} style={styles.printBtn}>
            <Text style={styles.printBtnText}>Print / PDF</Text>
          </TouchableOpacity>
        </View>

        {savedPdfName ? <Text style={styles.savedNote}>PDF Ready: {savedPdfName}</Text> : null}

        {previewText ? (
          <View style={styles.previewCard}>
            <Text style={styles.previewTitle}>{currentDocMeta.fullName} Preview</Text>
            <Text style={styles.previewBody}>{previewText}</Text>
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#050811' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    backgroundColor: '#050811',
  },
  backBtn: { paddingVertical: 4, paddingRight: 8 },
  backText: { color: '#2DD4BF', fontSize: 13.5, fontWeight: '700' },
  backPlaceholder: { width: 48 },
  headerTitle: { color: '#F8FAFC', fontSize: 17, fontWeight: '800' },
  headerBadge: {
    color: '#F3D27A',
    fontSize: 11.5,
    fontWeight: '900',
    backgroundColor: 'rgba(243, 210, 122, 0.14)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  scrollContent: { padding: 14, paddingBottom: 40 },
  subCaption: { color: '#94A3B8', fontSize: 12, marginBottom: 10 },
  tabsRow: { paddingBottom: 12 },
  docTab: {
    backgroundColor: '#0B1120',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 8,
    marginRight: 8,
    maxWidth: 145,
  },
  docTabActive: { backgroundColor: 'rgba(45, 212, 191, 0.15)', borderColor: '#2DD4BF' },
  docTabCode: { color: '#F8FAFC', fontSize: 12.5, fontWeight: '900' },
  docTabCodeActive: { color: '#2DD4BF' },
  docTabSub: { color: '#64748B', fontSize: 10, marginTop: 1 },
  docTabSubActive: { color: '#CBD5E1' },
  priorityCard: {
    backgroundColor: 'rgba(45, 212, 191, 0.1)',
    borderWidth: 1,
    borderColor: '#2DD4BF',
    borderRadius: 14,
    padding: 13,
    marginBottom: 12,
  },
  priorityTitle: { color: '#2DD4BF', fontSize: 14, fontWeight: '900', marginBottom: 4 },
  prioritySub: { color: '#CBD5E1', fontSize: 12, lineHeight: 17, marginBottom: 10 },
  priorityCtaBtn: {
    backgroundColor: '#2DD4BF',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  priorityCtaTxt: { color: '#050811', fontSize: 13, fontWeight: '900' },
  linkedNoticeCard: {
    backgroundColor: 'rgba(243, 210, 122, 0.1)',
    borderWidth: 1,
    borderColor: '#F3D27A',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
  },
  linkedNoticeTitle: { color: '#F3D27A', fontSize: 13, fontWeight: '900' },
  linkedNoticeSub: { color: '#CBD5E1', fontSize: 11.5, marginTop: 3 },
  card: {
    backgroundColor: '#0B1120',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  cardHeading: { color: '#F3D27A', fontSize: 14.5, fontWeight: '800', marginBottom: 8 },
  sectionDivider: {
    height: 1,
    backgroundColor: '#1E293B',
    marginVertical: 10,
  },
  addProdBtn: {
    backgroundColor: 'rgba(45, 212, 191, 0.16)',
    borderWidth: 1,
    borderColor: '#2DD4BF',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  addProdBtnText: { color: '#2DD4BF', fontSize: 12, fontWeight: '900' },
  lineItemCard: {
    backgroundColor: '#050811',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 12,
    padding: 11,
    marginBottom: 10,
  },
  lineItemHeader: { color: '#2DD4BF', fontSize: 12.5, fontWeight: '900' },
  lineActionCopy: { color: '#F3D27A', fontSize: 11.5, fontWeight: '800' },
  lineActionRemove: { color: '#F87171', fontSize: 11.5, fontWeight: '800' },
  lineTotalBadge: {
    color: '#2DD4BF',
    fontSize: 12.5,
    fontWeight: '900',
    textAlign: 'right',
    marginTop: 4,
  },
  fieldBlock: { marginBottom: 10 },
  fieldLabel: { color: '#CBD5E1', fontSize: 12, fontWeight: '700', marginBottom: 5, marginTop: 4 },
  input: {
    backgroundColor: '#050811',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 9,
    color: '#F8FAFC',
    fontSize: 13,
    marginBottom: 6,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  chip: {
    backgroundColor: '#050811',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 6,
    marginBottom: 6,
  },
  chipActive: { backgroundColor: 'rgba(45, 212, 191, 0.16)', borderColor: '#2DD4BF' },
  chipText: { color: '#94A3B8', fontSize: 11.5, fontWeight: '700' },
  chipTextActive: { color: '#2DD4BF' },
  row2: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  halfCol: { flex: 1 },
  calcBox: {
    backgroundColor: '#050811',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 10,
    padding: 10,
    marginTop: 4,
    marginBottom: 8,
  },
  piCalcCard: {
    backgroundColor: '#050811',
    borderWidth: 1,
    borderColor: '#0F766E',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
  },
  calcText: { color: '#CBD5E1', fontSize: 12, fontWeight: '700', marginTop: 2 },
  calcGrand: { color: '#2DD4BF', fontSize: 13.5, fontWeight: '900', marginTop: 4 },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 6,
  },
  convertPill: {
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginRight: 8,
  },
  convertPillText: { color: '#F3D27A', fontSize: 11.5, fontWeight: '800' },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  buildBtn: {
    flex: 1.2,
    backgroundColor: '#2DD4BF',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buildBtnText: { color: '#050811', fontSize: 13, fontWeight: '900' },
  shareBtn: {
    flex: 1,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#F3D27A',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  shareBtnText: { color: '#F3D27A', fontSize: 13, fontWeight: '800' },
  printBtn: {
    flex: 1,
    backgroundColor: '#134E4A',
    borderWidth: 1,
    borderColor: '#2DD4BF',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  printBtnText: { color: '#2DD4BF', fontSize: 13, fontWeight: '800' },
  savedNote: { color: '#2DD4BF', fontSize: 11.5, fontWeight: '700', marginTop: 10 },
  previewCard: {
    marginTop: 14,
    backgroundColor: '#0B1120',
    borderWidth: 1,
    borderColor: 'rgba(45, 212, 191, 0.35)',
    borderRadius: 14,
    padding: 14,
  },
  previewTitle: { color: '#2DD4BF', fontSize: 13.5, fontWeight: '800', marginBottom: 8 },
  previewBody: { color: '#E2E8F0', fontSize: 12, lineHeight: 18.5 },
});
