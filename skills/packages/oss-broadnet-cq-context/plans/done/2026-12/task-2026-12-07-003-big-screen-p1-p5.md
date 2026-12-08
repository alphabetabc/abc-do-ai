# Task · 2026-12-07-003-big-screen-p1-p5

---

## 任务元信息

| 项 | 值 |
| --- | --- |
| 编号 | `task-2026-12-07-003-big-screen-p1-p5` |
| Status | 已完成 |
| 类型 | 编码 |
| 影响范围 | `frontend/src/pages/big-screen/index.tsx`、`frontend/src/pages/big-screen/panels/{icons,scale-kpi,fault-overview}/index.tsx`（新建，目录式入口）、`frontend/src/api/big-screen/index.ts`（新建）、`frontend/public/static/mock-data/big-screen/{scale,fault}.json`（新建）、`frontend/src/pages/big-screen/big-screen.css` |
| Roadmap | 大屏监控（[spec 028](docs/specs/028-big-screen/spec.md)）M1 面板实装 · 第一批（P1/P5） |
| 验收标准 | P1 六卡、P5 七卡按原型样式与 mock 数据渲染（字段/单位/分级配色对齐 scr-monitor.js）；ahooks 改造后时钟与全屏行为不变；`pnpm lint` / `pnpm build` 通过 |
| 前置依赖 | task-2026-12-07-001 M1 骨架（已完成）；PM 布局认可（2026-12-07 用户确认） |

---

## 目标（Goal）

在 PM 认可的大屏骨架上实装 P1「全市 IPTV 规模」与 P5「故障总览」两个面板（mock 数据先行），并引入 ahooks 落地通用 hook（时钟步进、全屏监听改造），为后续面板批次与 M2 数据接入建立基础。

---

## 功能列表

- F1：P1 全市 IPTV 规模 —— 六项 KPI 卡：IPTV总用户数 / 在线用户数（含在线率副文本）/ ONU数 / 小区数 / OLT数 / BRAS数；图标 + 数值 + 单位，样式对齐原型 `scr-monitor.js` `kpiHtml()`
- F2：P5 故障总览 —— 七项故障 KPI：群障数 / 阻断用户数 / 影响小区数 / BRAS故障数 / OLT故障数 / ONU故障数 / PON口中断数；红（rd）/橙（wn）/普通分级配色对齐原型 `faultHtml()`
- F3：mock 静态数据（两模块分文件）—— `public/static/mock-data/big-screen/scale.json`（P1 六项）与 `fault.json`（P5 七项），字段命名对齐 `scr-data.js` 的 `KPI` / `FAULT`，数值取原型脚本运行结果；M2 切真实接口时同构替换
- F4：接口归类 `src/api/big-screen/index.ts` —— 导出 `bigScreenApi`（scale/fault 两个 fetch 方法）与 `BigScreenKpi` / `BigScreenFault` 类型；页面以 ahooks `useRequest` 并行装载（目录式入口 `xxx/index.tsx`）
- F5：引入 ahooks 并落地 —— 手写 `useNow`（30s 步进）改用 `useInterval`；`fullscreenchange` 监听改用 `useEventListener`；ahooks 已登记 package.json 并安装（只落地使用，不再动依赖声明）

---

## 不做清单

- 不做 P2/P3/P4/P6/P7/P8/P9 面板（后续批次另行立项）
- 不接 dpdb 真实接口（表映射未确认，属 task-001 M2 范围）
- 不做自动轮询（spec §4.3：可选增强，验收以原型行为为准）
- 不动 Shell / 路由 / 菜单种子（M0/M1 骨架已完成且 PM 认可）
- 不新增依赖（echarts / ahooks 已登记已安装，仅使用）

---

## 步骤（执行计划）

### 步骤 1：立项建卡

- **动作**：本任务卡 + current-sprint 登记索引
- **输出**：任务卡（Status：待审批）
- **等待用户**：是（硬门槛①）

### 步骤 2：ahooks 落地改造

- **动作**：`index.tsx` 的 `useNow` 与全屏 `fullscreenchange` 监听替换为 ahooks hook
- **输出**：行为不变（30s 步进、全屏切换正常）
- **等待用户**：否

### 步骤 3：P1/P5 面板实装

- **动作**：新建 `panels/{icons,scale-kpi,fault-overview}/index.tsx` + `api/big-screen/index.ts` + `static/mock-data/big-screen/{scale,fault}.json` + `big-screen.css` 面板内容样式；`index.tsx` 挂载替换占位 hint
- **输出**：mock 下两面板按原型渲染
- **等待用户**：否

### 步骤 4：验证与回填

- **动作**：质量门槛（lint/build）与浏览器对照由**用户自行执行**（2026-12-07 用户指示 AI 免跑 lint、只管逻辑）；AI 完成代码级自检与文档回填
- **输出**：验收 checklist 交用户勾选，等待硬门槛②
- **等待用户**：是（硬门槛②）

---

## 前置 / 必读

- [x] 已读：`docs/specs/028-big-screen/spec.md`（§3 契约 / §4.2 面板清单 / §4.4 分期）
- [x] 已读：`docs/specs/028-big-screen/tasks.md` M1 清单（panels/ 与 mock.ts 约定）
- [x] 已读：原型 `scr-monitor.js`（kpiHtml/faultHtml）、`scr-data.js`（KPI/FAULT 结构）
- [x] 已读：`frontend/src/pages/big-screen/index.tsx`（M1 骨架、BsPanel 占位）
- [x] ahooks 已验证：package.json 已登记、node_modules 已装、`useInterval`/`useRafInterval`/`useEventListener` 导出存在

