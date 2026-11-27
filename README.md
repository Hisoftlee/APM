# agile-kit —— 5–7 人团队的轻量敏捷治理骨架

> 来源：从 `nezha-spec` 的 ADLC 体系（12 命令 / 11 角色 / 16 技能 / 5 状态 / Ruby 脚本）精简而来。
> 保留五件真正起作用的东西：**单点事实源、双停止点门禁、唯一写权限、PR 证据、台账**。
> 去掉：多仓 submodule 矩阵、full/lean 双轨道、22 组件登记、Spec Kit 遗留、Ruby 依赖。

预算（硬约束，`check.mjs` 会盯住关键项）：宪法 ≤50 行｜命令 5 个｜角色 2 个｜技能 3 个｜脚本零依赖（Node 18+）。

---

## 5 分钟上手

1. **拷贝**本目录内容到目标仓库根（或把本目录设为 GitHub template repository）。
2. **初始化**（一次性，写入仓库名/项目号，建 label 与当前迭代）：

   ```bash
   node scripts/init.mjs --repo <owner>/<repo> --project <项目号>
   # GHES：
   node scripts/init.mjs --repo <owner>/<repo> --project <项目号> --platform ghes --host <your-ghes-host>
   # 没有 Project v2（或用 GitLab 等）：省略 --project，进入 labels 模式
   ```

3. **自检**：

   ```bash
   node scripts/check.mjs            # 本地检查（未初始化时只警告）
   node scripts/check.mjs --strict   # CI 用：占位符未替换即失败
   ```

4. **开始使用**：用 VS Code 单独打开这个仓库（避免与其他仓库的同名 Agent 冲突），输入 `/idea` 建第一张单。

---

## 日常只做三件事

| 场景 | 你说的 | 谁执行 | 硬停止点 |
|---|---|---|---|
| 有人提需求/报缺陷 | `/idea` | `agile-lead` → `agile-tracker` 建单入看板 | 建完即停，不规划、不写代码 |
| 准备开工 | `/plan` | `agile-lead` 澄清 + 补 DoR + 挂迭代 | Ready 即停，不写代码 |
| 写完了 | `/build` → `/ship` → `/close` | `agile-lead` 出代码/出证据/收口 | PR 打开即停；**Agent 永不合并** |

不装 Copilot 也能用：照 [`docs/process.md`](docs/process.md) 执行同一套动作，人工代替 agent。

---

## 目录说明

| 路径 | 作用 |
|---|---|
| `.agile/config.yaml` | **唯一事实源**：仓库、Project、字段、状态、迭代、区域 |
| `.github/instructions/agile.instructions.md` | 运行宪法（`applyTo: "**"`，所有文件生效） |
| `.github/agents/` | `agile-lead`（唯一前台）+ `agile-tracker`（唯一可写 Issue/Project） |
| `.github/prompts/` | 5 个命令：`/idea` `/plan` `/build` `/ship` `/close` |
| `.github/skills/` | 3 个技能：收单、跟踪、交付 |
| `.github/ISSUE_TEMPLATE/` | 3 个模板（task/bug/note）+ 关闭空白单 |
| `docs/process.md` | 平台中立 SOP（无 Copilot 时的等价流程） |
| `docs/status.md` | 台账：一行一工作项，含证据链接 |
| `docs/decisions/` | 轻量 ADR（可选，写不写都行） |
| `scripts/` | `init.mjs` 初始化、`check.mjs` 结构校验、`metrics.mjs` 周期度量（可选） |

---

## 两个清单（唯一不能被省掉的部分）

**DoR（`/plan` 结束前全部为真）**

- [ ] 一句话目标 + 1–3 条可验证验收标准
- [ ] 影响的 area 已填（≤3 个）
- [ ] Priority 与负责人已定
- [ ] 挂到当前迭代（Milestone）
- [ ] 需要 PRD-lite 的类型 → 已写 `docs/requirements/<id>/prd.md`

**DoD（`/close` 校验，缺一不可）**

- [ ] 关联 PR 全部 **merged**（不是 approved）
- [ ] 验收标准逐条勾选，并附证据链接（测试记录/截图/日志）
- [ ] `needs_qa: true` 的工作项有 QA/生产验证证据
- [ ] `docs/status.md` 已更新
- [ ] 记录 1 条改进项（回顾）

---

## 可移植性

| 场景 | 行为 |
|---|---|
| GitHub.com / GHES | `platform` + `host` 决定 API 与链接；运行期解析字段 ID，不写死 |
| 没有 Project v2 | 省略 `--project`：状态用 `status/*` 标签 + Milestone 过滤，看板人工维护 |
| 没有原生 Issue Types | `issue_types.mode: label`：用 `type/feature`、`type/bug`、`type/task` |
| 不用 Copilot | `docs/process.md` 是等价 SOP；prompt/skill 只是加速层 |
| 换平台（如 GitLab） | `docs/process.md` 不变；只需替换 `scripts/` 的执行层 |

## 升级

- `KIT_VERSION` 与 `CHANGELOG.md` 记录骨架版本；升级只做"删减或等价替换"，**宪法加一条必须删一条**。
- 修改配置后先跑 `node scripts/check.mjs`，再开 PR。
