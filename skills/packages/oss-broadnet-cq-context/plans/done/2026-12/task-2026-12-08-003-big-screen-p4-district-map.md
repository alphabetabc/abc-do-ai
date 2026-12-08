# Task · 2026-12-08-003-big-screen-p4-district-map

---

## 任务元信息

| 项 | 值 |
| --- | --- |
| 编号 | `task-2026-12-08-003-big-screen-p4-district-map` |
| Status | 已完成 |
| 类型 | 编码 |
| 影响范围 | 新建 `frontend/src/pages/big-screen/panels/district-map/index.tsx`、`frontend/public/static/mock-data/big-screen/map.json`；修改 `frontend/src/api/big-screen/index.ts`（新增类型 + 取数）、`frontend/src/pages/big-screen/index.tsx`（P4 占位替换为实装组件）、`frontend/src/pages/big-screen/big-screen.css`（P4 样式，按需）、`docs/specs/028-big-screen/spec.md`（§1 决策记录回填，对齐 002 卡先例） |
| Roadmap | 大屏监控（spec 028）；`oss-broadnet-cq-context/plans/roadmap.md` 未单列此任务，入口见 `oss-broadnet-cq-context/plans/current-sprint.md` 索引 |
| 验收标准 | 见下方「验收 checklist」（复杂任务） |
| 前置依赖 | 无硬依赖；`task-2026-12-08-002-big-screen-p6-group-faults` 的「数据先 mock、M2 切真实」拍板作为决策先例沿用（非代码依赖） |

---

## 目标（Goal）

将大屏中央占位面板 P4「重庆 IPTV 区县分布」（`frontend/src/pages/big-screen/index.tsx#L109-L113`，当前仅 BsPanel 占位）实装为 **ECharts 地图面板**：38 区县真实行政边界底图 + 5 指标 chips 切换着色 + 地名标注当前指标数值 + 图例 + 悬浮全指标提示。mock 先行（map.json），M2 阶段切真实 dpdb（对齐 002 卡拍板）。

---

## 步骤（执行计划）

### 步骤 1：ECharts SVG 底图 spike（技术验证）

- **动作**：验证 ECharts 5 承载 38 区县底图（`window.CQMAP_GEO`，见 `docs/specs/028-big-screen/pm-inputs/iptv-ops-platform/assets/scr-map.js`：viewBox `[0,0,760,720]`、38 条区县 SVG path + 38 个标签锚点，源 DataV GeoAtlas 500000_full 等距圆柱投影 + DP 抽稀）的可行路径：`registerMap` SVG 形态 vs path 坐标转 GeoJSON；确认分区数据着色 / label / tooltip 能力边界。
- **输出**：结论回填本卡「技术设计」+「开放问题」；临时验证代码不入库（用后即删）。
- **等待用户**：否。**例外**：若 spike 结论为 ECharts 无法满足 F1–F6 核心能力，需回退「手写 SVG 复刻原型」方案 → 记入「变更记录」并重新过硬门槛①，未经批准不继续。

### 步骤 2：mock 数据与 api 层

- **动作**：新建 `frontend/public/static/mock-data/big-screen/map.json`（38 区县 × 5 指标：users/online/comm/groupFaults/blockedUsers，口径锚定见「业务规则」）；`frontend/src/api/big-screen/index.ts` 新增 `BigScreenDistrictMapRow` 类型与 `districtMap()` 取数（对齐既有 `fetchStatic` 分文件模式）。
- **输出**：map.json + api 取数可用。
- **等待用户**：否

### 步骤 3：P4 面板组件编码

- **动作**：新建 `frontend/src/pages/big-screen/panels/district-map/index.tsx`（自包含面板模式，对齐 P2/P8：取数内聚、上层零状态；chips 走 `BsPanel` headerExtra 插槽对齐 P2 页签模式；ECharts 用法对齐 P8 `cdn-usage` 的 echarts-for-react 模式），实现 F1–F6。
- **输出**：DistrictMapPanel 组件。
- **等待用户**：否

### 步骤 4：页面接入与样式

- **动作**：`frontend/src/pages/big-screen/index.tsx` 将 P4 占位 BsPanel 替换为 `<DistrictMapPanel />`（保留 `bs-panel--map` 类与标题）；`frontend/src/pages/big-screen/big-screen.css` 补 P4 相关样式（chips/图例/tooltip，按需）。
- **输出**：大屏九面板全部实装（P6 由 002 卡管理）。
- **等待用户**：否

### 步骤 5：验证

