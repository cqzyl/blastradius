# 接口契约 — BlastRadius Actions

> 文档编号：BR-IFC-001｜版本：1.0｜日期：2026-12-17
> 三个 action 由 `rovo:agent` / `rovo:skill` / `rovo:mcp` 共同引用（三面一引擎）。

## 通用约定
- 传输：Forge function 调用，payload 为 JSON 对象
- 所有 action 经 `src/index.js` handler，底层调用 `engine.analyze()`
- 数值字段均为代码计算，LLM 不得重算（见 prompt 约束）

---

## 1. analyze-blast-radius

**Verb**：GET｜**Handler**：`index.analyzeBlastRadius`

### Input
| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| issueKey | string | 是 | Jira issue key，如 `PAY-412`；沙箱：PAY-412 / AUTH-209 / BILL-88 |

### Output（found=true）
```json
{
  "found": true,
  "start": "PAY-412",
  "risk": {
    "score": 72,
    "band": "CAUTION",
    "deductions": [{"label":"dependents","amount":18},{"label":"deep-chain","amount":10}],
    "totalDeducted": 28
  },
  "dependents": [
    {"key":"PAY-415","depth":1,"via":"PAY-412","path":"PAY-412 -> PAY-415","summary":"Payment intent schema v2","status":"In Progress"}
  ],
  "owners": [{"component":"payments-core","owner":"alice","confidence":1,"orphan":false}],
  "cycles": 0,
  "evidenceCount": 5,
  "summary": "PAY-412: 72/100 CAUTION; 3 dependent(s); 5 evidence item(s)."
}
```

### Output（found=false）
```json
{"found": false, "issueKey": "NOT-EXIST", "message": "No dependency data for NOT-EXIST. Try a sandbox key: PAY-412, AUTH-209, BILL-88."}
```

---

## 2. list-scenarios

**Verb**：GET｜**Handler**：`index.listScenarios`

### Input
| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| detail | string | 否 | 选填；`full` 可含场景备注（当前实现忽略该字段，仅保留契约位） |

### Output
```json
{
  "scenarios": [
    {"key":"PAY_412","expectedScore":72,"band":"CAUTION"},
    {"key":"AUTH_209","expectedScore":54,"band":"CAUTION"},
    {"key":"BILL_88","expectedScore":14,"band":"BLOCK"}
  ],
  "note": "Load any key with analyzeBlastRadius. Numbers are deterministic and reproducible."
}
```
> 注意：返回的 key 为 `SCENARIOS` 对象键（下划线），而 analyze 接受连字符形式（PAY-412）。调用方需用连字符 key 调 analyze。该差异在 US-04 中通过"可用任一 key 直接调用"覆盖，属已知接口细节。

---

## 3. write-back-summary

**Verb**：CREATE｜**Handler**：`index.writeBackSummary`

### Input
| 字段 | 类型 | 必填 | 说明 |
|---|---|---|---|
| issueKey | string | 是 | 要写回的 issue（默认 PAY-412） |
| confirmed | boolean | 是 | 必须用户显式确认为 true 才写回 |

### Output（未确认）
```json
{"written": false, "reason": "Requires explicit confirmation (confirmed=true)."}
```

### Output（确认，沙箱模式）
```json
{
  "written": true,
  "issueKey": "PAY-412",
  "comment": "BlastRadius: 72/100 CAUTION. 3 dependent(s). Highest-signal evidence: PAY-415.",
  "mode": "sandbox"
}
```
> **诚实声明**：`mode:'sandbox'` 表示评论为预览，未真正写入生产 Jira。生产写入路径 `api.asUser().requestJira(...)` 为 TODO 占位（见 DETAIL_DESIGN §5、KNOWN_LIMITATIONS）。

---

## 4. 三面引用一致性（lint 守护）

| Action key | rovo:agent.actions | rovo:skill.dependencies.tools | rovo:mcp.tools |
|---|---|---|---|
| analyze-blast-radius | ✅ | ✅ | ✅ |
| list-scenarios | ✅ | ✅ | ✅ |
| write-back-summary | ✅ | ✅ | ✅ |

`forge lint` 已验证：零 error、零 warning。manifest 交叉引用无悬空。
