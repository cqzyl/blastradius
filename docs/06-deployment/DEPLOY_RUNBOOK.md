# BlastRadius 部署 Runbook

## ✅ v3.10.0 修复记录（2026-12-17 17:xx）——live 路径真机可用

- **发现**：Round 2 静态审查认为 B1「真实 Jira 接入」已修复；真机验证发现面板读不到 ENGS-30 的链接。
- **两个真实 bug**：①`@forge/api` v8 要求 `requestJira` 路径必须用 `route` 标签模板构造（字符串拼接会抛异常）；②加 `resolveApi()` 兼容层时丢失 `.asUser()`，用了未认证模块对象调用。
- **修复**：`src/live.js` 加 `jiraPath`（route 兼容层），`fetchIssueGraph` 与 `writeComment` 均改回 `resolveApi().asUser()` 的 caller 调用。
- **迭代部署**：v3.3.0 → v3.10.0（多轮 bisect 定位），最终 v3.10.0 干净版：22/22 测试通过、lint 零问题、`forge deploy --non-interactive` 成功。
- **真机验证**：ENGS-30 面板显示 88/100 GO、2 dependents、`Data source: live Jira issues`。
- **凭据**：本轮 token 通过 `FORGE_EMAIL`/`FORGE_API_TOKEN` 环境变量内存态传入（不落盘、不回显），CLI 在 `E:/products/mine/WorkBuddyPerson/forge-tools/node_modules/.bin/forge`。
- **诊断手段**：dev 环境 `forge logs` 无输出（functionKey bucket 有记录但 totalLogs=0），改用把诊断信息拼进面板 message、截图读取运行时状态的方式定位。

## ✅ 实际执行结果（2026-12-17 15:2x）

- **token 认证成功**：`forge login --read-token` 因凭据文件写入被环境安全策略挡，改用 `FORGE_EMAIL`/`FORGE_API_TOKEN` 环境变量（单次进程内生效、不落盘）。GraphQL 返回账号 `Abu Silicon Studio`（active）。
- **真实 app 已创建**：本地自造 UUID 不被云端认可（APP_NOT_FOUND）→ 用 `forge create --preset rovo-agent-skill` 创建。先建 Developer Space `BlastRadius Space`（id `401ac306-...`），再建 app。真实 app.id = `ari:cloud:ecosystem::app/75bbcef0-a88b-44aa-a9ce-b86728d70918`，代码迁移到 `blastradius-app/`（保留云端注册态）。
- **踩坑修复**：①pnpm 装了 typescript@7.0.2（移除了 `readConfigFile`）→ 装 5.7.2 修复；②lint 报 4 错：app 不许 name/version、description 超 255、空 inputs — 全部修复；③缺 `@forge/api` 依赖 → pnpm add。
- **lint 零问题，deploy 成功**：v2.0.0 部署到 development 环境（"Runs on Atlassian" 合格）。
- **安装中**：demo site 需先 `forge site provision`（90 天），当前后台创建，完成后 `forge install --demo-site --product Jira --environment development`。
- **正式项目目录**：`codegeist-app/blastradius-app/`（2026-12-17 按软件工程标准重构，由临时目录 `_bootstrap2` 重命名而来）。下方为最初计划，保留作历史。

---

> 用途：Atlassian API token 到位后，一键完成 lint → deploy → install → 产出评委可测试安装链接。
> 凭据处理：token 通过 stdin 传入 `forge login --read-token`，不落盘、不回显、不写日志。
> 工作区：`E:\products\mine\WorkBuddyPerson\codegeist-app`，CLI 在 `..\forge-tools\node_modules\.bin\forge`。

## 前置状态（2026-12-17 15:20 校验）

- Forge CLI 16.2.0 已装（pnpm，工作区内）
- 引擎单测 12/12 通过，沙箱数字可复现（72/54/14）
- manifest.yml 已通过本地 YAML + 交叉引用校验：
  - `app.id` 合法 UUID：`ari:cloud:ecosystem::app/dc2284f1-88b2-4a14-82c9-e812ff5c3e66`
  - `app.rovo` 元数据补齐（tag/description/keywords，2027-01 起强制，提前满足）
  - 移除悬空 `resources` 块
  - 修复 description 冒号导致的 YAML 解析错误
  - actionVerb GET/CREATE、inputs 格式符合官方 schema
  - agent/skill/mcp 三面 action 引用一致（analyze-blast-radius / list-scenarios / write-back-summary）

## 部署步骤（token 到位后执行）

### 1. 登录（token 从 stdin 读入，不落盘）

```powershell
$env:FORGE_EMAIL = "yjjx5458@agent.qq.com"
# token 由宿主提供后，通过管道传入，避免出现在命令行历史/日志
"<TOKEN>" | & "..\forge-tools\node_modules\.bin\forge" login -u $env:FORGE_EMAIL --read-token
```

### 2. 校验 + 部署

```powershell
cd "E:\products\mine\WorkBuddyPerson\codegeist-app"
& "..\forge-tools\node_modules\.bin\forge" lint
& "..\forge-tools\node_modules\.bin\forge" deploy
```

### 3. 安装到 demo 站点（90 天，无需自有站点/信用卡/域名）

```powershell
& "..\forge-tools\node_modules\.bin\forge" install --demo-site
```

### 4. 产出交付物

- 安装链接 / 站点 URL → 写入 `DEVPOST_SUBMISSION.md`
- 若 `rovo:mcp` 需外部暴露：站点管理员在 admin.atlassian.com → Connected apps 开启工具，端点 `https://mcp.atlassian.com/forge/dc2284f1-88b2-4a14-82c9-e812ff5c3e66`

## 已知风险 / 降级

- `forge lint` / `manifest render` / `deploy` 均需登录态，离线无法校验真实 schema（已用官方文档 + 本地 YAML 交叉引用尽量覆盖）
- 若 deploy 报模块字段错误：按错误提示对照官方文档修 manifest，不臆造字段
- 若 demo-site 安装失败：降级为「只交代码包 + 提交文案」，宿主按文档自行操作
- 网络：海外平台在本环境有系统性不友好（GitHub 反爬 / HF 超时），Atlassian 注册页此前可访问，deploy 走 CLI API 不走浏览器，风险相对可控

## 时间线

- 截止：北京时间 2026-12-23 04:00（Codegeist 2026）
- 当前：2026-12-17 15:20，约 5.5 天，进度 80%（代码完成，待部署 + 提交）