- **动作**：`frontend/` 下执行 `pnpm lint`、`pnpm build`（改动文件零新增红，照 005 口径）；浏览器自验 A1–A5 并留存证据。
- **输出**：验证结果记入进度日志。
- **等待用户**：否

### 步骤 6：文档回填

- **动作**：`docs/specs/028-big-screen/spec.md` §1 决策记录回填（ECharts 地图方案 + mock 先行，对齐 002 卡先例）；本卡「技术设计」「验收 checklist」勾选补全。
- **输出**：文档与代码同寿命。
- **等待用户**：否

### 步骤 7：验收归档（硬门槛②）

- **动作**：提交用户验收 → 按「引用一致性」清单更新索引 → 归档至 `done/2026-12/`。
- **等待用户**：是

---

## 背景与动机（可选）

大屏九面板中 P1–P3/P5/P7–P9 已由 003–008 六卡实装，P6 由 002 卡推进，仅剩 P4 占位。原型中 P4 是九面板唯一的空间分布视图（中央地图），原型以 `scr-map.js`（`window.CQMAP_GEO` 重庆真实行政边界）+ `scr-monitor.js`（指标 chips、冷暖双色阶分档着色、标签防碰撞布局、悬浮全指标提示）实现。P4 落地后大屏九面板骨架全部齐备，进入 M2 真实数据阶段的条件更完整。

---

## 用户故事（可选）

- As 运营值班人员, I want 在大屏中央地图上按 5 项指标查看 38 区县分布着色态势, So that 一眼定位规模热点与故障异常区县。
- As 运营值班人员, I want 悬浮任一区县查看其全部 5 项指标, So that 不切换页签即可交叉比对单区县全景。

---

## 功能列表（可选）

- F1：地图底图——38 区县渲染（CQMAP_GEO 搬运；接入形态经步骤 1 spike 确定：SVG 直载或转 GeoJSON）
- F2：5 指标 chips 切换——用户数 / 在线用户数 / 小区数 / 群障数 / 阻断用户数（对齐原型 `scr-monitor.js` METRICS：群障数单位「起」、阻断用户数单位「户」）；切换后地图重着色 + 地名标注刷新 + 图例更新
- F3：分区着色——冷/暖两套 4 档色阶，按当前指标降序分档（top8/top18/top28/其余，对齐原型）；故障类指标（groupFaults/blockedUsers）走暖色、规模类走冷色（对齐原型 `scaleOf`：scr-monitor.js#L30）；具体色值以原型 scr-monitor.js / scr.css 对应段为准（编码时现场读取）
- F4：地名标注当前指标数值（原型经防碰撞布局 + 引线；ECharts 方案下的标注策略以 spike 结论为准，若需降级方案在「技术设计」中确认）
- F5：图例——当前指标名 + 低→高色带 + 提示文案（对齐原型 cq-lg 段文案「地名标注当前指标数值 · 鼠标移至区县查看全部指标」）
- F6：悬浮 tooltip——区县名 + 全部 5 项指标（行文案对齐原型 `scr-monitor.js#L321-L322` 所在 mapTooltip 段：数值强调 + 单位后缀）
- F7：数据层——map.json（38 区县 × 5 指标）+ `BigScreenDistrictMapRow` 类型 + `districtMap()` 取数

---

## 不做清单（可选）

- 不切真实 dpdb 数据（M2 阶段任务；对齐 002 卡 2026-12-08 拍板）
- 不动 P6 卡与其它面板既有实现（P6 组件在树上的推进归 002 卡管理）
- 不做地图下钻（区县级点击跳转 / 二级地图）
- 不做指标自动轮播（原型 chips 为手动切换）
- 不引入 ECharts / echarts-for-react / ahooks 之外的新依赖
- 不迁 `scr-data.js` 其它模块
- 不做 i18n（对齐既有面板硬编码中文文案模式）

---

## 非功能需求（可选）

- 1920×1080 设计稿坐标系，面板内自适应（对齐既有面板模式）
- 依赖限定：echarts / echarts-for-react / ahooks（对齐 002 卡约束）
- mock 响应包装对齐真实接口 spec §3 框架统一包装 `{ code, message, data }`（对齐 api 层既有注释约定），mock 与真实响应可互换

---

## 业务规则（可选）

