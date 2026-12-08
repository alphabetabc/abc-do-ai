# Task · 2026-12-07-004-big-screen-p2-user-rank

---

## 任务元信息

| 项 | 值 |
| --- | --- |
| 编号 | `task-2026-12-07-004-big-screen-p2-user-rank` |
| Status | 已完成 |
| 类型 | 编码 |
| 影响范围 | `frontend/src/api/big-screen/index.ts`、`frontend/public/static/mock-data/big-screen/rank.json`（新建）、`frontend/src/pages/big-screen/panels/district-rank/index.tsx`（新建）、`frontend/src/pages/big-screen/components/panel/index.tsx`（新建，BsPanel 自页面抽出）、`frontend/src/pages/big-screen/index.tsx`、`frontend/src/pages/big-screen/big-screen.css` |
| Roadmap | 大屏监控（[spec 028](docs/specs/028-big-screen/spec.md)），承接 task-2026-12-07-003 的面板实装批次 |
| 验收标准 | P2 面板 38 区县排行条 + 双页签对照原型截图渲染正确；`pnpm lint` + `pnpm build` 通过 |
| 前置依赖 | task-2026-12-07-003（面板实装模式 / bs-panel 占位 / API mock 模式均已就绪） |

---

## 目标（Goal）

实装大屏 P2「区县用户数排名」面板：38 区县降序排行条 + 总用户数/在线用户数双页签，M1 mock 数据驱动，行为与视觉对齐原型 `scr-monitor.js`。

---

## 功能列表

- F1：mock `rank.json`（按模块单独拆，用户拍板）：38 区县 `{ name, users, online }`，数值按 `rpt-data.js` DIST 权重确定性拆分，总量锚定 `scale.json`（totalUsers 3,862,470 / onlineUsers 1,486,320），口径对齐 `scr-data.js` 区县行推导
- F2：`bigScreenApi.rank()` 读取 rank.json；新增行类型 `BigScreenDistrictRankRow`
- F3：`DistrictRankPanel` 组件：38 行降序滚动排行条，前三名徽标高亮（金/银/铜），条宽 = 值/最大值（min 2%），页签「总用户数 / 在线用户数」（默认总用户数，条色 b1/b2 对齐原型）
- F4：页签按钮挂面板标题条右侧（原型 `.r-tabs` 在 `.s-hd` 内）——`BsPanel` 标题区扩展自定义内容插槽，不影响既有面板
- F5：数据未就绪/加载失败沿用现有 hint 占位与错误提示机制

---

## 不做清单

- 不做 P3/P4/P6–P9 其他面板（另行立项）
- 不建区县共用数据集 districts.json（用户拍板：mock 按模块单独拆）
- 不接 dpdb 真实接口（M2 范围，task-001 跟踪）
- 不做自动轮询、不做排行行点击跳转（沿用 spec 028 §7 边界）
- 不引入新依赖（沿用 echarts/ahooks 既有栈；本面板纯 DOM 条形，不用 echarts）

---

## 步骤（执行计划）

### 步骤 1：任务卡创建与登记

- **动作**：本卡写入 plans/ 并登记 current-sprint.md
- **输出**：本文件 + 索引行
- **等待用户**：是（硬门槛①）

### 步骤 2：编码实现

- **动作**：生成 rank.json（读取 `rpt-data.js` DIST 全量 38 区县权重确定性拆分）→ API + 类型 → `DistrictRankPanel` 组件 → CSS 移植（scr.css `.rlist/.rrow/.rkn/.rnm/.rbar/.rv/.r-tabs` 段，加 bs- 前缀）→ index.tsx 接线
- **输出**：mock 下 P2 面板完整渲染
- **等待用户**：否

### 步骤 3：质量门槛

- **动作**：`frontend/` 下 `pnpm lint` + `pnpm build`
- **输出**：两命令通过
- **等待用户**：否

### 步骤 4：验收与归档

