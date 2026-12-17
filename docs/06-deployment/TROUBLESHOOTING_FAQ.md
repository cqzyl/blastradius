# 故障排查 FAQ — BlastRadius

> 文档编号：BR-FAQ-001｜版本：1.0｜日期：2026-12-17
> 汇集本次开发/部署中实际踩过的坑，供后续维护与宿主操作参考。

## Q1：`forge lint`/`deploy` 报 `readConfigFile is not a function`
**因**：pnpm 把 typescript 解析成 7.x（移除了该 API）。
**解**：forge-tools 顶层装 typescript@5.7.2 并锁定。`pnpm add typescript@5.7.2`。勿升级到 7.x。

## Q2：`forge login --read-token` 报凭据文件写入失败
**因**：环境安全策略阻止 CLI 写本地凭据文件。
**解**：不用 login，改用环境变量 `FORGE_EMAIL` + `FORGE_API_TOKEN`（单次进程内存，不落盘）。

## Q3：`APP_NOT_FOUND` / 自造 app.id 无效
**因**：Forge app.id 必须由 CLI 向云端注册分配，不能手写 UUID。
**解**：`forge create --preset rovo-agent-skill --developer-space-id <id>`，用脚手架 id，代码迁入。

## Q4：lint 报 app 不应有 name/version、description 超 255、空 inputs
**因**：Forge 新 schema 收紧。
**解**：删 app 下 name/version；description ≤255 字符（折叠换行也会计入，注意单段长度）；inputs 不给空对象 `{}`，至少放一个可选字段。

## Q5：webpack 报 `Can't resolve '@forge/api'` / `react` / `@forge/bridge`
**因**：依赖未装，或 pnpm 符号链接在重命名目录后失效（指向旧路径）。
**解**：`rm -rf node_modules pnpm-lock.yaml && pnpm install`（在正确项目目录重装）。UI Kit 需 react/react-dom/@forge/react/@forge/bridge/@forge/resolver 全套。

## Q6：lint 报写 Jira 评论需要 `write:jira-work` scope
**因**：lint 静态识别出真实 Jira 端点，强制要求对应 scope。
**解**：manifest permissions 加 `write:jira-work`，`forge deploy --approve MAJOR_VERSION_RULE`，再 `forge install --upgrade all`。

## Q7：评委输入 PAY-412 返回 found:false
**因**：旧版本（≤v2.0.0）有 key 归一化 bug——prompt 用连字符、SCENARIOS 键用下划线。
**解**：确认线上是 v2.1.0+（现为 v3.2.0，已修复）。`forge install list` 查状态。

## Q8：demo 站没有 issue / 面板没数据
**因**：demo 站点初始为空（`/rest/api/3/project` 返回 `[]`），且 API token 对 Jira REST 无数据权限。
**解**：宿主在浏览器登录 demo 站手动建测试 issue；或直接用沙箱场景（Rovo/MCP 传 PAY-412）。这是环境问题非代码 bug。

## Q9：海外平台注册/访问受限
**因**：本环境对 GitHub（反爬）、Devpost（真人验证）、HuggingFace（超时）系统性不友好。
**解**：Atlassian 走 CLI API 通道不受影响；Devpost 提交由宿主在已登录浏览器完成。不做真人验证伪装。

## Q10：sim 沙箱与 live 数据如何区分？
看返回值的 `source` 字段：`'sandbox'`（零配置内置）/ `'live'`（真实 Jira）。UI 面板、Rovo 回答、MCP 输出都会标注。live 失败自动回退 sandbox，不会崩。
