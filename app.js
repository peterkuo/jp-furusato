'use strict';

const el = id => document.getElementById(id);
const LANG_STORAGE_KEY = 'jp-furusato.language';
const DATA_STORAGE_KEY = 'jp-furusato.data.v1';
const SCHEMA_VERSION = 1;

const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const toastUndo = el('toastUndo');

let toastTimer = 0;
let pendingUndoFn = null;

function hideToast() {
  clearTimeout(toastTimer);
  pendingUndoFn = null;
  if (toastUndo) toastUndo.hidden = true;
  if (!toast) return;
  toast.classList.remove('show');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
}

function showToast(message, durationMs = 1800, undoLabel = '', onUndo = null) {
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  if (toastUndo && typeof onUndo === 'function' && undoLabel) {
    pendingUndoFn = onUndo;
    toastUndo.textContent = undoLabel;
    toastUndo.hidden = false;
  } else if (toastUndo) {
    pendingUndoFn = null;
    toastUndo.hidden = true;
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

if (toastUndo) {
  toastUndo.onclick = () => {
    const fn = pendingUndoFn;
    hideToast();
    if (typeof fn === 'function') fn();
  };
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(LANG_STORAGE_KEY)); } catch {}
el('version').textContent = RELEASE + ' · Beta';
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function defaultState() {
  const deadline = getDeadlineCountdown(new Date());
  return {
    schemaVersion: SCHEMA_VERSION,
    activeYear: deadline.donationYear,
    calc: {
      salaryMan: 500,
      hasSpouse: false,
      generalDeps: 0,
      specificDeps: 0,
      idecoMan: 0,
      mortgageMan: 0,
      mortgageFirstYear: false,
      safetyRatio: 0.9
    },
    checklist: {
      myNumber: false,
      idDoc: false,
      deadline: false
    },
    donations: []
  };
}

function sanitizeState(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== 'object') return base;
  const c = raw.calc && typeof raw.calc === 'object' ? raw.calc : {};
  base.activeYear = Number.isInteger(Number(raw.activeYear)) && Number(raw.activeYear) >= 2020 && Number(raw.activeYear) <= 2100
    ? Number(raw.activeYear)
    : base.activeYear;
  base.calc = {
    salaryMan: Math.min(10000, Math.max(0, Number(c.salaryMan) || 0)),
    hasSpouse: Boolean(c.hasSpouse),
    generalDeps: Math.min(10, Math.max(0, Math.round(Number(c.generalDeps) || 0))),
    specificDeps: Math.min(10, Math.max(0, Math.round(Number(c.specificDeps) || 0))),
    idecoMan: Math.min(100, Math.max(0, Number(c.idecoMan) || 0)),
    mortgageMan: Math.min(100, Math.max(0, Number(c.mortgageMan) || 0)),
    mortgageFirstYear: Boolean(c.mortgageFirstYear),
    safetyRatio: [0.85, 0.9, 0.95, 1].includes(Number(c.safetyRatio)) ? Number(c.safetyRatio) : 0.9
  };
  const chk = raw.checklist && typeof raw.checklist === 'object' ? raw.checklist : {};
  base.checklist = {
    myNumber: Boolean(chk.myNumber),
    idDoc: Boolean(chk.idDoc),
    deadline: Boolean(chk.deadline)
  };
  if (Array.isArray(raw.donations)) {
    base.donations = raw.donations
      .filter(d => d && typeof d === 'object' && normalizeCityName(d.city) && Number(d.amount) > 0)
      .slice(0, 200)
      .map(d => ({
        id: String(d.id || Math.random().toString(36).slice(2, 10)),
        city: normalizeCityName(d.city).slice(0, 40),
        amount: Math.min(99999999, Math.max(1, Math.round(Number(d.amount)))),
        year: Number.isInteger(Number(d.year)) ? Number(d.year) : base.activeYear,
        status: ['pending', 'submitted', 'done'].includes(d.status) ? d.status : 'pending'
      }));
  }
  return base;
}

function loadState() {
  try {
    const raw = localStorage.getItem(DATA_STORAGE_KEY);
    if (!raw) return defaultState();
    return sanitizeState(JSON.parse(raw));
  } catch {
    return defaultState();
  }
}

