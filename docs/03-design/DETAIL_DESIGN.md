# 详细设计 — BlastRadius

> 文档编号：BR-DES-001｜版本：1.0｜日期：2026-12-17
> 对应源码：`src/engine.js`、`src/index.js`、`demo/seed.js`

## 1. 模块职责

| 文件 | 职责 | 约束 |
|---|---|---|
| `src/engine.js` | 全部数值计算（纯函数） | 无 IO、无网络、无 LLM、无随机 |
| `src/index.js` | 三个 action handler | 薄适配：取数→调引擎→包结果 |
| `demo/seed.js` | 三沙箱数据集 | 静态、确定性 |
| `manifest.yml` | 三面模块声明 + action/function 绑定 | schema 合规（lint 零问题） |

## 2. 核心算法

### 2.1 traceDependents（BFS 依赖遍历）
```
输入: startKey, edges, maxDepth=4
构建邻接表 adj: from -> [to...]
visited = {startKey}; frontier = [startKey]; paths[startKey]=[startKey]
for depth in 1..maxDepth 且 frontier 非空:
  next = []
  for node in frontier:
    for to in adj[node]:
      if to in visited: continue        // 环路保护
      visited.add(to)
      paths[to] = paths[node] + [to]
      found.push({key:to, depth, via:node, path:paths[to]})
      next.push(to)
  frontier = next
返回 {start, dependents:found, totalAffected}
```
**复杂度**：O(V+E)，V=节点数、E=边数；环路由 visited 保证终止。

### 2.2 findOwner / detectOrphan
- owner 取自 `kind='owned-by'` 的边，两端任意一方匹配 component 即命中，另一端为 owner。
- 无匹配边 → `{owner:null, confidence:0}` → orphan（no-owner）。
- owner 在 `departed[]` → orphan（owner-departed）。

### 2.3 countCycles
- 只看 `kind='depends-on'` 边；若反向边存在且 `from < to`（字典序去重），计 1 个环。

## 3. 评分模型（riskScore）

满分 100，逐因子扣分，每项扣后累加进 `deductions`：

| 因子 | 触发 | 扣分 | 设计意图 |
|---|---|---|---|
| dependents | count>0 | min(40, count×6) | 影响面越广越危险，40 封顶防单一因子主导 |
| deep-chain | maxDepth≥2 | (maxDepth−1)×5 | 链路越深越难排查 |
| orphan-owner | orphanCount>0 | ×15 | 无人负责是高风险信号 |
| cycles | cycles>0 | ×10 | 架构坏味道 |
| no-decision-record | hasAdr=false | 20 | 无决策依据 |
| unclosed-bugs | >0 | min(20, ×4) | 遗留缺陷叠加 |

剪裁：`score = max(0, round(100 − Σ扣分))`。

分档 `bandOf`：
```
score ≥ 80  → GO
score ≥ 50  → CAUTION
score ≥ 25  → HIGH-RISK
else        → BLOCK
```

### 3.1 三沙箱预期值（回归基准）
以下明细由引擎实际运行输出（非手算推测），是回归测试的黄金基准：

| 场景 | dependents | maxDepth | orphan | cycles | ADR | bugs | deductions（真实输出） | 分值/档 |
|---|---|---|---|---|---|---|---|---|
| PAY-412 | 3 | 3 | 0 | 0 | true | 0 | dependents −18, deep-chain −10 | **72 CAUTION** |
| AUTH-209 | 2 | 2 | 1 | 1 | true | 1 | dependents −12, deep-chain −5, orphan-owner −15, cycles −10, unclosed-bugs −4 | **54 CAUTION** |
| BILL-88 | 4 | 4 | 1 | 0 | false | 3 | dependents −24, deep-chain −15, orphan-owner −15, no-decision-record −20, unclosed-bugs −12 | **14 BLOCK** |

> 注：BILL-88 的 orphan-owner（−15）来自 `billing-core` 组件无对应 `owned-by` 边 → 被判 `no-owner` orphan。这解释了为何表面看"无离职人员"却仍扣 owner 分——文档据此记录推理链，测试直接断言代码输出值（14），不依赖手算。

## 4. 证据链输出（explainEvidence）
- 对每条 dependent：从 issues 映射取 summary/status（缺失则 `(no summary available)` / `unknown`）。
- `path` 由 `path.join(' -> ')` 生成可读链。
- 每条记录带 key/depth/via/path/summary/status，保证"每个结论有真实 key 支撑"。

## 5. 写回门控（writeBackSummary）
```
if (!inputs || !inputs.confirmed) → {written:false, reason:'Requires explicit confirmation'}
key = inputs.issueKey || 'PAY-412'
data = loadScenario(key); 无 → {written:false, reason:'unknown-issue'}
r = engine.analyze(data)
返回 {written:true, issueKey, comment: 摘要串, mode:'sandbox'}
```
生产写 Jira 评论的 `api.asUser().requestJira(...)` 为 TODO 占位（诚实标注）。

## 6. 错误处理策略
| 情形 | 处理 | 返回 |
|---|---|---|
| 未知 issueKey | loadScenario 返回 null | found:false + 沙箱提示 |
| 空输入 | key 默认 PAY-412 | 按默认场景分析 |
| 环路 | visited 保护 | 正常终止，cycles 计数 |
| 缺失 summary | explainEvidence 兜底文本 | `(no summary available)` |

## 7. 待增强（P2，非本期）
- 输入校验加强（key 格式正则，非空断言）
- live Jira 取数替换 loadScenario stub
- 评分因子权重可配置（改硬编码为配置）
