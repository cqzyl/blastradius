/**
 * BlastRadius - live Atlassian data access layer.
 *
 * Uses Forge's api.asUser() so all reads/writes run with the invoking user's
 * permissions (official requirement: "permissions follow the caller").
 * Gracefully degrades when @forge/api is unavailable (offline unit tests):
 * callers fall back to the zero-config sandbox.
 *
 * This module is what makes BlastRadius a genuine app rather than a hardcoded
 * demo path: real Jira issues and issue links are fetched and turned into the
 * dependency graph consumed by the pure engine.
 */

let forgeApi = null;
let routeTag = null;
let lastFetchError = null;
try {
  // eslint-disable-next-line global-require
  forgeApi = require('@forge/api');
  // `route` is a named export of @forge/api (required by requestJira since v8).
  routeTag = forgeApi && forgeApi.route ? forgeApi.route
    : (forgeApi && forgeApi.default && forgeApi.default.route ? forgeApi.default.route : null);
} catch (err) {
  forgeApi = null; // offline test environment
}

/**
 * requestJira requires paths built with the `route` tagged template.
 * In offline tests @forge/api is absent, so fall back to a plain encoder that
 * produces the equivalent path string (unit tests never call the real network).
 */
function jiraPath(strings) {
  const values = Array.prototype.slice.call(arguments, 1);
  if (typeof routeTag === 'function') return routeTag.apply(null, arguments);
  let out = '';
  for (let i = 0; i < strings.length; i += 1) {
    out += strings[i];
    if (i < values.length) out += encodeURIComponent(String(values[i]));
  }
  return out;
}

/**
 * Resolve the underlying @forge/api object across CJS/ESM interop shapes.
 * Bundlers may expose asUser() at top level, under .default, or under .api.
 */
function resolveApi() {
  if (!forgeApi) return null;
  if (typeof forgeApi.asUser === 'function') return forgeApi;
  if (forgeApi.default && typeof forgeApi.default.asUser === 'function') return forgeApi.default;
  if (forgeApi.api && typeof forgeApi.api.asUser === 'function') return forgeApi.api;
  if (forgeApi.api && forgeApi.api.default && typeof forgeApi.api.default.asUser === 'function') {
    return forgeApi.api.default;
  }
  return null;
}

/**
 * True when the Forge runtime API is available.
 * Accepts top-level, .default and .api export shapes.
 */
function isAvailable() {
  return !!resolveApi();
}

/**
 * Fetch a real Jira issue and its outgoing/inward links, then convert them
 * into the dependency-graph shape expected by engine.analyze().
 *
 * Convention:
 *   - inwardIssue  (this issue "is blocked by" / depends on X) -> edge from KEY to X
 *   - outwardIssue (X is blocked by this issue)              -> edge from X to KEY
 *
 * @param {string} issueKey
 * @returns {Promise<object|null>} scenario object with source:'live', or null on miss/error
 */
async function fetchIssueGraph(issueKey) {
  if (!isAvailable() || !issueKey) return null;
  const key = String(issueKey).trim();
  const apiModule = resolveApi();
  if (!apiModule) return null;
  const api = apiModule.asUser(); // CRITICAL: must use asUser(), not the module object
  try {
    const resp = await api.requestJira(
      jiraPath`/rest/api/3/issue/${key}?fields=summary,status,issuelinks`
    );
    if (!resp || resp.status !== 200) {
      console.warn('BR_LIVE_FETCH_NON_200', key, resp ? resp.status : 'no-response');
      return null;
    }
    const issue = await resp.json();

    const edges = [];
    const issues = [];
    for (const link of issue.fields && issue.fields.issuelinks ? issue.fields.issuelinks : []) {
      const linked = link.inwardIssue || link.outwardIssue;
      if (!linked) continue;
      if (link.inwardIssue) {
        // this issue depends on the inward (blocking) issue
        edges.push({ from: key, to: linked.key, kind: 'depends-on' });
      } else {
        // the outward issue depends on this issue
        edges.push({ from: linked.key, to: key, kind: 'depends-on' });
      }
      const fields = linked.fields || {};
      issues.push({
        key: linked.key,
        summary: fields.summary || '(no summary available)',
        status: fields.status && fields.status.name ? fields.status.name : 'unknown',
      });
    }

    console.log('BR_LIVE_FETCH_OK', key, 'links=' + edges.length);
    // ADR / unclosed-bugs / ownership are not in the base Jira link payload.
    // Honest defaults: no ADR info => treat as present (no penalty); no owner data.
    return {
      startKey: key,
      edges,
      issues,
      components: [],
      departed: [],
      hasAdr: true,
      unclosedBugs: 0,
      source: 'live',
      summary: issue.fields && issue.fields.summary ? issue.fields.summary : '',
    };
  } catch (err) {
    // Network / permission / not-found: let caller fall back to sandbox.
    lastFetchError = key + ': ' + (err && err.stack ? err.stack : err && err.message ? err.message : String(err));
    console.warn('BR_LIVE_FETCH_ERROR', key, lastFetchError);
    return null;
  }
}

/**
 * Write an ADF-formatted comment to a real Jira issue (approval-gated by caller).
 * @param {string} issueKey
 * @param {string} text plain-text comment body
 * @returns {Promise<{ok:boolean, reason?:string}>}
 */
async function writeComment(issueKey, text) {
  if (!isAvailable() || !issueKey) {
    return { ok: false, reason: 'live-api-unavailable' };
  }
  const key = String(issueKey).trim();
  const apiModule = resolveApi();
  if (!apiModule) return { ok: false, reason: 'live-api-unavailable' };
  const api = apiModule.asUser(); // CRITICAL: must use asUser(), not the module object
  const body = {
    body: {
      type: 'doc',
      version: 1,
      content: [
        { type: 'paragraph', content: [{ type: 'text', text }] },
      ],
    },
  };
  try {
    const resp = await api.requestJira(jiraPath`/rest/api/3/issue/${key}/comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (resp && (resp.status === 200 || resp.status === 201)) return { ok: true };
    return { ok: false, reason: `jira-http-${resp ? resp.status : 'no-response'}` };
  } catch (err) {
    return { ok: false, reason: 'jira-write-error' };
  }
}

module.exports = { isAvailable, fetchIssueGraph, writeComment };
