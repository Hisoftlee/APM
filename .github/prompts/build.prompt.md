---
name: build
description: "从就绪工作项开工：分支、设计一句话、编码、本地测试、开 PR。"
argument-hint: "Issue 编号"
agent: agile-lead
---

按 `agile-delivery` 执行。

1. 校验 Ready 基线（验收标准、area、负责人存在）；不满足则阻塞。
2. 建 `<type>/<issue>-<slug>` 分支；工作项跨多区域时用 `.worktrees/<issue>-<slug>/`。
3. 写一句设计与影响面（必要时 `docs/decisions/` 记一条），再编码。
4. 跑该仓库既有测试/构建；缺测试或验证标准 → 阻塞，不以 lint/build 代替功能测试。
5. 开 PR（填 DoD 清单草稿），交 `agile-tracker` 置 `In Review`。

## 硬停止

PR 打开即结束：**不合并、不发布、不自评通过**。
连续三轮同一验证失败则停止并让用户裁决（继续/换方案/降范围/搁置）。

用户输入：${input:request:Issue 编号}
