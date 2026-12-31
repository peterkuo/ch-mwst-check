'use strict';

// Single-engine Swiss MWST / VAT wrapper backed by calculator-kit (calc-kit.js + calc-descriptor.js).
// Source of truth: tools/calculator-kit/descriptor.json & docs/LAW-SPEC.md (ESTV 2024-2026 statutory rates).
const _chMwstCK = (typeof module === 'object' && module.exports)
  ? require('./calc-kit.js')
  : globalThis.CalculatorKit;
const _chMwstDESC = (typeof module === 'object' && module.exports)
  ? require('./calc-descriptor.js')
  : globalThis.CalculatorDescriptor;

if (!_chMwstCK || !_chMwstDESC) {
  throw new Error('ch-mwst-check: calc-kit.js and calc-descriptor.js must be loaded before calc.js');
}

const _chMwstEngine = _chMwstCK.createCalculatorEngine(_chMwstDESC);

const LAW_META = Object.freeze({
  region: 'CH',
  taxYear: 2026,
  effectiveFrom: '2024-01-01',
  effectiveTo: '2026-12-31',
  reviewDue: '2027-01-15',
  authority: 'ESTV (Eidgenössische Steuerverwaltung)',
  officialUrl: 'https://www.estv.admin.ch/estv/de/home/mehrwertsteuer/mwst-steuersaetze.html',
  currency: 'CHF',
  timeZone: 'Europe/Zurich'
});

const STORAGE_KEYS = Object.freeze({
  stateV1: 'ch-mwst-check.state.v1',
  stateV2: 'ch-mwst-check.state.v2',
  language: 'ch-mwst-check.language'
});

const VAT_RATES = Object.freeze([8.1, 2.6, 3.8]);
const THRESHOLD_STANDARD = Number(_chMwstDESC.params.ch2026.thresholds.standard.limit);
const THRESHOLD_NONPROFIT = Number(_chMwstDESC.params.ch2026.thresholds.nonprofit.limit);
const APPROACHING_RATIO = 0.80;
const DEFAULT_EVAL_DATE = '2026-06-01';

function roundCents(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Number(_chMwstCK.roundMajorNumberToMinorBigInt(n, 2, 'HALF_UP')) / 100;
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

function _toEngineInput(cfg) {
  const amountMinor = _chMwstCK.roundMajorNumberToMinorBigInt(cfg.amount, 2, 'HALF_UP');
  return {
    mode: cfg.mode,
    rate: cfg.rate.toFixed(1),
    amount: _chMwstCK.formatMinorToDecimalString(amountMinor, 2, '.'),
    turnover: String(cfg.turnover),
    entityType: cfg.entityType
  };
}

function evaluate(input, options) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { ok: false, reason: 'invalid-input', errorField: null };
  }
  const evalDate = (options && Object.prototype.hasOwnProperty.call(options, 'evaluationDate') && options.evaluationDate !== undefined)
    ? options.evaluationDate
    : DEFAULT_EVAL_DATE;
  const res = _chMwstEngine.evaluate(input, { evaluationDate: evalDate });
  if (!res || !res.actionsAllowed) {
    return {
      ok: false,
      reason: res?.reason || 'validation-error',
      errorField: res?.errorField || null
    };
  }
  const out = {
    ok: true,
    ruleSetId: res.snapshot.ruleSetId,
    evaluationDate: res.snapshot.evaluationDate
  };
  for (const [k, v] of Object.entries(res.snapshot.outputs || {})) {
    out[k] = typeof v === 'bigint' ? v.toString() : v;
  }
  return out;
}

function _evalNormalized(config = {}) {
  const cfg = normalizeConfig(config);
  const res = evaluate(_toEngineInput(cfg));
  if (!res.ok) {
    throw new Error('ch-mwst-check engine rejected normalized config: ' + res.reason);
  }
  return { cfg, res };
}

