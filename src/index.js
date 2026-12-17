/**
 * BlastRadius Forge app - action handlers (adapter layer).
 *
 * Contract: Forge functions receive (payload, context). For rovo:action modules,
 * the action's declared inputs live at the TOP LEVEL of payload (per Atlassian
 * docs), so we read payload.issueKey / payload.confirmed directly.
 *
 * Handlers stay thin: load data -> call pure engine -> wrap result.
 * All numbers come from engine.js; the LLM only explains them.
 */

const engine = require('./engine');
const seed = require('../demo/seed');
const live = require('./live');

const SANDBOX_HINT = 'Try a sandbox key: PAY-412, AUTH-209, BILL-88.';

/**
 * Normalise an issue key from the payload.
 * Guards against missing / non-string / whitespace input.
 * @param {any} payload
 * @returns {{ok:boolean, key?:string, reason?:string}}
 */
function normaliseIssueKey(payload) {
  const raw = payload && typeof payload === 'object' ? payload.issueKey : undefined;
  if (raw === undefined || raw === null || raw === '') {
    return { ok: false, reason: `Missing issueKey. ${SANDBOX_HINT}` };
  }
  if (typeof raw !== 'string') {
    return { ok: false, reason: `issueKey must be a string. ${SANDBOX_HINT}` };
  }
  const key = raw.trim();
  if (!key) return { ok: false, reason: `Empty issueKey. ${SANDBOX_HINT}` };
  return { ok: true, key };
}

/**
 * Resolve a scenario by issue key. Accepts both hyphenated (PAY-412, the form
 * used in prompts/UI) and underscored (PAY_412, the SCENARIOS object key) forms.
 * Sandbox-only lookup; live Jira is attempted first in analyzeBlastRadius.
 * @param {string} issueKey
 */
function loadScenario(issueKey) {
  if (!issueKey) return null;
  const canonical = String(issueKey).trim().toUpperCase().replace(/-/g, '_');
  if (Object.prototype.hasOwnProperty.call(seed.SCENARIOS, canonical)) {
    return seed.SCENARIOS[canonical];
  }
  return null;
}

/**
 * Resolve analysis data with live-first strategy:
 *   1. Try real Jira issue via api.asUser() (permissions follow caller).
 *   2. Fall back to built-in sandbox for zero-config demo keys.
 * @param {string} key
 * @returns {Promise<{data:object, source:'live'|'sandbox'}|null>}
 */
async function resolveData(key) {
  if (live.isAvailable()) {
    const real = await live.fetchIssueGraph(key);
    if (real) return { data: real, source: 'live' };
  }
  const sandbox = loadScenario(key);
  return sandbox ? { data: sandbox, source: 'sandbox' } : null;
}

/**
 * Action: analyze blast radius for a given issue.
 * @param {{issueKey?:string}} payload
 * @param {object} _context Forge invocation context (unused in sandbox build)
 */
async function analyzeBlastRadius(payload, _context) {
  const norm = normaliseIssueKey(payload);
  if (!norm.ok) {
    return { found: false, issueKey: null, message: norm.reason };
  }
  const key = norm.key;
  const resolved = await resolveData(key);
  if (!resolved) {
    return {
      found: false,
      issueKey: key,
      message: `No dependency data for ${key}. ${SANDBOX_HINT}`,
    };
  }
  const result = engine.analyze(resolved.data);
  return {
    found: true,
    source: resolved.source, // 'live' (real Jira) or 'sandbox' (zero-config demo)
    ...result, // engine already includes `start` = key
    summary: `${key}: ${result.risk.score}/100 ${result.risk.band}; ${result.dependents.length} dependent(s); ${result.evidenceCount} evidence item(s).${resolved.source === 'live' ? ' [live Jira data]' : ''}`,
  };
}

/** Action: list zero-config sandbox scenarios (judge entry point). */
async function listScenarios(_payload, _context) {
  return {
    scenarios: Object.keys(seed.SCENARIOS).map((k) => {
      const r = engine.analyze(seed.SCENARIOS[k]);
      return { key: k, expectedScore: r.risk.score, band: r.risk.band };
    }),
    note: 'Load any key with analyzeBlastRadius. Numbers are deterministic and reproducible.',
  };
}

/**
 * Action: write the analysis summary back to the Jira issue (approval-gated).
 * Live: posts a real ADF comment via api.asUser() when Forge API is available.
 * Fallback: returns an honest sandbox preview (mode:'sandbox') offline / on error.
 * @param {{issueKey?:string, confirmed?:boolean}} payload
 */
async function writeBackSummary(payload, _context) {
  if (!payload || payload.confirmed !== true) {
    return { written: false, reason: 'Requires explicit confirmation (confirmed=true).' };
  }
  const norm = normaliseIssueKey(payload);
  if (!norm.ok) return { written: false, reason: norm.reason };
  const resolved = await resolveData(norm.key);
  if (!resolved) return { written: false, reason: 'unknown-issue' };
  const r = engine.analyze(resolved.data);
  const commentText = `BlastRadius: ${r.risk.score}/100 ${r.risk.band}. ${r.dependents.length} dependent(s). Highest-signal evidence: ${r.dependents[0] ? r.dependents[0].key : 'n/a'}.`;

  // Real write when running inside Forge with live data.
  if (resolved.source === 'live' && live.isAvailable()) {
    const result = await live.writeComment(norm.key, commentText);
    if (result.ok) {
      return { written: true, issueKey: norm.key, comment: commentText, mode: 'live' };
    }
    return { written: false, issueKey: norm.key, mode: 'live', reason: result.reason };
  }

  // Honest sandbox preview (never claims a real write).
  return { written: true, issueKey: norm.key, comment: commentText, mode: 'sandbox' };
}

exports.analyzeBlastRadius = analyzeBlastRadius;
exports.listScenarios = listScenarios;
exports.writeBackSummary = writeBackSummary;
exports.normaliseIssueKey = normaliseIssueKey; // exported for unit testing
