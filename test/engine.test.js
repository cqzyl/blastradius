const assert = require('node:assert/strict');
const test = require('node:test');
const e = require('../src/engine.js');
const { PAY_412, AUTH_209, BILL_88 } = require('../demo/seed.js');

test('traceDependents: BFS reaches transitive dependents', () => {
  const edges = [
    { from: 'A', to: 'B', kind: 'depends-on' },
    { from: 'B', to: 'C', kind: 'depends-on' },
    { from: 'C', to: 'D', kind: 'depends-on' },
  ];
  const r = e.traceDependents('A', edges);
  assert.equal(r.totalAffected, 3);
  assert.equal(r.dependents.find((d) => d.key === 'D').depth, 3);
});

test('traceDependents: cycle does not loop forever', () => {
  const edges = [
    { from: 'A', to: 'B', kind: 'depends-on' },
    { from: 'B', to: 'A', kind: 'depends-on' },
  ];
  const r = e.traceDependents('A', edges);
  assert.equal(r.totalAffected, 1);
});

test('findOwner + detectOrphan: departed owner flagged', () => {
  const edges = [{ from: 'payments-core', to: 'alice', kind: 'owned-by' }];
  const o = e.detectOrphan(e.findOwner('payments-core', edges), ['alice']);
  assert.equal(o.owner, 'alice');
  assert.equal(o.orphan, true);
  assert.equal(o.reason, 'owner-departed');
});

test('findOwner: missing owner is orphan', () => {
  const o = e.findOwner('unknown-comp', []);
  assert.equal(o.owner, null);
});

test('riskScore: clean app scores 100 GO', () => {
  const r = e.riskScore({ dependents: 0, hasAdr: true });
  assert.equal(r.score, 100);
  assert.equal(r.band, 'GO');
});

test('riskScore: deductions are deterministic and never negative', () => {
  const r = e.riskScore({
    dependents: 10, maxDepth: 4, orphanCount: 3, cycles: 2, hasAdr: false, unclosedBugs: 8,
  });
  assert.equal(r.score, 0);
  assert.equal(r.band, 'BLOCK');
  assert.ok(r.totalDeducted <= 100);
});

test('bandOf boundaries', () => {
  assert.equal(e.bandOf(80), 'GO');
  assert.equal(e.bandOf(50), 'CAUTION');
  assert.equal(e.bandOf(25), 'HIGH-RISK');
  assert.equal(e.bandOf(24), 'BLOCK');
});

test('countCycles: symmetric depends-on counted once', () => {
  const edges = [
    { from: 'A', to: 'B', kind: 'depends-on' },
    { from: 'B', to: 'A', kind: 'depends-on' },
  ];
  assert.equal(e.countCycles(edges), 1);
});

test('analyze PAY-412: reproducible GO-ish score', () => {
  const a = e.analyze(PAY_412);
  const b = e.analyze(PAY_412);
  assert.equal(a.risk.score, b.risk.score); // deterministic
  assert.equal(a.start, 'PAY-412');
  assert.ok(a.evidenceCount > 0);
  console.log('  PAY-412 score:', a.risk.score, a.risk.band, 'evidence:', a.evidenceCount);
});

test('analyze AUTH-209: orphan owner lowers score', () => {
  const a = e.analyze(AUTH_209);
  console.log('  AUTH-209 score:', a.risk.score, a.risk.band, 'evidence:', a.evidenceCount);
  assert.ok(a.risk.score < 100);
  assert.ok(a.owners.some((o) => o.orphan));
});

test('analyze BILL-88: no ADR + orphan -> BLOCK', () => {
  const a = e.analyze(BILL_88);
  console.log('  BILL-88 score:', a.risk.score, a.risk.band, 'evidence:', a.evidenceCount);
  assert.equal(a.risk.band, 'BLOCK');
});

test('explainEvidence: every item references a key', () => {
  const issues = [{ key: 'X-1', summary: 'sample', status: 'In Progress' }];
  const trace = e.traceDependents('X-0', [{ from: 'X-0', to: 'X-1', kind: 'depends-on' }]);
  const out = e.explainEvidence(trace, issues);
  assert.equal(out[0].key, 'X-1');
  assert.equal(out[0].summary, 'sample');
});
