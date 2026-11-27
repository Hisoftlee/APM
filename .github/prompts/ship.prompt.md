---
name: ship
description: "整理发布证据与 release note，交人执行发布。"
argument-hint: "版本号或迭代名"
agent: agile-lead
---

1. 汇总本轮已 merged 的 PR 与其验收证据（缺证据的条目单列，不隐藏）。
2. 按 `docs/process.md` 的 release note 结构生成一页说明：范围、变更点、影响面、回滚方案、验证结果。
3. 需要 QA/UAT 的条目列出验证清单与执行人，等待人工结果。
4. 交 `agile-tracker` 按配置决定是否置 `Waiting Release`。

## 硬停止

只准备材料：不触发生产部署、不改配置、不合并 PR。
发布由人执行；Agent 只读核对"已批准 commit 与实际发布的 commit 一致"。

用户输入：${input:request:版本号或迭代名}