---

## 验收 checklist

- [x] A1：P1 渲染六项 KPI（总用户/在线+在线率/ONU/小区/OLT/BRAS），字段与 mock 一致
- [x] A2：P5 渲染七项故障 KPI，分级配色（rd/wn/普通）对齐原型
- [x] A3：ahooks 改造后时钟 30s 步进与全屏切换行为不变
- [x] A4：`pnpm lint`、`pnpm build` 通过
- [x] A5：mock 字段命名与 spec §3 / `scr-data.js` 对齐，无虚构字段
- [x] A6：任务卡技术设计回填、spec 028 / task-001 进度同步、current-sprint 更新

---

## 技术设计（已回填 2026-12-07）

- **目录结构**（用户拍板：目录式入口 `xxx/index.tsx`）：
  - `frontend/src/api/big-screen/index.ts`：`bigScreenApi.scale()` / `bigScreenApi.fault()` 两个 fetch 方法 + `BigScreenKpi` / `BigScreenFault` 类型（对齐既有 `reportsApi` / `qualityApi` 对象风格）；静态资源用原生 fetch（框架 `request` 面向 /api 端点与统一响应包装，mock 静态文件无包装）
  - `frontend/public/static/mock-data/big-screen/scale.json`（P1 六项）、`fault.json`（P5 七项）——两模块 mock 分文件（用户拍板）
  - `frontend/src/pages/big-screen/panels/icons/index.tsx`：6 枚线性 SVG 图标，逐字移植原型 `ICON` 表（`dangerouslySetInnerHTML`）
  - `panels/scale-kpi/index.tsx`：六卡栅格（3×2），在线用户数卡为强调色 + 在线率副文本（`(online/total*100).toFixed(1)`）
  - `panels/fault-overview/index.tsx`：七卡栅格（4 列 ×2 行），rd（群障/阻断用户）/ wn（影响小区/BRAS/OLT）/ 普通三级配色
  - `index.tsx`：`loadOverview` 用 `Promise.all` 并行拉两模块，`useRequest` 装载；`overviewError` 时面板 hint 显示失败信息
- **数值来源**：用 node harness 运行原型 `rpt-data.js` + `scr-data.js` 提取确定性结果（KPI：3,862,470 / 1,486,320 / 3,284,620 / 18,632 / 1,268 / 168；FAULT：186 / 35,779 / 301 / 3 / 49 / 902 / 69），未凭空编造
- **样式**：沿用 M1「scr.css 色值 ×1.2 换算」口径；P1 垂直间距微调（kpi padding 6px、val 行高 24px、sub 行高 13px）以适配固定 190px 面板高，P5 按换算值
- **ahooks**：`useInterval`（时钟 30s 步进）、`useEventListener('fullscreenchange', …, { target: document })`（显式 target，等价原 `document.addEventListener`；ahooks 默认 target 是 window）、`useRequest`（mock 装载）；导出均已用 node 实测存在

---

## 审批记录（硬门槛）

| 门槛 | 状态 | 日期 | 批准人 |
| --- | --- | --- | --- |
| ① 需求审批 | 已批准（含修订：mock 落 `public/static/mock-data/` 且两模块分文件；panels 用 `xxx/index.tsx`；接口归类 `src/api`；lint/build 由用户自行执行） | 2026-12-07 | 用户 |
| ② 实现验收 | 通过（用户确认 P1/P5 两块渲染通过，A3/A4 一并确认） | 2026-12-07 | 用户 |

---

## 进度日志（按需追加）

### 2026-12-07

> - 立项：PM 认可大屏布局后，第一批实装 P1/P5；ahooks 引入（已登记已装，落地使用）
> - 澄清自答：dpdb 映射未确认 → mock 先行（spec §4.4 M1 口径）；面板内容以原型 `kpiHtml()`/`faultHtml()` 为基准
> - 修订并批准：mock 改为 `frontend/public/static/mock-data/big-screen/` 静态文件、两模块分文件；panels 目录式 `xxx/index.tsx`；接口归类 `frontend/src/api/big-screen/index.ts`；质量门槛（lint/build）由用户自行执行
> - 编码完成：mock×2、api、icons/scale-kpi/fault-overview（index.tsx）、index.tsx ahooks 改造与挂载、big-screen.css 追加 P1/P5 样式；旧扁平文件（overview.ts / panels/*.tsx / overview.json）已删除；代码级自检通过（未跑 lint/build，未做浏览器验证——按用户指示）
> - 标题修正（用户发现遗漏）：九面板 title 去掉 M1 占位期自造的 `Pn · ` 前缀，文案逐一对齐原型 `scr-monitor.js` 的 `s-hd/h3`；P2/P4 去掉原型没有的 refText，P6 refText 对齐「点击查看故障看板」；动态计数副文本（P6 共 N 起 / P8 超阈值数）随对应面板实现补齐
> - 验收通过（硬门槛②）：用户确认 P1/P5 两块渲染通过，A3（时钟/全屏）与 A4（lint/build）一并确认；归档至 plans/done/2026-12/

---

## 关联

> - 主任务：task-2026-12-07-001-big-screen（M1 骨架、M2/M3 收口）
> - 已归档：task-2026-12-07-002-big-screen-ui-style（方案 B/全屏/ECharts 决策）