function computeVatSplit(config = {}) {
  const { cfg, res } = _evalNormalized(config);
  const net = Number(BigInt(res.netMinor)) / 100;
  const vat = Number(BigInt(res.vatMinor)) / 100;
  const gross = Number(BigInt(res.grossMinor)) / 100;
  const primaryOutput = Number(BigInt(res.primaryOutputMinor)) / 100;
  const vatSharePct = Number(BigInt(res.vatSharePctTenths)) / 10;
  const netSharePct = Number(BigInt(res.netSharePctTenths)) / 10;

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
  const { cfg, res } = _evalNormalized(config);
  const threshold = Number(BigInt(res.threshold));
  const turnover = Number(BigInt(res.turnover));
  const ratio = threshold > 0 ? turnover / threshold : 0;
  const pct = Number(BigInt(res.thresholdPctTenths)) / 10;
  const remaining = Number(BigInt(res.remaining));
  const overBy = Number(BigInt(res.overBy));
  const status = res.thresholdStatus;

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

function getReviewNotice(now = new Date()) {
  return _chMwstCK.checkLawReviewDue(LAW_META, now);
}

function transformV1ToV2(raw) {
  const cfg = normalizeConfig(raw && typeof raw === 'object' ? raw : {});
  return { schemaVersion: 2, ...cfg };
}

function projectV2ToV1(v2) {
  if (!isValidStateV2(v2)) return { lossless: false, v1State: null };
  return {
    lossless: true,
    v1State: {
      schemaVersion: 1,
      mode: v2.mode,
      rate: v2.rate,
      amount: v2.amount,
      turnover: v2.turnover,
      entityType: v2.entityType
    }
  };
}

function isValidStateV2(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  if (raw.schemaVersion !== 2) return false;
  if (raw.mode !== 'grossToNet' && raw.mode !== 'netToGross') return false;
  if (raw.entityType !== 'standard' && raw.entityType !== 'nonprofit') return false;
  if (typeof raw.rate !== 'number' || !VAT_RATES.some(r => Math.abs(raw.rate - r) < 0.001)) return false;
  if (typeof raw.amount !== 'number' || !Number.isFinite(raw.amount) || raw.amount < 0 || raw.amount > 100000000) return false;
  if (typeof raw.turnover !== 'number' || !Number.isInteger(raw.turnover) || raw.turnover < 0 || raw.turnover > 10000000) return false;
  return evaluate(_toEngineInput(raw)).ok === true;
}

function migrateLegacyStorage(storage) {
  if (!storage || typeof storage.getItem !== 'function') {
    return { status: 'no-storage', state: null, migrated: false };
  }
  let existingV2Raw;
  try { existingV2Raw = storage.getItem(STORAGE_KEYS.stateV2); } catch { return { status: 'storage-read-error', state: null, migrated: false }; }
  if (existingV2Raw !== null) {
    let parsedV2;
    try { parsedV2 = JSON.parse(existingV2Raw); } catch { return { status: 'corrupt-v2-preserved', state: null, migrated: false }; }
    if (typeof parsedV2?.schemaVersion === 'number' && parsedV2.schemaVersion > 2) {
      return { status: 'unsupported-future-schema-preserved', state: null, migrated: false };
    }
    if (isValidStateV2(parsedV2)) {
      return { status: 'already-v2', state: parsedV2, migrated: false };
    }
    return { status: 'invalid-v2-preserved', state: null, migrated: false };
  }

  let rawV1;
  try { rawV1 = storage.getItem(STORAGE_KEYS.stateV1); } catch { return { status: 'storage-read-error', state: null, migrated: false }; }
  if (rawV1 === null) return { status: 'empty', state: null, migrated: false };

  let parsedV1;
  try { parsedV1 = JSON.parse(rawV1); } catch { return { status: 'invalid-v1-preserved', state: null, migrated: false }; }
  if (!parsedV1 || typeof parsedV1 !== 'object' || Array.isArray(parsedV1)) {
    return { status: 'invalid-v1-preserved', state: null, migrated: false };
  }

  const candidate = transformV1ToV2(parsedV1);
  if (!isValidStateV2(candidate)) return { status: 'validation-failed-preserved', state: null, migrated: false };

  const serialized = JSON.stringify(candidate);
  try {
    storage.setItem(STORAGE_KEYS.stateV2, serialized);
    const back = storage.getItem(STORAGE_KEYS.stateV2);
    if (back !== serialized) return { status: 'readback-mismatch-preserved', state: null, migrated: false };
    return { status: 'migrated', state: candidate, migrated: true };
  } catch {
    return { status: 'storage-write-error-preserved', state: null, migrated: false };
  }
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    STORAGE_KEYS,
    VAT_RATES,
    THRESHOLD_STANDARD,
    THRESHOLD_NONPROFIT,
    APPROACHING_RATIO,
    DEFAULT_EVAL_DATE,
    roundCents,
    normalizeConfig,
    evaluate,
    computeVatSplit,
    computeThresholdStatus,
    getReviewNotice,
    transformV1ToV2,
    projectV2ToV1,
    isValidStateV2,
    migrateLegacyStorage
  };
}
