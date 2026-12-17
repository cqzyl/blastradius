const assert = require('node:assert/strict');
const test = require('node:test');
const h = require('../src/index.js');

// Regression suite for the handler (adapter) layer.
// Catches the hyphen/underscore key bug found during SDLC phase-4 review:
// prompts tell users "PAY-412" but SCENARIOS object keys are "PAY_412".

test('analyzeBlastRadius: hyphenated key resolves (the user-facing form)', async () => {
  const r = await h.analyzeBlastRadius({ issueKey: 'PAY-412' });
  assert.equal(r.found, true);
  assert.equal(r.risk.score, 72);
  assert.equal(r.risk.band, 'CAUTION');
  assert.equal(r.dependents.length, 3);
});

test('analyzeBlastRadius: underscored key resolves too', async () => {
  const r = await h.analyzeBlastRadius({ issueKey: 'PAY_412' });
  assert.equal(r.found, true);
  assert.equal(r.risk.score, 72);
});

test('analyzeBlastRadius: case-insensitive key resolution', async () => {
  const r = await h.analyzeBlastRadius({ issueKey: 'pay-412' });
  assert.equal(r.found, true);
  assert.equal(r.risk.score, 72);
});

test('analyzeBlastRadius: three sandbox scores are exact and deterministic', async () => {
  const cases = [['PAY-412', 72], ['AUTH-209', 54], ['BILL-88', 14]];
  for (const [key, expected] of cases) {
    const a = await h.analyzeBlastRadius({ issueKey: key });
    const b = await h.analyzeBlastRadius({ issueKey: key });
    assert.equal(a.risk.score, expected, key);
    assert.equal(a.risk.score, b.risk.score, `${key} deterministic`);
  }
});

test('analyzeBlastRadius: unknown key returns found:false with sandbox hint', async () => {
  const r = await h.analyzeBlastRadius({ issueKey: 'NOPE-1' });
  assert.equal(r.found, false);
  assert.match(r.message, /PAY-412/);
});

test('analyzeBlastRadius: missing / non-string / empty issueKey handled', async () => {
  const missing = await h.analyzeBlastRadius({});
  assert.equal(missing.found, false);
  assert.match(missing.message, /Missing issueKey/);

  const nonString = await h.analyzeBlastRadius({ issueKey: 123 });
  assert.equal(nonString.found, false);
  assert.match(nonString.message, /must be a string/);

  const empty = await h.analyzeBlastRadius({ issueKey: '   ' });
  assert.equal(empty.found, false);
  assert.match(empty.message, /Empty issueKey/);
});

test('listScenarios: returns three scenarios with expected scores', async () => {
  const r = await h.listScenarios();
  assert.equal(r.scenarios.length, 3);
  const byKey = Object.fromEntries(r.scenarios.map((s) => [s.key, s.expectedScore]));
  assert.equal(byKey.PAY_412, 72);
  assert.equal(byKey.AUTH_209, 54);
  assert.equal(byKey.BILL_88, 14);
});

test('writeBackSummary: requires explicit confirmation', async () => {
  const r = await h.writeBackSummary({ issueKey: 'PAY-412', confirmed: false });
  assert.equal(r.written, false);
  const absent = await h.writeBackSummary({ issueKey: 'PAY-412' });
  assert.equal(absent.written, false);
});

test('writeBackSummary: confirmed returns sandbox preview, not a real write', async () => {
  const r = await h.writeBackSummary({ issueKey: 'PAY-412', confirmed: true });
  assert.equal(r.written, true);
  assert.equal(r.mode, 'sandbox');
  assert.match(r.comment, /72\/100 CAUTION/);
});

test('writeBackSummary: unknown issue with confirmed does not write', async () => {
  const r = await h.writeBackSummary({ issueKey: 'NOPE', confirmed: true });
  assert.equal(r.written, false);
  assert.equal(r.reason, 'unknown-issue');
});
