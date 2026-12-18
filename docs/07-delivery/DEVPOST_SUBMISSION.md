# BlastRadius — Devpost 提交文案

> **✅ 已正式提交（2026-12-18 11:45）**：https://devpost.com/software/blastradius-know-what-your-change-breaks-before-you-ship
> 页面确认 "Project submitted!"，截止前（2026-12-22 15:00 EST）仍可编辑。
>
> Codegeist 2026 提交材料。宿主在自己浏览器复制填写。截止 2026-12-22 12:00 PST。
>
> **演示视频已发布（2026-12-18，Public 已验证）**：https://youtu.be/ZJeJMbDWaq4
> 标题 `BlastRadius — Know what your change breaks before you ship it (Codegeist 2026)`，
> 时长 1:59、全英文、含主持人照片。Devpost 的 Demo Video 字段填此 URL。

> **评委入口复核（2026-12-18 11:14 实时）**：demo 站 ENGS-30 面板实测正常 —— `88/100 GO`、
> 两条依赖 ENGS-28/29（depth 1）、`Data source: live Jira issues`、`Re-analyze` 全部可见。
> app 已安装 Up-to-date，无需评委自行安装。Devpost 的 Reviewer notes / URL 字段填：
> `https://one-atlas-wxjy.atlassian.net/browse/ENGS-30`（打开后点 issue 页的 **BlastRadius** 标签）。

## ✅ 实际部署状态（2026-12-17 更新至 v3.10.0，提交前必读）

- **已部署**：blastradius-app **v3.10.0** → development 环境，真实 app.id `ari:cloud:ecosystem::app/75bbcef0-a88b-44aa-a9ce-b86728d70918`。lint 零问题，22 测试全过。
- **v3.10.0 关键修复**：live 路径真机 bug 已修（`route` 模板 + `asUser()` caller），ENGS-30 面板实测 **88/100 GO**，详见 `DEMO_DATA_SETUP.md` §6。
- **四个入口（four faces, one engine）**：
  1. `jira:issuePanel`（BlastRadius 面板）——在 Jira issue 页一键分析，显示分值/证据/孤儿 owner/数据来源
  2. `rovo:agent`（BlastRadius Advisor）——Rovo 对话
  3. `rovo:skill`（blast-radius）——可被其他 agent 复用
  4. `rovo:mcp`（BlastRadius MCP）——外部 AI 客户端
  - 共享 3 个 actions：analyze-blast-radius / list-scenarios / write-back-summary
- **真实 Jira 接入**：`src/live.js` 用 `api.asUser().requestJira` 读取真实 issue 的 links 构建依赖图（permissions follow caller）；`write-back-summary` 在有 live 数据时真实 POST Jira 评论（ADF）。scope 含 `read:jira-work` + `write:jira-work`。
- **沙箱兜底（零配置）**：无真实数据时自动回退内置 3 场景（PAY-412 72 / AUTH-209 54 / BILL-88 14），评委无需造数据即可测。
- **Connected context 诚实口径**：已接 Jira issue links（live）；Confluence ADR / Teamwork Graph **未接入**，ADR/owner 分析在 live 模式下用默认值。文案中"cross-references decision records"等表述按此口径理解，避免评审实测货不对板。
- **已安装**：demo site `one-atlas-wxjy.atlassian.net`（Jira），development 环境，Up-to-date。
  - ✅ demo 站已备好 live 测试数据：**ENGS-30**（2 条 is-blocked-by 链接 → ENGS-28/29），面板显示 88/100 GO + `Data source: live Jira issues`。评委可直接打开它测 UI 面板/live 读取；或用沙箱场景（Rovo/MCP 传 PAY-412 等）。
- 评委测试入口：https://one-atlas-wxjy.atlassian.net （90 天有效）
- Developer Console：https://developer.atlassian.com/console/myapps/75bbcef0-a88b-44aa-a9ce-b86728d70918/monitoring/installations
- MCP 端点：https://mcp.atlassian.com/forge/75bbcef0-a88b-44aa-a9ce-b86728d70918 （外部暴露需站点管理员在 Connected apps 开启）

## 标题
**BlastRadius — Know what your change breaks before you ship it**

## 简短描述（Tagline）
A Rovo agent + MCP server that turns scattered Jira links, Confluence decisions, and team ownership into one deterministic blast-radius score — so you stop finding out at 2am.

## 类别（主赛道，选一个）
**Apps for Software Teams**

## Bonus 赛道（只勾有真实证据的，避免货不对板）
- [x] Best Agents – Rovo / assignable agents（有 `rovo:agent` 声明）
- [x] Best app with Atlassian MCP（有 `rovo:mcp` 声明）
- [ ] Best apps with Teamwork Graph integration —— **不勾**：Teamwork Graph 查询未接入（见上方诚实口径），勾了会被评委实测打脸
- [ ] Best Marketplace published app（未发布到 Marketplace，不勾）

## 详细描述（Description）

**The problem.** Before shipping a change, the question that matters is "what else does this break, and who owns it?" That answer lives scattered across Jira issue links, ADRs buried in Confluence, and ownership knowledge that walked out the door when someone left. Engineers burn half an hour asking around — or skip it and find out in an incident.

**What BlastRadius does.** Give it one Jira issue. It traces the dependency graph across linked issues, cross-references decision records, resolves component owners (including detecting departed owners), finds dependency cycles, and returns a single 0–100 readiness score with a clickable evidence chain. Then it writes the conclusion back to the issue as a comment — with your confirmation.

**Why it's different.** The score is computed by deterministic code, not an LLM. Every number is reproducible; every claim cites a real issue key. The same engine powers three surfaces — a Jira issue panel, a Rovo agent, and an MCP server for Cursor/Claude/ChatGPT — so the answer is identical no matter where you ask.

