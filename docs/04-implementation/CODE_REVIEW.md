# 代码审查记录 — BlastRadius

> 文档编号：BR-CR-001｜版本：1.0｜日期：2026-12-17
> 审查人：Abu｜范围：阶段 4 重构 + 后续 live/UI 实现

## 1. 审查结论
代码从"能跑的沙箱 demo"重构为"四 faces + live path + UI"的完整应用。修掉 6 个真实缺陷（详见 CHANGELOG），全部有测试或 lint 守护。

## 2. 分文件审查

### src/engine.js（纯函数内核）
- 职责单一、无副作用、确定性——符合设计原则 ✅
- `riskScore` 六因子集中，扣分逻辑清晰 ✅
- 潜在改进：权重硬编码（已登记 KNOWN_LIMITATIONS）;环路只识别双向（同上）

### src/index.js（handler 适配层）
- 重构前问题：参数名 `inputs` 误导（实际是 payload）；无输入校验；key 查找不一致 bug
- 重构后：签名对齐 `(payload, context)`；`normaliseIssueKey` 防御；`resolveData` live-first + 沙箱回退 ✅
- 四 faces 共用同一 handler ✅

### src/live.js（live 数据层）
- 修复 `@forge/api` 导出形态错误（顶层 `asUser()`，非 `.api.asUser()`）✅
- `api.asUser()` 保证权限跟随调用者 ✅
- 读失败优雅返回 null → 回退沙箱；写失败返回 reason，不伪装成功 ✅

### src/frontend/main-ui-kit/jira-issue-panel.jsx + src/resolvers（UI）
- 按官方 UI Kit 模式（ForgeReconciler + invoke + useProductContext）✅
- resolver 复用 analyze handler——四 faces 一引擎 ✅
- 显示 source 标注，诚实区分 live/sandbox ✅

## 3. 缺陷修复清单（实现阶段发现）
| # | 缺陷 | 发现方式 | 守护 |
|---|---|---|---|
| 1 | key 归一化（连字符 vs 下划线） | handler 冒烟测试 | handler.test.js H01-H03 |
| 2 | @forge/api 形态错误 | 运行时导出检查 | lint + deploy |
| 3 | pnpm 断链依赖 | webpack 警告 | 重装验证 |
| 4 | UI 依赖缺失 | deploy 打包 | deploy 成功 |
| 5 | write scope 缺失 | lint | manifest scope |
| 6 | manifest schema 4 错 | lint --fix | lint 零问题 |

## 4. 代码规范遵循
见项目根 `CONTRIBUTING.md`：纯函数内核、薄 handler、四 faces 同步、测试要求、诚实文档原则。

## 5. 未解决（登记在 KNOWN_LIMITATIONS）
权重可配置化、长环检测、证据链跳转、ADR/ownership 接入——本期范围外，不隐瞒。
