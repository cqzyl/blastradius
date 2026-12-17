# 环境配置说明 — BlastRadius

> 文档编号：BR-ENV-001｜版本：1.0｜日期：2026-12-17

## 1. 环境清单

| 环境 | 用途 | 状态 | app 版本 |
|---|---|---|---|
| development | 当前部署 + demo 站安装 | ✅ 活跃 | 2.1.0 |
| staging | forge create 自动生成 | 空 | — |
| production | forge create 自动生成 | 空 | — |

> 说明：作品以 development 环境直接安装到 demo 站用于参赛。CLI 会提示"development app 装到生产站点"的警告，属预期（参赛 demo 用途），非事故。

## 2. 关键标识

| 项 | 值 |
|---|---|
| Atlassian 账号 | `yjjx5458@agent.qq.com`（显示名 Abu Silicon Studio） |
| Developer Space | BlastRadius Space（id `401ac306-c6f2-4e9b-a622-116041d819f1`） |
| App ID | `ari:cloud:ecosystem::app/75bbcef0-a88b-44aa-a9ce-b86728d70918` |
| Demo 站点 | `one-atlas-wxjy.atlassian.net`（Jira），90 天有效 |
| 安装 ID | `117a30f2-bc69-4818-afc3-8bc5571f2e58` |
| MCP 端点 | `https://mcp.atlassian.com/forge/75bbcef0-a88b-44aa-a9ce-b86728d70918` |
| Console | `https://developer.atlassian.com/console/myapps/75bbcef0-a88b-44aa-a9ce-b86728d70918` |

## 3. 本地工具链

| 工具 | 版本 | 安装位置 |
|---|---|---|
| Node.js | v22.23.4 | 系统 |
| Forge CLI | 16.2.0 | `E:\products\mine\WorkBuddyPerson\forge-tools`（pnpm，工作区内） |
| typescript | 5.7.2（锁定，勿升 7.x） | forge-tools 顶层 |
| @forge/api | 8.6.1 | 项目 node_modules |
| pnpm store | — | forge-tools/pnpm-store |

> **重要**：typescript 必须保持 5.x。pnpm 若重新解析为 7.x 会导致 `readConfigFile is not a function`（见 DEPLOY_RUNBOOK 踩坑记录）。

## 4. 凭据处理

- API token 仅通过环境变量 `FORGE_EMAIL` / `FORGE_API_TOKEN` 在单次命令进程中使用。
- **不落盘、不回显、不写日志、不进 git**。
- `.gitignore` 已排除 node_modules 与敏感文件。
- 宿主硬禁"不碰凭据明文"——token 由宿主提供，Abu 仅内存态使用。

## 5. 部署命令模板

```bash
cd E:/products/mine/WorkBuddyPerson/codegeist-app/blastradius-app
export FORGE_EMAIL="yjjx5458@agent.qq.com"
export FORGE_API_TOKEN="<token>"   # 仅本次会话内存
../../forge-tools/node_modules/.bin/forge lint
../../forge-tools/node_modules/.bin/forge deploy --non-interactive
../../forge-tools/node_modules/.bin/forge install --upgrade all --demo-site --product Jira --environment development --confirm-scopes --non-interactive
```

## 6. 域名/网络说明
- 本环境对海外平台注册有系统性障碍（GitHub 反爬 / Devpost 真人验证 / HF 超时），但 Atlassian CLI 走 API 通道不受影响，deploy/install 均成功。
- 若未来网络异常，优先怀疑 token 过期或 Forge 服务端，而非本地配置（本地配置已验证可用）。