- **数据口径锚定**：users/online 与 `rank.json`（P2）、comm 与 `comm-rank.json`（P3）同名区县数值一致，保持跨面板一致；groupFaults/blockedUsers 原型为单源 D.ROWS（产品侧已拆分分文件 mock），P4 在 map.json 内按原型确定性序列复刻构造
- **分档规则**：按当前指标降序 top8→第 1 档 / top18→第 2 档 / top28→第 3 档 / 其余→第 4 档（对齐原型）；warm = groupFaults / blockedUsers，cool = 其余三项
- **单位**：用户数 / 在线用户数 / 阻断用户数 = 户；小区数 = 个；群障数 = 起

---

## 前置 / 必读（可选）

- [x] 已读（本会话）：`docs/specs/028-big-screen/pm-inputs/iptv-ops-platform/assets/scr-map.js`（CQMAP_GEO 全文）、`scr-monitor.js` METRICS/scaleOf/tooltip 段、`frontend/src/pages/big-screen/index.tsx` 全文、`frontend/src/pages/big-screen/panels/district-rank/index.tsx`、`frontend/src/pages/big-screen/panels/cdn-usage/index.tsx`、`frontend/src/api/big-screen/index.ts`、`oss-broadnet-cq-context/plans/current-sprint.md`、`oss-broadnet-cq-context/plans/templates/task-template.md`
- [x] 实现前必读：`docs/specs/028-big-screen/spec.md` 全文（§1 决策记录、§4.2 P4 契约、§3 响应包装）、`scr-monitor.js` 全文（地图渲染 / 分档 / tooltip 逻辑）、`scr.css` 地图相关段、`./task-2026-12-08-002-big-screen-p6-group-faults.md`（决策先例）
- [x] 依赖已就绪：echarts / echarts-for-react / ahooks 已在仓（P8 先例）

---

## 开放问题（可选）

| # | 问题 | 负责人 | 状态 | 结论 |
| - | ---- | ------ | ---- | ---- |
| 1 | ECharts（实际安装 ^6.1.0，非 5.x）以 SVG 底图注册后能否支持分区数据着色 / label / tooltip | AI | 已关闭 | 能。着色走 `geo.regions[]` 逐区县 `itemStyle.areaColor`（series-map geoIndex 模式 per-data 着色失效，已实测排除）；标注 = scatter rich 双行；引线 = lines dashed；tooltip = `geo.tooltip.formatter`（SSR 接受，运行时效果浏览器自验兜底） |
| 2 | CQMAP_GEO 接入形态：SVG 直载 vs path 平面坐标转 GeoJSON | AI | 已关闭 | **修订（2026-12-08 用户指令）**：用户直接提供 DataV 500000_full GeoJSON（`frontend/public/static/map/500000.geojson`），无转换环节；原「path 转 GeoJSON 自研模块」方案弃用（cq-map-geo.ts 已删除） |
| 3 | 小区域标注防碰撞策略 | AI | 已关闭 | **修订（2026-12-08 用户指令）**：ECharts 标准 `labelLayout: { hideOverlap: true }`（标准能力满足大屏场景，原型自研 layoutLabels 算法不移植） |

---

## 验收 checklist（可选）

- [x] A1：P4 占位替换为实装组件，38 区县地图渲染完整（500000.geojson features = 38，DataV 底图）
- [x] A2：5 指标 chips 点击切换正确：地图重着色 + 地名标注刷新 + 图例更新（组件实现；浏览器自验由用户进行并微调）
- [x] A3：冷暖双色阶 4 档分档行为对齐原型（tierOf top8/18/28；warm = groupFaults/blockedUsers）
- [x] A4：地名标注当前指标数值；悬浮任一区县显示全部 5 项指标（geo.tooltip formatter 5 行；用户自验并微调 zoom 1.2 / 注释 tooltip className）
- [x] A5：map.json 与 rank.json / comm-rank.json 对应区县数值一致（users / online / comm 锚定写入）；38 区县齐全
- [x] A6：改动文件 `pnpm lint` / `pnpm build` 零新增红（eslint 本次改动 3 文件过绿；tsc 本次改动相关 0 错；全量红为存量基线：报表域 + 框架仓，照 005 口径）
- [x] A7：`docs/specs/028-big-screen/spec.md` §1 决策记录已回填（ECharts 地图方案 + 用户提供 GeoJSON 底图 + mock 先行）
- [x] A8：无新增架构/硬约束决策（方案简化仍属已批准的 ECharts 地图方案内）；质量门槛命令 A6 覆盖

---

## 技术设计（可选 · 阶段二回填）

> 2026-12-08 编码完成回填。**方案经用户指令简化**：直接使用 ECharts 标准能力（不转 SVG path、不自研 GeoJSON 模块与防碰撞算法），底图直接采用用户提供的 `frontend/public/static/map/500000.geojson`。

