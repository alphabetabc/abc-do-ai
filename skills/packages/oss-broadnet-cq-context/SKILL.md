---
name: oss-broadnet-cq-context
description: 项目治理骨架：加载 env/AGENTS.md、design/ 意图层与 plans/ 计划层。触发：项目治理 / 加载项目上下文 / 当前计划索引 / backlog / 项目硬约束。
---

# oss-broadnet-cq-context

本 skill 是项目上下文索引；按下方 Pointer Map 按需读取，不要求预读全部文件。

## Pointer Map

```text
env/          AGENTS.md · rules/
design/       vision · architecture · user-story-map
plans/        current-sprint · backlog · roadmap · templates/
pm/           （可选）
references/   （可选低频资料）
scripts/      sync-symlinks · setup-rules
```

| 场景 | 引用文件 |
| --- | --- |
| 北极星 / 禁止清单 | `oss-broadnet-cq-context/design/vision.md` |
| 技术栈 / 模块边界 / 仓库结构 | `oss-broadnet-cq-context/design/architecture.md` |
| 用户旅程 | `oss-broadnet-cq-context/design/user-story-map.md` |
| 节奏 / 优先级 | `oss-broadnet-cq-context/plans/roadmap.md` |
| 当前任务索引 | `oss-broadnet-cq-context/plans/current-sprint.md` |
| 待办池 + [REJECTED] | `oss-broadnet-cq-context/plans/backlog.md` |
| 任务卡模板 | `oss-broadnet-cq-context/plans/templates/task-template.md` |
| 任务工作流 / 硬门槛 | `oss-broadnet-cq-context/env/rules/03-task-workflow.md` |
| 项目硬约束 | `oss-broadnet-cq-context/env/AGENTS.md` |
| AI 助手级规则 | `oss-broadnet-cq-context/env/rules/*.md` |

## 维护节奏

节奏：`free 按需`；优先级唯一入口 `oss-broadnet-cq-context/plans/roadmap.md`。

## 版本

- version: 0.1.0
- 更新时间：2026-12-07
