# Task · 2026-12-08-005-big-screen-fault-board-call

---

## 任务元信息

| 项 | 值 |
| --- | --- |
| 编号 | `task-2026-12-08-005-big-screen-fault-board-call` |
| Status | 待审批（立项记录，启动时细化需求并过硬门槛①） |
| 类型 | 编码 |
| 影响范围 | `frontend/src/pages/big-screen/panels/group-faults/index.tsx`（enableModal 开关与行交互）、`docs/specs/028-big-screen/{spec.md,acceptance-tests.md}` |
| Roadmap | 大屏监控（[spec 028](docs/specs/028-big-screen/spec.md)） |
| 验收标准 | 待启动时细化（占位：行点击按最终契约完成看板调用且不破坏大屏状态；P6 弹窗验收项闭合） |
| 前置依赖 | 故障看板能力方确认调用方式与契约（看板模块为外部已开发能力，归属其他模块）；P6 详情弹窗字段集 PM 确认 |

---

## 目标（Goal）

P6 群障清单行交互接入外部故障看板能力：看板模块由他人开发，具体调用方式（路由跳转 / URL 带参 / 嵌入 / 弹窗）届时再定；同时跟踪 P6 行内详情弹窗字段集的 PM 确认与启用。

---

## 背景

- spec 028 §7 边界：告警/故障看板模块未迁入本产品，群障行点击不跳转故障看板（原 P6 卡不做清单）。
- P6 卡 [task-2026-12-08-002-big-screen-p6-group-faults](./done/2026-12/task-2026-12-08-002-big-screen-p6-group-faults.md) 交付时：行点击详情弹窗（11 字段）经浏览器验收 PASS，随后用户手动禁用（`enableModal = false`，弹窗代码保留），行尾文案恢复原型「看板 ›」指向外部看板能力；其验收项 A2 挂起移交本卡。
- 2026-12-08 用户指令：看板调用别人开发的能力，怎么调用到时候再看，单独立项记录。

---

## 功能列表（粗粒度，启动时细化）

- F1：与看板能力方确认调用契约（入口 URL / 传参（群障编号 eid 等）/ 鉴权与免登方式）
- F2：P6 行点击按最终契约接入（`enableModal` 与跳转逻辑二选一或并存策略启动时定）
- F3：P6 详情弹窗字段集经 PM 确认后启用（002 卡开放问题 2 移交：现 11 字段为 mkGroup 可用字段最小集，看板全息页字段更丰富）

---

## 不做清单

- 不在本卡开发故障看板本体（外部既有能力）
- 不改 P6 列表渲染与样式
- 不涉及 M2 dpdb 真实数据接入（另卡 task-2026-12-08-004）

---

## 步骤（执行计划，启动时细化）

1. 启动：PM / 看板能力方确认调用方式与字段集 → 硬门槛①审批
2. 实施（契约接入 / 弹窗启用）
3. 验收（闭合 002 卡 A2）+ 文档回填 + 归档

---

## 开放问题

| # | 问题 | 负责人 | 状态 | 结论 |
| - | ---- | ------ | ---- | ---- |
| 1 | 故障看板调用方式与参数契约 | 看板能力方 + 用户 | 开放 | 到时候再定（2026-12-08 用户指令） |
| 2 | P6 详情弹窗字段集（11 字段最小集 vs 全息页字段） | PM | 开放 | 002 卡开放问题 2 移交；确认后启用 `enableModal` |

---

## 关联

> - 相关 task：[task-2026-12-08-002-big-screen-p6-group-faults](./done/2026-12/task-2026-12-08-002-big-screen-p6-group-faults.md)（P6 交付卡，A2/弹窗字段移交来源）
> - 相关 task：[task-2026-12-08-004-big-screen-m2-dpdb-integration](./task-2026-12-08-004-big-screen-m2-dpdb-integration.md)（同批立项）
> - 相关 spec：[docs/specs/028-big-screen/spec.md](docs/specs/028-big-screen/spec.md)
