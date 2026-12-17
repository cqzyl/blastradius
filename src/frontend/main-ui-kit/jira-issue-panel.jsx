import React, { useEffect, useState } from 'react';
import ForgeReconciler, {
  Text, Heading, Button, Stack, Inline, Lozenge, SectionMessage, Spinner, useProductContext
} from '@forge/react';
import { invoke } from '@forge/bridge';

/**
 * BlastRadius issue panel — renders the deterministic release-safety score
 * for the issue the panel is opened on. Calls the same analyze engine as
 * the Rovo agent and MCP tools (four faces, one engine).
 */
const App = () => {
  const context = useProductContext();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const issueKey = context && context.extension && context.extension.issue
    ? context.extension.issue.key
    : null;

  const runAnalysis = async (key) => {
    if (!key) return;
    setLoading(true);
    setError(null);
    try {
      const r = await invoke('analyzePanel', { issueKey: key });
      if (r && r.found) setResult(r);
      else setError(r && r.message ? r.message : 'No dependency data for this issue.');
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (issueKey) runAnalysis(issueKey);
    else if (context) { setLoading(false); setError('No issue context available.'); }
  }, [issueKey, context]);

  const bandAppearance = result ? ({
    GO: 'success', CAUTION: 'warning', 'HIGH-RISK': 'removed', BLOCK: 'removed'
  }[result.risk.band] || 'default') : 'default';

  return (
    <Stack space="space.150">
      <Heading size="small">BlastRadius — release safety</Heading>
      <Text>Analysis for issue {issueKey || '(loading context…)'}</Text>

      {loading && (
        <Inline space="space.100">
          <Spinner size="small" />
          <Text>Analyzing dependency graph…</Text>
        </Inline>
      )}

      {error && (
        <SectionMessage appearance="warning">
          <Text>{error}</Text>
        </SectionMessage>
      )}

      {result && (
        <>
          <Inline space="space.100">
            <Text>Safety score:</Text>
            <Text>{result.risk.score}/100</Text>
            <Lozenge appearance={bandAppearance}>{result.risk.band}</Lozenge>
          </Inline>
          <Text>
            {result.dependents.length} dependent issue(s) · {result.evidenceCount} evidence item(s)
          </Text>

          {result.dependents.length > 0 && (
            <Stack space="space.050">
              <Text>Affected issues:</Text>
              {result.dependents.slice(0, 8).map((d) => (
                <Text key={d.key}>- {d.key} (depth {d.depth}) — {d.summary}</Text>
              ))}
            </Stack>
          )}

          {result.owners && result.owners.some((o) => o.orphan) && (
            <SectionMessage appearance="warning">
              <Text>Orphan owner detected: a component has a departed or missing owner.</Text>
            </SectionMessage>
          )}

          <Text>
            Data source: {result.source === 'live' ? 'live Jira issues' : 'zero-config sandbox'}
          </Text>
          <Button onClick={() => runAnalysis(issueKey)}>Re-analyze</Button>
        </>
      )}
    </Stack>
  );
};

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
