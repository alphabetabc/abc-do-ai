# Task · 2026-12-07-007-big-screen-p8-cdn-usage

---

## 任务元信息

| 项 | 值 |
| --- | --- |
| 编号 | `task-2026-12-07-007-big-screen-p8-cdn-usage` |
| Status | 已完成 |
| 类型 | 编码 |
| 影响范围 | `frontend/public/static/mock-data/big-screen/cdn.json`（新增）、`frontend/src/api/big-screen/index.ts`、`frontend/src/pages/big-screen/panels/cdn-usage/index.tsx`（新增）、`frontend/src/pages/big-screen/big-screen.css`、`frontend/src/pages/big-screen/index.tsx` |
| Roadmap | 大屏监控（[spec 028](docs/specs/028-big-screen/spec.md)）M1 前端迁移 · 第五批面板实装 |
| 验收标准 | 见下方验收 checklist |
| 前置依赖 | task-2026-12-07-006（P7 已实装，自包含面板 + headerExtra 插槽模式已稳定，已完成） |

---

## 目标（Goal）

实装大屏 P8「分区县 CDN 利用率」面板：38 区县 CDN 利用率降序 SVG 柱状图（mock M1），阈值 85% 虚线 + 超阈值柱高亮与数值标注，对齐原型 `scr-monitor.js` 的 `cdnHtml()`，替换 [index.tsx](frontend/src/pages/big-screen/index.tsx) 中的占位 BsPanel。

---

## 原型口径（已 Read 核实）

- 数据：`scr-data.js` L57-58——`cdnUse = Math.min(97.4, Math.round((38 + d.w * 26 + r() * 34) * 10) / 10)`（% 保留 1 位小数，规模权重驱动 + 确定性抖动）；阈值 `CDN_TH = 85`（L93）
- 渲染：`scr-monitor.js` L143-165 `cdnHtml()`——38 区县按 cdnUse **降序**；SVG viewBox 760×176（top=6，base=118，柱高按 值/100 对 0~100% 线性映射）；柱宽 = step×0.62（step=(760-14)/38）；普通柱 `.cdn-b` fill #2A81C9（hover 提亮），超阈值柱 `.cdn-b.warn` fill #E8A23C 且柱顶上方标数值 `.cdn-v`（#FFC46B）；区县名取前 3 字旋转 -42° 标在轴下（`.cdn-t` #8AA6CE）；阈值虚线 `.cdn-th`（#FFC46B dashed 4 3）+ 右上「阈值 85%」`.cdn-tht`；底部轴线 `.cdn-ax`（rgba(126,194,255,.35)）
- 标题条：`scr-monitor.js` L215-217——标题「分区县 CDN 利用率」+ 副题「38 区县 · 降序 · **N** 个区县超阈值 85%」，N 为实时统计（cdnUse ≥ 85 的区县数），warn 色强调（`scr.css` L230 `.s-cdn .s-sub b { color: var(--s-warn); }`）
- 交互：仅 SVG `<title>` 原生悬浮（「区县名 CDN利用率 x%」），无页签、无点击跳转

---

## 功能列表

- F1：mock 分文件 `cdn.json`（38 行 `{ name, cdnUse }`，响应包装 `{ code, message, data }`；数值按原型权重公式生成、锚定 rank.json 的区县名与权重口径，阈值 85）
- F2：`bigScreenApi.districtCdnUsage()` + `BigScreenCdnRow` 类型（[api/big-screen/index.ts](frontend/src/api/big-screen/index.ts)）
- F3：面板组件 `panels/cdn-usage/index.tsx`（自包含模式对齐 P2/P3/P7：自取数、上层零状态；手写 SVG 柱状图按原型 `cdnHtml()` 移植——阈值 85 虚线、warn 柱高亮、warn 数值标注、-42° 旋转标签；标题条 refText「38 区县 · 降序」+ headerExtra 插槽渲染 warn 色计数「N 个区县超阈值 85%」，复用 P2 headerExtra 机制不动共享组件）
- F4：[index.tsx](frontend/src/pages/big-screen/index.tsx) P8 占位 BsPanel 替换为 `<CdnUsagePanel />`，头部注释的面板清单同步更新
- F5：`big-screen.css` 新增 P8 柱状图样式段（`bs-cdn-*` 类，色值对齐原型 scr.css `.cdn-*` 段）

