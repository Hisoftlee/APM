# 本仓库的 Agent 使用约定

本仓库使用轻量敏捷骨架（agile-kit）管理需求与交付，用户入口只有一个：`agile-lead`。

- **先读 `.agile/config.yaml`**：仓库、Project、字段、状态、迭代、区域全部以它为准，别处不得复制状态表。
- **运行边界见 `.github/instructions/agile.instructions.md`**（`applyTo: "**"`，所有文件生效）。
- 命令只有 5 个，全部注册在 `.github/prompts/`：`/idea` `/plan` `/build` `/ship` `/close`。
- 技能统一 `agile-` 前缀且 `user-invocable: false`；agent 定义身份与授权，prompt 定义入口，skill 定义步骤。
- **只有 `agile-tracker` 可写 Issue 与 Project 字段**；其他角色只报告事实、证据与阻塞。
- Agent 永不合并 PR、永不执行生产操作；合并与发布由人完成。
- 文档 PR 用 `Related to #`，禁止 `Closes` / `Fixes`；工程 PR 仅在 DoD 证据齐备时使用 `Closes`。
- 需求文档用中文；标识符、命令、路径保持原文。
- 配置里不得出现密钥；未知项写 `null` 并阻塞相关步骤，不要捏造。
- 改完配置跑 `node scripts/check.mjs`；该检查不访问网络。
