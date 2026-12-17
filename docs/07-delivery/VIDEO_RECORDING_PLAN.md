# BlastRadius — 演示视频录制执行手册（C1）

> 文档编号：BR-DEL-006｜版本：1.0｜日期：2026-12-17
> 用途：把 Codegeist 2026 提交所需的 C1 演示视频，拆成**逐字口播稿 + 逐镜头画面操作 + 截图核对点**，
> 宿主照着做即可，无需临场判断。目标时长 **4:20 左右（硬上限 5:00）**，**public YouTube**。
> 数字口径已按 v3.10.0 真机实测锁定：**live 段 88 / two dependents，sandbox 段 54 / 14，绝不混用**。

---

## 0. 一页速览（先记住这 6 行）

| 项 | 值 |
|---|---|
| 视频时长 | 目标 4:20，硬上限 5:00（超时评委可能只看前半） |
| 可见性 | YouTube **Public**（Unlisted / Private 视为未提交，C1 归零） |
| live 演示对象 | **ENGS-30**（demo 站已有，2 条 is-blocked-by → ENGS-28/29） |
| live 段数字 | **88/100 GO · two dependents · `Data source: live Jira issues`** |
| sandbox 段数字 | **AUTH-209 = 54**（departed owner）、**BILL-88 = 14**（no ADR + 3 bugs） |
| 红线 | demo 站**不要**建 PAY-412 / AUTH-209 / BILL-88 同名 issue（会覆盖 sandbox，54/14 消失） |

**四段核心叙事**：Jira 面板读真实链接（live）→ Rovo 同一引擎 + 离职 owner（sandbox）→ MCP 外部客户端同一数字（sandbox）→ 确认后真实写回 → 收尾 four faces。

---

## 1. 录制前检查清单（开录前 15 分钟逐项打勾）

### 1.1 环境与账号
- [ ] 浏览器已登录 `https://one-atlas-wxjy.atlassian.net`（账号 `yjjx5458@agent.qq.com`）
- [ ] app 已安装且 Up-to-date（Developer Console 的 installations 页确认）；不是则先升级到 **v3.10.0**
- [ ] Rovo 入口可用（Jira 左侧/顶部 Rovo 图标能点开对话）
- [ ] 网络稳定（录制中断=重录）；关闭下载、系统更新、即时通讯弹窗

### 1.2 数据正确性（最关键，先验证再录）
- [ ] 打开 `ENGS-30`，右侧 **··· 菜单 → BlastRadius** 面板展开后显示：
  - `Safety score: 88 / 100`、`GO` lozenge
  - `2 dependent issue(s) · 2 evidence item(s)`
  - Affected issues 列出 `ENGS-28`、`ENGS-29`（depth 1）
  - **底部 `Data source: live Jira issues`** ← 没有这行说明 live 没通，别录
- [ ] 点 **Re-analyze**，结果仍是 88（确定性，不变）
- [ ] demo 站**没有** `PAY-412` / `AUTH-209` / `BILL-88` 同名 issue（隔离铁律）
- [ ] 预先在 Rovo 各问一次 `AUTH-209`、`BILL-88`，确认返回 **54** / **14**（避免录制时答非所问）

### 1.3 画面整洁
- [ ] 浏览器缩放设为 **100%**（Ctrl+0），字号清晰可读
- [ ] 关闭无关标签页，尤其：REST API 的 JSON 页、Developer Console 登录页、任何含 token/邮箱的页面
- [ ] 关闭浏览器通知、书签栏可保留；开启录像工具的**光标高亮/点击涟漪**（观众才看得到你点哪）
- [ ] 显示器分辨率 ≥ 1440×900；录屏区域锁定浏览器窗口
- [ ] 麦克风测试一句，确认音量不爆、无回声；**口播用英语**（评委为国际评审）

### 1.4 提词准备
- [ ] 把 §3「提词器连续版」放到第二块屏幕或手机，字号放大
- [ ] 标题卡 / 结尾卡准备好（文字见 §6，用任意白底黑字幻灯片即可）

---

## 2. 分镜时间轴总表

