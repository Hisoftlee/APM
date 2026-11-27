---
name: close
description: "按完成定义核对证据并收口：置 Done、更新台账、记录一条改进。"
argument-hint: "Issue 编号"
agent: agile-lead
---

1. 逐条核对 DoD：PR 是否全部 **merged**、验收标准是否逐条有证据、`needs_qa` 项是否有验证记录。
2. 缺任何一条 → 阻塞，列出缺口与补齐方式，不关闭 Issue。
3. 全部满足 → 交 `agile-tracker` 置 `Done`、关闭 Issue、更新 `docs/status.md` 行与证据链接。
4. 记录 1 条改进项（写入台账"改进"列；通用规则写进 `docs/decisions/`）。
5. 清理：删除已合并且干净的分支；worktree 仅在干净时移除。

## 硬停止

不代合并 PR、不修改 Project 结构、不批量关闭。
"置 Done 但 Issue 仍 open"时由人确认后手动关闭，不假定自动关闭。

用户输入：${input:request:Issue 编号}
