# AGENTS.md（协作侧补充）

仓库根 `AGENTS.md` 为权威；本文件只补协作侧缺口，冲突以仓库根 AGENTS.md 为准。

## 指针

本仓项目治理 skill 为 fedx-next-admin-project-context（与目录名 / frontmatter name 一致）；接手会话时先读该 skill 的 SKILL.md，再按 Pointer Map 加载上下文。

## 维护与节奏

- 维护者：当前开发者本人
- 节奏：自由（内部 skill，不提交远端）
- 变更：由维护者确认后落盘

## 可观察范围

- 全仓可读；不读 `.env`、credentials、密钥类文件
- `apps/<product>/` 为本地挂载产品仓，可读作上下文；提交边界见仓库根 AGENTS.md

## 质量门槛命令

| 范围 | 命令 |
| --- | --- |
| 前端测试 | `pnpm test` |
| 启动脚本 / 清单测试 | `pnpm test:scripts` |
| 格式检查 | `pnpm format:check` |
| 仓库边界检查 | `pnpm check:boundaries` |
| 后端测试 | `cd packages/framework-backend && uv run pytest`（需 `TEST_DATABASE_URL` 或本地 Postgres） |

## 审批与工作流

- 单人开发；任务两阶段硬门槛见 `fedx-next-admin-project-context/env/rules/03-task-workflow.md`
- 文档审批：当前开发者本人确认
- 质量门槛以本文件为准；未列出的命令先问维护者