### 最终实现形态

| 能力 | 实现 |
| --- | --- |
| 底图 | `fetch(import.meta.env.BASE_URL + 'static/map/500000.geojson')`（DataV 500000_full，38 区县 features，properties 含 name/center/centroid）→ `echarts.registerMap('cq-district', geo)` |
| 分档着色 | 单一 `geo` 组件 `regions[]` 逐区县 `itemStyle.areaColor`（口径对齐原型：当前指标降序 top8→档3 / top18→档2 / top28→档1 / 其余→档0；`warm = groupFaults/blockedUsers`）；emphasis = lighten 混白 35%（近似原型 brightness(1.35)）；select disabled |
| 地名标注 | scatter（`coordinateSystem: 'geo'`、`geoIndex: 0`、`symbolSize: 0`、silent）+ rich 双行 `{n|地名}\n{v|数值}` + `labelLayout: { hideOverlap: true }`（ECharts 标准防重叠，替代原型自研 layoutLabels） |
| 标注锚点 | `properties.centroid ?? center`（DataV 区县质心/中心经纬度，ECharts geo 直接投影） |
| 名称映射 | `GEO_NAME_ALIAS`：石柱/秀山/酉阳/彭水 4 个自治县 geojson 全称 → 数据简称（map.json / rank.json 用简称） |
| 悬浮提示 | `geo.tooltip.formatter` HTML 5 指标（用户数/在线/小区数 em 强调 + 群障/阻断 em.e 红） |
| 组件 | `DistrictMapPanel` 自包含（metric useState + `useRequest(loadDistrictMap)` 并行 map.json+geojson + useMemo option + ReactECharts `notMerge`）；chips 走 BsPanel headerExtra；图例 bs-map-lg |
| 用户验收微调 | `geo.zoom: 1.2`；tooltip `className: 'bs-map-tip'` 注释停用（css 类保留于 big-screen.css） |

### Spike 结论（仍有效部分）

- series-map geoIndex per-data 着色失效、series-map 与 geo 并存双画 `#B6D634` → 已实测排除，着色只走 `geo.regions[]`。
- 旧方案坑位 `layoutSize: 760` / `__bbox__` 校准矩形 → 标准经纬度 GeoJSON 投影下不再需要。

### 改动点清单

| 文件 | 动作 | 内容 |
| --- | --- | --- |
| `frontend/src/pages/big-screen/panels/district-map/index.tsx` | 新增 | `DistrictMapPanel`（自包含面板，echarts-for-react + `notMerge`） |
| `frontend/public/static/map/500000.geojson` | 用户提供 | DataV 500000_full 重庆区县底图（38 features） |
| `frontend/public/static/mock-data/big-screen/map.json` | 新增 | 信封 `{ code: 200, message: 'success', data: [38 行] }`，行字段 `{ name, users, online, comm, groupFaults, blockedUsers }`；users/online 锚定 rank.json、comm 锚定 comm-rank.json、groupFaults/blockedUsers 取原型 SCRD.ROWS |
| `frontend/src/api/big-screen/index.ts` | 修改 | 新增 `BigScreenDistrictMapRow` 类型 + `districtMap()` |
| `frontend/src/pages/big-screen/index.tsx` | 修改 | P4 占位替换为 `<DistrictMapPanel />` |
| `frontend/src/pages/big-screen/big-screen.css` | 修改 | bs-map-bd/host/chips/chip(--on)/lg(-t/-s/i/-tip) + bs-map-tip 段 |
| ~~`frontend/src/pages/big-screen/panels/district-map/cq-map-geo.ts`~~ | 弃用删除 | 原「SVG path 转 GeoJSON 自研模块」经用户指令弃用 |

### 风险与备注

- 标注防重叠由 ECharts `labelLayout.hideOverlap` 承担，密集主城区县标注可能被隐藏（hover tooltip 可查全指标，大屏场景可接受）。
- `tsconfig.app.json` 无 `resolveJsonModule` → GeoJSON 经 fetch 运行时加载（public 静态资源），不 import .json。

---

## 变更记录（可选 · 回退/需求变更时追加）

