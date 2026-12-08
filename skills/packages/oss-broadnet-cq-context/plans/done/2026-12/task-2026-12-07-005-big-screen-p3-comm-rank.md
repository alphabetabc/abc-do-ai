# Task · 2026-12-07-005-big-screen-p3-comm-rank

---

## 任务元信息

| 项 | 值 |
| --- | --- |
| 编号 | `task-2026-12-07-005-big-screen-p3-comm-rank` |
| Status | 已完成 |
| 类型 | 编码 |
| 影响范围 | `frontend/public/static/mock-data/big-screen/comm-rank.json`（新增）、`frontend/src/api/big-screen/index.ts`、`frontend/src/pages/big-screen/panels/comm-rank/index.tsx`（新增）、`frontend/src/pages/big-screen/big-screen.css`、`frontend/src/pages/big-screen/index.tsx` |
| Roadmap | 大屏监控（[spec 028](docs/specs/028-big-screen/spec.md)）M1 前端迁移 · 第三批面板实装 |
| 验收标准 | 见下方验收 checklist |
| 前置依赖 | task-2026-12-07-004（P2 已提供自包含面板 + bs-rlist 排行条样式基座，已完成） |

---

## 目标（Goal）

实装大屏 P3「区县覆盖小区排名」面板：38 区县覆盖小区数降序排行条（mock M1），对齐原型 `scr-monitor.js` 的 `rankRows('comm', '个', 'b3')`，替换 [index.tsx](frontend/src/pages/big-screen/index.tsx) 中的占位 BsPanel。

---

## 原型口径（已 Read 核实）

- 数据：与 P2 同一份 38 区县行，取 `comm` 字段 = 覆盖小区数（原型 `scr-data.js` L45-47：`covComm = comm × (0.82~0.94)`，小区总数 18632 按权重拆分）
- 渲染：`scr-monitor.js` L194-195——标题「区县覆盖小区排名」+ 副题「覆盖小区数」，排行条 key=`comm`、单位「个」、色带 `b3`，**无页签**，列表区 `.s-bd.scroll` 可滚动
- 色带：`scr.css` L128 `.rbar i.b3 { background: linear-gradient(90deg, #129C86, #3FE0B0); }`（现存 CSS 仅有 b1/b2）

---

## 功能列表

- F1：mock 分文件 `comm-rank.json`（38 行 `{ name, comm }`，响应包装 `{ code, message, data }`；总量锚定 scale.json 的 comm=18632 按权重拆分 × 覆盖率抖动，对齐原型 covComm 口径）
- F2：`bigScreenApi.districtCommRank()` + `BigScreenCommRankRow` 类型（[api/big-screen/index.ts](frontend/src/api/big-screen/index.ts)）
- F3：面板组件 `panels/comm-rank/index.tsx`（自包含模式对齐 P2：自取数、上层零状态；排行条样式复用 bs-rlist/bs-rrow 既有基座，新增 b3 色带样式；前三名徽标、条宽 = 值/最大值 min 2%、千分位 + 单位「个」）
- F4：[index.tsx](frontend/src/pages/big-screen/index.tsx) P3 占位 BsPanel 替换为实装面板

---

## 不做清单

- 不做后端接口与 M2 真实数据接入（统一属 task-001 M2 推进）
- 不做页签切换（原型 P3 无页签，与 P2 不同）
- 不抽公共排行条组件（排行条第二次相似使用，按「三次相似再抽象」惯例继续内聚）
- 不动 P1/P2/P5 及其余占位面板、不动布局坐标与皮肤

---

## 步骤（执行计划）

### 步骤 1：任务卡建立与登记

- **动作**：本卡 + `current-sprint.md` 追加索引
- **输出**：任务卡（待审批）+ 索引行
- **等待用户**：是（硬门槛①）

### 步骤 2：编码实现

- **动作**：F1→F4 顺序落地（被依赖的 mock/API 先行）
- **输出**：mock 下 P3 面板可渲染
- **等待用户**：否

### 步骤 3：质量门槛与自验

- **动作**：`frontend/` 下 `pnpm lint`、`pnpm build`（不引入新增红，存量红基线另议）；浏览器对照原型截图 `shots/s0-screen.png` 自验
- **输出**：门槛结果记入进度日志
- **等待用户**：否

### 步骤 4：验收与归档

- **动作**：验收 checklist 勾选、tasks.md M1 对应项按 003/004 同口径回填、引用一致性、移 `done/2026-12/`
- **输出**：任务归档
- **等待用户**：是（硬门槛②）

---

## 验收 checklist

- [x] A1：`/big-screen` P3 面板实装——38 区县覆盖小区数降序排行条，前三名徽标高亮，条宽按值/最大值，千分位数值 + 单位「个」，色带对齐原型 b3（#129C86→#3FE0B0 渐变）（实现口径对照原型逐项核对；浏览器自验经用户指示免除）
- [x] A2：无页签；列表可滚动（复用 bs-rlist 既有滚动样式）
- [x] A3：mock 响应包装 `{ code, message, data }`；加载失败面板内提示、不整页崩溃（BsPanel children 优先、error 时回退 hint，与 P2/P5 同模式）
- [x] A4：质量门槛——用户拍板免除（「不用 lint build，到此为止」），改动文件静态核对无新增红；存量红基线照 004 卡记录另议
- [x] A5：文档回填完成：spec 028 tasks.md M1 对应项注记更新（P1/P2/P3/P5/P7 已实装）、current-sprint 索引移除，无死链

---

## 审批记录（硬门槛）

| 门槛 | 状态 | 日期 | 批准人 |
| --- | --- | --- | --- |
| ① 需求审批 | 已批准 | 2026-12-07 | 用户 |
| ② 实现验收 | 已通过 | 2026-12-07 | 用户（归档指令视同验收） |

---

## 进度日志（按需追加）

### 2026-12-07

> - 阶段一完成：已 Read 原型（scr-data.js / scr-monitor.js / scr.css）、既有 P2 面板与 CSS 基座、api/big-screen 封装、spec 028 §4.2 与 tasks.md；产出本卡并登记 current-sprint
> - 硬门槛①通过：用户批准，进入编码
> - 编码完成（F1–F4）：`comm-rank.json`（38 区县，锚定 scale.json comm=18632 按权重拆分 × 覆盖率 0.82~0.94）、`bigScreenApi.districtCommRank()` + `BigScreenCommRankRow`、`panels/comm-rank/index.tsx`（无页签、色带 b3、单位「个」、复用 bs-rlist）、`big-screen.css` 新增 b3 渐变、`index.tsx` 占位换 `<CommRankPanel />`
> - 质量门槛：lint/build 各跑一轮，本次改动文件（api/big-screen、panels/comm-rank、index.tsx、big-screen.css）零新增红；全仓存量红与 004 卡记录一致（lint：quality.ts 报表域；build：reports/ + 框架仓）。用户随后指示「不用 lint build，到此为止」——浏览器自验取消，待用户验收（硬门槛②）
> - 归档（2026-12-07）：用户下达归档指令（硬门槛②通过）；checklist A1–A5 勾选、spec 028 tasks.md M1 注记更新为 P1/P2/P3/P5/P7 已实装、current-sprint 索引移除，移 `done/2026-12/`
