'use strict';

const el = id => document.getElementById(id);
const storageKey = 'ch-mwst-check.language';
const stateKey = 'ch-mwst-check.state.v1';
const stateV2Key = 'ch-mwst-check.state.v2';
const storageAdapter = {
  getItem: k => { try { return localStorage.getItem(k); } catch { return null; } },
  setItem: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
  removeItem: k => { try { localStorage.removeItem(k); } catch {} }
};
const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const undoBtn = el('undoBtn');

const DEFAULT_STATE = Object.freeze({
  schemaVersion: 1,
  mode: 'grossToNet',
  rate: 8.1,
  amount: 108.10,
  turnover: 72000,
  entityType: 'standard'
});

let state = loadState();
let lastUndoSnapshot = null;
let toastTimer = 0;

function showToast(message, options = {}) {
  if (!toast || !toastText) return;
  const durationMs = options.durationMs ?? 1800;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (options.canUndo && undoBtn) {
    undoBtn.hidden = false;
    toast.classList.add('has-action');
  } else if (undoBtn) {
    undoBtn.hidden = true;
    toast.classList.remove('has-action');
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show', 'has-action');
    if (undoBtn) undoBtn.hidden = true;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }, durationMs);
}

function loadState() {
  try {
    const mig = migrateLegacyStorage(storageAdapter);
    if (mig && mig.state) return normalizeConfig(mig.state);
    const raw = localStorage.getItem(stateKey);
    if (!raw) return normalizeConfig(DEFAULT_STATE);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return normalizeConfig(DEFAULT_STATE);
    return normalizeConfig(parsed);
  } catch {
    return normalizeConfig(DEFAULT_STATE);
  }
}

function saveState() {
  try {
    const v2 = transformV1ToV2(state);
    localStorage.setItem(stateV2Key, JSON.stringify(v2));
    const proj = projectV2ToV1(v2);
    if (proj && proj.lossless) {
      localStorage.setItem(stateKey, JSON.stringify(proj.v1State));
    }
  } catch {
    // Ignore storage quota or private mode restrictions cleanly.
  }
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function formatChf(amount, decimals = 2) {
  const num = Number(amount) || 0;
  const fixed = num.toFixed(decimals);
  const [intPart, decPart] = fixed.split('.');
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, "'");
  return 'CHF ' + (decimals > 0 ? grouped + '.' + decPart : grouped);
}

function formatChfShort(amount) {
  const k = Math.round(amount / 1000);
  return 'CHF ' + k + 'k';
}

function translate() {
  const code = currentLang();
  const t = messages[code];
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  el('appTitle').textContent = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'ch-mwst-check', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  render();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[currentLang()];
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const summary = url ? `${title} — ${url}` : title;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text: title, url } : { title, text: title });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    try {
      if ((navigator.clipboard?.writeText || typeof document.execCommand === 'function')) {
        await copyWithSelection(summary);
        showToast(t.shareCopied);
        return;
      }
    } catch {}
    showToast(t.shareFailed);
  };
}

function svgEl(tag, attrs = {}, text = '') {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
  if (text) node.textContent = text;
  return node;
}

function renderThresholdMeter(thresh) {
  const svg = el('thresholdSvg');
  if (!svg) return;
  const W = 640;
  const H = 94;
  const padL = 10;
  const padR = 10;
  const trackW = W - padL - padR;
  const trackY = 38;
  const trackH = 18;
  const maxAxis = thresh.threshold === 250000 ? 320000 : 150000;

  const xOf = val => padL + (Math.min(maxAxis, Math.max(0, val)) / maxAxis) * trackW;
  const fillColor = thresh.status === 'mandatory' ? '#a63429'
    : thresh.status === 'approaching' ? '#9a5b13' : '#2f5746';

  const nodes = [];

  // Track background
  nodes.push(svgEl('rect', {
    x: padL, y: trackY, width: trackW, height: trackH, rx: 9,
    fill: '#e2e0d5'
  }));

  // 80% warning zone tint up to threshold
  const xWarn = xOf(thresh.threshold * 0.8);
  const xLimit = xOf(thresh.threshold);
  nodes.push(svgEl('rect', {
    x: xWarn, y: trackY, width: Math.max(0, xLimit - xWarn), height: trackH,
    fill: '#9a5b13', 'fill-opacity': 0.14
  }));

  // Filled turnover progress bar
  const fillW = Math.max(0, xOf(thresh.turnover) - padL);
  if (fillW > 0) {
    nodes.push(svgEl('rect', {
      x: padL, y: trackY, width: fillW, height: trackH, rx: 9,
      fill: fillColor
    }));
  }

  // Mandatory threshold vertical marker
  nodes.push(svgEl('line', {
    x1: xLimit, y1: 16, x2: xLimit, y2: trackY + trackH + 10,
    stroke: '#252f28', 'stroke-width': 2.2
  }));
  nodes.push(svgEl('text', {
    x: xLimit, y: 13, 'text-anchor': 'middle', fill: '#252f28',
    'font-size': 12, 'font-weight': 700
  }, formatChfShort(thresh.threshold)));

  // Axis ticks
  const ticks = thresh.threshold === 250000
    ? [0, 100000, 200000, 250000, 320000]
    : [0, 50000, 100000, 150000];
  for (const tk of ticks) {
    const tx = xOf(tk);
    const anchor = tk === 0 ? 'start' : tk === maxAxis ? 'end' : 'middle';
    nodes.push(svgEl('text', {
      x: tx, y: H - 10, 'text-anchor': anchor, fill: '#5b665e', 'font-size': 11
    }, tk === 0 ? '0' : (tk / 1000) + 'k'));
  }

  svg.replaceChildren(...nodes);
}

