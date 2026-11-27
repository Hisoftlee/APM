# CHANGELOG

## 0.1.0

- 初始骨架：5 命令（`/idea` `/plan` `/build` `/ship` `/close`）、2 角色（`agile-lead` / `agile-tracker`）、3 技能。
- 单点事实源 `.agile/config.yaml`；4 状态（+1 可选）；`area` 替代 Sub Project。
- 零依赖脚本：`init.mjs`（占位符替换 + 可选远端初始化）、`check.mjs`（8 组结构断言）、`metrics.mjs`（周期度量，可选）。
- 平台中立 SOP：`docs/process.md`（不依赖 Copilot 可执行）。
- 来源：`nezha-spec` ADLC（12 命令 / 11 角色 / 16 技能 / 5 状态 / Ruby 脚本）的精简移植。