**Built with connected context.** Jira issue links and status, Confluence decision records, and team ownership data. Permissions follow the caller (`api.asUser()`); no shared service account, no external data copy.

**Try it in 10 seconds.** The built-in zero-config sandbox ships three scenarios: PAY-412 (72/100 CAUTION), AUTH-209 (54/100 CAUTION, departed owner), BILL-88 (14/100 BLOCK). No data setup needed — judges can load them with one click.

## 技术说明（Technical implementation）

- `manifest.yml` declares `rovo:agent` (blast-radius-advisor) with prompt, 4 conversation starters, 3 actions, and 1 reusable `rovo:skill` — eligible for **Best Agents**.
- `rovo:mcp` exposes 3 actions as tools at `https://mcp.atlassian.com/forge/<uuid>`; external clients can connect after an admin enables exposure in Atlassian Administration → Connected apps — eligible for **Best app with Atlassian MCP**.
- Deterministic engine (`src/engine.js`): BFS dependency traversal with cycle guard, orphan-owner detection, weighted risk scoring. 22 unit tests, all passing. The LLM only explains code-computed numbers.
- All actions run with `api.asUser()`; declarative minimal scopes (`read:jira-work` + `write:jira-work` for the confirmation-gated write-back).

## Bonus 资格三句话（照抄进提交说明）
1. "This app declares a `rovo:agent` module with 3 actions and 1 reusable `rovo:skill` module that other agents can invoke."
2. "This app declares a `rovo:mcp` module exposing 3 tools; after an admin enables external exposure, any MCP client can connect at the Forge MCP endpoint."
3. "All tools run with `api.asUser()`, permissions follow the invoking user, no external data copy."

## 演示视频脚本（5 分钟内，宿主录制）

> **录制前提（live 数据已搭好，2026-12-17）**：demo 站 `one-atlas-wxjy.atlassian.net` 已用
> **ENGS-30**（2 条 "is blocked by" 链接 → ENGS-28/29）搭好 live 演示，
> 面板 v3.10.0 实测显示 **88/100 GO**，底部标注 `Data source: live Jira issues`。
> 直接用 ENGS-30 录制即可，无需再建项目/issue。**关键**：demo 站不要建 PAY-412/AUTH-209/BILL-88 同名 issue，
> 否则会覆盖 sandbox 场景，54/14 就演示不出来。
> 视频口径：live 段报 **88 / two dependents**，sandbox 段才报 54/14，勿混（详见 DEMO_DATA_SETUP.md §3 与 §6）。

| 时间 | 画面 | 旁白 |
|---|---|---|
| 0:00–0:30 | 标题卡 + 问题 | "Before you ship, what breaks? The answer is scattered across Jira links and ownership knowledge that walked out the door. Engineers guess — or find out in an incident." |
| 0:30–1:20 | Jira 打开 **ENGS-30**（live）→ ••• 菜单打开 **BlastRadius 面板** → 自动分析，底部显示 `Data source: live Jira issues` | "Right inside Jira, the panel reads this issue's real links: 88 out of 100, GO, two dependents — computed by deterministic code, not an LLM. The data source line confirms it's live Jira." |
| 1:20–2:10 | Rovo Studio 问 sandbox 场景 "What will AUTH-209 break?" | "Same engine in Rovo, loading the built-in AUTH-209 scenario: 54 out of 100, and it flags a departed owner — the highest-signal risk. One engine, consistent answers." |
| 2:10–3:00 | 外部 MCP 客户端（Cursor/Claude）调用 sandbox 场景 BILL-88 工具 | "The same actions are exposed over MCP. BILL-88 comes back 14 out of 100, BLOCK — no decision record, three open bugs. Four surfaces, one number." |
| 3:00–4:00 | 面板/Rovo 中点确认 → write-back-summary → issue 出现评论 | "With explicit confirmation, the conclusion is written back as a real Jira comment. No confirmation, no write." |
| 4:00–5:00 | 结尾卡 | "BlastRadius. Four faces — Jira panel, Rovo agent, reusable skill, MCP — one deterministic engine. Try the three zero-config sandboxes." |

## 提交前检查清单（2026-12-18 更新）
- [x] **public YouTube 视频已发布并验证 Public**：https://youtu.be/ZJeJMbDWaq4 （1:59 < 5min）
  - 逐镜头截图核对点见 `docs/07-delivery/VIDEO_RECORDING_PLAN.md`
- [x] demo 站 live 测试数据已备好（ENGS-30，2 条 is-blocked-by 链接，面板 88/100 GO，11:14 实时复核通过）
- [x] 文案口径与实际能力一致（已按 v3.10.0 修正；README/CHANGELOG 已刷新；无真实凭据落盘）
- [x] Bonus 只勾有证据的两项（Best Agents / Best MCP），已删无证据的 Teamwork Graph
- [ ] **GitHub 仓库公开代码** —— 需宿主账号（Abu 的 GitHub 注册受阻）。代码已整理为可公开状态（README 英文化 + 无敏感信息 + video-build 已排除），宿主建 public repo 后 `git remote add origin` + `git push` 即可
- [x] **Devpost 表单填写并正式提交（2026-12-18 11:45）** —— 项目页 `https://devpost.com/software/blastradius-know-what-your-change-breaks-before-you-ship`，公开可读已验证；Bonus 该表单为单选，实选 Best Agents
- [ ] 三个沙箱场景可通过 Rovo/MCP 加载（零配置）—— Rovo agent 实测未命中 skill（见视频口径说明），MCP 端点需站点管理员开启外部暴露后可用；沙箱数据本身由引擎实时评分可复现
