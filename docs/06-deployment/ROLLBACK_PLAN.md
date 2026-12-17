# 回滚方案 — BlastRadius

> 文档编号：BR-ROLL-001｜版本：1.0｜日期：2026-12-17

## 1. 何时回滚
- 新版本部署后 lint/deploy 成功但运行时报错（函数异常、UI 白屏）
- 新 scope 导致安装异常
- 评委反馈新版本不可用且短期无法修复

## 2. 回滚粒度

Forge 平台**不提供一键回退到上一部署版本**的 CLI 命令。回滚策略为"从源码重新部署已知良好版本"：

| 场景 | 操作 |
|---|---|
| 改坏了代码，git 有历史 | `git log` 找到良好 commit → `git checkout <commit>` → `forge deploy` |
| 无 git 历史但 CHANGELOG 记录了版本 | 按 CHANGELOG 描述撤销改动 → 重新 deploy |
| 仅需撤销 scope | 移除 manifest scope → `forge deploy --approve MAJOR_VERSION_RULE` → `forge install --upgrade all` |

## 3. 本项目已知良好版本
| 版本 | 状态 | 说明 |
|---|---|---|
| v2.1.0 | 良好（但无 live/UI） | key 归一化修复版 |
| v3.2.0 | **当前线上** | 四 faces + live path，评审 72/100 有条件通过 |

> git 仓库：项目根目录已 `git init`（forge create 时创建）。提交历史可用于回滚基线。

## 4. 回滚后验证
1. `forge lint` 零问题
2. `node --test test/*.test.js` 22/22
3. `forge install list` 状态 Up-to-date
4. 沙箱三值 72/54/14 不变

## 5. 预防
- 每次 deploy 前必跑 lint + 全量测试（已在 TEST_PLAN 固化）
- 重大变更（scope/新模块）用 `--approve MAJOR_VERSION_RULE` 显式确认，不盲目跳过
- CHANGELOG 记录每版本改动，便于定位回滚点
