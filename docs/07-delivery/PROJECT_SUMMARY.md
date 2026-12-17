# 项目总结报告 — BlastRadius

> 文档编号：BR-SUM-001｜版本：1.0｜日期：2026-12-17
> 项目：Codegeist 2026 参赛作品｜开发主体：Abu｜宿主：陈强

## 1. 一句话
BlastRadius 把 Jira 改动的影响面评估自动化：确定性代码算 0–100 安全分与证据链，四种入口（Jira 面板 / Rovo agent / 复用 skill / MCP）共用一套引擎。

## 2. 交付成果
| 类别 | 内容 |
|---|---|
| 应用 | Forge app `blastradius-app` v3.2.0，部署 development，安装 demo 站 |
| 模块 | jira:issuePanel + rovo:agent + rovo:skill + rovo:mcp + 3 actions |
| 引擎 | 纯函数：BFS 依赖遍历、环路保护、孤儿 owner 检测、六因子评分、证据链 |
| 数据 | live Jira 接入（api.asUser）+ 三沙箱零配置兜底 |
| 代码 | engine/index/live/handlers + 22 自动化测试 |
| 文档 | SDLC 全套 8 类（立项/需求/设计/实现/测试/部署/交付/评审） |

## 3. 关键指标
- 测试：22/22 通过；沙箱三值 72/54/14 确定性可复现
- lint：零问题
- 部署：从自造 app.id 失败到云端注册成功，历经 v2.0.0→v3.2.0 共 5 次迭代
- 模拟评委：第 1 轮 43/100 FAIL → 打回重做 → 第 2 轮 72/100 有条件通过（初筛 PASS）

## 4. 过程中修复的真实缺陷
1. 沙箱 key 归一化（连字符 vs 下划线）——曾导致所有合法 key 返回 found:false，评委必踩
2. `@forge/api` 导入形态（新版顶层导出，无 `.api` 包装）——live path 曾永不执行
3. pnpm 目录重命名后符号链接断链——webpack 找不到依赖
4. UI Kit 依赖缺失（react/bridge）——面板打包失败
5. scope 缺 `write:jira-work`——lint 拦截真实写回
6. manifest schema（name/version/255/inputs）——4 处 lint 错误

这些缺陷多亏"按软件标准流程 + 模拟评委审批"才暴露——若只交能跑的 demo，多数会带到评委面前。

## 5. 评审结论与剩余条件
- 第 2 轮评审：72/100，初筛 PASS，有条件通过。
- **剩余条件（宿主）**：
  - C1：录制并上传 public YouTube 演示视频（<5min）——无视频则 Presentation 归零，总分跌至 57 FAIL
  - C2：demo 站建一个测试 issue——空站点使 UI/live 无法演示（强烈建议）
- **Abu 侧剩余**：无（代码、部署、文档、文案、测试均完成）。

## 6. 增强建议（若时间允许，按优先级）
1. 接 Teamwork Graph API 补 `Teamwork Graph` bonus 赛道（$1,500×6）
2. live 模式接 Confluence ADR 与真实 ownership，让评分因子在真实数据上-complete
3. UI 面板 dependent 做成可点击跳转 issue
4. 评分权重可配置化

## 7. 时间线
- 12-17 14:56 立项 → 15:00 代码 → 15:30 首版部署 → 15:27 起按 SDLC 工程化 → 15:5x 四 faces 部署 → 模拟评审两轮 → 本总结
- 提交截止：12-23 04:00 北京时间

## 8. 结语
作品从"能跑的沙箱 demo"被工程化 + 模拟评审推动成"真 Jira 接入 + 四入口 + 文档齐全"的参赛作品。评审诚实指出两个非 Abu 可独立完成的条件项（视频/测试 issue），已明确交接宿主——不虚报过关，也不隐瞒差距。
