'use strict';

// Swiss MWST / VAT calculation engine (ESTV 2025-2026 statutory rates, effective since 1 Jan 2024).
// All amounts in CHF with Rappen (0.01 CHF) precision.
const VAT_RATES = Object.freeze([8.1, 2.6, 3.8]);
const THRESHOLD_STANDARD = 100000;
const THRESHOLD_NONPROFIT = 250000;
const APPROACHING_RATIO = 0.80;

function roundCents(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.round((n + Math.sign(n) * Number.EPSILON) * 100) / 100;
}

function clampNumber(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

function normalizeRate(rate) {
  const n = Number(rate);
  for (const valid of VAT_RATES) {
    if (Math.abs(n - valid) < 0.001) return valid;
  }
  return 8.1;
}

function normalizeConfig(input = {}) {
  const mode = input.mode === 'netToGross' ? 'netToGross' : 'grossToNet';
  const rate = normalizeRate(input.rate);
  const amount = roundCents(clampNumber(input.amount, 0, 100000000, 108.10));
  const turnover = Math.round(clampNumber(input.turnover, 0, 10000000, 72000));
  const entityType = input.entityType === 'nonprofit' ? 'nonprofit' : 'standard';
  return { mode, rate, amount, turnover, entityType };
}

function computeVatSplit(config = {}) {
  const cfg = normalizeConfig(config);
  const factor = 1 + cfg.rate / 100;
  let net = 0;
  let vat = 0;
  let gross = 0;

  if (cfg.mode === 'grossToNet') {
    gross = cfg.amount;
    net = roundCents(gross / factor);
    vat = roundCents(gross - net);
  } else {
    net = cfg.amount;
    vat = roundCents(net * (cfg.rate / 100));
    gross = roundCents(net + vat);
  }

  const primaryOutput = cfg.mode === 'grossToNet' ? net : gross;
  const vatSharePct = gross > 0 ? Math.round((vat / gross) * 1000) / 10 : 0;
  const netSharePct = gross > 0 ? Math.round((100 - vatSharePct) * 10) / 10 : 100;

  return {
    config: cfg,
    mode: cfg.mode,
    rate: cfg.rate,
    net,
    vat,
    gross,
    primaryOutput,
    vatSharePct,
    netSharePct
  };
}

function computeThresholdStatus(config = {}) {
  const cfg = normalizeConfig(config);
  const threshold = cfg.entityType === 'nonprofit' ? THRESHOLD_NONPROFIT : THRESHOLD_STANDARD;
  const turnover = cfg.turnover;
  const ratio = threshold > 0 ? turnover / threshold : 0;
  const pct = Math.round(ratio * 1000) / 10;
  const remaining = Math.max(0, Math.round(threshold - turnover));
  const overBy = Math.max(0, Math.round(turnover - threshold));

  let status = 'exempt';
  if (turnover >= threshold) status = 'mandatory';
  else if (ratio >= APPROACHING_RATIO) status = 'approaching';

  return {
    entityType: cfg.entityType,
    threshold,
    turnover,
    ratio,
    pct,
    remaining,
    overBy,
    status
  };
}

if (typeof module !== 'undefined') {
  module.exports = {
    VAT_RATES,
    THRESHOLD_STANDARD,
    THRESHOLD_NONPROFIT,
    APPROACHING_RATIO,
    roundCents,
    normalizeConfig,
    computeVatSplit,
    computeThresholdStatus
  };
}
