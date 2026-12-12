/**
 * Trade SETUU — Wallet, Rewards & Platform Credits Service (v2.0)
 * File: src/src/features/wallet/services/walletService.js
 *
 * Handles:
 * - Idempotent First Login Surprise Box claim & validity/expiry calculation
 * - Append-only ledger & derived balance calculation (separate from Escrow)
 * - Completed logistics order usage fee (₹25/MT default in IN) with duplicate protection
 * - Beta payment gateway lock check (SANDBOX allowed; real payments locked)
 */

import {
  DEFAULT_GATEWAY_CONFIG,
  PAYMENT_GATEWAY_MODES,
  resolveRegionConfig,
} from '../config/walletConfig';

export function buildWelcomeRewardOffer({
  countryCode = 'IN',
  businessCategory = 'Exporter',
  isStrategicPartner = false,
  customPartnerAmount = null,
}) {
  const reg = resolveRegionConfig(countryCode);
  const cat = String(businessCategory || '').trim();

  if (isStrategicPartner && reg.partnerIncentive.roles.includes(cat)) {
    const amt =
      typeof customPartnerAmount === 'number' && customPartnerAmount > 0
        ? customPartnerAmount
        : reg.partnerIncentive.proposedAmount;
    return {
      eligible: true,
      rewardType: 'Partner Incentive',
      amount: amt,
      currency: reg.currency,
      symbol: reg.symbol,
      validityDays: 60,
      requiresApproval: true,
      isCash: false,
    };
  }

  if (reg.logisticsProvider.roles.includes(cat)) {
    return {
      eligible: true,
      rewardType: 'Logistics Welcome Reward',
      amount: reg.logisticsProvider.amount,
      currency: reg.currency,
      symbol: reg.symbol,
      validityDays: reg.logisticsProvider.validityDays,
      requiresApproval: false,
      isCash: false,
    };
  }

  return {
    eligible: true,
    rewardType: 'General Business Welcome Reward',
    amount: reg.generalBusiness.amount,
    currency: reg.currency,
    symbol: reg.symbol,
    validityDays: reg.generalBusiness.validityDays,
    requiresApproval: false,
    isCash: false,
  };
}

export function claimWelcomeRewardIdempotent({
  state,
  idempotencyKey,
  countryCode = 'IN',
  businessCategory = 'Exporter',
  nowMs = Date.now(),
}) {
  const current = state || {
    claimedKeys: [],
    welcomeClaimed: false,
    ledger: [],
  };

  const key = idempotencyKey || `welcome_${countryCode}_${businessCategory}`;
  if (current.welcomeClaimed || (Array.isArray(current.claimedKeys) && current.claimedKeys.includes(key))) {
    return {
      alreadyClaimed: true,
      nextState: current,
    };
  }

  const offer = buildWelcomeRewardOffer({ countryCode, businessCategory });
  const claimedAtIso = new Date(nowMs).toISOString();
  const expiresAtIso = new Date(nowMs + offer.validityDays * 24 * 60 * 60 * 1000).toISOString();

  const entry = {
    id: `tx_${nowMs}_${Math.random().toString(36).slice(2, 7)}`,
    idempotencyKey: key,
    type: 'Welcome Reward Claimed',
    category: 'rewards',
    direction: 'credit',
    amount: offer.amount,
    currency: offer.currency,
    sourceModule: 'wallet_surprise_box',
    relatedRefId: key,
    status: 'Successful',
    environment: 'BETA',
    isCash: false,
    claimedAt: claimedAtIso,
    expiresAt: expiresAtIso,
    description: `${offer.rewardType} (${offer.currency} ${offer.amount})`,
  };

  return {
    alreadyClaimed: false,
    claimedEntry: entry,
    nextState: {
      ...current,
      welcomeClaimed: true,
      claimedKeys: [...(current.claimedKeys || []), key],
      ledger: [entry, ...(current.ledger || [])],
    },
  };
}

