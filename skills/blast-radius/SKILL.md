---
name: blast-radius
description: Assess the blast radius of a Jira change before shipping. Use when asked whether an issue is safe to merge/release, who is affected, or what evidence exists. Always call the bundled actions; never invent numbers.
---

# Blast-radius assessment playbook

Use this workflow when a user asks about release readiness, affected teams, or change risk for a Jira issue.

## Tools declared in dependencies.tools

This skill uses each of its three declared tools as follows:

- `analyze-blast-radius` — main analysis. Pass `issueKey`; returns the deterministic score, dependents, owners and cycles. Called in step 1.
- `list-scenarios` — discovery entry point. Called when the user gives no issue key (step 1), to offer the three sandbox keys (PAY-412, AUTH-209, BILL-88).
- `write-back-summary` — approval-gated publish to the Jira issue. Called only in step 4 after the user explicitly confirms.

## Steps

1. Call `analyzeBlastRadius` (tool `analyze-blast-radius`) with the issue key. If the user did not give one, call `listScenarios` (tool `list-scenarios`) first and offer the three sandbox keys.
2. Read the returned `risk.score` / `risk.band` / `dependents` / `owners` / `cycles`. These numbers are computed by deterministic code — repeat them exactly, do not recalculate or estimate.
3. Cite at least one concrete issue key from `dependents[].key` as evidence. Every claim must link to a real key.
4. If any `owners[].orphan` is true, call out the departed/missing owner explicitly — this is the highest-value insight.
5. Only if the user explicitly asks to publish the result to Jira, call `writeBackSummary` (tool `write-back-summary`) with `confirmed=true`. Never do this implicitly.

## Output format

- One line: `SCORE/100 BAND — N dependents, M evidence items.`
- A short bullet list of affected keys with depth via path.
- One sentence naming the single most important risk (orphan owner / cycle / no decision record).
- Offer: "Write this back to the issue?" — but only ask, do not act.

## Boundaries

- Do not call an LLM to produce scores. Numbers come only from the action response.
- If action returns `found:false`, say so plainly and offer sandbox keys. Do not fabricate an analysis.
