# task-2026-12-09-052 · skill 源件与物料真源归位 packages/skills/（纯搬迁）

## 任务元信息

| 项 | 值 |
| --- | --- |
| 编号 | `task-2026-12-09-052-skill-source-relocate` |
| Status | 待审批 |
| 类型 | 纯搬迁重构（零逻辑变动） |
| 影响范围 | `docs/_SKILL.md` / `docs/workflows/` / `docs/skeleton/` / `docs/materials/` → `packages/skills/`；6+ 处代码路径字面量；AGENTS.md 目录表 |
| Roadmap | v2 平台化 P0 |
| 验收标准 | 全部验收命令绿 + 仓库 grep 无 docs/ 裸引用残留 + 产物逐字节不变 |
| 前置依赖 | 无（独立于 AI 入口层路线；051 的物料引用按本卡结果落位） |

---

## 目标（Goal）

「AI 交付物的源」统一归 `packages/skills/` 一层：builder skill 源、物料真源全部归位；docs/ 目录语义收窄（或整体退役）。**纯物理搬迁，零逻辑变动**——所有命令行为与产物逐字节不变。

## 目标结构

```
packages/skills/
├── large-screen-builder/
│   ├── SKILL.md          ← 原 docs/_SKILL.md
│   ├── workflows/        ← 原 docs/workflows/
│   └── skeleton/         ← 原 docs/skeleton/
└── materials/            ← 原 docs/materials/（与 builder 平级：物料同时服务 skill 与平台两条链路）
```

- `docs/materials/` 搬迁含 `_templates/`、`_assets/` 全部内容；搬完后 docs/ 若无残留可整体删除（编码时按实际残留定，勿留空壳）。

## 连带改动清单（编码时逐项核对）

| # | 引用点 | 改动 |
| --- | --- | --- |
| 1 | `scripts/export-skill.mjs` | skillMainPath / workflowsDir / skeletonDir / materialsDir 四个源路径 |
| 2 | `scripts/import-material.mjs` | 目标路径 docs/materials → packages/skills/materials |
| 3 | `src/loader.ts` + `vite.config.ts` alias `@/materials/**` | glob 与别名指向新路径 |
| 4 | `packages-platform/workspace-manager/src/sync-from-repo.ts` | materialsSourceRoot 路径 |
| 5 | `scripts/check-skeleton-mirror.mjs`（含 skeleton 内 export-material.mjs 双副本随迁） | 骨架路径；playground 镜像侧不搬（镜像对象是 skeleton 内容，源换即换） |
| 6 | `scripts/check-material-registry.mjs` 等 | 透传路径核对，按需 |
| 7 | 根 AGENTS.md（目录结构表、全景图、物料产物规范全部 docs/ 表述）+ env/AGENTS.md | 文档同步 |
| 8 | 仓库内全部 docs/materials、docs/workflows、docs/skeleton 裸引用 | grep 兜底清零 |

## 遗留核对项（原 024/025 遗留并入）

- `workspace-manager/inject-skill.ts` 按「skill zip 顶层 specs/ 目录」解析的假设，尚未对真实 dist-skill 产物实测——搬迁后首次注入时验证

## 不做清单

- 不改任何脚本逻辑（只改路径字面量；发现逻辑问题记录上报，不顺手修）
- 不动 docs/materials 内容本身（四件套结构、manifest 一字不改）
- 不涉及 AI 入口层（Pi / chat-demo / Hermes 均不相关，独立推进）

## 步骤（执行计划）

### 步骤 1：搬迁 + 路径改造 + 全量校验

- **动作**：git mv 保留历史；按连带清单逐项改；搬迁前先留 `pnpm export:skill` 基线产物作 diff 基准
- **等待用户**：否

### 步骤 2：验收 + 文档回填 + 归档

- **等待用户**：是（硬门槛②）

## 验收 checklist

- [ ] A1：`pnpm build` 通过
- [ ] A2：`pnpm dev:preview` 站点正常列出全部物料（manifest 索引完整）
- [ ] A3：`pnpm export:skill` 产物与搬迁前基线 diff 一致
- [ ] A4：`pnpm check:skeleton-mirror` / `check:material-registry` / `check:renderer-isolation` 通过
- [ ] A5：`pnpm workspace:sync`（sync-from-repo）指向新路径正常落盘
- [ ] A6：grep 仓库无 `docs/materials` / `docs/workflows` / `docs/skeleton` 残留引用（历史变更记录除外）
- [ ] A7：AGENTS.md / env/AGENTS.md 已同步

## 审批记录

| 门槛 | 状态 | 日期 | 批准人 |
| --- | --- | --- | --- |
| ① 需求审批 | 待审批 |  |  |
| ② 实现验收 | 待验收 |  |  |

## 变更记录

| 日期 | 变更 | 原因 |
| --- | --- | --- |
| 2026-12-09 | 立项：任务板重置后新立，完整继承原 task-2026-11-18-026 的目标结构 / 连带清单 / 验收标准（原卡删除） | 用户裁定任务板重置 |

## 关联

> - 无前置依赖；与 050/051 并行推进互不阻塞
> - 注：原 026 计划中的 `large-screen-helper/` 目录占位不再需要（helper skill 载体随 Hermes 弃用而取消，引导知识改走 Pi system prompt，见 051 F6）
