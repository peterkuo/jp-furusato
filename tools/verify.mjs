import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed (v003)', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v003');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="ja"[^>]*\bdata-region="JP"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msSafeCapVal"/);
  assert.match(html, /id="msExactCapVal"/);
  assert.match(html, /id="msTaxCreditVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual ja + en + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const jaKeys = Object.keys(messages.ja).sort();
  const enKeys = Object.keys(messages.en).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(enKeys, jaKeys);
  assert.deepStrictEqual(zhKeys, jaKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.ja[field], `Missing ja.${field}`);
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages.ja[k] && messages.en[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('T1-URGENT 2026 Reiwa 8 statutory regression guards (740k salary ded floor, 1.04M/670k/620k basic ded, 178万円 wall, MIC exact ceiling)', () => {
  // 178万円 Wall: 2026 Reiwa 8 gives ¥0 national income tax (740k + 1.04M = 1.78M)
  const wall178 = calc.computeJpFurusato({ ...BASE_DEFAULTS, annualSalaryJpy: '1780000' }, { evaluationDate: '2026-06-01' });
  assert.equal(wall178.ok, true);
  assert.equal(wall178.salaryDedJpy, 740000);
  assert.equal(wall178.incBasicDedJpy, 1040000);
  assert.equal(wall178.taxableIncJpy, 0);
  assert.equal(wall178.marginalIncomeTaxRatePct, 0);
  assert.equal(wall178.status, 'INCOME_TAX_ZERO_WALL');
  assert.equal(wall178.exactLimitJpy, 9177);

  // ¥5M Single: Reiwa 8 basic ded ¥1.04M keeps taxpayer in 5% bracket (not 2025's 10%)
  const sal5m = calc.computeJpFurusato({ ...BASE_DEFAULTS, annualSalaryJpy: '5000000' }, { evaluationDate: '2026-06-01' });
  assert.equal(sal5m.ok, true);
  assert.equal(sal5m.incBasicDedJpy, 1040000);
  assert.equal(sal5m.marginalIncomeTaxRatePct, 5);
  assert.equal(sal5m.exactLimitJpy, 57833);
  assert.equal(sal5m.safeLimitJpy, 52000);

  // Direct Shotokuwari exact MIC spot checks
  const d200k = calc.computeJpFurusato({ ...BASE_DEFAULTS, calcMode: 'direct', directResidentLevyJpy: '200000', directMarginalRatePct: '10' }, { evaluationDate: '2026-06-01' });
  assert.equal(d200k.ok, true);
  assert.equal(d200k.exactLimitJpy, 52131);
});

test('All 34 independent-hand-calculation Oracles match BOTH computeJpFurusato AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computeJpFurusato(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed dates, out-of-window dates, grouped/decimal JPY, out-of-range values, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, calcMode: 'auto' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, annualSalaryJpy: '-1' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, annualSalaryJpy: '100000001' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, annualSalaryJpy: '5,000,000' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, annualSalaryJpy: '5000000.5' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, filingType: 'joint' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, generalDependents: '-1' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, generalDependents: '11' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, specificDependents: '11' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, idecoAnnualJpy: '1000001' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, directResidentLevyJpy: '-1' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, directMarginalRatePct: '15' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, safetyBufferPct: '80' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2025-12-31'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computeJpFurusato(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('jp-furusato', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/jp-furusato/');
  assert.equal(shell.getCleanShareUrl('jp-furusato', { protocol: 'https:', origin: 'https://example.test', pathname: '/jp-furusato/' }), 'https://example.test/jp-furusato/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, calcMode: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computeJpFurusato(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
