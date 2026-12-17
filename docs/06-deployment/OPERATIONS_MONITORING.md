# 运维与监控手册 — BlastRadius

> 文档编号：BR-OPS-001｜版本：1.0｜日期：2026-12-17

## 1. 监控入口

| 入口 | 用途 | URL |
|---|---|---|
| Developer Console | 安装状态、版本、日志 | `https://developer.atlassian.com/console/myapps/75bbcef0-a88b-44aa-a9ce-b86728d70918` |
| Installations | 安装列表与状态 | `.../monitoring/installations` |
| Forge CLI | 本地查安装 | `forge install list` |

## 2. 日常健康检查

```bash
# 1. 本地代码健康
node --test test/*.test.js        # 期望 22/22
../../forge-tools/node_modules/.bin/forge lint   # 期望 No issues found

# 2. 线上安装状态
FORGE_EMAIL=... FORGE_API_TOKEN=... forge install list   # Status = Up-to-date
```

建议频率：每次代码变更后；提交前必查。

## 3. 日志
- Forge 函数日志在 Developer Console → 对应 app → Logs/Monitoring。
- 当前 handler 无 `console.log` 埋点（沙箱版），如需排障可临时加日志后重新 deploy。

## 4. 版本与升级
- 当前线上：development v2.1.0。
- `forge deploy` 后，development 环境的安装会**自动跟随**最新版本（`forge install --upgrade all` 会提示 "already at latest"）。
- 若需回退见 ROLLBACK_PLAN.md。

## 5. 到期与续期
- Demo 站点有效期 **90 天**（自 2026-12-17 起 ≈ 至 2027-03-17）。
- 参赛周期（至 12-23）内有效，无需续期。
- 若到期后需继续演示：`forge site deactivate` 后重新 `forge site provision`，再 install。

## 6. 已知运维约束
- 作品为个人/小团队参赛，非生产级 SLA；无告警、无值班。
- token 由宿主保管，过期需宿主重新生成——Abu 不持有明文。
- 沙箱数据静态，无数据库、无用户数据持久化，运维面很轻。

## 7. 事件响应
| 现象 | 处理 |
|---|---|
| 评委反馈输入 PAY-412 无结果 | 检查是否为 v2.1.0+（DEF-001 修复）；旧版本需 redeploy |
| install list 非 Up-to-date | 跑 `forge install --upgrade all ...` |
| lint 报错 | 对照 TROUBLESHOOTING_FAQ.md |
| token 失效（401） | 请宿主重新生成 API token |