---

## 不做清单

- 不做后端接口与 M2 真实数据接入（统一属 task-001 M2 推进）
- 不引入图表库（原型 `cdnHtml()` 为手写 SVG，直接移植 SVG，不用 ECharts）
- 不做阈值配置化（原型固定 85，mock 同口径写死）
- 不做 tooltip 组件化（用 SVG `<title>` 原生悬浮，对齐原型）
- 不抽公共柱状图组件（首次使用，按「三次相似再抽象」惯例内聚）
- 不动 P1/P2/P3/P5/P7 已实装面板、不动 P4/P6/P9 占位面板、不动布局坐标与皮肤

---

## 步骤（执行计划）

### 步骤 1：任务卡建立与登记

- **动作**：本卡 + `current-sprint.md` 追加索引
- **输出**：任务卡（待审批）+ 索引行
- **等待用户**：是（硬门槛①）

### 步骤 2：编码实现

- **动作**：F1→F5 顺序落地（被依赖的 mock/API 先行）
- **输出**：mock 下 P8 面板可渲染
- **等待用户**：否

### 步骤 3：质量门槛与自验

- **动作**：沿用 005/006 用户拍板口径——免除 lint/build 与浏览器自验；仅做改动文件自查（TS 类型、既有模式一致性）
- **输出**：自查结果记入进度日志
- **等待用户**：否

### 步骤 4：验收与归档

- **动作**：验收 checklist 勾选、spec 028 tasks.md M1 面板实装状态行按实际进度回填、引用一致性、移 `done/2026-12/`
- **输出**：任务归档
- **等待用户**：是（硬门槛②）

---

## 验收 checklist

- [x] A1（经变更记录改 ECharts 实装，视觉口径不变）：`/big-screen` P8 面板实装——38 区县 CDN 利用率**降序** SVG 柱状图：普通柱 #2A81C9、超阈值（≥85）柱 #E8A23C 且柱顶标数值、阈值 85% 黄色虚线 + 右上「阈值 85%」标注、区县名前 3 字 -42° 旋转标签、底部轴线，比例与原型 `cdnHtml()` 一致（viewBox 760×176 口径）
- [x] A2：标题条 = 「分区县 CDN 利用率」+「38 区县 · 降序」+ warn 色计数「N 个区县超阈值 85%」（N 为数据实时统计）
- [x] A3（tooltip 经变更改 ECharts 默认，含区县名 + 值%）：悬浮柱显示「区县名 CDN利用率 x%」（SVG title，对齐原型）
- [x] A4：mock 响应包装 `{ code, message, data }`；加载失败面板内提示、不整页崩溃；空数据空态展示
- [x] A5：文档回填完成：spec 028 tasks.md M1 对应项、current-sprint 状态更新，无死链

---

## 审批记录（硬门槛）

| 门槛 | 状态 | 日期 | 批准人 |
| --- | --- | --- | --- |
| ① 需求审批 | 已批准 | 2026-12-07 | 用户 |
| ② 实现验收 | 已批准 | 2026-12-08 | 用户 |

---

## 进度日志（按需追加）

### 2026-12-07

