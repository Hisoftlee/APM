---
name: agile-tracking
description: "Use when writing issue or project fields: runtime ID resolution, status transitions, read-back, ledger."
user-invocable: false
---

# 跟踪

## 读写契约

- 字段名从 `.agile/config.yaml` 取；**选项 ID 运行时解析**（`gh api` / GraphQL），不写死在脚本或文档里。
- 写入顺序：先取 item id（`addProjectV2ItemById` 等），再写字段，再逐项回读。
- 回读不一致 → 停止并报告"期望 vs 实际"，不要重试超过三次。

## 状态迁移

只允许：空 → `todo` → `in_progress` → `in_review` →（可选 `waiting_release`）→ `done`。
回退或跳级必须由用户明确要求，并在 Issue 留一行原因。

## 必填一致性

- 进入 `todo` 前：验收标准 ≥1 条、area ≥1、负责人、Priority、Milestone。
- 进入 `done` 前：全部关联 PR merged、证据链接齐备、台账已更新。

## 台账格式

`docs/status.md` 固定 8 列：`ID | 标题 | 状态 | 负责人 | 迭代 | 证据 | 更新 | 改进`。
- 状态列写配置里的显示名（`Todo`/`In Progress`/`In Review`/`Done`），不要自创。
- 证据列写链接，不写结论；无证据写 `—` 并在"改进"列说明缺口。
- 每次更新只改自己那一行，保持表格列数不变。

## 禁止

不改代码、不建/合并 PR、不发布、不改 Project 的字段/选项/视图结构。
