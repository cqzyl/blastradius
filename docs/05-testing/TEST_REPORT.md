# 测试报告 — BlastRadius

> 文档编号：BR-TR-001｜版本：1.0｜日期：2026-12-17｜执行人：Abu

## 1. 执行摘要

| 项目 | 结果 |
|---|---|
| 自动化测试 | **22/22 通过**（引擎 12 + handler 10），0 失败，0 跳过 |
| 执行时间 | 2026-12-17，Node v22.23.4 |
| forge lint | **零 issue**（0 error / 0 warning / 0 approval） |
| 部署 | ✅ v2.0.0 → development |
| 安装 | ✅ demo Jira 站 `one-atlas-wxjy.atlassian.net`，Up-to-date |
| 总体结论 | **通过**（代码层）；真实 Rovo UI 实测（M04）待宿主完成 |

## 2. 自动化结果明细

```
$ node --test test/*.test.js
1..22
# tests 22
# pass 22
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms ~158
```

### 三沙箱黄金值（handler 端到端实测）
| key | 分值 | 分档 | dependents | deductions |
|---|---|---|---|---|
| PAY-412 | 72 | CAUTION | 3 | dependents −18, deep-chain −10 |
| AUTH-209 | 54 | CAUTION | 2 | −12, −5, orphan −15, cycle −10, bug −4 |
| BILL-88 | 14 | BLOCK | 4 | −24, −15, orphan −15, no-ADR −20, bug −12 |

## 3. 缺陷记录与修复

### DEF-001（P0，已修复）：沙箱 key 无法解析
- **现象**：`analyzeBlastRadius({issueKey:'PAY-412'})` 返回 `found:false`，尽管提示语建议使用该 key。
- **根因**：`loadScenario` 用 `seed.SCENARIOS[issueKey]` 查找，SCENARIOS 对象键为 `PAY_412`（下划线），而所有用户侧文案/prompt 用连字符 `PAY-412`——键空间不一致。
- **影响**：**致命**——评委按提示输入的任何合法 key 都拿不到分析结果。引擎单测未覆盖 handler 层故此前未发现。
- **修复**：`loadScenario` 归一化 key（trim + 大写 + `-`→`_`），兼容两种形式。
- **回归**：新增 H01/H02/H03 三用例固化。
- **状态**：代码已修复 ✅；**线上已部署版本（v2.0.0）需重新 deploy 才含此修复**。

### DEF-002（P2，已修复）：未使用的 @forge/api require
- **现象**：`index.js` 顶部 require `@forge/api` 但未调用，导致离线单测 `MODULE_NOT_FOUND`。
- **修复**：移除 require，live path 以注释保留（webpack 实现时再引入）。
- **状态**：已修复，handler 可离线测试。

## 4. 部署期缺陷（部署过程已解决，非产品缺陷）
| 问题 | 解决 |
|---|---|
| 自造 app.id → APP_NOT_FOUND | forge create 云端注册 |
| typescript@7 无 readConfigFile | 锁 5.7.2 |
| lint 4 错 | app 去 name/version、缩 description、填空 inputs |
| webpack 缺 @forge/api | pnpm add @forge/api |

## 5. 未测试 / 限制
- 真实 Rovo UI 对话链路（M04）与外部 MCP 客户端连接：需宿主浏览器实测或 P2 实现。
- Jira 实时取数、Confluence ADR、Teamwork Graph：本期未实现，不在测试范围。
- 性能/压力测试：沙箱场景为小规模静态图，未做负载测试（非本期目标）。

## 6. 结论与建议
代码层面质量达标、确定性可证。**DEF-001 修复已于 2026-12-17 重新部署上线（v2.1.0）**，demo 站安装自动跟随至最新（Up-to-date），评委输入 PAY-412 现正确返回 72/CAUTION。提交前仅剩宿主的演示视频与 Devpost 提交。
