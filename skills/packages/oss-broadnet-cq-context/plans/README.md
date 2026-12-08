# plans/ · 计划层

索引可空。节奏与优先级唯一入口 `oss-broadnet-cq-context/plans/roadmap.md`。

| 文件 | 角色 |
| --- | --- |
| `oss-broadnet-cq-context/plans/current-sprint.md` | 当前计划索引（可空） |
| `oss-broadnet-cq-context/plans/backlog.md` | 待评估 / `[REJECTED]`（有真实项才写） |
| `oss-broadnet-cq-context/plans/roadmap.md` | 节奏与优先级（单文件） |
| `oss-broadnet-cq-context/plans/templates/task-template.md` | 任务卡模板；需要时复制为 `task-YYYY-MM-DD-NNN-<slug>.md` |
| `oss-broadnet-cq-context/plans/done/<YYYY-MM>/` | 已完成任务归档（按需） |

## 约定

- 不强制创建 `task-*.md`
- 任务工作流（硬门槛 / 回退）见 `oss-broadnet-cq-context/env/rules/03-task-workflow.md`
- Status：`待审批` → `已批准` → `进行中` → `已完成`；否决用 `已拒绝`
- 归档前先更新 `current-sprint.md` / `backlog.md` / `roadmap.md` 中的引用，再移动文件

## 任务卡命名

```text
task-<YYYY-MM-DD>-<NNN>-<slug>.md
```