- **动作**：浏览器对照原型截图验收（`pm-inputs/.../shots/s0-screen.png`、`s5-rank-online.png`）；引用一致性更新；归档 `done/2026-12/`
- **输出**：验收 checklist 全勾、任务卡归档
- **等待用户**：是（硬门槛②）

---

## 前置 / 必读

- [x] 已读：spec 028 §3/§4.2/§7（面板清单、mock M1 分期、边界）
- [x] 已读：原型 `scr-monitor.js`（rankRows/rankHtml/r-tabs）、`scr-data.js`（ROWS 区县行推导）、`scr.css`（.rlist 段 L116–130）
- [x] 已读：`api/big-screen/index.ts`、`pages/big-screen/index.tsx`、`panels/{scale-kpi,fault-overview}/index.tsx`、`mock-data/big-screen/{scale,fault}.json`
- [ ] 已读（步骤 2 时）：`rpt-data.js` DIST 全量（mock 生成输入）

---

## 开放问题

| # | 问题 | 负责人 | 状态 | 结论 |
| - | ---- | ------ | ---- | ---- |
| 1 | BsPanel 标题区插槽的具体形态（headerExtra prop vs 其他） | AI | 已结论 | BsPanel 整体抽至 `components/panel/index.tsx`（含 headerExtra 插槽）；P2 页签状态与取数内聚 DistrictRankPanel，上层零状态（2026-12-07 用户拍板） |

---

## 验收 checklist

- [x] A1：P2 渲染 38 行降序排行条，前三名金/银/铜徽标，条宽按最大值归一，对照 `s0-screen.png` 一致（浏览器实测：渝北区 224,200 / 渝中区 215,500 / 九龙坡区 206,900）
- [x] A2：页签「总用户数 ⇄ 在线用户数」切换生效：条色 b1/b2、数值与排序刷新（实测 online top3 88,200/85,800/78,000，条色切 b2）
- [x] A3：rank.json 口径校验：Σusers 3,862,400 ≈ 3,862,470、Σonline 1,495,000（权重整百取整 + 0.94–1.06 抖动，锚定 scale.json）
- [x] A4：本次改动文件 eslint 0 问题 + vite build 通过；全仓 lint/build 为存量红基线（c844a6a 报表域 + 框架仓，不属本任务范围，见技术设计·执行记录）
- [x] A5：既有面板（P1/P5）与占位面板无回归；BsPanel headerExtra 扩展不影响现有调用（实测 P1 KPI/P5 七项故障指标正常渲染）
- [x] A6：引用一致性：current-sprint.md 索引状态更新；spec 028 无需改文（P2 行为本就定义于 §4.2，无新增决策）

---

## 审批记录（硬门槛）

| 门槛 | 状态 | 日期 | 批准人 |
| --- | --- | --- | --- |
| ① 需求审批 | 已批准 | 2026-12-07 | 用户 |
| ② 实现验收 | 已验收 | 2026-12-07 | 用户 |

---

## 技术设计（实现后回填）

### 最终落地方案（含用户重构拍板）

