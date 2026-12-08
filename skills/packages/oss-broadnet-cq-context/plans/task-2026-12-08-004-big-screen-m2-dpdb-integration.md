# Task · 2026-12-08-004-big-screen-m2-dpdb-integration

---

## 任务元信息

| 项 | 值 |
| --- | --- |
| 编号 | `task-2026-12-08-004-big-screen-m2-dpdb-integration` |
| Status | 待审批（立项记录，启动时细化需求并过硬门槛①） |
| 类型 | 编码 |
| 影响范围 | `backend/app/routers/big_screen.py`、`backend/app/services/big_screen_service.py`、`frontend/src/api/big-screen/index.ts`、`frontend/src/pages/big-screen/panels/**`（切真实接口）、`docs/specs/028-big-screen/{spec.md,data-model-extensions.md,acceptance-tests.md}` |
| Roadmap | 大屏监控（[spec 028](docs/specs/028-big-screen/spec.md)） |
| 验收标准 | 待启动时细化（占位：P1–P9 真实数据渲染、空态/降级/手动刷新行为、spec §3 字段一致） |
| 前置依赖 | dpdb 表/视图映射确认（资源管理 冯海超；原主卡 task-2026-12-07-001 开放问题 1 移交） |

---

## 目标（Goal）

大屏 P1–P9 九面板从 M1 静态 mock（`static/mock-data/big-screen/*.json`）切换为 dpdb 只读聚合接口真实数据，完成前后端联调与验收。

---

## 背景

主卡 [task-2026-12-07-001-big-screen](./done/2026-12/task-2026-12-07-001-big-screen.md) 于 2026-12-08 随用户拍板「前端开发基本完成」收口归档；其 M2（数据接入）里程碑按用户指令单独立项记录，本卡承接。M1 期间九面板均已实装并各自验收（P1–P9 分卡 2026-12-07-003 ～ 2026-12-08-003），数据层切换点集中在 api 层与后端接口。

---

## 功能列表（粗粒度，启动时细化）

- F1：后端聚合接口落地（`GET /api/v1/big-screen/overview`，spec §3 已定字段；接口聚合 vs 分面板拆分启动时定）
- F2：前端各面板取数切换（fetchStatic mock → bigScreenApi 真实接口；mock 文件保留为降级/演示路径的策略启动时定）
- F3：空态 / dpdb 不可达降级 / 手动刷新（主卡 F4 原定项）
- F4：spec §3 / data-model-extensions §3 按实际表映射回填

---

## 不做清单

- 不做 P6「看板 ›」外部故障看板调用（另卡 task-2026-12-08-005）
- 不新增产品自有表、不做实体迁移（沿用主卡只读聚合边界）
- 不改面板视觉与交互（仅数据层替换）

---

## 步骤（执行计划，启动时细化）

1. 启动：细化需求/字段映射 → 硬门槛①审批
2. dpdb 表映射确认 → 后端接口实现
3. 前端切换 + 联调 + 空态/降级验证
4. 文档回填 + 质量门槛 + 归档

---

## 开放问题

| # | 问题 | 负责人 | 状态 | 结论 |
| - | ---- | ------ | ---- | ---- |
| 1 | dpdb 各面板数据对应的表/视图与字段（M2 前置） | 资源管理（冯海超） | 开放 | 原主卡开放问题 1 移交本卡；确认后回填 spec §3 / data-model-extensions §3 |
| 2 | 接口形态：单聚合 overview vs 分面板多接口 | 启动时定 | 开放 | spec §3 现写聚合接口，按实现成本届时评审 |

---

## 关联

> - 相关 task：[task-2026-12-07-001-big-screen](./done/2026-12/task-2026-12-07-001-big-screen.md)（主卡，M2 移交来源）
> - 相关 task：[task-2026-12-08-005-big-screen-fault-board-call](./task-2026-12-08-005-big-screen-fault-board-call.md)（同批立项）
> - 相关 spec：[docs/specs/028-big-screen/spec.md](docs/specs/028-big-screen/spec.md)