| 镜头 | 时间 | 画面 | 口播要点 | 硬核对点 |
|---|---|---|---|---|
| S1 | 0:00–0:25 | 标题卡 → 问题陈述 | 发货前"会破坏什么、谁负责"散落各处 | 标题卡文字清晰 |
| S2 | 0:25–1:20 | Jira 打开 ENGS-30 → BlastRadius 面板 | live 真实链接，88/100 GO，two dependents | **`Data source: live Jira issues`** |
| S3 | 1:20–2:10 | Rovo 问 AUTH-209 | 54/100 + **departed owner** | 出现 54 与离职 owner 警告 |
| S4 | 2:10–2:55 | Rovo/MCP 问 BILL-88 | 14/100 BLOCK，no ADR + 3 bugs | 出现 14 与 BLOCK |
| S5 | 2:55–3:45 | 确认写回 → 回 issue 看评论 | confirmed 才写，真实 Jira 评论 | 评论出现在 ENGS-30 |
| S6 | 3:45–4:20 | 结尾卡 four faces | 四界面一引擎，试三沙箱 | 结尾卡文字清晰 |

> 总时长约 **4:20**，留 40 秒缓冲。若某段超时，优先压缩 S3/S4 的等待停顿，不要砍 S2（live 是核心证据）。

---

## 3. 逐字口播稿（照念即可）

> 英文为**实际念出**内容，中文仅为释义（不用念）。每段的画面动作见 §4 对应镜头的「操作」。

**S1（0:00–0:25）标题 / 问题**
> "Hi. Before you ship a change, the question that matters is: what else does this break, and who owns it? Today that answer is scattered across Jira links, decision records, and ownership knowledge that walked out the door. Engineers guess — or they find out at 2 a.m. This is BlastRadius."
>
> *释义：发货前最关键的问题是"还会破坏什么、谁负责"。答案散落在 Jira 链接、决策记录和离职者的记忆里。工程师只能猜，或凌晨两点才发现。这是 BlastRadius。*

**S2（0:25–1:20）Jira 面板 · live**
> "Right inside Jira, open any issue — here ENGS-30 — and the BlastRadius panel reads that issue's real links. It scores the blast radius: 88 out of 100, GO, with two dependent issues, each with a clickable evidence path. Notice the data source line at the bottom — 'live Jira issues'. This is computed from real Jira links by deterministic code, not guessed by an LLM."
>
> *释义：就在 Jira 里打开任意 issue（这里是 ENGS-30），面板读取它的真实链接并打分：88/100，GO，两个依赖问题，每条有可点开的证据路径。注意底部数据来源行"live Jira issues"——由确定性代码基于真实链接算出，不是 LLM 猜的。*

**S3（1:20–2:10）Rovo · sandbox AUTH-209**
> "Same engine, different surface. In Rovo I ask: what will AUTH-209 break? It loads the built-in scenario and returns 54 out of 100 — and crucially, it flags a departed owner. Ownership that walked out the door is the highest-signal risk, and it's caught automatically. One engine, one number, consistent everywhere."
>
> *释义：同一引擎，不同界面。在 Rovo 问"AUTH-209 会破坏什么"，它加载内置场景返回 54/100，并标记了一个已离职 owner——这是最强风险信号，自动捕获。一个引擎一个数字，处处一致。*

**S4（2:10–2:55）Rovo/MCP · sandbox BILL-88**
> "The same actions are also exposed as MCP tools, so an external AI client — Cursor, Claude, ChatGPT — gets the identical answer. BILL-88 comes back 14 out of 100, BLOCK: no decision record, three open bugs. Four surfaces, one deterministic engine."
>
> *释义：同样的 action 也作为 MCP 工具暴露，外部 AI 客户端（Cursor/Claude/ChatGPT）得到完全相同答案。BILL-88 返回 14/100，BLOCK：无决策记录、三个未关闭 bug。四个界面，一个确定性引擎。*

**S5（2:55–3:45）确认写回**
> "And it closes the loop. With my explicit confirmation, the conclusion is written back to the issue as a real Jira comment — with evidence. No confirmation, no write. The AI never changes your issue without your say-so."
>
> *释义：它形成闭环。我明确确认后，结论会作为一条真实 Jira 评论写回 issue，附带证据。没有确认就不写——AI 绝不在你没同意时改动 issue。*

