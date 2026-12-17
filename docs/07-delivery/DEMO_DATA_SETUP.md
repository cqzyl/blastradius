# BlastRadius — Demo 站测试数据搭建方案（C2）

> 文档编号：BR-DEL-005｜版本：1.1｜日期：2026-12-17
> v1.1 更新：live 路径 discovered 并修复了一个真实运行时 bug（见 §6），demo 站已用 ENGS-30 完成实测。
> 目的：解决模拟评审 Round 2 的 C2 条件——demo 站 `one-atlas-wxjy.atlassian.net` 为空，
> 评委装了 app 却看不到 UI 面板 / live 取数的真实效果。
> 本文给出可照做的逐步操作，并明确 live 与 sandbox 两条演示路径的能力边界（避免货不对板）。

---

## 0. 先读这一节：一个必须纠正的认知

模拟评审 Round 2 曾建议"建测试 issue，加链接，让评委一次看到 72/54/14 三种效果"。
**按真实代码，这在 demo 站做不到，强行做会货不对板。** 原因有两层：

1. **72/54/14 是 sandbox 专属分数**，依赖 `demo/seed.js` 里硬编码的
   departed owner、无 ADR、未关闭 bug、环路、深链等因子。
   而 **live 路径（`src/live.js`）从真实 Jira 只读 `summary, status, issuelinks`**，
   owner / ADR / bug 全部是硬编码默认值（`components: []`、`hasAdr: true`、`unclosedBugs: 0`）。
2. **live 路径只读主 issue 自己的 issuelinks，不递归抓取下游 issue 的 links**。
   所以 live 图永远是"一层星形"：`maxDepth` 恒为 1、`cycles` 恒为 0、`orphanCount` 恒为 0。

由此推出 live 路径的真实评分公式（由 `src/engine.js` 的 `riskScore` 推得）：

```
live score = 100 - min(40, N × 6)
其中 N = 主 issue 上 "is blocked by" 链接的数量（即 inwardIssue 数）
```

也就是说：**live 路径的分数只由链接条数决定，且只落在 60–100 区间（GO / CAUTION），
永远到不了 HIGH-RISK 或 BLOCK。**

| "is blocked by" 链接数 N | live 分数 | 等级 |
|---|---|---|
| 1 | 94 | GO |
| 2 | 88 | GO |
| 3 | 82 | GO |
| 4 | 76 | CAUTION |
| 5 | 70 | CAUTION |
| 6 | 64 | CAUTION |
| 7+ | 60 | CAUTION |

**结论：两条路径必须分工演示，不能混为一谈。**

| 路径 | 演示什么 | 在哪触发 | 能看到的分数 |
|---|---|---|---|
| **A. live** | 面板读真实 Jira、真写回、permissions follow caller | Jira issue 页的 BlastRadius 面板，打开 DEMO-1 | 由链接数决定（建议 6 条 → 64 CAUTION） |
| **B. sandbox** | 确定性引擎全因子：72 / 54 / 14、孤儿 owner、环路、无 ADR | Rovo 对话 / MCP 工具传 `PAY-412`、`AUTH-209`、`BILL-88` | 72 / 54 / 14（固定可复现） |

> ⚠️ **隔离铁律：demo 站绝对不要建 key 为 `PAY-412` / `AUTH-209` / `BILL-88` 的 issue。**
> 一旦建了同名 issue，`resolveData()` 会优先命中 live 路径，把 sandbox 场景覆盖掉，
> 那三个分数和孤儿 owner 警告就都消失了。demo 站统一用 `DEMO-` 前缀，与 sandbox 完全隔离。

---

## 1. 路径 A：在 demo 站搭建 live 演示数据

### 1.1 前置确认（1 分钟）
- 用你的浏览器登录 https://one-atlas-wxjy.atlassian.net （评委入口，90 天有效）
- 确认 app 已安装且 Up-to-date：Developer Console →
  https://developer.atlassian.com/console/myapps/75bbcef0-a88b-44aa-a9ce-b86728d70918/monitoring/installations
  若不是 Up-to-date，先把 v3.2.0 部署升级到该站点。

### 1.2 创建项目
1. 顶部菜单 **Your work → Projects → Create project**
2. 选 **Scrum**（自带 standard issue types，链接类型齐全）
3. 项目名填 `BlastRadius Demo`，**项目 key 填 `DEMO`**
4. 创建完成。

### 1.3 创建 issue（7 个）
在项目里批量创建以下 issue（Summary 照填，类型都选 Task 即可）：