export function recordCompletedLogisticsOrderCharge({
  state,
  orderId,
  completionEventId,
  completedMt,
  orderStatus = 'Completed',
  countryCode = 'IN',
  nowMs = Date.now(),
}) {
  const current = state || {
    processedEvents: [],
    ledger: [],
  };

  // Commercial rule: charge ONLY after order is marked Completed
  if (String(orderStatus || '').toLowerCase() !== 'completed') {
    return {
      charged: false,
      reason: 'Order is not Completed yet. No fee deducted.',
      nextState: current,
    };
  }

  const qtyMt = Number(completedMt || 0);
  if (!orderId || !completionEventId || Number.isNaN(qtyMt) || qtyMt <= 0) {
    return {
      charged: false,
      reason: 'Invalid order/completion reference or billable MT.',
      nextState: current,
    };
  }

  const eventKey = `${orderId}::${completionEventId}`;
  if (Array.isArray(current.processedEvents) && current.processedEvents.includes(eventKey)) {
    return {
      charged: false,
      duplicateBlocked: true,
      reason: 'Duplicate completion event blocked by idempotency check.',
      nextState: current,
    };
  }

  const reg = resolveRegionConfig(countryCode);
  const ratePerMt = reg.logisticsProvider.ratePerCompletedMt || 25;
  const feeAmount = Number((qtyMt * ratePerMt).toFixed(2));

  const balances = deriveWalletBalances(current.ledger || [], nowMs);
  const availablePromo = balances.promotionalCreditsByCurrency[reg.currency] || 0;

  const entry = {
    id: `tx_${nowMs}_${Math.random().toString(36).slice(2, 7)}`,
    idempotencyKey: eventKey,
    type: 'Logistics Usage Fee',
    category: 'logistics',
    direction: 'debit',
    amount: feeAmount,
    currency: reg.currency,
    sourceModule: 'logistics_completed_order',
    relatedRefId: orderId,
    status: availablePromo >= feeAmount ? 'Successful' : 'Pending Credits',
    environment: 'BETA',
    isCash: false,
    createdAt: new Date(nowMs).toISOString(),
    description: `Completed ${qtyMt} MT @ ${reg.symbol}${ratePerMt}/MT (Order ${orderId})`,
  };

  return {
    charged: true,
    feeAmount,
    currency: reg.currency,
    entry,
    nextState: {
      ...current,
      processedEvents: [...(current.processedEvents || []), eventKey],
      ledger: [entry, ...(current.ledger || [])],
    },
  };
}

export function deriveWalletBalances(ledger = [], nowMs = Date.now()) {
  const promotionalCreditsByCurrency = { INR: 0, USD: 0 };
  let totalCreditsUsed = 0;
  let totalLogisticsCharges = 0;
  let totalAdvertisingCharges = 0;

  (Array.isArray(ledger) ? ledger : []).forEach((tx) => {
    if (!tx) return;
    const curr = tx.currency || 'INR';
    if (promotionalCreditsByCurrency[curr] === undefined) {
      promotionalCreditsByCurrency[curr] = 0;
    }

    const amt = Number(tx.amount || 0);
    const isExpired = tx.expiresAt ? Date.parse(tx.expiresAt) <= nowMs : false;

    if (tx.direction === 'credit' && tx.status === 'Successful' && !isExpired) {
      promotionalCreditsByCurrency[curr] += amt;
    } else if (tx.direction === 'debit' && tx.status === 'Successful') {
      promotionalCreditsByCurrency[curr] = Math.max(0, promotionalCreditsByCurrency[curr] - amt);
      totalCreditsUsed += amt;
      if (tx.category === 'logistics') totalLogisticsCharges += amt;
      if (tx.category === 'advertising') totalAdvertisingCharges += amt;
    }
  });

  return {
    promotionalCreditsByCurrency,
    totalCreditsUsed,
    totalLogisticsCharges,
    totalAdvertisingCharges,
    escrowCombined: false,
  };
}

export function checkPaymentGatewayLock(gatewayConfig = DEFAULT_GATEWAY_CONFIG) {
  const cfg = { ...DEFAULT_GATEWAY_CONFIG, ...(gatewayConfig || {}) };
  const isProductionActive =
    cfg.mode === PAYMENT_GATEWAY_MODES.PRODUCTION &&
    cfg.productionUnlockedByAdmin === true &&
    cfg.realPaymentsEnabledInBeta === false;

  return {
    realPaymentsLocked: !isProductionActive,
    sandboxAvailable: cfg.mode === PAYMENT_GATEWAY_MODES.SANDBOX,
    mode: cfg.mode,
    noticeEn: cfg.betaLockedNoticeEn,
    noticeHi: cfg.betaLockedNoticeHi,
  };
}
