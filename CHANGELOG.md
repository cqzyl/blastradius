# 变更日志 — BlastRadius

> 格式遵循 Keep a Changelog。版本：主版本.次版本.补丁。

## [2.1.0] — 2026-12-17（代码修复，已部署上线）

### Fixed
- **关键 bug：沙箱 key 无法解析**。prompt/提示让用户传连字符 key（`PAY-412`），但 `loadScenario` 以 `seed.SCENARIOS[issueKey]` 查找，其对象键为下划线（`PAY_412`），导致所有合法 key 返回 `found:false`。修复：`loadScenario` 归一化 key（大写 + 连字符转下划线），现支持 PAY-412/PAY_412/pay-412。新增 10 个 handler 集成测试固化此回归。
- handler 参数命名对齐 Forge `(payload, context)` 契约，消除 `inputs` 误导。
- 清理未使用的 `@forge/api` require，使 handler 可离线单测。

### Added
- 输入防御：`normaliseIssueKey` 校验缺失/非字符串/空串，返回明确提示。
- handler 集成测试 `test/handler.test.js`（10 用例）。
- SDLC 全套文档（立项/需求/设计/实现/测试/部署/交付）。

### Changed
- 项目目录由临时名 `_bootstrap2` 重命名为正式 `blastradius-app`，统一单一真相源。
- 测试总数 12 → 22，全过。

> ✅ 本次修复已重新 `forge deploy` 上线（v2.1.0），demo 站安装自动跟随至最新，状态 Up-to-date。评委输入 PAY-412 现可正确返回 72/CAUTION。

## [2.0.0] — 2026-12-17

### Added
- 首个可部署版本：Forge app `blastradius-app`，真实 app.id `ari:cloud:ecosystem::app/75bbcef0-a88b-44aa-a9ce-b86728d70918`。
- 三模块：`rovo:agent`(blast-radius-advisor)、`rovo:skill`(blast-radius)、`rovo:mcp`(blastradius-mcp)。
- 3 个 action：analyze-blast-radius / list-scenarios / write-back-summary。
- 纯函数引擎：BFS 遍历、环路保护、孤儿 owner 检测、六因子风险评分、证据链。
- 三沙箱场景，12 个引擎单测。
- 部署至 development 环境，安装到 demo Jira 站点 `one-atlas-wxjy.atlassian.net`。

### Fixed（部署过程）
- `readConfigFile is not a function`：pnpm 将 typescript 解析为 7.0.2（移除该 API）→ 锁定 5.7.2。
- lint 4 错：app 多余 name/version、description 超 255、空 inputs → 全部修复，lint 零问题。
- webpack 打包缺 `@forge/api` → 补装依赖。
- 自造 app.id 导致 APP_NOT_FOUND → 改用 `forge create` 云端注册。

## [1.0.0] — 2026-12-17（概念版，未部署）

### Added
- 作品方案 `Codegeist2026_作品方案.md`：BlastRadius 定位、bonus 赛道策略。
- 初始引擎与 12 单测（在临时目录）。
