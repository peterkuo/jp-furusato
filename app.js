'use strict';

(() => {
  const calc = globalThis.jpFurusatoCalc;
  const shell = globalThis.calcKitShell;
  const desc = globalThis.CalculatorDescriptor;
  if (!calc || !shell || !desc) return;

  const { STORAGE_KEYS, PRESETS } = calc;
  const FIELD_IDS = (desc.inputs || []).map(f => f.id);
  const VALID_LANGS = ['ja', 'en', 'zh-TW'];
  const DEFAULT_STATE = Object.freeze(
    Object.fromEntries((desc.inputs || []).map(f => [f.id, String(f.default)]))
  );

  function createDefaultState() {
    return { ...DEFAULT_STATE };
  }

  function normalizeDigits(raw) {
    return String(raw ?? '')
      .replace(/[０-９]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
      .trim();
  }

  const stateSchema = {
    isValidV2: raw => {
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
      for (const k of FIELD_IDS) {
        if (!Object.prototype.hasOwnProperty.call(raw, k)) return false;
        if (typeof raw[k] !== 'string') return false;
      }
      return calc.compute(raw).ok === true;
    },
    runtimeToV2: rt => Object.fromEntries(FIELD_IDS.map(k => [k, String(rt[k] ?? '')])),
    v2ToRuntime: v2 => Object.fromEntries(FIELD_IDS.map(k => [k, String(v2[k] ?? '')]))
  };

  const storage = shell.createStorageAdapter(STORAGE_KEYS, stateSchema);
  let currentLang = 'ja';
  let runtime = createDefaultState();
  let drafts = {};
  let undoSnapshot = null;
  let undoTimer = null;
  let lastResult = null;

  function getDict() {
    const m = typeof messages !== 'undefined' ? messages : {};
    return m[currentLang] || m.ja || {};
  }

  function formatJpy(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return '—';
    const neg = n < 0;
    const abs = Math.round(Math.abs(n));
    return (neg ? '-¥' : '¥') + String(abs).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function setLang(lang, persist = true) {
    currentLang = VALID_LANGS.includes(lang) ? lang : 'ja';
    document.documentElement.lang = currentLang;
    document.documentElement.dir = 'ltr';
    const sel = document.getElementById('langSelect');
    if (sel) sel.value = currentLang;
    if (persist) storage.safeSet(STORAGE_KEYS.lang, currentLang);
    const d = getDict();
    if (d.title) document.title = d.title;
    document.querySelectorAll('[data-text]').forEach(el => {
      const k = el.dataset.text;
      if (k && d[k]) el.textContent = d[k];
    });
    document.querySelectorAll('[data-title]').forEach(el => {
      const k = el.dataset.title;
      if (k && d[k]) el.title = d[k];
    });
    render();
  }

  function armUndo(prevRuntime, prevDrafts) {
    undoSnapshot = { runtime: { ...prevRuntime }, drafts: { ...prevDrafts } };
    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => { undoSnapshot = null; renderAlerts(); }, 8000);
  }

  function syncInputsToDom() {
    const st = storage.getState();
    const activeMode = Object.prototype.hasOwnProperty.call(drafts, 'calcMode') ? drafts.calcMode : runtime.calcMode;

    document.querySelectorAll('[data-mode]').forEach(el => {
      el.hidden = el.dataset.mode !== activeMode;
    });

    FIELD_IDS.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const val = Object.prototype.hasOwnProperty.call(drafts, id) ? drafts[id] : runtime[id];
      if (el.value !== String(val)) el.value = String(val);
      el.setAttribute('aria-invalid', Object.prototype.hasOwnProperty.call(drafts, id) ? 'true' : 'false');
    });

    const toggle = document.getElementById('saveToggle');
    if (toggle) toggle.checked = st.storageOptIn;
    const hasSavedControls = st.storageOptIn || st.storageCorruptError || st.conflictPending || st.clearFailedError;
    const clearBtn = document.getElementById('clearSavedBtn');
    const confirmBtn = document.getElementById('confirmClearBtn');
    const cancelBtn = document.getElementById('cancelClearBtn');
    if (clearBtn) clearBtn.hidden = !hasSavedControls || st.pendingClearConfirm;
    if (confirmBtn) confirmBtn.hidden = !hasSavedControls || !st.pendingClearConfirm;
    if (cancelBtn) cancelBtn.hidden = !hasSavedControls || !st.pendingClearConfirm;
  }

  function renderAlerts() {
    const host = document.getElementById('alertHost');
    if (!host) return;
    host.textContent = '';
    const d = getDict();
    const st = storage.getState();

    if (undoSnapshot) {
      const box = document.createElement('div');
      box.className = 'alert alert-warn';
      const p = document.createElement('span');
      p.textContent = d.undoNotice;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn-sm';
      btn.textContent = d.undoBtn;
      btn.onclick = () => {
        if (!undoSnapshot) return;
        runtime = { ...undoSnapshot.runtime };
        drafts = { ...undoSnapshot.drafts };
        undoSnapshot = null;
        clearTimeout(undoTimer);
        if (storage.getState().storageOptIn && Object.keys(drafts).length === 0) {
          storage.writeStateV2(runtime, false);
        }
        render();
      };
      box.append(p, btn);
      host.appendChild(box);
    }

    if (st.clearFailedError) {
      const box = document.createElement('div');
      box.className = 'alert alert-danger';
      const p = document.createElement('span');
      p.textContent = d.clearFailedNotice;
      const retryBtn = document.createElement('button');
      retryBtn.type = 'button';
      retryBtn.className = 'btn-sm btn-danger';
      retryBtn.textContent = d.retryClear;
      retryBtn.onclick = () => { storage.clearAllAppStorage(); render(); };
      box.append(p, retryBtn);
      host.appendChild(box);
    }

    if (st.storageCorruptError) {
      const box = document.createElement('div');
      box.className = 'alert alert-danger';
      const p = document.createElement('span');
      p.textContent = d.corruptNotice;
      if (!st.pendingRecoverConfirm) {
        const startBtn = document.createElement('button');
        startBtn.type = 'button';
        startBtn.className = 'btn-sm';
        startBtn.textContent = d.recoverDefaults;
        startBtn.onclick = () => { storage.setPendingRecoverConfirm(true); renderAlerts(); };
        box.append(p, startBtn);
      } else {
        const clearOnlyBtn = document.createElement('button');
        clearOnlyBtn.type = 'button';
        clearOnlyBtn.className = 'btn-sm btn-danger';
        clearOnlyBtn.textContent = d.clearCorruptOnly;
        clearOnlyBtn.onclick = () => { storage.clearAllAppStorage(); render(); };
        const clearResetBtn = document.createElement('button');
        clearResetBtn.type = 'button';
        clearResetBtn.className = 'btn-sm btn-danger';
        clearResetBtn.textContent = d.resetInputsToo;
        clearResetBtn.onclick = () => {
          armUndo(runtime, drafts);
          if (storage.clearAllAppStorage()) {
            runtime = createDefaultState();
            drafts = {};
          }
          render();
        };
        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'btn-sm';
        cancelBtn.textContent = d.cancelBtn;
        cancelBtn.onclick = () => { storage.setPendingRecoverConfirm(false); renderAlerts(); };
        box.append(p, clearOnlyBtn, clearResetBtn, cancelBtn);
      }
      host.appendChild(box);
    }

    if (st.conflictPending) {
      const box = document.createElement('div');
      box.className = 'alert alert-warn';
      const p = document.createElement('span');
      p.textContent = d.conflictNotice;
      const reloadBtn = document.createElement('button');
      reloadBtn.type = 'button';
      reloadBtn.className = 'btn-sm';
      reloadBtn.textContent = d.reloadLatest;
      reloadBtn.onclick = () => {
        const loaded = storage.reloadLatestFromStorage();
        if (loaded.ok) { runtime = loaded.runtime; drafts = {}; }
        render();
      };
      const overwriteBtn = document.createElement('button');
      overwriteBtn.type = 'button';
      overwriteBtn.className = 'btn-sm';
      overwriteBtn.textContent = d.overwriteSaved;
      overwriteBtn.onclick = () => {
        storage.clearConflict();
        storage.writeStateV2(runtime, true, true);
        render();
      };
      box.append(p, reloadBtn, overwriteBtn);
      host.appendChild(box);
    }
  }

  function render() {
    // R1 hygiene: unconditionally reset manualCopyBox before any early return
    const mBox = document.getElementById('manualCopyBox');
    const mArea = document.getElementById('manualCopyArea');
    if (mBox) mBox.hidden = true;
    if (mArea) mArea.value = '';

    syncInputsToDom();
    renderAlerts();

    const d = getDict();
    const res = calc.evaluateRuntimeWithDrafts(runtime, drafts);
    lastResult = res;

    const statusEl = document.getElementById('statusBanner');
    const actionBtns = ['copyBtn', 'csvBtn', 'printBtn'].map(id => document.getElementById(id));
    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    const OUTPUT_IDS = [
      'msSafeCapVal', 'msExactCapVal', 'msTaxCreditVal',
      'kpiSafeCapVal', 'kpiExactCapVal', 'kpiTaxCreditVal', 'kpiSelfBurdenVal',
      'rowStatusVal', 'rowResidentLevyVal', 'rowMarginalRateVal',
      'rowExactCapVal', 'rowSafeCapVal', 'rowIncRefundVal',
      'rowResBasicVal', 'rowResSpecialVal', 'rowSalaryDedVal',
      'rowIncBasicDedVal', 'rowSocialInsVal', 'rowTaxableIncVal', 'rowTaxableResVal'
    ];

    if (!res.ok) {
      if (res.errorField) {
        const badEl = document.getElementById(res.errorField);
        if (badEl) badEl.setAttribute('aria-invalid', 'true');
      }
      if (statusEl) {
        statusEl.className = 'status-banner status-danger';
        statusEl.textContent = d.errInvalidInput + (res.errorField ? ' (' + res.errorField + ')' : '');
      }
      OUTPUT_IDS.forEach(id => setText(id, '—'));
      actionBtns.forEach(b => { if (b) b.disabled = true; });
      return;
    }
    actionBtns.forEach(b => { if (b) b.disabled = false; });

    const isDirect = runtime.calcMode === 'direct';

    setText('msSafeCapVal', formatJpy(res.safeLimitJpy));
    setText('msExactCapVal', formatJpy(res.exactLimitJpy));
    setText('msTaxCreditVal', formatJpy(res.taxCreditTotalJpy));

    setText('kpiSafeCapVal', formatJpy(res.safeLimitJpy));
    setText('kpiExactCapVal', formatJpy(res.exactLimitJpy));
    setText('kpiTaxCreditVal', formatJpy(res.taxCreditTotalJpy));
    setText('kpiSelfBurdenVal', formatJpy(res.selfBurdenAppliedJpy));

    setText('rowResidentLevyVal', formatJpy(res.residentTaxIncomeLevyJpy));
    setText('rowMarginalRateVal', res.marginalIncomeTaxRatePct + '%');
    setText('rowExactCapVal', formatJpy(res.exactLimitJpy));
    setText('rowSafeCapVal', formatJpy(res.safeLimitJpy));
    setText('rowIncRefundVal', formatJpy(res.incomeTaxRefundJpy));
    setText('rowResBasicVal', formatJpy(res.residentBasicCreditJpy));
    setText('rowResSpecialVal', formatJpy(res.residentSpecialCreditJpy));
    setText('rowSalaryDedVal', isDirect ? d.naDirect : formatJpy(res.salaryDedJpy));
    setText('rowIncBasicDedVal', isDirect ? d.naDirect : formatJpy(res.incBasicDedJpy));
    setText('rowSocialInsVal', isDirect ? d.naDirect : formatJpy(res.socialInsJpy));
    setText('rowTaxableIncVal', isDirect ? d.naDirect : formatJpy(res.taxableIncJpy));
    setText('rowTaxableResVal', isDirect ? d.naDirect : formatJpy(res.taxableResJpy));

    let bannerCls = 'status-info';
    let bannerMsg = d.stSalary;
    let shortStatus = d.stShortSalary;
    if (res.status === 'NO_TAX_CAPACITY') {
      bannerCls = 'status-warn';
      bannerMsg = d.stNoTax;
      shortStatus = d.stShortNoTax;
    } else if (res.status === 'DIRECT_EXACT') {
      bannerCls = 'status-ok';
      bannerMsg = d.stDirect;
      shortStatus = d.stShortDirect;
    } else if (res.status === 'INCOME_TAX_ZERO_WALL') {
      bannerCls = 'status-warn';
      bannerMsg = d.stZeroWall;
      shortStatus = d.stShortZeroWall;
    }
    setText('rowStatusVal', shortStatus);
    if (statusEl) {
      statusEl.className = 'status-banner ' + bannerCls;
      statusEl.textContent = bannerMsg;
    }
  }

  function showToast(text) {
    const el = document.getElementById('toastStatus');
    if (!el) return;
    el.textContent = text;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { el.textContent = ''; }, 3000);
  }

  function onFieldInput(id, raw) {
    const normalized = normalizeDigits(raw);
    const candidate = { ...runtime, [id]: normalized };
    const testRes = calc.compute(candidate);
    if (testRes.ok) {
      delete drafts[id];
      runtime = candidate;
      storage.setDirty(true);
      if (storage.getState().storageOptIn && Object.keys(drafts).length === 0) {
        storage.writeStateV2(runtime, false);
      }
    } else {
      drafts = { ...drafts, [id]: raw };
    }
    render();
  }

  function buildSummaryText() {
    if (!lastResult || !lastResult.ok) return '';
    const r = lastResult;
    const d = getDict();
    const modeLine = runtime.calcMode === 'direct'
      ? `${d.lblDirectLevy}: ${formatJpy(runtime.directResidentLevyJpy)} / ${d.lblDirectRate}: ${runtime.directMarginalRatePct}%`
      : `${d.lblAnnualSalary}: ${formatJpy(runtime.annualSalaryJpy)} / ${d.lblSafetyBuffer}: ${runtime.safetyBufferPct}%`;
    return [
      d.title,
      modeLine,
      `${d.kpiSafeCap}: ${formatJpy(r.safeLimitJpy)} | ${d.kpiExactCap}: ${formatJpy(r.exactLimitJpy)}`,
      `${d.kpiTaxCredit}: ${formatJpy(r.taxCreditTotalJpy)} (${d.kpiSelfBurden}: ${formatJpy(r.selfBurdenAppliedJpy)})`,
      `${d.rowResidentLevy}: ${formatJpy(r.residentTaxIncomeLevyJpy)} | ${d.rowMarginalRate}: ${r.marginalIncomeTaxRatePct}%`
    ].join('\n');
  }

  function exportCsv() {
    if (!lastResult || !lastResult.ok) return;
    const r = lastResult;
    const d = getDict();
    const header = currentLang === 'ja' ? ['項目', '値'] : (currentLang === 'zh-TW' ? ['項目', '數值'] : ['Metric', 'Value']);
    const rows = [
      header,
      ['Rule Set', calc.LAW_META.ruleSetId],
      [d.lblCalcMode, runtime.calcMode],
      [d.lblAnnualSalary, runtime.annualSalaryJpy],
      [d.lblFilingType, runtime.filingType],
      [d.lblGeneralDep, runtime.generalDependents],
      [d.lblSpecificDep, runtime.specificDependents],
      [d.lblIdeco, runtime.idecoAnnualJpy],
      [d.lblSafetyBuffer, runtime.safetyBufferPct + '%'],
      [d.rowStatus, r.status],
      [d.rowResidentLevy, String(r.residentTaxIncomeLevyJpy)],
      [d.rowMarginalRate, r.marginalIncomeTaxRatePct + '%'],
      [d.rowExactCap, String(r.exactLimitJpy)],
      [d.rowSafeCap, String(r.safeLimitJpy)],
      [d.kpiSelfBurden, String(r.selfBurdenAppliedJpy)],
      [d.kpiTaxCredit, String(r.taxCreditTotalJpy)],
      [d.rowIncRefund, String(r.incomeTaxRefundJpy)],
      [d.rowResBasic, String(r.residentBasicCreditJpy)],
      [d.rowResSpecial, String(r.residentSpecialCreditJpy)]
    ];
    shell.exportCsvFile('jp-furusato-2026.csv', rows);
    showToast(d.csvDone);
  }

  function boot() {
    const relEl = document.getElementById('activeVersion');
    if (relEl && typeof RELEASE === 'string') relEl.textContent = RELEASE;

    const savedLang = storage.safeGet(STORAGE_KEYS.lang);
    const navLang = (navigator.language || '').toLowerCase();
    let initialLang = 'ja';
    if (savedLang.ok && VALID_LANGS.includes(savedLang.value)) {
      initialLang = savedLang.value;
    } else if (navLang.startsWith('ja')) {
      initialLang = 'ja';
    } else if (navLang.startsWith('zh')) {
      initialLang = 'zh-TW';
    } else if (navLang.startsWith('en')) {
      initialLang = 'en';
    }

    const booted = storage.bootFromStorage();
    if (booted.restored && booted.runtime) runtime = booted.runtime;

    FIELD_IDS.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', e => onFieldInput(id, e.target.value));
        el.addEventListener('change', e => onFieldInput(id, e.target.value));
      }
    });

    document.querySelectorAll('[data-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.preset;
        if (!PRESETS[key]) return;
        armUndo(runtime, drafts);
        runtime = { ...PRESETS[key] };
        drafts = {};
        if (storage.getState().storageOptIn) storage.writeStateV2(runtime, false);
        render();
      });
    });

    document.getElementById('resetBtn')?.addEventListener('click', () => {
      armUndo(runtime, drafts);
      runtime = createDefaultState();
      drafts = {};
      if (storage.getState().storageOptIn) storage.writeStateV2(runtime, false);
      render();
    });

    document.getElementById('langSelect')?.addEventListener('change', e => setLang(e.target.value, true));

    document.getElementById('saveToggle')?.addEventListener('change', e => {
      if (e.target.checked) {
        if (storage.getState().storageCorruptError) { e.target.checked = false; render(); return; }
        storage.setPendingClearConfirm(false);
        storage.writeStateV2(runtime, true);
      } else {
        e.target.checked = true;
        storage.setPendingClearConfirm(true);
      }
      render();
    });

    document.getElementById('clearSavedBtn')?.addEventListener('click', () => {
      storage.setPendingClearConfirm(true);
      render();
    });
    document.getElementById('confirmClearBtn')?.addEventListener('click', () => {
      storage.clearAllAppStorage();
      render();
    });
    document.getElementById('cancelClearBtn')?.addEventListener('click', () => {
      storage.setPendingClearConfirm(false);
      render();
    });

    const mBox = document.getElementById('manualCopyBox');
    const mArea = document.getElementById('manualCopyArea');
    document.getElementById('closeManualCopyBtn')?.addEventListener('click', () => {
      if (mBox) mBox.hidden = true;
      if (mArea) mArea.value = '';
    });

    document.getElementById('copyBtn')?.addEventListener('click', async () => {
      const text = buildSummaryText();
      if (!text) return;
      const ok = await shell.copyTextWithFallback(text, mBox, mArea);
      showToast(ok ? getDict().copied : getDict().copyFailed);
    });

    document.getElementById('csvBtn')?.addEventListener('click', exportCsv);

    document.getElementById('shareBtn')?.addEventListener('click', async () => {
      const url = shell.getCleanShareUrl('jp-furusato', location);
      const ok = await shell.copyTextWithFallback(url, mBox, mArea);
      showToast(ok ? getDict().shared : getDict().copyFailed);
    });

    document.getElementById('printBtn')?.addEventListener('click', () => window.print());

    const dialog = document.getElementById('aboutDialog');
    document.getElementById('aboutBtn')?.addEventListener('click', () => dialog?.showModal?.());
    document.getElementById('closeAboutBtn')?.addEventListener('click', () => dialog?.close?.());

    window.addEventListener('storage', e => {
      if (storage.handleCrossTabStorageEvent(e)) render();
    });

    globalThis.webAppCanReload = () => {
      const st = storage.getState();
      return !st.dirtyUnsaved && !st.conflictPending && Object.keys(drafts).length === 0;
    };
    setLang(initialLang, false);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
