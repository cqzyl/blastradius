# Codegeist 2026 参赛作品方案

> 2026-12-17 14:56 建立。目标：以个人身份冲 bonus 赛道（Best Agents / Best Atlassian MCP），主赛道顺带报名。截止 2026-12-22 12:00 PST = 北京时间 12-23 04:00。
> 调研来源：官方 rules + 2025 获奖名单 + 2026 在投候选共性分析（见本文末）。

## 一、决策：为什么冲 bonus 而非主赛道

- 11,216 人参赛，主赛道（$15k/$8k/$5k）要与全球专业团队比完整产品，5 天 + 无 Forge 经验胜率极低。
- bonus 赛道（Best Agents / Best MCP / Best Teamwork Graph / Best Marketplace）各 6 名 × $1,500，门槛是"用了对应模块"，竞争集中但同质化高——靠"用了模块"拿不到，靠"用一个动词做到极致 + 三面一真 + 零配置沙箱"可以争。
- 一个作品可同时拿 1 个主赛道 + 1 个 bonus（2025 年 6 个 Best Rovo Apps 有 4 个同时进主赛道前三）。

## 二、作品定位（一句话）

**「BlastRadius」— 给定一个 Jira issue，用确定性规则算出"这个改动会波及谁/什么"，给出可点击的证据链，并把结论写回 issue，让 Rovo 与外部 MCP 客户端问到同一个答案。**

反常识钩子："为什么这个 issue 一直没人动？因为三个月前同一块被改坏过，而知道这件事的人已经离职了。" ——组织记忆的断层，正是 connected context 要解决的。

## 三、命中评审五维（各 20%）的设计

| 维度 | 设计 |
|---|---|
| Technological | 纯函数引擎 `engine.js`，规则计算（依赖图遍历 + 环路处理 + 相似度），14+ 单测；LLM 只做解释不改数字；`api.asUser()` 权限跟随；forge lint 零错。 |
| Design | Jira issuePanel（单点）+ projectPage（全局雷达）两处原生 UI；conversationStarters；内置一键沙箱数据。 |
| Impact | 第一屏写清"谁何时被什么卡住"：工程师改公共契约前没人知道谁在依赖 → 每次发布前半小时人肉问人。 |
| Innovation | 多跳上下文：Jira issue links + Confluence ADR/决策页 + Teamwork Graph ownership 三源交叉，反常识答案。 |
| Presentation | 3–5 分钟视频：问题→Jira 里点→Rovo 里问→外部 MCP 客户端问同一问题（三处数字一致）→写回→一句话价值。 |

## 四、技术架构（三面一真）

```
                  ┌─────────────────────────────┐
                  │   纯函数引擎 engine.js       │
                  │  traceDeps / findOwner /      │
                  │  explainEvidence / riskScore  │
                  └──────────┬──────────────────┘
                             │ 同一批数字
        ┌────────────────────┼────────────────────┐
        ▼                    ▼                    ▼
  jira:issuePanel      rovo:agent + skill    rovo:mcp（工具）
  jira:projectPage      （自然语言问答）      （外部 Cursor/Claude）
        │                    │                    │
        └──────── 三处输出一致，可交叉验证 ────────┘
```

模块清单（manifest）：
- `function` × 4：`traceDependents` / `findOwner` / `explainEvidence` / `writeBackSummary`
- `action` × 4：对应上面 4 个，供 agent 与 MCP 复用
- `rovo:agent` × 1：`blast-radius-advisor`，带 prompt / conversationStarters / actions
- `rovo:skill` × 1：`skills/blast-radius/SKILL.md`，dependency=上述 action（命中 Best Agents 的"可复用 skill"口径）
- `rovo:mcp` × 1：暴露 3 个只读工具 + 1 个写回工具（命中 Best MCP）
- `jira:issuePanel` × 1、`jira:projectPage` × 1
- permissions：`read:jira-work`（起步）+ 写回时 `write:jira-work`；`api.asUser()`

## 五、零配置沙箱（关键，解决"评委站点是空的")

内置 `demo/seed.js`：一键注入 3 个样例场景（沿用获奖作品的写法）
- `PAY-412`：跨 3 个服务的支付改造，依赖图清晰，97/100 就绪
- `AUTH-209`：认证模块改动，2 个环路依赖 + 1 个离职 owner，45/100
- `BILL-88`：账单契约变更，无 ADR 无 owner，0/100（最戏剧化）

每个场景带真实 issue key、链接、Confluence 页锚点，评委不用造数据即可跑通全部三面。

## 六、执行分工（谁做什么）

| 步骤 | 谁 | 说明 |
|---|---|---|
| 写代码（engine / manifest / UI / 沙箱 / 单测） | Abu | 全包，工作区内 |
| forge login（API token） | 宿主提供 token，Abu 用环境变量传入 | token 不落盘不回显；或用 `FORGE_EMAIL`/`FORGE_API_TOKEN` |
| forge deploy / install --demo-site | Abu | 装到自带种子数据的 90 天 demo 站 |
| 5 分钟演示视频录制+YouTube 上传 | 宿主 | Abu 出脚本 |
| Devpost 提交 | 宿主 | 登录态在宿主浏览器；Abu 出文案 |

## 七、止损纪律

- 单场作品开发 ≤ 4 小时机时 / 积分预算上限（沿用方案纪律）。
- 硬禁不变：不出区（本工作区内）、不碰凭据明文、ALERT 冻结。API token 走环境变量由宿主提供，不写入任何文件。
- 若 forge deploy/install 因网络或凭据受阻，退回到"只做作品代码包 + 提交文案"，不让宿主白等。

## 八、信息来源

- 官方规则 codegeist2026.devpost.com/rules：资格（中国不在排除名单）、$120k、五维评审、截止 12-22 PST、同一个作品可拿主赛道+bonus。
- Codegeist 2025 获奖名单（Atlassian 官方博客）：6 个 Best Rovo Apps，含 1 人作者作品 AI Backlog。
- 2026 在投候选（Hindsight / ShipGuard / Decision Keeper / ContextGuard / P85 / FlowPilot 等）共性：确定性引擎+LLM只解释、三面一真、写回闭环、零配置沙箱、权限最小化。
- Forge 入门文档：Node 22.23.4 满足、`forge install --demo-site` 免域名/免信用卡、API token 登录、环境变量替代。