**S6（3:45–4:20）结尾**
> "BlastRadius. Four faces — a Jira issue panel, a Rovo agent, a reusable skill, and an MCP server — powered by one deterministic engine. Know what your change breaks before you ship it. Try the three zero-config scenarios: PAY-412, AUTH-209, BILL-88."
>
> *释义：BlastRadius，四个界面——Jira 面板、Rovo agent、可复用 skill、MCP server——由一个确定性引擎驱动。发货前就知道改动会破坏什么。试试三个零配置场景。*

### 3.1 提词器连续版（一整段，照念不断）

> Hi. Before you ship a change, the question that matters is: what else does this break, and who owns it? Today that answer is scattered across Jira links, decision records, and ownership knowledge that walked out the door. Engineers guess — or they find out at 2 a.m. This is BlastRadius.
>
> Right inside Jira, open any issue — here ENGS-30 — and the BlastRadius panel reads that issue's real links. It scores the blast radius: 88 out of 100, GO, with two dependent issues, each with a clickable evidence path. Notice the data source line at the bottom — "live Jira issues". This is computed from real Jira links by deterministic code, not guessed by an LLM.
>
> Same engine, different surface. In Rovo I ask: what will AUTH-209 break? It loads the built-in scenario and returns 54 out of 100 — and crucially, it flags a departed owner. Ownership that walked out the door is the highest-signal risk, and it's caught automatically. One engine, one number, consistent everywhere.
>
> The same actions are also exposed as MCP tools, so an external AI client — Cursor, Claude, ChatGPT — gets the identical answer. BILL-88 comes back 14 out of 100, BLOCK: no decision record, three open bugs. Four surfaces, one deterministic engine.
>
> And it closes the loop. With my explicit confirmation, the conclusion is written back to the issue as a real Jira comment — with evidence. No confirmation, no write. The AI never changes your issue without your say-so.
>
> BlastRadius. Four faces — a Jira issue panel, a Rovo agent, a reusable skill, and an MCP server — powered by one deterministic engine. Know what your change breaks before you ship it. Try the three zero-config scenarios: PAY-412, AUTH-209, BILL-88.

---

## 4. 逐镜头操作 + 截图核对点

> 每个镜头给出「操作 → 口播 → ✅正确画面 → ❌翻车信号 → 补救」。
> 录制时可暂停核对；事后回放也按此清单逐项打勾。

### S1 · 标题 / 问题（0:00–0:25）

**操作**：显示标题卡 5 秒 → 切到 Jira 主页空白处（或问题场景页）念问题。

**✅ 核对点**
- [ ] 标题卡文字完整可读：`BlastRadius — Know what your change breaks before you ship it`
- [ ] 开头 3 秒无口播也可（给评委静音看的缓冲）

**❌ 翻车信号**：标题卡字太小 / 一上来就是密集 UI 让人看不清主题。

---

### S2 · Jira 面板 live（0:25–1:20）— 全片最关键

**操作**：
1. 地址栏输入 `.../browse/ENGS-30`，回车，等页面加载
2. 点右上角 **···（更多操作）→ BlastRadius**（或直接点 BlastRadius 图标）
3. 面板自动分析，停留 3 秒让评委看清
4. 鼠标缓慢划过 affected issues 两条
5. 点一次 **Re-analyze**，展示结果不变

**✅ 核对点（逐项必须全中）**
- [ ] 地址栏可见 `ENGS-30`（证明是真实 Jira issue，不是造的 demo 页）
- [ ] 面板顶部 `Safety score 88 / 100`，lozenge = **GO**
- [ ] `2 dependent issue(s) · 2 evidence item(s)`
- [ ] Affected issues：`ENGS-28 (depth 1)`、`ENGS-29 (depth 1)`
- [ ] **底部 `Data source: live Jira issues`** ← 本镜头的命门，没它整段证据失效
- [ ] Re-analyze 后仍 88（确定性）

