---
name: plan
description: "澄清目标与验收标准，补齐就绪条件并把工作项放入当前迭代。"
argument-hint: "Issue 编号，或留空从候选中选择"
agent: agile-lead
---

1. 选定工作项（指定编号或从"未规划"候选中按优先级选一个）。
2. 一次一个关键问题，确认：目标、现状、范围与非目标、1–3 条**可验证**验收标准、影响 area（≤3）、优先级、负责人。
3. `config.planning.require_prd_for` 命中该类型 → 按 `docs/process.md` 的 PRD-lite 结构写 `docs/requirements/<id>/prd.md`（≤80 行），由用户一次确认。
4. 交 `agile-tracker` 补齐 DoR 字段、挂当前 Milestone、置 `Todo`，并回读确认。

## 硬停止

到 `Todo` 即结束：不建分支、不写代码、不跑测试、不创建子任务清单。
回报就绪清单与下一步 `/build`。

用户输入：${input:request:Issue 编号或回车选择}
