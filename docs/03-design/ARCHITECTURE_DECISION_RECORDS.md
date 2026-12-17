# 架构决策记录（ADR）— BlastRadius

> 文档编号：BR-ADR-001｜版本：1.0｜日期：2026-12-17
> 格式：上下文 → 决策 → 后果（Nygard ADR 模板）

---

## ADR-001：以确定性纯函数作为评分内核

- **状态**：已接受
- **上下文**：Rovo agent 由 LLM 驱动，若让模型自行计算风险分，结果不可复现、评审难以信任，且与"数字由代码算"的参赛卖点相悖。
- **决策**：所有数值（score、dependents、orphan、cycles）由 `engine.js` 纯函数计算；LLM 只解释这些返回值。prompt 中明确禁止重算/估计。
- **后果**：
  - 正：100% 确定性、可单测、可追溯、命中评审偏好。
  - 负：无法利用 LLM 做模糊推理（如语义级依赖判断）——本期接受，依赖边由结构化数据给出。

## ADR-002：三面共用单一引擎（Three Faces, One Engine）

- **状态**：已接受
- **上下文**：需同时命中 Best Agents 与 Best MCP 两个 bonus 赛道，若分别实现会代码重复、数字不一致。
- **决策**：`rovo:agent` / `rovo:skill` / `rovo:mcp` 三个模块全部引用同一组 action keys，action handler 全部调用同一 `engine.analyze()`。
- **后果**：
  - 正：一个数字、一处修复、三处生效；文案可主张"three faces, one number"。
  - 正：命中评委"跨表面一致性"偏好。
  - 负：三模块需保持 manifest 交叉引用一致（已用 lint + 本地校验守护）。

## ADR-003：以云端注册脚手架为项目基底，而非自造 app.id

- **状态**：已接受
- **上下文**：最初手写 manifest 并自造 UUID 作 app.id，`forge lint` 报 APP_NOT_FOUND——Forge 要求 app.id 由 CLI 在 `forge create`/`register` 时向云端注册分配。
- **决策**：用 `forge create --preset rovo-agent-skill` 创建 app（真实 id `75bbcef0-...`），把自研代码迁入该脚手架目录，保留云端注册态；后续按标准工程重命名目录为 `blastradius-app/`（目录名不影响 app.id）。
- **后果**：
  - 正：deploy/install 一次通过。
  - 正：依赖官方 preset 结构，schema 合规。
  - 负：脚手架默认 TypeScript 依赖被 pnpm 解析为 7.0.2（见 ADR 外踩坑记录），需锁定 5.7.2。

## ADR-004：沙箱优先，live path 明确标注为规划

- **状态**：已接受
- **上下文**：时间仅 5 天，且无 Atlassian 实时数据接入经验；若假装已接 live 数据，评委实测会立刻穿帮，反失分。
- **决策**：本期交付以内置三沙箱为核心；Jira 实时取数、Confluence ADR、Teamwork Graph、真实写回、issuePanel UI 全部列为范围外，在 `KNOWN_LIMITATIONS.md` 登记，演示脚本与文案按此口径修正。
- **后果**：
  - 正：诚实、可验收、避免"货不对板"。
  - 正：零配置沙箱本身命中评委"给评委可测试沙箱"偏好。
  - 负：影响力/Connected context 维度得分可能受限——以"创意+技术+展示"三维补强。
  - 后续：若时间允许，优先补 live Jira 取数（见 `docs/07-delivery/PROJECT_SUMMARY.md` 增强建议）。