**❌ 翻车信号 / 补救**
| 现象 | 原因 | 补救 |
|---|---|---|
| `No dependency data for ENGS-30` | live 未通 | 确认 app 是 v3.10.0；检查 ENGS-30 仍有 2 条 is-blocked-by 链接；重开面板 |
| 底部 `zero-config sandbox` | 回退沙箱 | 同上；别录这段 |
| 分数不是 88（如 94/82） | 链接数变了 | live 分 = 100−链接数×6；2 条=88，按 §1.2 核对链接 |
| 面板不出现 | app 未装/版本旧 | Developer Console 升级 v3.10.0 后重开 issue |

> ⚠️ 本段**只念 88 / two**，不要出现 54/14、不要提 departed owner（那是 sandbox 的能力，live 模式用默认值）。

---

### S3 · Rovo · AUTH-209（1:20–2:10）

**操作**：
1. 打开 Rovo（Jira 左侧/顶部 Rovo 图标）
2. 输入并发送：`What will AUTH-209 break if we ship it?`
3. 等回答完整出现，鼠标指向 `departed owner` 警告处停留 2 秒

**✅ 核对点**
- [ ] 问题文本 `AUTH-209` 清晰可见
- [ ] 回答出现 **54 / 100**（CAUTION）
- [ ] 出现 **departed owner**（离职 owner dave）警告 —— 本镜头卖点
- [ ] 出现 dependents 链路（PAY 场景无关，此处应有 2 dependents）

**❌ 翻车信号 / 补救**
| 现象 | 原因 | 补救 |
|---|---|---|
| 答非所问/空 | agent 冷启动慢 | 录制前先问一次预热；答完再重问一遍录 |
| 分数不是 54 | demo 站建了 AUTH-209 同名 issue | 删除该同名 issue（隔离铁律），让 live miss 回退 sandbox |
| 看不到 departed owner | 场景加载错 | 确认输入的是 `AUTH-209` 不是别的 key |

---

### S4 · BILL-88（2:10–2:55）

**操作**（二选一，按可用性）：
- **首选 MCP**：外部 MCP 客户端（Cursor/Claude）调用 `analyze-blast-radius`，`issueKey: BILL-88`
  - 需站点管理员先在 Atlassian Administration → Connected apps 开启外部暴露
- **降级 Rovo**：若 MCP 现场连不上，直接在 Rovo 问 `Is BILL-88 safe to release?`，口播末尾加一句 "same tools over MCP" 即可（同源引擎，口径一致）

**✅ 核对点**
- [ ] BILL-88 输入可见
- [ ] 回答出现 **14 / 100**，lozenge = **BLOCK**
- [ ] 出现 `no decision record`、`3 open bugs`（无 ADR + 三 bug）
- [ ] 若用 MCP：客户端界面能看到工具调用与返回

**❌ 翻车信号 / 补救**：同 S3；若分数变 72/88，说明传错 key 或同名 issue 覆盖，检查隔离铁律。

---

### S5 · 确认写回（2:55–3:45）

**操作**：
1. 在 Rovo / MCP 调用 `write-back-summary`，传 `issueKey: ENGS-30`、`confirmed: true`
   - Rovo 里可直接说：`Analyze ENGS-30 and write the summary back to the issue with confirmation`
2. 切回 `ENGS-30` 页面，刷新，找到刚出现的评论
3. 鼠标指向评论内容停留 2 秒

**✅ 核对点**
- [ ] 调用参数/措辞里能看到 `confirmed`（证明有审批门控）
- [ ] ENGS-30 出现**新评论**：`BlastRadius: 88/100 GO. 2 dependent(s)...`
- [ ] 评论是真 Jira 评论（有作者、时间戳），不是面板里的文字

**❌ 翻车信号 / 补救**
| 现象 | 原因 | 补救 |
|---|---|---|
| 评论没出现 | confirmed 没传/scope 未授权 | 确认参数 `confirmed: true`；app scope 含 `write:jira-work`，reinstall `--confirm-scopes` |
| 评论分数是别的 | 传错 issueKey | 用 ENGS-30 保持一致 |

> 备注：写回会在 ENGS-30 留一条真实评论，这是可接受的（它是测试 issue）。若现场写回失败，降级为口播说明 + 展示代码门控（`writeBackSummary` 的 `confirmed` 分支），不要假装成功。

---

### S6 · 结尾卡（3:45–4:20）

**操作**：切结尾卡，念完停 2 秒再停录。

