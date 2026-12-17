# 软件需求规格说明书（SRS）— BlastRadius

> 文档编号：BR-SRS-001｜版本：1.0｜日期：2026-12-17｜状态：已评审
> 优先级：P0 必须（本期交付）｜P1 重要（本期尽力）｜P2 规划（本期不做，见 KNOWN_LIMITATIONS）

## 1. 引言

### 1.1 目的
定义 BlastRadius 的功能与非功能需求，作为设计、实现、测试与验收的基准。

### 1.2 范围
一个部署在 Atlassian Forge 上的应用，通过确定性算法评估 Jira 变更的影响面，并以 Rovo agent、Rovo skill、MCP 三种入口暴露。

### 1.3 术语表
| 术语 | 定义 |
|---|---|
| Blast Radius（爆炸半径） | 一个变更直接或间接影响到的下游元素集合 |
| Dependent | 依赖起始 issue 的下游 issue |
| Orphan owner | 组件负责人缺失或已离职 |
| ADR | Architecture Decision Record，架构决策记录，此处泛指决策文档 |
| Sandbox | 内置零配置演示数据集 |
| Face | 能力暴露入口（agent / skill / MCP） |

## 2. 总体描述

### 2.1 用户画像
- **主用户**：准备合并/发布改动的软件工程师、Tech Lead
- **次用户**：需要理解变更风险的产品/QA
- **验收用户**：Codegeist 评委（零配置、快速体验、看是否"真会动手"）

### 2.2 运行环境
- Atlassian Forge 平台，runtime `nodejs26.x`，arm64
- 安装目标：Jira（demo 站点 `one-atlas-wxjy.atlassian.net`）
- 外部 MCP 客户端（Cursor/Claude/ChatGPT）为 P2 规划入口

## 3. 功能需求

### FR-01 影响面遍历（P0）
系统 MUST 从给定 issue key 出发，沿 `depends-on` 有向边做 BFS 遍历，找出所有下游 dependents（默认最大深度 4）。
- FR-01.1 MUST 用 visited 集合做环路保护，不得无限循环
- FR-01.2 每个 dependent MUST 记录 key、depth、via、完整 path

### FR-02 孤儿 owner 检测（P0）
系统 MUST 从 `owned-by` 边解析组件负责人，并标记 `departed` 列表中的人为孤儿 owner。
- FR-02.1 无 owner 的组件 MUST 标记为 `orphan: true, reason: 'no-owner'`
- FR-02.2 离职 owner MUST 标记为 `orphan: true, reason: 'owner-departed'`

### FR-03 环路检测（P0）
系统 MUST 统计 `depends-on` 的双向环（A→B 且 B→A），每对只计一次（`e.from < e.to` 去重）。

### FR-04 风险评分（P0）
系统 MUST 以 100 为满分，按以下六因子扣分，输出 0–100 整数分值与分档：
| 因子 | 扣分规则 |
|---|---|
| dependents | min(20, count×6) 上限 40（注：实现为 `Math.min(40, count*6)`） |
| deep-chain | depth≥2 时 (maxDepth−1)×5 |
| orphan-owner | orphanCount×15 |
| cycles | cycles×10 |
| no-decision-record | hasAdr=false 时扣 20 |
| unclosed-bugs | min(20, count×4) |

分档：≥80 GO｜≥50 CAUTION｜≥25 HIGH-RISK｜<25 BLOCK。
- FR-04.1 分值 MUST 由纯函数计算，LLM 不得重新计算或估计
- FR-04.2 每次计算 MUST 返回 deductions 明细（每项 label + amount）

### FR-05 证据链输出（P0）
系统 MUST 为每条 dependent 输出可点击的 issue key、路径与摘要；每个结论 MUST 引用真实 key，不得编造。

### FR-06 三入口暴露（P0）
同一 `analyze` 引擎 MUST 同时通过以下模块暴露：
- FR-06.1 `rovo:agent`（blast-radius-advisor）：含 prompt、4 个对话起始句、3 个 actions、1 个 skill
- FR-06.2 `rovo:skill`（blast-radius）：声明 3 个依赖工具
- FR-06.3 `rovo:mcp`（blastradius-mcp）：暴露 3 个 tools

### FR-07 三个 Action（P0）
| Action key | Verb | 输入 | 输出 |
|---|---|---|---|
| analyze-blast-radius | GET | issueKey(string,必填) | found/risk/dependents/owners/cycles/evidenceCount/summary |
| list-scenarios | GET | detail(string,选填) | scenarios[key→expectedScore,band] + note |
| write-back-summary | CREATE | issueKey(必填), confirmed(bool,必填) | written/issueKey/comment/mode |

### FR-08 审批门控写回（P0）
- FR-08.1 confirmed≠true MUST 返回 `written:false`，不得写回
- FR-08.2 当前写回为沙箱模拟（mode:'sandbox'），MUST NOT 宣称已写入生产 Jira

### FR-09 零配置沙箱（P1）
系统 MUST 内置三场景：PAY-412（72/CAUTION）、AUTH-209（54/CAUTION，含离职 owner+环路）、BILL-88（14/BLOCK，无 ADR+3 未闭 bug），安装后即可加载。

## 4. 非功能需求

### NFR-01 确定性
同一输入任意次调用输出完全一致（无随机、无时间依赖、无 LLM 参与数值）。

### NFR-02 可测试性
核心引擎为纯函数，单测覆盖率目标 ≥ 主要分支；现有 12 用例全过。

### NFR-03 安全与权限
- 声明最小 scope：`read:jira-work`
- 数据访问遵循调用者权限（设计上 `api.asUser()`）
- 不落地客户数据到磁盘

### NFR-04 合规
- 遵守 Atlassian Acceptable Use Policy（含 AI 条款）
- Rovo 元数据（tag/description/keywords）符合 2027-01 起的强制要求，提前满足

### NFR-05 诚实性
所有对外材料（Devpost 文案、演示脚本、README）MUST 如实区分已实现与规划中功能，不得夸大。

## 5. 需求追溯矩阵（节选）

| 需求 | 设计 | 实现 | 测试 |
|---|---|---|---|
| FR-01 | ARCH-DESIGN §4.1 | engine.js traceDependents | test: BFS/环路 |
| FR-02 | ARCH-DESIGN §4.2 | detectOrphan | test: 离职/无 owner |
| FR-03 | ARCH-DESIGN §4.3 | countCycles | test: AUTH-209 |
| FR-04 | DETAIL-DESIGN §3 | riskScore/bandOf | test: 三沙箱分值 |
| FR-05 | DETAIL-DESIGN §4 | explainEvidence | test: path/summary |
| FR-06/07 | INTERFACE-CONTRACT | manifest.yml + index.js | lint + 集成 |
| FR-08 | DETAIL-DESIGN §5 | writeBackSummary | test: confirmed 门控 |
| FR-09 | seed.js | 三场景 | test: 72/54/14 |

## 6. 验收标准（摘要）
详见 `docs/02-requirements/USER_STORIES.md` 各故事验收标准与 `docs/05-testing/TEST_PLAN.md`。
