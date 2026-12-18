# BlastRadius

> Deterministic blast-radius analysis for Jira changes — **four faces (Jira panel / Rovo agent / Rovo skill / MCP), one engine**.
> Built for Atlassian Codegeist 2026 — Apps for Software Teams. Current release **v3.10.0**.

## One line

Give BlastRadius one Jira change. Deterministic code computes what it breaks — a 0–100 safety score with a clickable evidence chain, including dependency cycles and departed/ownerless components. The same engine is exposed through four surfaces, so the number is identical everywhere. No LLM guessing.

## Demo video

[![BlastRadius demo](https://i.ytimg.com/vi/ZJeJMbDWaq4/hqdefault.jpg)](https://youtu.be/ZJeJMbDWaq4)

**BlastRadius — Know what your change breaks before you ship it** (1:59, public YouTube): https://youtu.be/ZJeJMbDWaq4

## Try it (judges)

1. Demo site: https://one-atlas-wxjy.atlassian.net (v3.10.0 installed, development)
2. **Fastest path**: open **ENGS-30** → `···` menu → **BlastRadius** panel. It reads the issue's real Jira links and shows **88/100 GO**, two dependent issues (ENGS-28/29), and `Data source: live Jira issues`.
3. Or open Rovo Studio → **BlastRadius Advisor** agent and ask a scenario question.
4. Or connect an MCP client to `https://mcp.atlassian.com/forge/75bbcef0-a88b-44aa-a9ce-b86728d70918` (site admin must enable external exposure in Connected apps).
5. **Zero-config built-in scenarios** (no data setup needed; hyphens/underscores/case-insensitive):
   - `PAY-412` → 72 / CAUTION
   - `AUTH-209` → 54 / CAUTION, flags a departed owner
   - `BILL-88` → 14 / BLOCK (no decision record, three open bugs)

> The built-in scenarios are fixed sample datasets (`demo/seed.js`) scored live by the real engine — clearly labelled as sandbox data, not presented as live Jira queries. Live mode reads actual issue links with `api.asUser()`.

## Four faces, one engine

| Surface | Module | What it does |
|---|---|---|
| Jira issue panel | `jira:issuePanel` | Analyse current issue in-place; score, evidence, owner gaps, data-source label |
| Rovo agent | `rovo:agent` | Conversational blast-radius advisor over the same three actions |
| Rovo skill | `rovo:skill` | Reusable skill other agents can invoke |
| MCP server | `rovo:mcp` | Exposes the same actions as tools to Cursor / Claude / ChatGPT |

Shared actions: `analyze-blast-radius`, `list-scenarios`, `write-back-summary`.

## Architecture

- **Deterministic core** — `src/engine.js` is a pure function: BFS dependency traversal with cycle guard, orphan/departed-owner detection, weighted risk scoring. No IO, no randomness, no LLM in the scoring path. The LLM only explains code-computed numbers.
- **Live + sandbox** — `src/live.js` reads real Jira issue links via `api.asUser().requestJira`; falls back to zero-config sandbox when no live data. Every result carries a `source` field.
- **Thin adapters** — handlers only fetch data → call the engine → shape the result. Identical logic across all four faces.
- **Permissions** — all actions run as the invoking user (`api.asUser()`), no shared service account, no external data copy. Declarative minimal scopes: `read:jira-work` + `write:jira-work`.
- **Gated write-back** — conclusions are written back to Jira as a real ADF comment only after explicit user confirmation; no confirmation, no write.

## Local verification

```bash
node --test test/*.test.js     # 22 tests, all passing
# forge lint                    # No issues found (requires token via env vars)
```

## Repo layout

```
blastradius-app/
├── manifest.yml                 # 6 modules: jira:issuePanel + agent/skill/mcp + action + function
├── src/
│   ├── engine.js                # pure scoring kernel: BFS / score / owner / cycles / evidence
│   ├── index.js                 # 3 action handlers (live-first + sandbox fallback)
│   ├── live.js                  # real Jira access via api.asUser()
│   ├── frontend/main-ui-kit/    # issue panel UI (JSX)
│   └── resolvers/               # UI panel resolver
├── demo/seed.js                 # three zero-config sandbox datasets
├── skills/blast-radius/SKILL.md
├── test/{engine,handler}.test.js
├── docs/                        # full SDLC docs → docs/README.md
└── CHANGELOG.md · CONTRIBUTING.md · LICENSE
```

## Docs

Full index: [`docs/README.md`](docs/README.md) (26 documents, full SDLC). Key entries:
- Submission copy: `docs/07-delivery/DEVPOST_SUBMISSION.md`
- Known limitations: `docs/07-delivery/KNOWN_LIMITATIONS.md`
- Review outcome: `docs/08-review/REVIEW_REPORT_ROUND2.md`
- Deployment: `docs/06-deployment/DEPLOY_RUNBOOK.md`

## Status

- ✅ v3.10.0 deployed to development + installed on demo site (Up-to-date); live path verified on ENGS-30 (88/100 GO)
- ✅ 22 tests passing, forge lint clean
- ✅ Public demo video published (1:59, all-English)
- ✅ Live test data set up on demo site (ENGS-30)
