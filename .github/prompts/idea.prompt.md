---
name: idea
description: "登记一个候选工作项（Feature/Bug/Task），加入看板但不规划。"
argument-hint: "一句话描述问题、需求或缺陷现象"
agent: agile-lead
---

按 `agile-intake` 处理本次描述。

1. 判类型：新增能力=Feature；现有行为异常=Bug；琐碎但有交付物=Task。能判断就直接执行并说明依据。
2. 调 `agile-tracker` 查重 → 建单（标题前缀 `[FEA]`/`[BUG]`/`[TASK]`）→ 写 Area/Priority → 加入看板。
3. 回读确认：类型、Area、Priority、Status 为空（= 未规划）。

## 硬停止

建单完成即结束：不写 PRD、不补计划字段、不建分支、不写代码、不跑测试。
建完回报 Issue 编号与链接，并提示下一步 `/plan`。

用户输入：${input:request:一句话描述}
