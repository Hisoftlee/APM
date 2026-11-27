---
name: agile-intake
description: "Use when /idea captures a new candidate: classify type, de-duplicate, set area/priority, add to board."
user-invocable: false
---

# 收单

## 类型判定

| 类型 | 判据 | 标题前缀 |
|---|---|---|
| Feature | 新增或改变用户可感知的能力 | `[FEA]` |
| Bug | 现有行为与预期不符（含线上问题） | `[BUG]` |
| Task | 有明确交付物但非功能变更（重构、配置、文档、清理） | `[TASK]` |

拿不准时问一个问题（"这是新增能力还是现有行为异常？"），不要连续追问。
纯文档/配置维护（改 `.github/`、`.agile/`、`docs/`）直接做，不建业务单。

## 查重

按标题关键词与 area 搜索 open + closed 30 天内的 Issue。
命中同一问题 → 复用原单，补一条评论说明本次新增信息；不新建。

## 建单要求

- 标题：`[类型] 一句话`，避免"优化""支持一下"这类无信息量措辞。
- 正文必填：**背景**（为什么）、**期望结果**（可验证）、**影响 area**。
- Bug 必填：复现步骤、预期行为、实际行为、环境。
- 字段：Area（≤ `planning.max_areas`）、Priority；Status 保持空（未规划）。
- 平台无原生 Issue Types 时，加 `type/feature|bug|task` 标签。

## 回读

建单后逐项回读：类型、Area、Priority、Status 为空、是否已入看板。
任何一项未写入成功 → 报告失败项，不宣称完成。
