# 启动决策（初始化时填写一次）

> 填完这四项再跑 `node scripts/init.mjs`，可避免中途改口径。

| 项 | 取值 | 说明 |
| --- | --- | --- |
| 迭代单位 | `milestone` / `release` | milestone = 时间盒（如双周）；release = 发版批次 |
| 是否需要 Waiting Release | 是 / 否 | 开发与发布分离时才需要 |
| 托管平台 | `github` / `ghes` / 其他 | 决定 API 与链接格式 |
| 是否全员装 Copilot | 是 / 否 | 否 → 以 `docs/process.md` 为主，prompt 仅少数人用 |

补充：预期团队规模 ____ 人；区域（area）列表：____。
