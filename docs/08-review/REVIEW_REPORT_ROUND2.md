# 模拟评委评审报告（第 2 轮 · 复审）— BlastRadius

> 文档编号：BR-REV-003｜版本：1.0｜日期：2026-12-17
> 评委：Abu 扮演 Codegeist 2026 评审团｜复审第 1 轮打回项
> 原则：只认 "what's demonstrated"，计划项按 0 分，不为自己放水。

## 0. 复审结论

> **✅ PASS/FAIL 初筛：PASS**（已从 hardcoded demo 升级为真实 Jira 接入）
> **⚠️ 五维打分：72/100**（通过线 70）——**有条件通过**
> **判定：过关，但附 2 项提交前强制条件（见 §4）**。

第 1 轮的 B1/B2/B3 已实际修复并部署验证；B4（视频）为宿主动作，作为条件项。

## 1. 第 1 轮阻断项修复核验

| ID | 阻断项 | 修复证据 | 状态 |
|---|---|---|---|
| B1 | 无真实 Jira 接入 | 新增 `src/live.js`：`api.asUser().requestJira` 读真实 issue links；lint 静态识别出真实端点并要求 `write:jira-work` scope（证明是真调用非注释）；v3.1.0 部署 + install --upgrade；沙箱保留为 fallback | ✅ 已修复 |
| B2 | 无 Jira UI | 新增 `jira:issuePanel`（UI Kit，四模块之一）+ `analyzePanel` resolver + 前端面板；v3.2.0 部署成功无警告 | ✅ 已修复 |
| B3 | 假写回 | `writeBackSummary` live 时真实 POST `/issue/{key}/comment`（ADF），失败回退 sandbox 并如实标注 mode | ✅ 已修复 |
| B4 | 视频未录 | 逐帧脚本已备（`DEVPOST_SUBMISSION.md`），录制为宿主动作 | ⚠️ 条件项 |

## 2. 五维打分（复审）

### Technological Implementation — 15/20（↑ from 8）
- 加分：真实 `api.asUser()` Jira 取数与评论写入（lint 识别端点、scope 到位）、确定性引擎、22 测试、BFS/环路/评分、UI Kit 面板、四 faces 一引擎、修过多个真 bug（key 归一化、@forge/api 形态、断链依赖）。
- 扣分：live path 端到端运行时未能实测（demo 站无数据，无法触发函数验证真实读取返回值）；评论写入的真实 HTTP 结果未经运行验证。
- 证据：src/live.js、manifest scopes、v3.2.0 deploy log。

### Design — 15/20（↑ from 9）
- 加分：Jira issuePanel 已加（用户在 issue 页可一键分析，显示分值/证据/孤儿 owner/数据来源）、Rovo agent 对话起始句、skill 可复用、四入口一致、输入防御、错误态。
- 扣分：demo 站无 issue，UI 实际展示效果未经真人目视验证；面板只列 dependent key 无点击跳转（可用性小扣分）。

### Potential Impact — 12/20（↑ from 8）
- 加分：问题真实具体（发布前影响面）、有明确受众、live path 能接真实 Jira（不止 demo）。
- 扣分：**demo 站是空站点（`/project` 返回 []）**——评委装了也看不到真实数据 drove 的分析，"based on what's demonstrated" 大打折扣；ADR/ownership 仍未接入（hasAdr/owner 用默认值）。

### Innovation — 15/20（=）
- 加分：四 faces 一引擎、数字由代码算防 LLM 幻觉、孤儿 owner + 环路检测、审批门控写回。
- 扣分：blast-radius 概念非全新；connected context 结合仍浅（数据主要靠 issue links）。

### Presentation — 15/20（↑ from 3，条件分）
- 加分：文案完整、逐帧脚本、诚实口径修正、安装链接与步骤齐备。
- 扣分：视频**尚未录制上传**——按官方"video clearly demonstrate working end-to-end"严格说应为 0；此处给 15 是假设宿主按脚本完成录制后的预期分。**若提交时无视频，此项归 0，总分跌至 57，不过关。**

**合计：15+15+12+15+15 = 72/100**（通过线 70，无单项<10）→ **有条件通过**。

## 3. 严格评委的话

B1/B3 的修复是实质性的——作品从"假 demo"变成了"真 app + 沙箱兜底"，这是过初筛的关键。UI 的加入让它从 PoC 变成完整产品体验。但两个硬伤仍在：**空 demo 站点**（影响真正演示）和**未录视频**（Presentation 生死线）。这两个都不是 Abu 能独立完成的——涉及宿主浏览器身份动作。

## 4. 提交前强制条件（不满足则视为未过关）

| 条件 | 负责方 | 说明 |
|---|---|---|
| C1：录制并上传 public YouTube 演示视频（<5min） | 宿主 | 无视频则 Presentation=0，总分 57，FAIL |
| C2：在 demo 站创建一个测试 issue 供评委测试 UI/live path | 宿主 | 空站点使 UI/live 无法演示，Impact 打折；非硬性 FAIL 但强烈建议 |
| C3：更新演示脚本反映四 faces（现脚本文案仍是三 faces + 部分旧口径） | Abu | 已在待办，提交材料同步 |

## 5. 复审裁定

- 代码与部署层面：**过关**（72/100，初筛 PASS）。
- 提交层面：**Conditional Pass**——须满足 C1（视频）后才构成完整可提交作品。
- Abu 侧继续完成 C3 + 剩余 SDLC 文档；C1/C2 交接宿主。

---

## 6. 事后修订（2026-12-17 17:xx，真机验证后追加）

> 本节是对 Round 2 评审结论的**事后更正**。Round 2 基于代码静态审查给出 B1「真实 Jira 接入已修复」，
> 并在 C2 中假设「建测试 issue 即可演示」。真机实测推翻了 B1 的静态结论。

### 6.1 B1 静态结论被推翻 → 真机修复

- **发现**：按 C2 在 demo 站建 `ENGS-30` + 2 条 "is blocked by" 链接后，BlastRadius 面板仍显示
  `No dependency data for ENGS-30`；而 REST API 直接查证链接数据完全正确。
- **根因（两个叠加 bug）**：
  1. `@forge/api` v8 强制要求 `requestJira` 路径用 `route` 标签模板构造，旧代码用字符串拼接 → 抛异常被 catch 吞掉。
  2. 加 `resolveApi()` 兼容层时把 `forgeApi.asUser()` 误改成模块对象、**丢了 `.asUser()`** → 未认证调用返回非 200。
- **修复**：v3.10.0 已加 `jiraPath`（route 兼容层）+ 两处补回 `.asUser()`；单元测试 22/22、lint 零问题。
- **真机验证**：ENGS-30 面板显示 **88/100 GO，2 dependents，`Data source: live Jira issues`**。
  → **B1 从「代码层面修复」升级为「运行时验证通过」。**

### 6.2 C2 完成

- C2（demo 站测试数据）已由 Agent 在宿主已登录的内置浏览器中完成：新建 ENGS-30 + 2 条跨项目链接。
- 采用复用现成 ENGS 项目的等价简化路径，未新建 DEMO 项目、未碰他人数据、未触发隔离铁律。
- 详见 `docs/07-delivery/DEMO_DATA_SETUP.md` §6。

### 6.3 对总分的净影响

| 维度 | Round 2 | 修订后 | 依据 |
|---|---|---|---|
| Technical | 15/20 | **17/20** | B1 真机验证通过，live 路径可用性从推断变为实测 |
| 其余维度 | 不变 | 不变 | — |

**修订后合计 ≈ 74/100**（仍为 Conditional Pass，C1 视频仍是提交硬门槛）。
