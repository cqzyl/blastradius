# 已知限制清单 — BlastRadius

> 文档编号：BR-KL-001｜版本：1.0｜日期：2026-12-17
> 用途：诚实登记本期未实现/受限能力，供提交文案、演示、评审问答引用。避免"货不对板"。

## 1. 数据层限制

| 限制 | 详情 | 影响 |
|---|---|---|
| Confluence ADR 未接入 | 不解析 Confluence 决策文档；live 模式 `hasAdr` 用默认值 true（不扣分） | 文案"cross-references decision records"在 live 模式不成立，仅沙箱 AUTH/BILL 场景体现 |
| Teamwork Graph 未接入 | 未调用 graph API；不勾 Teamwork Graph bonus | 无该赛道加分 |
| Ownership 未接入 | live 模式 `components=[]`、`departed=[]`，无真实 owner 检测 | 孤儿 owner 仅在沙箱场景演示；live 模式不检测离职 owner |
| unclosedBugs 未接入 | live 模式固定 0 | 该评分因子在 live 模式不生效 |
| 评分权重硬编码 | 六因子扣分规则写死在 engine.js，不可配置 | 无法按团队策略调权 |

## 2. 环境限制

| 限制 | 详情 |
|---|---|
| Demo 站点空 | `one-atlas-wxjy.atlassian.net` 初始无项目/issue；评委测 UI/live 前需建测试 issue |
| API token 无 Jira 数据权限 | 直接用 token 调 Jira REST 返回 401；只有 Forge app 内 `api.asUser()` 走 OAuth 可用 |
| 海外平台障碍 | GitHub 反爬、Devpost 真人验证、HF 超时——提交/录视频需宿主浏览器 |
| 安装环境提示 | development 环境装到 demo 站，CLI 会告警"dev app to production site"——参赛用途属预期 |

## 3. 功能限制

| 限制 | 详情 |
|---|---|
| BFS 深度上限 | 默认 maxDepth=4，更深的依赖链不追踪 |
| 环路检测简化 | 只计双向 depends-on 对（A↔B），不检测更长环（A→B→C→A） |
| 证据链无跳转链接 | UI 面板列出 dependent key 与摘要，但未做成可点击跳转到 issue |
| 写回需 issue 存在 | live 写回对不存在/无权限的 issue 返回 written:false |
| 无用户授权检查 | inputs 里 issueKey 来自 LLM 提取，代码未做越权校验（官方提示 inputs 可能被幻觉，auth 应从 context 取）；本期为 demo，权限靠 api.asUser() 天然隔离 |

## 4. 提交/合规限制

| 限制 | 详情 |
|---|---|
| 视频未制作 | Presentation 依赖宿主录制上传，未上传则评审可能 FAIL |
| 未上架 Marketplace | 不勾 Marketplace bonus |
| 非生产级 SLA | 无监控告警、无值班、无多租户计费 |

## 5. 已知已修复（非当前限制）
- key 归一化 bug（v2.1.0 修）、@forge/api 导入形态（v3.1.0 修）、pnpm 断链依赖（v3.1.0 修）、UI 模块依赖缺失（v3.2.0 修）——详见 CHANGELOG。

> 原则：以上限制在提交文案与演示中如实呈现。必要处用"规划中/本期范围外"表述，不虚构能力。
