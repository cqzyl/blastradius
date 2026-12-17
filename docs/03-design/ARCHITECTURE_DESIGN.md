# 架构设计文档 — BlastRadius

> 文档编号：BR-ARCH-001｜版本：1.0｜日期：2026-12-17｜状态：已评审
> 配套：ADR-001~004、DETAIL_DESIGN.md、INTERFACE_CONTRACT.md

## 1. 架构目标与原则

| 原则 | 落地方式 |
|---|---|
| 确定性内核 | 所有数值计算集中在纯函数 `engine.js`，无 IO、无随机、无 LLM |
| 单一真相源 | 一个 `analyze()` 引擎，三种入口（agent/skill/MCP）共用，不重复实现 |
| 薄适配层 | handler（`index.js`）只做"取数 → 调引擎 → 包结果"，不含业务逻辑 |
| 零配置可验 | 沙箱数据内置于包内，安装即可用 |
| 渐进诚实 | 未实现的 live path 明确标注 stub，不伪装 |

## 2. C4 模型

### 2.1 Level 1 — 系统上下文

```
                ┌──────────────────┐
                │   用户/评委       │
                └────────┬─────────┘
                         │ 提问（自然语言 / MCP tool 调用）
        ┌────────────────┼────────────────┐
        ▼                ▼                ▼
   ┌─────────┐      ┌─────────┐     ┌──────────┐
   │ Rovo    │      │ Rovo    │     │ 外部 MCP  │
   │ Agent   │      │ Skill   │     │ 客户端    │
   └────┬────┘      └────┬────┘     └─────┬────┘
        └────────────────┼────────────────┘
                         ▼
              ┌────────────────────────┐
              │  BlastRadius (Forge)   │◄─── 安装/运行
              └───────────┬────────────┘     on Atlassian Cloud
                          │ 部署
              ┌───────────▼────────────┐
              │ Atlassian Forge 平台    │
              │ (demo Jira 站点)        │
              └────────────────────────┘
```

外部系统：Atlassian Cloud（身份、Forge runtime、Rovo）、外部 MCP 客户端（P2）。

### 2.2 Level 2 — 容器视图

```
┌─────────────────────────── Forge App: blastradius-app ───────────────────────────┐
│                                                                                   │
│  ┌───────────── 入口层 (manifest modules) ─────────────┐                          │
│  │ rovo:agent  │  rovo:skill  │  rovo:mcp                │                          │
│  │   advisor   │  blast-radius│  blastradius-mcp         │                          │
│  └────────────────────┬──────────────────────────────────┘                          │
│                       │ action keys                                                │
│  ┌────────────────────▼──────────────────────────────────┐                          │
│  │ Action 层 (index.js handlers)                          │                          │
│  │  analyzeBlastRadius │ listScenarios │ writeBackSummary  │                          │
│  └────────────────────┬──────────────────────────────────┘                          │
│                       │                                                            │
│  ┌────────────────────▼───────────┐  ┌──────────────────────┐                       │
│  │ 内核层 engine.js (纯函数)       │  │ 数据层 demo/seed.js   │                       │
│  │ trace/risk/owner/cycle/explain │◄─┤ 三沙箱场景            │                       │
│  └────────────────────────────────┘  └──────────────────────┘                       │
└───────────────────────────────────────────────────────────────────────────────────┘
```

### 2.3 Level 3 — 组件视图（engine.js）

```
analyze()
 ├─ traceDependents()   BFS + visited 环路保护 → dependents[], totalAffected, paths
 ├─ countCycles()       双向 depends-on 计数（去重）
 ├─ findOwner() + detectOrphan()  组件负责人 + 离职/缺失判定 → owners[], orphanCount
 ├─ riskScore()         六因子扣分 → score, band, deductions
 └─ explainEvidence()   dependents 附着 issue summary/status → 证据链
```

### 2.4 Level 4 — 关键代码结构
见 `DETAIL_DESIGN.md` 与源码。

## 3. 数据流

```
输入 issueKey
   │
   ▼
loadScenario(key) ── seed 命中? ──否──► {found:false, 提示沙箱 keys}
   │是
   ▼
engine.analyze(scenario)
   │  (纯函数，确定性)
   ▼
{found:true, risk, dependents, owners, cycles, evidenceCount, summary}
   │
   ▼
Rovo agent 解释数字（禁止重算） / MCP 直接返回 JSON / skill 指导 agent 调用
```

## 4. 部署架构

- **环境**：development（当前部署 v2.0.0），另由 forge create 生成 staging/production 空环境
- **站点**：demo site `one-atlas-wxjy.atlassian.net`（Jira），90 天有效
- **scope**：`read:jira-work`（最小声明）
- **合规**：符合 "Runs on Atlassian" 计划；Rovo 元数据提前满足 2027-01 强制要求

## 5. 质量属性场景

| 属性 | 场景 | 应对 |
|---|---|---|
| 确定性 | 评委重复问同一问题 | 纯函数无状态，输出恒定 |
| 健壮性 | 用户输入未知 key | found:false + 沙箱提示，不崩溃 |
| 安全 | 越权读取 | api.asUser() 设计遵循调用者权限；本期仅沙箱数据 |
| 可维护性 | 新增评分因子 | riskScore 集中，改一处即可；单测守护 |
| 诚实性 | 评委实测 live 功能 | 文案标注 sandbox，不夸大 |

## 6. 约束与决策记录
架构决策见同目录：
- ADR-001 确定性纯函数内核
- ADR-002 三面一引擎（agent/skill/MCP 共用）
- ADR-003 以云端注册脚手架为项目基底
- ADR-004 沙箱优先、live path 延后（诚实交付）