| Key | Summary | 作用 |
|---|---|---|
| DEMO-1 | Checkout service v2 rollout（主分析对象） | 评委打开它的面板 |
| DEMO-2 | Payment intent schema migration | 被依赖 |
| DEMO-3 | Coupon engine update | 被依赖 |
| DEMO-4 | Address validation service | 被依赖 |
| DEMO-5 | Receipt notification dispatcher | 被依赖 |
| DEMO-6 | Fraud scoring model bump | 被依赖 |
| DEMO-7 | Ledger posting adapter | 被依赖 |

### 1.4 加链接（关键步骤）
打开 **DEMO-1**，在右侧 **Links** 区域，添加 6 条链接：

- 对 DEMO-2 ~ DEMO-7，每条都选关系类型 **"is blocked by"**

即让 DEMO-1 显示 6 条 "is blocked by DEMO-2 … DEMO-7"。
（Jira 里对应 link type = Blocks，方向选 DEMO-1 是被阻塞方。）

### 1.5 验证 live 面板（评委看到的效果）
1. 打开 DEMO-1 详情页
2. 从右上角 **···（更多）菜单** 找到 **BlastRadius** 面板并展开
3. 面板自动分析，预期显示：
   - Safety score: **64/100**，Lozenge = **CAUTION**
   - 6 dependent issue(s) · 6 evidence item(s)
   - Affected issues 列出 DEMO-2 ~ DEMO-7（各 depth 1）
   - **Data source: live Jira issues** ← 这一行是 live 生效的证据
4. 点 **Re-analyze**，结果不变（确定性）。

> 若底部显示 `zero-config sandbox` 而不是 `live Jira issues`，说明 live 取数失败
> （权限/link 类型不对/站点未安装），面板回退到了沙箱。此时回到 1.2–1.4 排查，
> 或参照 `docs/06-deployment/TROUBLESHOOTING_FAQ.md`。

### 1.6 验证 live 写回（可选，视频 3:00–4:00 段用）
1. 在 Rovo / MCP 调用 `write-back-summary`，传 `issueKey: DEMO-1`、`confirmed: true`
2. 回到 DEMO-1，应出现一条 ADF 格式评论：
   `BlastRadius: 64/100 CAUTION. 6 dependent(s). Highest-signal evidence: DEMO-2.`
3. 若不传 `confirmed` 或传 false，不会写入——这是审批门控，视频里要念出来。

### 1.7 想调分数怎么办
按 §0 表格增删 DEMO-1 上的 "is blocked by" 链接数即可：
- 想要 82/GO → 保留 3 条
- 想要 64/CAUTION → 保留 6 条（推荐）
- 想要 60/CAUTION（最低）→ 7 条或以上

注意：live 路径**做不到** HIGH-RISK（<50）或 BLOCK（<25），那是 sandbox 的能力，别在 live 里硬凑。

---

## 2. 路径 B：sandbox 三场景演示（72 / 54 / 14）

### 2.1 前提
demo 站**没有** PAY-412 / AUTH-209 / BILL-88 这三个 key（见 §0 隔离铁律）。
这样传这些 key 时 live 取数会 miss，自动回退 sandbox，得到固定分数。

### 2.2 在 Rovo Studio 演示（视频 1:20–2:10 段）
入口：Jira → Rovo（左侧或顶部）→ 直接对话。
依次提问（用 agent 的 conversation starter 或照抄）：

| 提问 | 预期回答要点 |
|---|---|
| `What will PAY-412 break if we ship it?` | `72/100 CAUTION`；3 dependents（PAY-415→CHK-102→NOTIF-7） |
| `Who owns the components in AUTH-209?` / `What will AUTH-209 break?` | `54/100 CAUTION`；**departed owner dave**（孤儿 owner 警告）、环路、1 个未关闭 bug |
| `Is BILL-88 safe to release?` | `14/100 BLOCK`；无 ADR、3 个未关闭 bug、billing-core 缺 owner |

### 2.3 在 MCP 客户端演示（视频 2:10–3:00 段）
端点：`https://mcp.atlassian.com/forge/75bbcef0-a88b-44aa-a9ce-b86728d70918`
（外部客户端连接需站点管理员先在 Atlassian Administration → Connected apps 开启外部暴露；
若现场不便开启，视频改用 Rovo 演示同样内容，标注"同一引擎的 MCP 工具同源"。）

调用 `analyze-blast-radius` 工具，参数 `issueKey` 分别传 `PAY-412`、`AUTH-209`、`BILL-88`，
得到的数字与 §2.2 完全一致——这就是"four faces, one engine"的说服力。

### 2.4 为什么这三个分数固定（评委可能追问）
三个场景由 `demo/seed.js` 定义，数字由纯函数引擎算出，无 LLM 参与、可复现：
- **PAY-412 = 72**：3 dependents(−18) + 深度3链(−10) = 100−28
- **AUTH-209 = 54**：2 dependents(−12) + 深度2(−5) + 孤儿 owner dave(−15) + 环路(−10) + 1 bug(−4) = 100−46
- **BILL-88 = 14**：4 dependents(−24) + 深度4链(−15) + 无 ADR(−20) + 3 bugs(−12) + billing-core 缺 owner(−15) = 100−86

