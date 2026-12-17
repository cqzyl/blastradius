/**
 * BlastRadius - deterministic dependency / blast-radius engine.
 * Pure functions only. No Forge runtime, no network, no LLM.
 * All numbers are computed here; the LLM may only explain these results.
 */

/** @typedef {{key:string, type:string, links?:string[], summary?:string, status?:string}} Issue */
/** @typedef {{from:string, to:string, kind:string}} Edge */

/**
 * Trace all dependents of a start issue over a directed graph (BFS).
 * Handles cycles via a visited set. Returns nodes reached and the path taken.
 */
function traceDependents(startKey, edges, maxDepth = 4) {
  const adj = new Map();
  for (const e of edges) {
    if (!adj.has(e.from)) adj.set(e.from, []);
    adj.get(e.from).push(e.to);
  }
  const visited = new Set([startKey]);
  let frontier = [startKey];
  const paths = { [startKey]: [startKey] };
  const found = [];
  for (let depth = 1; depth <= maxDepth && frontier.length; depth++) {
    const next = [];
    for (const node of frontier) {
      for (const to of adj.get(node) || []) {
        if (visited.has(to)) continue; // cycle guard
        visited.add(to);
        paths[to] = [...(paths[node] || [node]), to];
        found.push({ key: to, depth, via: node, path: paths[to] });
        next.push(to);
      }
    }
    frontier = next;
  }
  return { start: startKey, dependents: found, totalAffected: found.length };
}

/** Find the owner of a component from an ownership edge set. */
function findOwner(component, edges) {
  const ownedBy = edges.find(
    (e) => e.kind === 'owned-by' && (e.from === component || e.to === component)
  );
  if (!ownedBy) return { component, owner: null, confidence: 0 };
  const owner = ownedBy.from === component ? ownedBy.to : ownedBy.from;
  return { component, owner, confidence: 1 };
}

/** Detect "orphan" owners: owner marked as left the org. */
function detectOrphan(ownerResult, departed = []) {
  if (!ownerResult.owner) return { ...ownerResult, orphan: true, reason: 'no-owner' };
  if (departed.includes(ownerResult.owner)) {
    return { ...ownerResult, orphan: true, reason: 'owner-departed' };
  }
  return { ...ownerResult, orphan: false };
}

/**
 * Compute a blast-radius risk score 0..100 from deterministic factors.
 * Every factor is code-computed; no model involved.
 */
function riskScore(input) {
  const {
    dependents = 0,
    maxDepth = 0,
    orphanCount = 0,
    cycles = 0,
    hasAdr = true,
    unclosedBugs = 0,
  } = input;
  let score = 100;
  const deductions = [];
  const sub = (label, amount) => {
    const a = Math.min(amount, score);
    score -= a;
    deductions.push({ label, amount: a });
  };
  if (dependents > 0) sub('dependents', Math.min(40, dependents * 6));
  if (maxDepth >= 2) sub('deep-chain', (maxDepth - 1) * 5);
  if (orphanCount > 0) sub('orphan-owner', orphanCount * 15);
  if (cycles > 0) sub('cycles', cycles * 10);
  if (!hasAdr) sub('no-decision-record', 20);
  if (unclosedBugs > 0) sub('unclosed-bugs', Math.min(20, unclosedBugs * 4));
  score = Math.max(0, Math.round(score));
  return { score, band: bandOf(score), deductions, totalDeducted: 100 - score };
}

function bandOf(score) {
  if (score >= 80) return 'GO';
  if (score >= 50) return 'CAUTION';
  if (score >= 25) return 'HIGH-RISK';
  return 'BLOCK';
}

/** Build a human-readable evidence chain; every claim references a real key. */
function explainEvidence(traceResult, issues = []) {
  const byKey = new Map(issues.map((i) => [i.key, i]));
  return traceResult.dependents.map((d) => {
    const issue = byKey.get(d.key);
    return {
      key: d.key,
      depth: d.depth,
      via: d.via,
      path: d.path.join(' -> '),
      summary: issue ? issue.summary : '(no summary available)',
      status: issue ? issue.status : 'unknown',
    };
  });
}

/** Count cycles in an undirected sense (A->B and B->A) for reporting. */
function countCycles(edges) {
  const set = new Set(edges.map((e) => `${e.from}|${e.to}`));
  let n = 0;
  for (const e of edges) {
    if (e.kind !== 'depends-on') continue;
    if (set.has(`${e.to}|${e.from}`) && e.from < e.to) n++;
  }
  return n;
}

/** Full analysis pipeline used by all three faces (UI / agent / MCP). */
function analyze({ startKey, edges, issues, components, departed, hasAdr, unclosedBugs }) {
  const trace = traceDependents(startKey, edges);
  const cycles = countCycles(edges);
  const owners = (components || []).map((c) =>
    detectOrphan(findOwner(c, edges), departed || [])
  );
  const orphanCount = owners.filter((o) => o.orphan).length;
  const maxDepth = trace.dependents.reduce((m, d) => Math.max(m, d.depth), 0);
  const risk = riskScore({
    dependents: trace.totalAffected,
    maxDepth,
    orphanCount,
    cycles,
    hasAdr,
    unclosedBugs,
  });
  return {
    start: startKey,
    risk,
    dependents: explainEvidence(trace, issues || []),
    owners,
    cycles,
    evidenceCount: trace.totalAffected + owners.length + cycles,
  };
}

module.exports = {
  traceDependents,
  findOwner,
  detectOrphan,
  riskScore,
  bandOf,
  explainEvidence,
  countCycles,
  analyze,
};