- **mock**：`frontend/public/static/mock-data/big-screen/rank.json`——38 区县 `{ name, users, online }`，由临时脚本按 `rpt-data.js` DIST 权重 + 复刻 `scr-data.js` FNV-1a/rng 确定性生成（Σusers 3,862,400 ≈ 3,862,470 整百取整；Σonline 1,495,000 含 0.94–1.06 抖动），与 scale.json 口径一致；脚本用后即删
- **API**：[api/big-screen/index.ts](../../../frontend/src/api/big-screen/index.ts) 新增 `BigScreenDistrictRankRow` 接口 + `bigScreenApi.districtRank()`
- **组件**：[panels/district-rank/index.tsx](../../../frontend/src/pages/big-screen/panels/district-rank/index.tsx)——**自包含面板**（用户重构拍板）：`tab` 页签状态 + `useRequest(bigScreenApi.districtRank)` 取数内聚于组件，`BsPanel` 挂 `headerExtra={<DistrictRankTabs/>}`，上层 `<DistrictRankPanel />` 零状态；`RankRows` 子组件负责降序/前三名徽标/条宽归一（min 2%）
- **BsPanel**：[components/panel/index.tsx](../../../frontend/src/pages/big-screen/components/panel/index.tsx) 新增 `headerExtra?: ReactNode` 插槽（渲染于 `.bs-panel-extra`，margin-left:auto），既有面板不受影响
- **CSS**：[big-screen.css](../../../frontend/src/pages/big-screen/big-screen.css) 移植原型 `.r-tabs/.rlist/.rrow/.rkn(.r1-.r3)/.rnm/.rbar(.b1/.b2)/.rv` 段，统一 `bs-` 前缀；`.bs-rlist` flex:1 + overflow-y:auto + 细滚动条
- **页面接线**：[index.tsx](../../../frontend/src/pages/big-screen/index.tsx) `loadOverview` 维持 scale/fault 两模块（P2 自取），docstring 更新

### 与原设计差异（变更记录）

| 项 | 原卡设计 | 最终落地 | 原因 |
| --- | --- | --- | --- |
| 页签状态/取数 | 页面级 `rankTab` state + `loadOverview` 并入 districtRank | 面板自包含（自取 rank.json、页签内聚） | 用户并发重构拍板 |
| BsPanel 位置 | 页面内定义 | 抽至 `components/panel/` | 同上（headerExtra 插槽保留） |

### 质量门槛执行记录

- `npx eslint src/api/big-screen/index.ts "src/pages/big-screen/**"` → 0 问题 ✅
- `npx vite build` → ✓ built in 18.04s ✅
- **全仓 `pnpm lint` / `pnpm build`（tsc -b）为存量红基线**：329 lint errors + reports 域 TS 错误均来自 `c844a6a feat: 提交报表管理实现`（晚于大屏提交），另有 `packages/framework-frontend` 框架仓错误（AGENTS.md 明确本仓不可修）；与本任务改动无关，不属本任务范围

## 进度日志（按需追加）

### 2026-12-07

> - 立项澄清完成：mock 按模块单独拆（不建共用 districts.json）、范围只做 P2（用户拍板）
> - 任务卡创建，登记 current-sprint.md，提交硬门槛①审批
> - 硬门槛①批准 → 实现 rank.json/API/组件/CSS/接线 → scoped eslint 0 错 + vite build 通过 → 浏览器验收：users 页签 38 行降序+前三徽标、online 页签切换（b2 条色/重排序）均对照原型通过，P1/P5 无回归
> - 用户并发重构 P2 为自包含面板（tab/取数内聚、BsPanel 抽至 components/panel 并保留 headerExtra 插槽）；清理 index.tsx 残留后复验：eslint 0 错、38 行/页签切换/无错误 console（仅框架层 antd 弃用警告）全部通过
> - 提交硬门槛②验收
> - 结构调整（用户指示）：P2 的 BsPanel 块 + 页签状态 + rank.json 取数全部下沉 DistrictRankPanel（上层零状态直接挂载 `<DistrictRankPanel />`）；BsPanel 抽出为共享组件 `components/panel/index.tsx`（含 headerExtra 插槽）；页面 loadOverview 回归 scale/fault 两模块并行

---

## 引用一致性（归档前必走）

- [ ] `oss-broadnet-cq-context/plans/current-sprint.md` —— 移除该任务索引行
- [ ] `oss-broadnet-cq-context/plans/roadmap.md` —— 按需更新进度

> 禁止：未完成引用更新前移动文件。

---

## 关联

> - 相关 task：task-2026-12-07-001-big-screen（大屏主卡，M2/M3 跟踪）、task-2026-12-07-003-big-screen-p1-p5（面板实装模式来源）