function renderReviewBanner() {
  const banner = el('reviewBanner');
  if (!banner) return;
  const notice = typeof getReviewNotice === 'function' ? getReviewNotice() : null;
  if (notice && notice.due && LAW_META && LAW_META.reviewDue) {
    const t = messages[currentLang()];
    banner.textContent = t.reviewDueNotice.replace('{due}', LAW_META.reviewDue);
    banner.hidden = false;
  } else {
    banner.textContent = '';
    banner.hidden = true;
  }
}

function render() {
  const code = currentLang();
  const t = messages[code];
  renderReviewBanner();
  const split = computeVatSplit(state);
  const thresh = computeThresholdStatus(state);
  state = split.config;

  // Hero split section
  el('heroLabel').textContent = state.mode === 'grossToNet' ? t.heroNetLabel : t.heroGrossLabel;
  el('ratePill').textContent = state.rate.toFixed(1) + '%';
  el('primaryAmount').textContent = formatChf(split.primaryOutput, 2);
  el('vatInline').textContent = t.vatInline
    .replaceAll('{rate}', state.rate.toFixed(1))
    .replace('{vat}', split.vat.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, "'"));

  el('barNet').style.width = split.netSharePct + '%';
  el('barVat').style.width = split.vatSharePct + '%';

  el('bdNet').textContent = formatChf(split.net, 2);
  el('bdVatLabel').textContent = t.bdVat.replaceAll('{rate}', state.rate.toFixed(1));
  el('bdVat').textContent = formatChf(split.vat, 2);
  el('bdGross').textContent = formatChf(split.gross, 2);

  // Segmented pressed states
  for (const btn of document.querySelectorAll('[data-mode]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.mode === state.mode));
  }
  for (const btn of document.querySelectorAll('[data-rate]')) {
    btn.setAttribute('aria-pressed', String(Math.abs(Number(btn.dataset.rate) - state.rate) < 0.001));
  }
  for (const btn of document.querySelectorAll('[data-entity]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.entity === state.entityType));
  }

  // Inputs sync without clobbering active typing
  const amountInput = el('amount');
  if (document.activeElement !== amountInput) amountInput.value = state.amount.toFixed(2);
  const turnoverInput = el('turnover');
  if (document.activeElement !== turnoverInput) turnoverInput.value = String(state.turnover);

  const range = el('turnoverRange');
  const upper = state.entityType === 'nonprofit' ? 320000 : 150000;
  if (range.dataset.entity !== state.entityType) {
    range.dataset.entity = state.entityType;
    range.min = '0';
    range.max = String(upper);
  }
  syncAmountRange(range, state.turnover, 0, upper, 1000);

  // Threshold section
  el('thresholdTitle').textContent = state.entityType === 'nonprofit' ? t.thresholdTitleNonprofit : t.thresholdTitle;
  const statusPill = el('thresholdStatusPill');
  const statusMap = {
    exempt: t.statusExempt,
    approaching: t.statusApproaching,
    mandatory: t.statusMandatory
  };
  statusPill.dataset.status = thresh.status;
  statusPill.textContent = statusMap[thresh.status];

  const limitStr = formatChf(thresh.threshold, 0);
  if (thresh.overBy > 0 || thresh.status === 'mandatory') {
    el('thresholdHeadroomLabel').textContent = t.overByLabel.replace('{limit}', limitStr);
    el('thresholdHeadroomValue').textContent = formatChf(thresh.overBy, 0);
  } else {
    el('thresholdHeadroomLabel').textContent = t.headroomLabel.replace('{limit}', limitStr);
    el('thresholdHeadroomValue').textContent = formatChf(thresh.remaining, 0);
  }
  el('thresholdPct').textContent = t.pctOfLimit.replace('{pct}', thresh.pct.toFixed(1));

  renderThresholdMeter(thresh);
}

// Event wiring
for (const btn of document.querySelectorAll('[data-mode]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, mode: btn.dataset.mode });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-rate]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, rate: Number(btn.dataset.rate) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-preset]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, amount: Number(btn.dataset.preset) });
    saveState();
    render();
  };
}

for (const btn of document.querySelectorAll('[data-entity]')) {
  btn.onclick = () => {
    state = normalizeConfig({ ...state, entityType: btn.dataset.entity });
    saveState();
    render();
  };
}

function updateAmount(next) {
  state = normalizeConfig({ ...state, amount: Math.max(0, next) });
  saveState();
  render();
}

el('amountDown').onclick = () => updateAmount(state.amount - 10);
el('amountUp').onclick = () => updateAmount(state.amount + 10);
el('amount').oninput = () => {
  const v = Number(el('amount').value);
  if (Number.isFinite(v) && v >= 0) updateAmount(v);
};
el('amount').onblur = () => { el('amount').value = state.amount.toFixed(2); };

function updateTurnover(next) {
  state = normalizeConfig({ ...state, turnover: Math.max(0, next) });
  saveState();
  render();
}

el('turnoverDown').onclick = () => updateTurnover(state.turnover - 5000);
el('turnoverUp').onclick = () => updateTurnover(state.turnover + 5000);
el('turnover').oninput = () => {
  const v = Number(el('turnover').value);
  if (Number.isFinite(v) && v >= 0) updateTurnover(v);
};
el('turnover').onblur = () => { el('turnover').value = String(state.turnover); };
el('turnoverRange').oninput = () => updateTurnover(Number(el('turnoverRange').value));

el('copySplit').onclick = async () => {
  const t = messages[currentLang()];
  const split = computeVatSplit(state);
  const thresh = computeThresholdStatus(state);
  const statusMap = {
    exempt: t.statusExempt,
    approaching: t.statusApproaching,
    mandatory: t.statusMandatory
  };
  const summary = t.summaryTemplate
    .replaceAll('{rate}', state.rate.toFixed(1))
    .replace('{mode}', state.mode === 'grossToNet' ? t.modeGrossToNet : t.modeNetToGross)
    .replace('{net}', split.net.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, "'"))
    .replace('{vat}', split.vat.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, "'"))
    .replace('{gross}', split.gross.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, "'"))
    .replace('{turnover}', formatChf(thresh.turnover, 0).replace('CHF ', ''))
    .replace('{limit}', formatChf(thresh.threshold, 0))
    .replace('{status}', statusMap[thresh.status]);
  try {
    if ((navigator.clipboard?.writeText || typeof document.execCommand === 'function')) {
      await copyWithSelection(summary);
      showToast(t.copied);
      return;
    }
  } catch {}
  showToast(t.copyFallback);
};

