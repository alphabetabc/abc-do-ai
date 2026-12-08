---
name: fedx-next-admin-project-context
description: 项目治理骨架：加载 env/AGENTS.md、design/ 意图层与 plans/ 计划层。触发：项目治理 / 加载项目上下文 / 当前计划索引 / backlog / 项目硬约束。
---

# fedx-next-admin-project-context Skill

加载上下文时读 `env/AGENTS.md` + 当前计划索引文件。

## Pointer Map

<!-- 引用硬规则：
     skill 包内引用一律 `fedx-next-admin-project-context/<包内相对路径>`；
     禁 `../`、`file:///`、可点击 markdown 链接、emoji、模糊指代 -->

```text
fedx-next-admin-project-context/
├── env/          AGENTS.md · rules/（01 链接格式 / 02 反幻觉 / 03 任务工作流）
├── design/       vision · architecture · user-story-map · modules/（五模块细节）
├── plans/        current-sprint · backlog · roadmap · templates/task-template
├── pm/           可选
├── references/   可选低频资料
└── scripts/      sync-symlinks · setup-rules
```

| 场景 | 引用文件 |
| --- | --- |
| 北极星 / 禁止清单 | `fedx-next-admin-project-context/design/vision.md` |
| 技术栈 / 模块边界 / 仓库结构 | `fedx-next-admin-project-context/design/architecture.md` |
| 用户旅程 | `fedx-next-admin-project-context/design/user-story-map.md` |
| 模块细节（壳 / 认证 / 账号 / 日志 / 存储） | `fedx-next-admin-project-context/design/modules/` |
| 节奏 / 优先级 | `fedx-next-admin-project-context/plans/roadmap.md` |
| 当前任务索引 | `fedx-next-admin-project-context/plans/current-sprint.md` |
| 待办池 + [REJECTED] | `fedx-next-admin-project-context/plans/backlog.md` |
| 任务卡模板 | `fedx-next-admin-project-context/plans/templates/task-template.md` |
| 任务工作流 / 硬门槛 | `fedx-next-admin-project-context/env/rules/03-task-workflow.md` |
| 项目硬约束 | `fedx-next-admin-project-context/env/AGENTS.md` |
| AI 助手级规则 | `fedx-next-admin-project-context/env/rules/*.md` |

## 维护节奏

- 自由：内部 skill，不提交远端；由维护者按需更新。
- 维护者：当前开发者本人。
- 变更：修改 SKILL.md 时递增版本号并更新日期。

## 版本

- version: 0.2.0
- 更新时间：2026-12-07