let state = loadState();
let lastDeletedSnapshot = null;

function saveState() {
  try {
    localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

function currentLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function tDict() {
  return messages[currentLang()] || messages.en;
}

function formatYen(amount) {
  return '¥' + Math.round(amount).toLocaleString('en-US');
}

function fmt(template, vars) {
  let out = String(template || '');
  for (const [k, v] of Object.entries(vars)) out = out.replaceAll('{' + k + '}', String(v));
  return out;
}

function initYearOptions() {
  const select = el('yearSelect');
  if (!select) return;
  const deadline = getDeadlineCountdown(new Date());
  const years = new Set([deadline.donationYear - 1, deadline.donationYear, deadline.donationYear + 1, state.activeYear]);
  for (const d of state.donations) years.add(d.year);
  const sorted = [...years].sort((a, b) => b - a);
  select.replaceChildren();
  for (const y of sorted) {
    select.add(new Option(String(y), String(y)));
  }
  select.value = String(state.activeYear);
}

function renderAll() {
  const t = tDict();

  // Sync calculator controls
  el('salaryInput').value = String(state.calc.salaryMan);
  el('salaryRange').value = String(Math.min(2000, Math.max(150, state.calc.salaryMan)));
  el('idecoInput').value = String(state.calc.idecoMan);
  el('mortgageInput').value = String(state.calc.mortgageMan);
  el('genDepVal').textContent = String(state.calc.generalDeps);
  el('specDepVal').textContent = String(state.calc.specificDeps);

  const spouseBtn = el('spouseBtn');
  spouseBtn.setAttribute('aria-pressed', String(state.calc.hasSpouse));
  spouseBtn.textContent = state.calc.hasSpouse ? t.yes : t.no;

  const hasMortgage = state.calc.mortgageMan > 0;
  el('mortgageYearRow').hidden = !hasMortgage;
  el('mortgageNotice').hidden = !hasMortgage;
  const mBtn = el('mortgageYearBtn');
  mBtn.setAttribute('aria-pressed', String(state.calc.mortgageFirstYear));
  mBtn.textContent = state.calc.mortgageFirstYear ? t.mortgageYear1 : t.mortgageYear2Plus;

  for (const btn of document.querySelectorAll('.chip[data-salary]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.salary) === state.calc.salaryMan));
  }
  for (const btn of document.querySelectorAll('.seg-btn[data-margin]')) {
    btn.setAttribute('aria-pressed', String(Number(btn.dataset.margin) === state.calc.safetyRatio));
  }

  // Compute Cap & Donations Summary
  const cap = calcFurusatoCap({
    salaryYen: state.calc.salaryMan * 10000,
    hasSpouse: state.calc.hasSpouse,
    generalDeps: state.calc.generalDeps,
    specificDeps: state.calc.specificDeps,
    idecoYen: state.calc.idecoMan * 10000,
    mortgageYen: state.calc.mortgageMan * 10000,
    mortgageFirstYear: state.calc.mortgageFirstYear,
    safetyRatio: state.calc.safetyRatio
  });
  const summary = summarizeDonations(state.donations, state.activeYear);
  const deadline = getDeadlineCountdown(new Date());

  // Hero Cap
  el('safeCapOut').textContent = formatYen(cap.safeCap);
  el('theoreticalOut').textContent = formatYen(cap.theoreticalCap);
  const diff = cap.safeCap - summary.totalAmount;
  const remLabel = el('remainingLabelText');
  const remOut = el('remainingOut');
  if (diff >= 0) {
    remLabel.textContent = t.remainingLabel;
    remOut.textContent = formatYen(diff);
    remOut.style.color = '';
  } else {
    remLabel.textContent = t.overCapLabel;
    remOut.textContent = formatYen(Math.abs(diff));
    remOut.style.color = 'var(--warn)';
  }

  // Hero 5-City Meter
  el('cityCountOut').textContent = `${summary.uniqueCities} / ${ONESTOP_MAX_CITIES}`;
  const slots = el('citySlots').children;
  for (let i = 0; i < slots.length; i++) {
    slots[i].classList.toggle('filled', i < summary.uniqueCities && !summary.overOneStopLimit);
    slots[i].classList.toggle('over', summary.overOneStopLimit);
  }
  const citySub = el('cityStatusText');
  citySub.classList.remove('is-warn', 'is-ok');
  if (summary.overOneStopLimit) {
    citySub.textContent = t.citiesOver;
    citySub.classList.add('is-warn');
  } else if (summary.uniqueCities === ONESTOP_MAX_CITIES) {
    citySub.textContent = t.citiesFull;
    citySub.classList.add('is-ok');
  } else {
    citySub.textContent = fmt(t.citiesOk, { n: summary.remainingSlots });
  }

  // Hero Jan 10 Deadline
  el('countdownOut').textContent = deadline.daysLeft === 0 ? t.deadlineToday : fmt(t.daysLeft, { d: deadline.daysLeft });
  el('deadlineSub').textContent = fmt(t.deadlineSub, { year: deadline.donationYear, date: deadline.deadlineLabel });
  const pendingBadge = el('pendingMailBadge');
  pendingBadge.classList.remove('is-warn', 'is-ok');
  if (summary.donationCount === 0) {
    pendingBadge.textContent = fmt(t.pendingMail, { n: 0 });
  } else if (summary.pendingCount > 0) {
    pendingBadge.textContent = fmt(t.pendingMail, { n: summary.pendingCount });
    pendingBadge.classList.add('is-warn');
  } else {
    pendingBadge.textContent = t.allFiled;
    pendingBadge.classList.add('is-ok');
  }

  // Checklist
  el('chkMyNumber').checked = state.checklist.myNumber;
  el('chkId').checked = state.checklist.idDoc;
  el('chkDeadline').checked = state.checklist.deadline;

  // Datalist suggestions from existing cities
  const datalist = el('citySuggestions');
  datalist.replaceChildren();
  for (const c of summary.cities) {
    const opt = document.createElement('option');
    opt.value = c.name;
    datalist.append(opt);
  }

  // Donations List
  const yearItems = state.donations.filter(d => d.year === state.activeYear);
  const emptyBox = el('emptyState');
  const listEl = el('donationList');
  el('emptyTitle').textContent = fmt(t.emptyTitle, { year: state.activeYear });
  emptyBox.hidden = yearItems.length > 0;
  listEl.hidden = yearItems.length === 0;
  listEl.replaceChildren();

  const statusOrder = { pending: 'submitted', submitted: 'done', done: 'pending' };
  const statusLabel = { pending: t.statusPending, submitted: t.statusSubmitted, done: t.statusDone };

  for (const item of yearItems) {
    const li = document.createElement('li');
    li.className = 'donation-item';

    const meta = document.createElement('div');
    meta.className = 'donation-meta';
    const cityNode = document.createElement('span');
    cityNode.className = 'donation-city';
    cityNode.textContent = item.city;
    const amtNode = document.createElement('span');
    amtNode.className = 'donation-amount';
    amtNode.dir = 'ltr';
    amtNode.textContent = formatYen(item.amount);
    meta.append(cityNode, amtNode);

    const stBtn = document.createElement('button');
    stBtn.type = 'button';
    stBtn.className = 'status-cycle';
    stBtn.dataset.status = item.status;
    stBtn.textContent = statusLabel[item.status] || t.statusPending;
    stBtn.onclick = () => {
      item.status = statusOrder[item.status] || 'pending';
      saveState();
      renderAll();
    };

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'delete-btn';
    delBtn.setAttribute('aria-label', `${t.deleteItem} ${item.city}`);
    delBtn.textContent = '×';
    delBtn.onclick = () => {
      const idx = state.donations.findIndex(d => d.id === item.id);
      if (idx === -1) return;
      const removed = state.donations.splice(idx, 1)[0];
      saveState();
      renderAll();
      showToast(fmt(t.deletedToast, { city: removed.city }), 4000, t.undo, () => {
        state.donations.splice(Math.min(idx, state.donations.length), 0, removed);
        saveState();
        renderAll();
      });
    };

    li.append(meta, stBtn, delBtn);
    listEl.append(li);
  }
}

function translate() {
  const code = currentLang();
  const t = messages[code] || messages.en;
  document.documentElement.lang = code;
  document.documentElement.dir = 'ltr';
  document.title = t.appTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) {
    const node = el(id);
    if (node) node.setAttribute('aria-label', t[id]);
  }
  el('cityInput').placeholder = t.cityPlaceholder;
  el('amountInput').placeholder = t.amountPlaceholder;
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (t[key]) node.textContent = t[key];
  }
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'jp-furusato', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  renderAll();
}

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(LANG_STORAGE_KEY, choice);
    else localStorage.removeItem(LANG_STORAGE_KEY);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => {
  if (!choice) translate();
});