> - 阶段一完成：已 Read 原型（scr-data.js L40-93 / scr-monitor.js L130-165 / scr.css .cdn-* 段）、既有 P3/P7 自包含面板与 BsPanel（headerExtra 插槽）、api/big-screen 封装、mock 分文件包装、big-screen.css 布局坐标（bs-panel--cdn 915×277 @ 493,768）、spec 028 tasks.md M1；产出本卡并登记 current-sprint
> - 硬门槛①通过：用户批准，进入编码
> - 编码完成（F1–F5）：`cdn.json`（38 区县，逐区县复刻原型 hash/rngOf 确定性序列——每区县第 10 次 r() 喂 cdnUse（scr-data.js L45-L58 调用序列），得到与原型运行时一致的值，3 个区县超阈值 85：沙坪坝区 94.6 / 南岸区 89.8 / 永川区 85.9）；`bigScreenApi.districtCdnUsage()` + `BigScreenCdnRow`；`panels/cdn-usage/index.tsx`（手写 SVG 移植 cdnHtml()：viewBox 760×176、降序、阈值 85 虚线 + 右上标注、warn 柱 #E8A23C + 柱顶数值、-42° 前 3 字标签、底部轴线；副题走 headerExtra 插槽 warn 色计数，对齐 P2 先例）；`big-screen.css` 新增 bs-cdn-* 段（色值直取 scr.css .cdn-*）；`index.tsx` 占位换 `<CdnUsagePanel />` 并同步头部注释
> - 质量门槛：照 005/006 用户拍板口径免除 lint/build 与浏览器自验；改动文件自查通过（TS 类型完整、imports 无冗余、SVG 属性与原型逐项对齐、CSS 色值与原型一致）
> - 文档回填：spec 028 tasks.md M1 面板/mock/api 状态行已更新（P8 落地、P4/P6/P9 占位）；current-sprint 索引已更新。待用户验收（硬门槛②）

### 2026-12-07 · 变更：SVG → ECharts（用户指令，重新过硬门槛①）

> - 用户反馈两点：「下面边缘离得太远」（SVG viewBox 760×176 等比缩放后 xMidYMid 上下均分留白）与「应该用 ECharts，用 svg 硬画的？」
> - 决策：图表改用 ECharts（`echarts-for-react` + `EChartsOption`，两依赖已在 frontend/package.json，仓内尚无既有用例故按标准写法引入）；视觉口径不变——普通柱 #2A81C9 / warn 柱（≥85）#E8A23C + 柱顶数值 #FFC46B、阈值 85% 虚线 + 右上「阈值 85%」标注、区县名前 3 字 rotate 42° 标签、底部轴线 rgba(126,194,255,.35)，tooltip 用 ECharts 默认（name + 值%）
> - 原「不引入图表库」不做项作废；big-screen.css 中 bs-cdn-* SVG 样式段删除（保留 bs-cdn-sub 副题样式）；SVG 版底部留白随 ECharts 自适应容器自然消除
> - 已回写：本卡进度日志 + current-sprint 说明
> - 用户「立项 分区县 CDN 利用率」→ 硬门槛①通过，Status → 已批准，进入阶段二编码实现（步骤 2：F1→F5）

### 2026-12-08 · 验收归档

> - ECharts 版编码与文档回填完成核验：`panels/cdn-usage/index.tsx`（降序 / 阈值 85 markLine + 右上标注 / warn 柱 #E8A23C + 柱顶数值 / rotate 42° 前 3 字标签 / 底部轴线 rgba(126,194,255,.35)）、`index.tsx` L133 已挂载、`cdn.json` 复核 38 行且 3 行超阈值（94.6 / 89.8 / 85.9）、spec 028 tasks.md M1 状态行已回填
> - 用户归档指令验收（硬门槛②，照 005/006 口径浏览器自验免除）：验收 checklist A1–A5 全过
> - 引用一致性：current-sprint 索引行更新为 done/2026-12/（沿用 003–006 先例保留已完成行）；roadmap 无面板批次粒度，无需更新；backlog 未登记 N/A
> - 任务卡移入 `plans/done/2026-12/`，Status → 已完成

---

## 引用一致性（归档前必走）

完成时**先**同步更新所有引用，**再**移动文件到 `done/<YYYY-MM>/`：

- [x] `oss-broadnet-cq-context/plans/current-sprint.md` —— 索引行更新为 done/2026-12/（沿用 003–006 先例保留已完成行）
- [x] `backlog.md` —— 未登记，N/A
- [x] `oss-broadnet-cq-context/plans/roadmap.md` —— 无面板批次粒度，无需更新

---

## 关联

> - 相关 task：task-2026-12-07-001（大屏迁入总卡）、task-2026-12-07-004/005/006（P2/P3/P7 同模式批次）