---

## 3. 视频脚本对应调整（替换 DEVPOST_SUBMISSION.md §演示视频脚本）

> ⚠️ **本节表格基于 §1 的 DEMO-1（6 条链接 = 64 CAUTION）理论方案。**
> 实际落地采用了 §6 的 ENGS-30（2 条链接 = **88 GO / two dependents**），
> 且已同步写入 `DEVPOST_SUBMISSION.md`。**以 DEVPOST_SUBMISSION.md 的脚本为准录制。**

| 时间 | 画面 | 旁白（口径已按真实能力修正） |
|---|---|---|
| 0:00–0:30 | 标题卡 + 问题 | "Before you ship, what breaks? The answer is scattered across Jira links and ownership knowledge. Engineers guess — or find out at 2am." |
| 0:30–1:20 | Jira 打开 **DEMO-1** → ··· 菜单 → **BlastRadius 面板**，自动分析，底部 **Data source: live Jira issues** | "Right inside Jira, the panel reads this issue's real links and scores the blast radius — 64 out of 100, CAUTION, six dependents. Computed by deterministic code, not an LLM." |
| 1:20–2:10 | Rovo 问 `AUTH-209` | "Same engine in Rovo. Here I load the built-in AUTH-209 scenario: 54 out of 100, and it flags a departed owner — the highest-signal risk. One engine, consistent answers." |
| 2:10–3:00 | MCP 客户端（或 Rovo，见 §2.3）调用 `BILL-88` | "The same actions are exposed as MCP tools. BILL-88 comes back 14 out of 100, BLOCK — no decision record, three open bugs. Four surfaces, one number." |
| 3:00–4:00 | 面板/Rovo 确认 → `write-back-summary` → DEMO-1 出现真实评论 | "With explicit confirmation, the conclusion is written back as a real Jira comment. No confirmation, no write." |
| 4:00–5:00 | 结尾卡 | "BlastRadius. Four faces — Jira panel, Rovo agent, reusable skill, MCP — one deterministic engine. Try the three zero-config scenarios." |

> 旁白里 **live 段只说 64、sandbox 段才说 54/14**，不要混。这样评委实测时口径一致。

---

## 4. 验收清单（理论方案，实际以 §6.4 为准）

> 以下是 §1 DEMO 项目方案的验收清单；实际采用 ENGS-30 简化路径，请直接用 **§6.4 更新后的验收清单**。

- [ ] 项目 `DEMO` 已创建，站点不再为空
- [ ] DEMO-1 ~ DEMO-7 共 7 个 issue 已建
- [ ] DEMO-1 上有 6 条 "is blocked by" 链接（指向 DEMO-2~7）
- [ ] 打开 DEMO-1 的 BlastRadius 面板显示 **64/100 CAUTION**，底部 **Data source: live Jira issues**
- [ ] Re-analyze 结果不变（确定性）
- [ ] `write-back-summary` 确认后 DEMO-1 出现真实评论
- [ ] demo 站**没有** PAY-412 / AUTH-209 / BILL-88 同名 issue（隔离铁律）
- [ ] Rovo 传 `AUTH-209` 得 **54**，能看到 departed owner 警告
- [ ] Rovo/MCP 传 `BILL-88` 得 **14**，能看到无 ADR / 3 bugs
- [ ] 视频按 §3 修正后的口径录制（live 段 64、sandbox 段 54/14）
- [ ] public YouTube 视频上传（<5 分钟）→ 满足 C1

---

## 5. 边界与诚实声明

- 本方案只涉及在你的 demo 站点用你的浏览器建测试数据，不触碰任何个人社交/朋友圈线。
- live 路径的 owner / ADR / bug 数据本期未接入（见 `KNOWN_LIMITATIONS.md`），
  因此 live 演示不宣称 departed owner / 无 ADR 等能力——那些只在 sandbox 场景展示。
  视频旁白已按此口径修正，避免评委实测"货不对板"。
- 所有分数由 `src/engine.js` 纯函数计算，可在本地用 `node --test test/*.test.js` 复现（22/22 通过）。

---

## 6. 实际执行结果 & live 路径 bug 修复记录（2026-12-17，v1.1 新增）

### 6.1 采用的方案：复用现成项目，而非新建 DEMO 项目

demo 站 `one-atlas-wxjy.atlassian.net` 并非空站，已有 CLSD / CX / DESIGN / ENGS / INV 等十余个预置项目。
为不改动站点结构、不碰他人数据，实际采用 §1 的**等价简化版**：

