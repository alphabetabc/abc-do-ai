# env/rules/ · AI 助手级规则

存放 skill 可携带的跨项目纪律，与 `oss-broadnet-cq-context/env/AGENTS.md` 的项目治理资产区分。

## 约定

- 命名：`NN-kebab-case.md`（两位数字前缀 + kebab）
- 有可执行正文才建文件，禁止空壳占位
- 删除任一 rule 后重排连续序号，并 grep 全 skill 更新引用
- 预置即用 rule 默认启用（`alwaysApply: true`）；不需要时直接删除文件，不改 true 为 false 留空壳

## 当前文件

| 文件 | 用途 |
| --- | --- |
| `oss-broadnet-cq-context/env/rules/01-link-format.md` | 同域相对路径 / 跨根用仓库根相对路径 |
| `oss-broadnet-cq-context/env/rules/02-no-hallucination.md` | 反幻觉守则 |
| `oss-broadnet-cq-context/env/rules/03-task-workflow.md` | 任务两阶段工作流（硬门槛 / 回退 / 归档） |
