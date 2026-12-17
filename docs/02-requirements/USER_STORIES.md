# 用户故事与验收标准 — BlastRadius

> 文档编号：BR-US-001｜版本：1.0｜日期：2026-12-17
> 格式：作为〈角色〉，我想要〈能力〉，以便〈价值〉。每条含 Given/When/Then 验收标准。

## US-01 快速评估一个改动的爆炸半径（P0）

**故事**：作为准备发布改动的工程师，我想输入一个 issue key 就拿到影响面与风险分，以便决定能不能安全合并。

**验收标准**
- Given 我调用 `analyze-blast-radius` 并传入 `issueKey=PAY-412`
- When 引擎执行完成
- Then 返回 `found:true`、`risk.score=72`、`risk.band='CAUTION'`
- And `dependents` 含 3 项（PAY-415 深度1 / CHK-102 深度2 / NOTIF-7 深度3）
- And 每个 dependent 的 `path` 以 `PAY-412 ->` 开头
- And `summary` 字段为可读的一句话

## US-02 发现离职 owner 风险（P0）

**故事**：作为 Tech Lead，我想知道受影响的组件是否无人负责，以便补上接手人再发布。

**验收标准**
- Given 我分析 `AUTH-209`
- When 返回结果
- Then `owners` 中 auth-core 的 owner（dave）被标记 `orphan:true, reason:'owner-departed'`
- And `risk.score=54`（体现 owner 与环路扣分）
- And Rovo agent 会在回答中显式点出这个离职 owner

## US-03 识别依赖环路（P0）

**故事**：作为架构师，我想看到依赖中的环，以便发现潜在的设计坏味道。

**验收标准**
- Given `AUTH-209 ↔ AUTH-211` 构成双向依赖
- When 分析 `AUTH-209`
- Then `cycles=1`（双向对只计一次）
- And 环路不导致遍历死循环（visited 保护生效）

## US-04 零配置体验（P1，评委关键路径）

**故事**：作为评委，我想安装后立刻能试，不必先造数据。

**验收标准**
- Given app 已安装在 demo Jira 站点
- When 我调用 `list-scenarios`
- Then 返回三个场景：PAY-412(72/CAUTION)、AUTH-209(54/CAUTION)、BILL-88(14/BLOCK)
- And 我可用任一 key 直接调用 analyze 得到对应分值

## US-05 多入口一致（P0）

**故事**：作为用户，我想在 Rovo 里问、也能从外部 MCP 客户端问，得到同一个数字。

**验收标准**
- Given 同一个 `issueKey=BILL-88`
- When 分别经 Rovo agent / rovo:skill / rovo:mcp 调用
- Then 三者返回的 `risk.score` 均为 14、band 均为 BLOCK
- And 三者底层均为同一 `engine.js analyze()`（无重复实现）

## US-06 审批门控写回（P0）

**故事**：作为用户，我想自己确认后才把结论写回 issue，避免误写。

**验收标准**
- Given 我调用 `write-back-summary` 但 `confirmed=false`
- Then 返回 `written:false`，不产生任何评论
- Given 我传入 `confirmed=true`
- Then 返回 `written:true` 与评论预览文本
- And `mode='sandbox'`（如实标注，不宣称写入生产）

## US-07 未知 key 优雅降级（P0）

**故事**：作为用户，我输错 key 时希望得到明确提示而非崩溃。

**验收标准**
- Given 我调用 `analyze-blast-radius` 传入 `issueKey=NOT-EXIST`
- Then 返回 `found:false` 与提示信息
- And 提示中包含可用的沙箱 key 列表（PAY-412/AUTH-209/BILL-88）

## US-08 LLM 不编数字（P0，评审偏好命中）

**故事**：作为评审，我要确认分数是代码算的，不是模型编的。

**验收标准**
- Given agent prompt 中明确要求"必须用 action 返回的数值，禁止自造/重算"
- When agent 回答
- Then 每个数字可追溯到某次 action 返回值
- And 同一问题重复询问，数值不变

## 故事优先级与发布计划
| 故事 | 优先级 | 本期状态 |
|---|---|---|
| US-01/02/03 | P0 | ✅ 已实现 |
| US-04 | P1 | ✅ 已实现 |
| US-05/06/07 | P0 | ✅ 已实现 |
| US-08 | P0 | ✅ 已实现（prompt 约束 + 确定性引擎） |

> 本期所有故事均基于沙箱数据实现；涉及真实 Atlassian 数据的故事列为 P2 规划，见 KNOWN_LIMITATIONS.md。
