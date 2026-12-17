# 文档总索引 — BlastRadius

> 按软件工程标准流程（SDLC）组织，共 26 份文档，覆盖立项 → 需求 → 设计 → 实现 → 测试 → 部署 → 交付 → 评审全程。
> 期末状态（2026-12-17）：应用 v3.10.0 已部署（live 路径真机 bug 已修），模拟评委第 2 轮 72/100 有条件通过（修订后约 74）。

## 01 立项（Charter）
- `01-charter/PROJECT_CHARTER.md` — 项目章程：目标/范围/干系人/里程碑/BR-CHARTER-001
- `01-charter/Codegeist2026_作品方案.md` — 原始提案（bonus 赛道策略）

## 02 需求（Requirements）
- `02-requirements/REQUIREMENTS_SPEC.md` — SRS：9 功能需求 + 5 非功能需求 + 追溯矩阵
- `02-requirements/USER_STORIES.md` — 8 用户故事 + Given/When/Then 验收标准

## 03 设计（Design）
- `03-design/ARCHITECTURE_DESIGN.md` — 架构设计：C4 四层视图 + 数据流 + 质量属性
- `03-design/ARCHITECTURE_DECISION_RECORDS.md` — 4 个 ADR（确定性内核/三面一引擎/云端脚手架/沙箱优先）
- `03-design/DETAIL_DESIGN.md` — 详细设计：BFS/评分模型（含真实 deductions）/证据链
- `03-design/INTERFACE_CONTRACT.md` — 3 个 action 的 input/output schema + 四 faces 引用一致性

## 04 实现（Implementation）
- `04-implementation/CODE_REVIEW.md` — 代码审查记录：6 个缺陷修复 + 分文件审查
- （代码规范见项目根 `CONTRIBUTING.md`；变更历史见 `CHANGELOG.md`）

## 05 测试（Testing）
- `05-testing/TEST_PLAN.md` — 测试计划：策略/环境/进入退出标准
- `05-testing/TEST_CASES.md` — 用例矩阵：22 自动化 + 4 手工/部署用例
- `05-testing/TEST_REPORT.md` — 测试报告：22/22 通过，2 个缺陷记录与修复

## 06 部署（Deployment）
- `06-deployment/DEPLOY_RUNBOOK.md` — 部署手册（含真实 app.id 与踩坑）
- `06-deployment/ENVIRONMENT_CONFIG.md` — 环境配置：标识/工具链/凭据/命令模板
- `06-deployment/OPERATIONS_MONITORING.md` — 运维监控：健康检查/日志/到期
- `06-deployment/ROLLBACK_PLAN.md` — 回滚方案
- `06-deployment/TROUBLESHOOTING_FAQ.md` — 故障排查 10 问

## 07 交付（Delivery）
- `07-delivery/USER_MANUAL.md` — 用户手册：四种用法 + 三沙箱 + 分值解读
- `07-delivery/KNOWN_LIMITATIONS.md` — 已知限制（诚实口径核心）
- `07-delivery/DEVPOST_SUBMISSION.md` — **Devpost 提交文案 + 演示脚本（宿主导出）**
- `07-delivery/DEMO_DATA_SETUP.md` — **demo 站测试数据集搭建方案（C2：live 面板 + sandbox 三场景分工）**
- `07-delivery/VIDEO_RECORDING_PLAN.md` — **演示视频录制执行手册（C1：逐字口播稿 + 逐镜头截图核对点，录制唯一入口）**
- `07-delivery/PROJECT_SUMMARY.md` — 项目总结报告

## 08 评审（Review）
- `08-review/JUDGING_RUBRIC.md` — 模拟评委 rubric（官方五维原文 + 通过线）
- `08-review/REVIEW_REPORT.md` — 第 1 轮：43/100 FAIL，打回重做
- `08-review/REVIEW_REPORT_ROUND2.md` — 第 2 轮：72/100 有条件通过，附提交条件

## 关键文档速查
| 我想… | 看这个 |
|---|---|
| 提交作品 | `07-delivery/DEVPOST_SUBMISSION.md` |
| 录演示视频（口播稿/核对点） | `07-delivery/VIDEO_RECORDING_PLAN.md`（照念照做，含红线与降级方案） |
| 我要在 demo 站建测试数据 | `07-delivery/DEMO_DATA_SETUP.md`（照做即可，含分数对照表） |
| 了解作品能力边界 | `07-delivery/KNOWN_LIMITATIONS.md` |
| 宿主还需做什么 | `08-review/REVIEW_REPORT_ROUND2.md` §4 |
| 复现部署 | `06-deployment/DEPLOY_RUNBOOK.md` + `ENVIRONMENT_CONFIG.md` |
| 看评审为何打回/如何过关 | `08-review/REVIEW_REPORT.md` → `REVIEW_REPORT_ROUND2.md` |

> 文档编号规则：BR-<类型>-NNN。每份文档含版本/日期/状态头，便于追溯。