el('help').onclick = () => dialog.showModal();

// Calculator event bindings
el('salaryInput').oninput = e => {
  const v = Math.min(10000, Math.max(0, Number(e.target.value) || 0));
  state.calc.salaryMan = v;
  saveState();
  renderAll();
};

el('salaryRange').oninput = e => {
  state.calc.salaryMan = Number(e.target.value) || 0;
  saveState();
  renderAll();
};

for (const btn of document.querySelectorAll('.chip[data-salary]')) {
  btn.onclick = () => {
    state.calc.salaryMan = Number(btn.dataset.salary);
    saveState();
    renderAll();
  };
}

el('spouseBtn').onclick = () => {
  state.calc.hasSpouse = !state.calc.hasSpouse;
  saveState();
  renderAll();
};

el('genDepMinus').onclick = () => {
  state.calc.generalDeps = Math.max(0, state.calc.generalDeps - 1);
  saveState();
  renderAll();
};
el('genDepPlus').onclick = () => {
  state.calc.generalDeps = Math.min(10, state.calc.generalDeps + 1);
  saveState();
  renderAll();
};
el('specDepMinus').onclick = () => {
  state.calc.specificDeps = Math.max(0, state.calc.specificDeps - 1);
  saveState();
  renderAll();
};
el('specDepPlus').onclick = () => {
  state.calc.specificDeps = Math.min(10, state.calc.specificDeps + 1);
  saveState();
  renderAll();
};