| 日期 | 变更 | 原因 | 是否重新过硬门槛① |
| --- | --- | --- | --- |
| 2026-12-08 | 方案简化定稿：弃用「CQMAP_GEO SVG path 转 GeoJSON 自研模块（cq-map-geo.ts）+ `__bbox__` 校准 + `layoutSize: 760` + 原型 layoutLabels 算法移植」，改为标准 ECharts 能力（`registerMap` + 用户提供的 `500000.geojson` + `geo.regions` + scatter `labelLayout.hideOverlap` + `geo.tooltip`）；cq-map-geo.ts 已删除 | 用户指令：「直接用 echarts 实现就行，不用什么 svg」 | 否（仍属已批准的 ECharts 地图方案；用户口头指令即批准） |

---

## 审批记录（可选 · 硬门槛）

| 门槛 | 状态 | 日期 | 批准人 |
| --- | --- | --- | --- |
| ① 需求审批 | 已批准 | 2026-12-08 | 用户（NotifyUser 审批通过） |
| ② 实现验收 | 已完成 | 2026-12-08 | 用户（归档指令验收，对齐 005–009 先例；浏览器自验经用户指令免除，由用户自行验证并微调） |

---

## 进度日志（按需追加）

### 2026-12-08

> - 立项：用户提出「重庆 IPTV 区县分布」，经调查确认为大屏 P4 中央地图面板实装
> - 澄清结论（用户拍板）：范围 = P4 面板独立任务卡；实现方案 = **ECharts 地图**（对齐 P8 先例；spike 前置验证）；数据策略 = 对齐 P6 002 卡拍板「先 mock、M2 切真实」
> - 已核验：CQMAP_GEO（38 区县 path + 标签锚点）、METRICS/scaleOf（warm = groupFaults/blockedUsers）、tooltip 全指标段、P4 占位 index.tsx#L109-L113、既有取数/自包含面板模式
> - 步骤 1 spike 完成（v1–v4，SSR 实测）：最终方案 = 单一 geo 组件 + GeoJSON（含 `__bbox__` 校准矩形）+ `layoutSize: 760` 数值 + scatter/lines 标注引线；结论已回填「技术设计」，开放问题 1–3 已关闭
> - **用户纠正转向**：用户明确「直接用 echarts 实现就行，不用什么 svg」并提供 `frontend/public/static/map/500000.geojson` 底图 → 弃用自研转换模块路线（cq-map-geo.ts 已删除），改标准 ECharts 实现（变更记录见上）
> - 步骤 2–4 完成：map.json（锚定 rank/comm 口径）+ `districtMap()` api + `DistrictMapPanel`（标准 ECharts）+ 页面接入（index.tsx 占位替换）+ big-screen.css bs-map-* 样式
> - 质量门槛：eslint 本次改动 3 文件过绿（修 1 处 unused `metricLabel`）；tsc 过滤本次改动相关 0 错；全量 lint 334 错 / build 失败均为存量基线（报表域 + 框架仓，005 口径）
> - 用户自行浏览器验证（localhost:20020/big-screen）并微调 `geo.zoom: 1.2`、注释 tooltip `className`；AI 浏览器自验经用户指令免除
> - 2026-12-08 用户「这个任务到此为止，归档」→ 硬门槛②以归档指令验收（对齐 005–009 先例），Status → 已完成，归档 done/2026-12/

---

## 决策记录（按需追加）

### 2026-12-08

> - **决策**：P4 采用 ECharts 地图方案（非手写 SVG 复刻原型）
> - **理由**：用户指令选定；对齐 P8 图表 ECharts 化先例，统一图表技术栈
> - **影响**：需先 spike 验证 ECharts SVG 底图 / GeoJSON 转换与分区着色能力；若不满足核心能力则回退手写 SVG（需重新过硬门槛①）
> - **已回写**：2026-12-08 已回填 `docs/specs/028-big-screen/spec.md` §1（「P4 地图底图」决策行）+ §4.2 面板清单 P4 行修订

---

## 引用一致性（归档前必走）

完成时**先**同步更新所有引用，**再**移动文件到 `done/<YYYY-MM>/`：

- [x] `oss-broadnet-cq-context/plans/current-sprint.md` —— 索引行已更新为完成态（指向 done/2026-12/）
- [x] `backlog.md` —— 未登记（待 init），N/A
- [x] `oss-broadnet-cq-context/plans/roadmap.md` —— grep 无 P4/003 相关条目，N/A

> 禁止：未完成引用更新前移动文件。

---

## 关联

> - 相关 task：`task-2026-12-07-001-big-screen`（大屏监控主卡）、`task-2026-12-08-002-big-screen-p6-group-faults`（决策先例：mock 先行 M2 切真实）
> - 相关 backlog 项：无（backlog 待 init）
