# 流程说明（平台中立 SOP）

> 这份文档是**不使用 Copilot 时的等价流程**。agent 只是加速层，规则本身不依赖任何 AI 工具。
> 术语：工作项 = Issue；迭代 = Milestone；区域 = area（frontend/backend/... 见 `.agile/config.yaml`）。

---

## 0. 五个动作

| 命令（有 Copilot 时） | 人工等价动作 | 停止条件 |
|---|---|---|
| `/idea` | 建 Issue：选模板、写标题前缀、填 area/优先级、加入看板 | 建完即停 |
| `/plan` | 澄清目标与验收标准 →（必要时）写 PRD-lite → 补 DoR → 挂迭代 → 状态改 `Todo` | 就绪即停 |
| `/build` | 建分支 →（一句话设计）→ 编码 → 本地测试 → 开 PR | PR 打开即停 |
| `/ship` | 汇总证据与 release note → 人工 QA/发布 | 发布后即停 |
| `/close` | 按 DoD 核对 → 置 `Done` → 关单 → 更新台账 → 记 1 条改进 | 关单即停 |

---

## 1. 就绪定义（DoR）

进入 `Todo` 前必须全部为真：

- [ ] 一句话目标 + 1–3 条**可验证**验收标准（能被第三方判定真假）
- [ ] 影响的 area 已填（≤ `planning.max_areas`）
- [ ] Priority 与负责人已定
- [ ] 挂到当前迭代（Milestone）
- [ ] `planning.require_prd_for` 命中的类型 → `docs/requirements/<id>/prd.md` 已写并由用户确认

不满足就不要开工；补不齐说明这条还不该进迭代。

## 2. 完成定义（DoD）

置 `Done` 前必须全部为真：

- [ ] 关联 PR 全部 **merged**（approved 不算）
- [ ] 验收标准逐条勾选，并附证据链接
- [ ] `needs_qa: true` 的工作项有 QA / 生产验证记录
- [ ] `docs/status.md` 已更新
- [ ] 记录了 1 条改进项

缺一条就保持 `In Review` 或 `In Progress`，并在 Issue 写明缺口。

## 3. 状态机

```
（空=未规划） → Todo → In Progress → In Review → [Waiting Release] → Done
```

- 只允许向右推进；回退/跳级需在 Issue 写一行原因。
- 状态名必须与 `.agile/config.yaml` 里的显示名逐字一致。
- 没有 Project v2 时，用 `status/todo`、`status/doing`、`status/review`、`status/done` 标签代替。

## 4. 分支与 PR

- 分支：`<type>/<issue>-<slug>`（`feat` / `fix` / `chore`）。跨区域改动用 `.worktrees/<issue>-<slug>/`。
- 一个工作项一条分支、一个 PR；拆开要说明原因。
- PR 正文：`Related to #<issue>` + DoD 清单；文档 PR 禁止 `Closes` / `Fixes`。
- PR 由**人**评审并合并；agent 不合并、不部署。
- 禁止：覆盖未提交改动、自动 stash、`force-push`、`--no-verify`、强删已合并分支。

## 5. PRD-lite（仅 `require_prd_for` 命中的类型）

文件：`docs/requirements/<id>/prd.md`，≤ `planning.prd_max_lines` 行，结构：

1. 背景与目标（为什么做）
2. 用户与场景
3. 范围 / 非范围
4. 验收标准（编号 AC-1、AC-2…）
5. 风险与依赖
6. 待确认问题（写完仍开放的问题要显式列出）

用户确认一次即定稿；不做多角色评审、不生成 v2。工程实现细节留给实施阶段。

## 6. 发布（可选阶段）

- 迭代 = 发版批次时（`iteration.unit: release`）：汇总 merged PR → 写 release note：范围、变更、影响面、回滚、验证结果。
- QA/UAT 属实施阶段，不因"PR approved"而完成。
- 生产操作由人执行；agent 只读核对"已批准 commit = 实际发布 commit"。

## 7. 回顾

收尾时至少产出 1 条改进项，二选一落地：

- 只与本项目有关 → 写进 `docs/status.md` 的"改进"列；
- 通用规则 → 写进 `docs/decisions/`（一页一条），并在台账引用。

## 8. 阻塞与熔断

- 缺测试、缺验收标准、缺环境/触发器 → 阻塞，不许"跳过记通过"。
- 同一环节连续三轮失败 → 停止，输出三轮报告，由用户在继续 / 换方案 / 降范围 / 搁置中裁决。
- 安全、权限、数据迁移、跨区域接口变更 → 必须走完整 DoR/DoD，不允许简化。

## 9. 每周 30 秒自检

- `docs/status.md` 与看板状态是否一致（抽 5 条）
- 是否有 `Done` 但未关闭、或有 PR 已 merged 但状态未变的条目
- 进行中条目数是否超过团队人数的一半（超过就说明排太多）