el('idecoInput').oninput = e => {
  state.calc.idecoMan = Math.min(100, Math.max(0, Number(e.target.value) || 0));
  saveState();
  renderAll();
};

el('mortgageInput').oninput = e => {
  state.calc.mortgageMan = Math.min(100, Math.max(0, Number(e.target.value) || 0));
  saveState();
  renderAll();
};

el('mortgageYearBtn').onclick = () => {
  state.calc.mortgageFirstYear = !state.calc.mortgageFirstYear;
  saveState();
  renderAll();
};

for (const btn of document.querySelectorAll('.seg-btn[data-margin]')) {
  btn.onclick = () => {
    state.calc.safetyRatio = Number(btn.dataset.margin);
    saveState();
    renderAll();
  };
}

// Tracker event bindings
el('yearSelect').onchange = e => {
  state.activeYear = Number(e.target.value) || state.activeYear;
  saveState();
  renderAll();
};

el('addForm').onsubmit = e => {
  e.preventDefault();
  const t = tDict();
  const city = normalizeCityName(el('cityInput').value).slice(0, 40);
  const amount = Math.round(Number(el('amountInput').value) || 0);
  if (!city || amount <= 0) {
    showToast(t.invalidInput, 2200);
    return;
  }
  state.donations.unshift({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    city,
    amount,
    year: state.activeYear,
    status: 'pending'
  });
  el('cityInput').value = '';
  el('amountInput').value = '';
  saveState();
  renderAll();
};

el('chkMyNumber').onchange = e => { state.checklist.myNumber = e.target.checked; saveState(); };
el('chkId').onchange = e => { state.checklist.idDoc = e.target.checked; saveState(); };
el('chkDeadline').onchange = e => { state.checklist.deadline = e.target.checked; saveState(); };

