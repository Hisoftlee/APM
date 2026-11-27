---
name: agile-delivery
description: "Use when /build implements a ready item: branch, minimal design note, code, local test, PR."
user-invocable: false
---

# 交付

## 开工前

1. 读 Issue 的验收标准与 area；缺任何一项 → 阻塞。
2. 读该 area 的既有约定（`docs/process.md`、`docs/decisions/`、仓库 lint/test 配置）。
3. 分支：`<type>/<issue>-<slug>`（type = feat/fix/chore）。跨区域改动用 `.worktrees/<issue>-<slug>/`。

## 实现

- 只改与验收标准相关的文件；顺手重构需单独立单。
- 设计只有一句话也要写：改什么、为什么、影响谁。
- 涉及依赖、权限、数据结构、跨区域接口 → 先写 `docs/decisions/` 一条，再编码。
- 不加临时调试代码、不提交密钥、不修改无关格式。

## 验证

- 跑既有测试/构建；没有测试就补最小用例（能复现缺陷或覆盖验收标准即可）。
- 缺测试环境或验收标准 → 阻塞；跳过不算通过，lint/build 不替代功能测试。
- 连续三轮失败 → 停止，输出三轮报告，交用户裁决。

## 开 PR

- 标题 `<type>(<area>): 摘要 (#issue)`；正文填 `Related to #<issue>` 与 DoD 清单草稿。
- 自检清单：变更最小、无密钥、测试证据、回滚方式（如有部署）、影响面（如有外部接口）。
- 打开 PR 即停：不合并、不部署、不等同完成。
