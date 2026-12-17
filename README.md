# BlastRadius

> Deterministic blast-radius analysis for Jira changes — **four faces (Jira panel / Rovo agent / Rovo skill / MCP), one engine**.
> Codegeist 2026 参赛作品。开发主体：Abu；宿主：陈强。当前 v3.2.0，模拟评委第 2 轮 72/100 有条件通过。

## 一句话
给一个 Jira 改动，用**确定性代码**算出"会波及谁/什么"（0–100 安全分 + 可点证据链）；同一引擎通过 Jira 面板、Rovo agent、Rovo skill、MCP 四种入口暴露，数字永远一致。

## 快速开始（评委）
1. 站点：`https://one-atlas-wxjy.atlassian.net`（demo Jira，已安装 v3.2.0）
2. **最直接**：打开任一 issue → ••• 菜单 → **BlastRadius** 面板，自动分析当前 issue
3. 或 Rovo Studio 启用 **BlastRadius Advisor**，问："What will PAY-412 break?"
4. 或 MCP 客户端连接 `https://mcp.atlassian.com/forge/75bbcef0-a88b-44aa-a9ce-b86728d70918`（需管理员开启外部暴露）
5. 三个零配置沙箱：`PAY-412`(72/CAUTION)、`AUTH-209`(54/CAUTION)、`BILL-88`(14/BLOCK)，连字符/下划线/大小写均可
   - ⚠️ demo 站初始为空；测 UI 面板或 live 读取前请先建一个测试 issue，或直接用沙箱场景

## 目录结构
```
blastradius-app/
├── manifest.yml                 # 6 模块：jira:issuePanel + agent/skill/mcp + action + function
├── src/
│   ├── engine.js                # 纯函数内核：BFS/评分/owner/环路/证据链
│   ├── index.js                 # 3 action handler（live-first + 沙箱回退）
│   ├── live.js                  # 真实 Jira 接入（api.asUser）
│   ├── frontend/main-ui-kit/    # UI 面板前端（JSX）
│   └── resolvers/               # UI 面板 resolver
├── demo/seed.js                 # 三沙箱数据集
├── skills/blast-radius/SKILL.md
├── test/{engine,handler}.test.js # 22 测试
├── docs/                        # SDLC 全套 25 份文档 → docs/README.md
├── CHANGELOG.md / CONTRIBUTING.md / LICENSE
└── DEVPOST 提交材料见 docs/07-delivery/
```

## 本地验收
```bash
node --test test/*.test.js     # 22 tests, all passing
# forge lint（需 token 环境变量）→ No issues found
```

## 架构要点
- **确定性内核**：所有数字来自 `engine.js` 纯函数，无 IO/随机/LLM。LLM 只解释。
- **四 faces 一引擎**：panel/agent/skill/mcp 共用 3 个 action → 同一 `analyze()`。
- **live + 沙箱**：`api.asUser()` 读真实 Jira，失败自动回退零配置沙箱；返回值 `source` 标注来源。
- **薄适配层**：handler 只做取数→调引擎→包结果。

## 文档索引
**完整索引见 [`docs/README.md`](docs/README.md)**（25 份，SDLC 全程）。核心：
- 提交文案：`docs/07-delivery/DEVPOST_SUBMISSION.md`
- 能力边界：`docs/07-delivery/KNOWN_LIMITATIONS.md`
- 评审结论：`docs/08-review/REVIEW_REPORT_ROUND2.md`（72/100 有条件通过 + 宿主待办）
- 部署：`docs/06-deployment/DEPLOY_RUNBOOK.md`

## 状态
- ✅ v3.2.0 已部署 development + 安装 demo 站（Up-to-date）
- ✅ 22 测试全过、forge lint 零问题、git 基线 `已提交`
- ⏳ 提交前宿主待办：录制 YouTube 演示视频（C1）、demo 站建测试 issue（C2）
