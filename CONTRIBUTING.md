# 贡献指南 — BlastRadius

> 文档编号：BR-CONTRIB-001｜版本：1.0｜日期：2026-12-17

## 1. 开发环境
- Node v22.23.4+（Forge nodejs26 runtime）
- Forge CLI 16.2.0（工作区 `forge-tools/`，pnpm 安装）
- typescript 锁定 5.7.2（勿升 7.x，见 FAQ Q1）
- 凭据用环境变量，不落盘

## 2. 本地流程
```bash
pnpm install
node --test test/*.test.js          # 22 tests 全过
FORGE_EMAIL=... FORGE_API_TOKEN=... forge lint
FORGE_EMAIL=... FORGE_API_TOKEN=... forge deploy -e development --approve MAJOR_VERSION_RULE
```

## 3. 代码规范
- `engine.js` 必须保持纯函数：无 IO、无网络、无 LLM、无随机
- 新增评分因子 → 改 `riskScore()` 一处 + 补单测 + 更新 DETAIL_DESIGN.md 评分表
- handler 保持薄：取数 → 调引擎 → 包结果，不写业务逻辑
- 四 faces（panel/agent/skill/mcp）必须共用同一组 action keys，改 key 要四处同步（lint 会查）
- CommonJS（index/engine/seed/live）与 ESM（panel/resolver/jsx）并存——新增文件跟随所在目录风格

## 4. 测试要求
- 引擎逻辑改动 → 补 engine.test.js
- handler 逻辑改动 → 补 handler.test.js（尤其 key 归一化等回归点）
- 部署前必跑全量 + lint

## 5. 文档要求
改代码须同步：CHANGELOG.md、受影响的 docs/ 文档、KNOWN_LIMITATIONS.md（若新增限制）。
**诚实原则**：未实现的功能不得在提交文案中宣称已实现。

## 6. 提交规范
CHANGELOG 用 Keep a Changelog 格式。版本语义：主版本（scope/模块变更）、次版本（功能）、补丁（修复）。
