# BlastRadius

> Deterministic blast-radius analysis for Jira changes — three faces (Rovo agent / skill / MCP), one engine.
> Codegeist 2026 参赛作品。开发主体：Abu；宿主：陈强。

## 一句话
给一个 Jira 改动，用**确定性代码**算出"会波及谁/什么"，给可点证据链；同一引擎通过 Rovo agent、Rovo skill、MCP 三种入口暴露，数字永远一致。

## 快速开始（评委）
1. 站点：`https://one-atlas-wxjy.atlassian.net`（demo Jira，已安装 v2）
2. 在 Rovo Studio 启用 **BlastRadius Advisor**，问："What will PAY-412 break?"
3. 或用 MCP 客户端连接 `https://mcp.atlassian.com/forge/75bbcef0-a88b-44aa-a9ce-b86728d70918`（需管理员在 Connected apps 开启外部暴露）
4. 三个沙箱：`PAY-412`(72/CAUTION)、`AUTH-209`(54/CAUTION)、`BILL-88`(14/BLOCK)，连字符/下划线/大小写均可

## 目录结构
```
blastradius-app/
├── manifest.yml              # Forge 模块声明（agent/skill/mcp + 3 actions）
├── src/
│   ├── engine.js             # 纯函数内核：BFS/评分/owner/环路/证据链
│   └── index.js              # 3 个 action handler（适配层，含输入校验）
├── demo/seed.js              # 三沙箱数据集
├── skills/blast-radius/SKILL.md
├── test/
│   ├── engine.test.js        # 12 单测（引擎）
│   └── handler.test.js       # 10 集成测试（handler，含 key 归一化回归）
├── docs/                     # SDLC 全套文档（见下）
├── package.json
└── DEPLOY / DEVPOST 详见 docs/
```

## 本地测试
```bash
node --test test/*.test.js     # 22 tests, all passing
```

## 架构要点
- **确定性内核**：所有数字来自 `engine.js` 纯函数，无 IO/随机/LLM。LLM 只解释。
- **三面一引擎**：agent/skill/mcp 共用 3 个 action → 同一 `analyze()`。
- **薄适配层**：handler 只做取数→调引擎→包结果。
- **诚实边界**：当前为沙箱构建，live Jira 取数/真实写回为规划（见 `docs/07-delivery/KNOWN_LIMITATIONS.md`）。

## 文档索引
见 [`docs/README.md`](docs/README.md)（阶段 8 生成）。核心文档：
- 立项：`docs/01-charter/PROJECT_CHARTER.md`
- 需求：`docs/02-requirements/REQUIREMENTS_SPEC.md`
- 设计：`docs/03-design/ARCHITECTURE_DESIGN.md` + `ARCHITECTURE_DECISION_RECORDS.md`
- 部署：`docs/06-deployment/DEPLOY_RUNBOOK.md`
- 提交：`docs/07-delivery/DEVPOST_SUBMISSION.md`

## 状态
- ✅ 已部署 development **v2.1.0**（含 handler key 归一化修复），安装到 demo Jira 站点，Up-to-date
- ✅ 22 个自动化测试全过、forge lint 零问题
- 详见 `CHANGELOG.md` 与 `docs/05-testing/TEST_REPORT.md`