el('resetBtn').onclick = () => {
  lastUndoSnapshot = { ...state };
  state = normalizeConfig(DEFAULT_STATE);
  saveState();
  render();
  showToast(messages[currentLang()].resetDone, { durationMs: 4200, canUndo: true });
};

undoBtn.onclick = () => {
  if (!lastUndoSnapshot) return;
  state = normalizeConfig(lastUndoSnapshot);
  lastUndoSnapshot = null;
  saveState();
  render();
  clearTimeout(toastTimer);
  toast.classList.remove('show', 'has-action');
  undoBtn.hidden = true;
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
};

document.addEventListener('keydown', event => {
  if (event.key === '?' && !event.ctrlKey && !event.metaKey && !event.altKey) {
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!dialog.open) {
      event.preventDefault();
      dialog.showModal();
    }
  }
});

window.addEventListener('error', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});
window.addEventListener('unhandledrejection', () => {
  showToast('Unexpected error. Use Reset if display looks wrong.', { durationMs: 3000 });
});

translate();

// Anchor the original step at the accepted amount. Keep the window while
// dragging so the opposite arrow can return to the starting amount.
function syncAmountRange(range, value, low, high, step) {
  const ticks = n => Math.floor(n / step + 1e-8);
  const offset = (value - Number(range.min)) / step;
  if (Number(range.step) !== step || value < Number(range.min) ||
      value > Number(range.max) || Math.abs(offset - Math.round(offset)) > 1e-8) {
    range.step = String(step);
    range.min = String(+(value - Math.max(0, ticks(value - low)) * step).toFixed(8));
    range.max = String(+(value + Math.max(0, ticks(high - value)) * step).toFixed(8));
  }
  range.value = String(value);
}

async function copyWithSelection(text) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch { /* Try the selected text below. */ }
  const field = document.createElement('textarea');
  const focus = document.activeElement;
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  try {
    (document.querySelector('dialog:modal') || document.body).append(field);
    field.focus({ preventScroll: true });
    field.select();
    if (!document.execCommand('copy')) throw new Error('Copy unavailable');
  } finally {
    field.remove();
    focus?.focus({ preventScroll: true });
  }
}
