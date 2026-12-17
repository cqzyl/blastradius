# 用户手册 — BlastRadius

> 文档编号：BR-UM-001｜版本：1.0｜日期：2026-12-17
> 面向：评委、工程师、Tech Lead

## 1. BlastRadius 是什么
给一个 Jira 改动，它用确定性代码算出"会波及谁/什么"，给 0–100 安全分、可点证据链、孤儿 owner 与环路提示。数字由代码算，不由 AI 编。

## 2. 四种用法（任选其一）

### 2.1 Jira issue 面板（最直接）
1. 打开任一 Jira issue（需有编辑权限）
2. 点右上角 ••• 菜单 → 选择 **BlastRadius**
3. 面板自动分析当前 issue：显示分值、分档、dependent 列表、孤儿 owner 警告、数据来源
4. 点 **Re-analyze** 重新分析

### 2.2 Rovo 对话
1. 在 Rovo Studio 启用 **BlastRadius Advisor** agent
2. 问："What will PAY-412 break?" 或 "Is BILL-88 safe to release?"
3. agent 用确定性数字回答，并给出证据 key

### 2.3 复用 Skill
其他 Rovo agent 可引用 `blast-radius` skill（声明了 analyze-blast-radius / list-scenarios / write-back-summary 三个工具）。

### 2.4 外部 MCP 客户端
1. 站点管理员在 admin.atlassian.com → Connected apps 开启本 app 的工具外部暴露
2. 客户端配置远程 MCP：`https://mcp.atlassian.com/forge/75bbcef0-a88b-44aa-a9ce-b86728d70918`
3. OAuth 同意后即可调用三个工具

## 3. 三沙箱场景（零配置，评委快速体验）
| Key | 分值 | 分档 | 看点 |
|---|---|---|---|
| PAY-412 | 72 | CAUTION | 三级依赖链 |
| AUTH-209 | 54 | CAUTION | 离职 owner + 依赖环 |
| BILL-88 | 14 | BLOCK | 无决策记录 + 未闭合 bug + 无 owner |

连字符/下划线/大小写均可（PAY-412 / PAY_412 / pay-412）。

## 4. 理解分值
- 100 满分，六因子扣分：dependents、依赖深度、孤儿 owner、环路、无 ADR、未闭 bug
- 分档：≥80 GO｜≥50 CAUTION｜≥25 HIGH-RISK｜<25 BLOCK
- `source` 字段：`live`=真实 Jira 数据｜`sandbox`=内置演示数据

## 5. 写回 issue
- 只有显式确认 `confirmed=true` 才写回真人可见的 Jira 评论
- live 模式：真实写评论；沙箱模式：仅预览（不会真的改你的 issue）
- 未确认 / 未知 issue → 不写

## 6. 边界与注意
- demo 站点初始为空——测 UI 面板前请先建一个测试 issue，或用沙箱场景
- Confluence ADR / Teamwork Graph / 真实 owner 数据本期未接入（见 KNOWN_LIMITATIONS.md）
- 依赖链最多追踪 4 层；环路只识别双向依赖