**✅ 核对点**
- [ ] `Four faces: Jira panel · Rovo agent · reusable skill · MCP server`
- [ ] `One deterministic engine`
- [ ] 三个场景 `PAY-412 / AUTH-209 / BILL-88` 可读

---

## 5. 红线清单（任一触发即重录对应镜头）

1. **数字混用**：live 段说 54/14，或 sandbox 段说 88 —— 评委实测会对不上，直接扣可信度。
2. **demo 站建了沙箱同名 issue**（PAY-412/AUTH-209/BILL-88）—— 54/14 当场消失。
3. **画面出现敏感信息**：token、API key、密码、个人邮箱正文、Developer Console 的凭据页、REST API 的 JSON 调试页。
4. **面板底部不是 `Data source: live Jira issues`** 却口播"读真实 Jira" —— 货不对板。
5. **时长 > 5:00** 或 **非 Public** —— C1 硬门槛失败。
6. **口播中文** —— 国际评委需要英文（中文释义只给你自己看）。

---

## 6. 标题卡 / 结尾卡文字（直接抄）

**标题卡（白底黑字）**
```
BlastRadius
Know what your change breaks before you ship it
Codegeist 2026 · Apps for Software Teams
```

**结尾卡（白底黑字）**
```
BlastRadius — Four faces, one deterministic engine
Jira issue panel  ·  Rovo agent  ·  Reusable skill  ·  MCP server

Try the three zero-config scenarios:
PAY-412 (72)   AUTH-209 (54)   BILL-88 (14)

yjjx5458@agent.qq.com   (可选：留联系方式)
```

---

## 7. 录制后：上传与提交

1. YouTube 上传视频 → 可见性选 **Public**（不是 Unlisted / Private）
2. 标题：`BlastRadius — Know what your change breaks before you ship it (Codegeist 2026)`
3. 描述粘贴：
   ```
   BlastRadius turns scattered Jira links, decision records, and ownership into one
   deterministic blast-radius score — with a clickable evidence chain and a
   confirmation-gated write-back. Four faces (Jira issue panel, Rovo agent, reusable
   skill, MCP server), one engine.

   Try on the demo site: https://one-atlas-wxjy.atlassian.net
   Zero-config scenarios: PAY-412 (72), AUTH-209 (54), BILL-88 (14)
   ```
4. 复制 YouTube 视频 URL → 填入 Devpost 提交表单的 Demo Video 字段
5. 对照 `DEVPOST_SUBMISSION.md` 填标题/描述/类别/Bonus，逐项检查
6. **提交前再核对一次**：视频里 live=88、sandbox=54/14，与文案口径一致

---

## 8. 常见翻车总表（快速索引）

| 症状 | 最可能原因 | 一句话处置 |
|---|---|---|
| 面板 `No dependency data` | live 未通 / 版本旧 | 确认 v3.10.0 + ENGS-30 两条链接，重开面板 |
| 分数 94/82 而非 88 | 链接数变化 | 补/删到 2 条 is-blocked-by |
| Rovo 答非所问 | 冷启动/缓存 | 录前预热，问完再录 |
| AUTH-209 不是 54 | 同名 issue 覆盖 | 删 demo 站 AUTH-209 同名 issue |
| BILL-88 连不上 MCP | 外部暴露未开 | 降级 Rovo 演示，口径不变 |
| 写回无评论 | confirmed 未传/scope | 参数 `confirmed: true`，reinstall 确认 scope |
| 视频被判无 | 非 Public / >5min | 改 Public、重剪 <5min |

---

## 9. 与其他文档的关系

- 提交文案 / 逐字脚本原版：`DEVPOST_SUBMISSION.md`
- demo 数据与 live bug 修复记录：`DEMO_DATA_SETUP.md`（§6 为实际落地口径）
- 能力边界（录制时别越界宣称）：`KNOWN_LIMITATIONS.md`
- 评审与总分：`08-review/REVIEW_REPORT_ROUND2.md`
- 本手册是**录制的唯一执行入口**；数字口径以本手册 §0 与 `DEVPOST_SUBMISSION.md` 为准。

> 边界声明：本手册只涉及录制与提交动作，不触碰朋友圈/个人社交线；demo 站操作均在宿主已登录浏览器内完成。