el('loadSampleBtn').onclick = () => {
  const y = state.activeYear;
  const lang = currentLang();
  const samples = lang === 'ja'
    ? [
        { city: '北海道紋別市', amount: 15000, status: 'submitted' },
        { city: '宮崎県都城市', amount: 12000, status: 'pending' },
        { city: '北海道紋別市', amount: 10000, status: 'pending' },
        { city: '大阪府泉佐野市', amount: 10000, status: 'done' }
      ]
    : [
        { city: 'Monbetsu (Hokkaido)', amount: 15000, status: 'submitted' },
        { city: 'Miyakonojo (Miyazaki)', amount: 12000, status: 'pending' },
        { city: 'Monbetsu (Hokkaido)', amount: 10000, status: 'pending' },
        { city: 'Izumisano (Osaka)', amount: 10000, status: 'done' }
      ];
  for (const s of samples) {
    state.donations.push({
      id: 'sample-' + Math.random().toString(36).slice(2, 8),
      city: s.city,
      amount: s.amount,
      year: y,
      status: s.status
    });
  }
  saveState();
  renderAll();
};

function copyTextFallback(text, successMsg, failMsg) {
  function legacyCopy() {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      showToast(ok ? successMsg : failMsg, 2200);
    } catch {
      showToast(failMsg, 2200);
    }
  }
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    navigator.clipboard.writeText(text).then(() => showToast(successMsg)).catch(legacyCopy);
  } else {
    legacyCopy();
  }
}

el('copySummaryBtn').onclick = () => {
  const t = tDict();
  const cap = calcFurusatoCap({
    salaryYen: state.calc.salaryMan * 10000,
    hasSpouse: state.calc.hasSpouse,
    generalDeps: state.calc.generalDeps,
    specificDeps: state.calc.specificDeps,
    idecoYen: state.calc.idecoMan * 10000,
    mortgageYen: state.calc.mortgageMan * 10000,
    mortgageFirstYear: state.calc.mortgageFirstYear,
    safetyRatio: state.calc.safetyRatio
  });
  const summary = summarizeDonations(state.donations, state.activeYear);
  const lines = [
    fmt(t.summaryHeader, { year: state.activeYear }),
    fmt(t.summaryTotal, { total: summary.totalAmount.toLocaleString('en-US'), cap: cap.safeCap.toLocaleString('en-US') }),
    fmt(t.summaryCities, { c: summary.uniqueCities })
  ];
  for (const c of summary.cities) {
    lines.push(`- ${c.name}: ¥${c.amount.toLocaleString('en-US')} (${c.count})`);
  }
  copyTextFallback(lines.join('\n'), t.copiedToast, t.copyFailed);
};

el('clearListBtn').onclick = () => {
  const t = tDict();
  const hasAny = state.donations.some(d => d.year === state.activeYear);
  if (!hasAny) return;
  lastDeletedSnapshot = state.donations.slice();
  state.donations = state.donations.filter(d => d.year !== state.activeYear);
  saveState();
  renderAll();
  showToast(t.clearedToast, 4500, t.undo, () => {
    if (lastDeletedSnapshot) {
      state.donations = lastDeletedSnapshot;
      lastDeletedSnapshot = null;
      saveState();
      renderAll();
    }
  });
};

el('shareAppBtn').onclick = async () => {
  const t = tDict();
  const shareUrl = location.protocol === 'file:'
    ? 'https://peterkuo.github.io/jp-furusato/'
    : location.origin + location.pathname;
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: t.appTitle, text: t.shareText, url: shareUrl });
      return;
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }
  }
  copyTextFallback(shareUrl, t.shareSuccess, t.copyFailed);
};

el('recoverBtn').onclick = () => {
  el('errorBanner').hidden = true;
  state = sanitizeState(state);
  saveState();
  initYearOptions();
  translate();
};

function handleGlobalError() {
  const banner = el('errorBanner');
  if (banner) banner.hidden = false;
}
window.addEventListener('error', handleGlobalError);
window.addEventListener('unhandledrejection', handleGlobalError);

// Active input check for site.js SW update reload guard
function isBusy() {
  const active = document.activeElement;
  return Boolean(active && (active.tagName === 'INPUT' || active.tagName === 'SELECT'));
}

initYearOptions();
translate();
