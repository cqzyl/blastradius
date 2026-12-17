# 测试用例矩阵 — BlastRadius

> 文档编号：BR-TC-001｜版本：1.0｜日期：2026-12-17
> 共 22 个自动化用例（引擎 12 + handler 10）+ 4 个手工/部署用例。

## A. 引擎单元测试（engine.test.js，12）

| ID | 用例 | 输入要点 | 预期 | 对应需求 |
|---|---|---|---|---|
| E01 | traceDependents BFS | A→B→C→D | totalAffected=3，D.depth=3 | FR-01 |
| E02 | 环路不死循环 | A→B→A | 正常终止 | FR-01.1 |
| E03 | 离职 owner 标记 | departed=[dave] | orphan=true | FR-02.2 |
| E04 | 缺失 owner 标记 | 无 owned-by 边 | orphan=true, no-owner | FR-02.1 |
| E05 | 干净应用满分 | 无扣分因子 | score=100, GO | FR-04 |
| E06 | 扣分确定非负 | 多因子叠加 | 无负分、deductions 稳定 | FR-04.1/4.2 |
| E07 | 分档边界 | 80/50/25 边界值 | GO/CAUTION/HIGH-RISK | FR-04 |
| E08 | 双向环计数 | A↔B + 另一个方向 | 对称对只计 1 | FR-03 |
| E09 | PAY-412 完整分析 | 沙箱对象 | score=72 | FR-09 |
| E10 | AUTH-209 owner 降分 | 沙箱对象 | orphan 拉低分值 | FR-02/04 |
| E11 | BILL-88 BLOCK | 沙箱对象 | 无 ADR+orphan → 14 | FR-04/09 |
| E12 | 证据链引用 key | analyze 结果 | 每条含 key | FR-05 |

## B. Handler 集成测试（handler.test.js，10）

| ID | 用例 | 输入要点 | 预期 | 对应需求 |
|---|---|---|---|---|
| H01 | 连字符 key（用户态） | PAY-412 | found=true, 72 | FR-07（bug 回归） |
| H02 | 下划线 key | PAY_412 | found=true, 72 | bug 回归 |
| H03 | 大小写不敏感 | pay-412 | found=true, 72 | 健壮性 |
| H04 | 三场景精确+确定 | 各 key 调两次 | 72/54/14 且两次相同 | NFR-01 |
| H05 | 未知 key 提示 | NOPE-1 | found=false + 沙箱提示 | US-07 |
| H06 | 空/非字符串/空白 | {}/123/'  ' | found=false + 对应提示 | 输入防御 |
| H07 | list-scenarios | 无 | 3 场景 + 分值 | FR-09 |
| H08 | 写回需确认 | confirmed=false/缺省 | written=false | FR-08.1 |
| H09 | 确认后沙箱预览 | confirmed=true | written=true, mode=sandbox | FR-08.2 |
| H10 | 未知 issue 不写 | NOPE + confirmed | written=false, unknown-issue | FR-08 |

## C. 手工 / 部署用例

| ID | 用例 | 步骤 | 预期 | 状态 |
|---|---|---|---|---|
| M01 | forge lint | 在 project 目录执行 | 零 issue | ✅ |
| M02 | forge deploy | development 环境 | Deployed | ✅（v2.0.0） |
| M03 | forge install --demo-site | Jira 产品 | 安装到 one-atlas-wxjy | ✅ |
| M04 | Rovo agent 实测 | 在 Rovo Studio 问 PAY-412 | 返回 72/CAUTION + 证据 | ⏳ 待宿主在浏览器确认 |

> M04 需宿主在其浏览器登录 demo 站实测——Abu 侧已通过 handler 层等价验证（H01），但真实 Rovo UI 链路需人工确认。
