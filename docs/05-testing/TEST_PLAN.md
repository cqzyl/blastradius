# 测试计划 — BlastRadius

> 文档编号：BR-TP-001｜版本：1.0｜日期：2026-12-17

## 1. 测试目标
验证引擎计算正确性、handler 适配层健壮性、三入口契约一致性，确保评委体验时数字准确、不崩溃、不夸大。

## 2. 测试范围
- **单元层**：`engine.js` 纯函数（BFS、owner、环路、评分、分档、证据链）
- **集成层**：`index.js` handler（输入解析、key 归一化、写回门控、沙箱提示）
- **契约层**：manifest lint（三面引用一致、schema 合规）
- **端到端**：Forge 部署 + demo 站安装（已执行，见测试报告）

不在范围：外部 MCP 客户端真实连接（P2）、Jira 实时取数（未实现）、UI 交互（无 UI 模块）。

## 3. 测试策略
| 层级 | 方法 | 工具 | 通过标准 |
|---|---|---|---|
| 单元 | 断言纯函数输出 | node:test | 全过 |
| 集成 | 直接调 handler，验证 payload→result | node:test | 全过 |
| 契约 | forge lint | Forge CLI | 零 issue |
| 部署 | deploy + install | Forge CLI | 成功安装 |

## 4. 测试数据
三沙箱（PAY-412/AUTH-209/BILL-88）+ 合成图（BFS/环路边界）+ 非法输入（missing/非字符串/空/unknown key）。

## 5. 进入/退出标准
- 进入：代码可 require、无语法错误
- 退出：全部用例通过、lint 零问题、部署成功

## 6. 风险与重点
- **历史 bug**：key 归一化缺失（prompt 用连字符、SCENARIOS 用下划线）曾导致所有合法 key 返回 found:false——列为 P0 回归重点，handler.test.js 已覆盖。
- 确定性：同一输入多次调用输出必须一致（防 LLM/随机混入）。

## 7. 测试环境
- Node v22.23.4，Forge CLI 16.2.0，typescript 5.7.2
- 命令：`node --test test/*.test.js`；`forge lint`

## 8. 调度
每次代码变更后全量跑；部署前必跑。当前结果见 `TEST_REPORT.md`。