- 在 **ENGS**（Engineering Support，company-managed 软件项目）新建 1 个主 issue：**`ENGS-30`**
  （Summary: "BlastRadius demo - Checkout service v2 rollout (live panel test)"）
- 给 ENGS-30 加 **2 条 "is blocked by" 链接** → `ENGS-28`、`ENGS-29`
- **没有**建 DEMO 项目，也**没有**建 DEMO-1~7（省去 7 次创建 + 6 次链接的繁琐，效果等价）

**实测结果（2026-12-17，app v3.10.0）：** 打开 ENGS-30 的 BlastRadius 面板显示

```
Safety score: 88/100  GO
2 dependent issue(s) · 2 evidence item(s)
  - ENGS-28 (depth 1) — check results from xyz model
  - ENGS-29 (depth 1) — New logo update
Data source: live Jira issues
```

完全符合 §0 公式（N=2 → 100−12=88）。**这意味着 §3 视频脚本中 live 段应把 "64" 改为 "88"，
"six dependents" 改为 "two dependents"**（若采用 ENGS-30 这条实际路径录制）。

### 6.2 发现并修复的真实运行时 bug（关键）

搭建数据过程中发现：**live 面板最初一直显示 "No dependency data for ENGS-30"**，
尽管 REST API 直接查证 ENGS-30 确有 2 条链接。这与 Round 2 报告"B1 已修复（真实 Jira 接入）"矛盾——
Round 2 只做了代码审查，未做真机验证。

用新 token 登录 Forge CLI（`forge whoami` 确认身份），把诊断信息临时输出到面板 UI，
逐个版本 bisect 定位到**两个叠加的真实 bug**：

| Bug | 现象 | 根因 | 修复 |
|---|---|---|---|
| **B1-a** | `requestJira` 抛异常："You must create your route using the 'route' export from '@forge/api'" | 新版 `@forge/api`（v8.6.1）强制要求路径用 `route` 标签模板构造，旧代码用普通字符串拼接 | `import { route }`，加 `jiraPath` 兼容层，所有 `requestJira` 路径改用 `route`...`` 模板标签 |
| **B1-b** | route 修好后 `fetchIssueGraph` 仍返回 null，但独立诊断探针同法调用却成功 | 加 `resolveApi()` 兼容层时把 `forgeApi.asUser()` 误改成 `resolveApi()`（模块对象），**丢了 `.asUser()`**；模块对象上的 `requestJira` 是未认证版本，直接返回非 200 | `const api = resolveApi().asUser()`，`fetchIssueGraph` 与 `writeComment` 两处都补上 |

> 排查方法：Forge development 环境的 `forge logs` 无输出（functionKey bucket 有记录但 totalLogs=0），
> 故把 `diagnose()` 结果拼进面板 `message` 字段，通过截图直接读取运行时状态——这是定位到
> "DIRECT=NULL 但 probe httpStatus=200" 这个关键矛盾的手段。修复后已移除全部临时诊断代码。

**修复验证链：**
- 单元测试 22/22 通过，`forge lint` No issues found
- 逐个版本部署 v3.3.0 → v3.10.0，每次刷新 ENGS-30 面板截图验证
- v3.9.0 起面板显示 88/100 GO + `Data source: live Jira issues`
- v3.10.0（清理诊断代码后的最终版）复测结果不变 ✅

### 6.3 对 Round 2 评审结论的修正

Round 2 报告 `08-review/REVIEW_REPORT_ROUND2.md` 曾给"有条件 PASS"，其中 B1（真实 Jira 接入）
依据的是**代码静态审查**。真机实测证明当时 B1 实际是坏的。本次修复后，B1 才真正成立。
**修正后的结论：live 路径已真机验证可用，B1 从"代码层面修复"升级为"运行时验证通过"。**

### 6.4 更新后的验收清单（替换 §4）

- [x] demo 站有可用于 live 演示的真实 issue（**ENGS-30**，2 条 is-blocked-by 链接）
- [x] ENGS-30 面板显示 **88/100 GO**，底部 **Data source: live Jira issues**（v3.10.0 实测）
- [x] Re-analyze 结果不变（确定性）
- [x] live 路径 `asUser()` + `route` bug 已修复并真机验证（v3.10.0）
- [x] demo 站**没有** PAY-412 / AUTH-209 / BILL-88 同名 issue（隔离铁律保持）
- [ ] （宿主）Rovo 传 `AUTH-209` 得 **54**，能看到 departed owner 警告
- [ ] （宿主）Rovo/MCP 传 `BILL-88` 得 **14**，能看到无 ADR / 3 bugs
- [ ] （宿主）视频按 §3 口径录（live 段改为 **88 / two dependents**，sandbox 段 54/14）
- [ ] （宿主）public YouTube 视频上传（<5 分钟）→ 满足 C1
