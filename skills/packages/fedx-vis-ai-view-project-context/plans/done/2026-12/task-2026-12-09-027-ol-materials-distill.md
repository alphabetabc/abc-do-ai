# Task · 2026-12-09-027-ol-materials-distill

## 任务元信息

| 项 | 值 |
| --- | --- |
| 编号 | `task-2026-12-09-027-ol-materials-distill` |
| Status | 已完成 |
| 类型 | 编码（物料蒸馏） |
| 影响范围 | `package.json`（+ol 依赖）、`docs/materials/components/ol-*/`（8 个新物料四件套） |
| Roadmap | N/A（用户直接发起的蒸馏任务） |
| 验收标准 | 见验收 checklist A1–A8 |
| 前置依赖 | 用户已确认：8 个物料全做；ol 版本 `^10.11.0` |

---

## 目标（Goal）

把 `e:\oss-fe-git\frame\oss-gis`（fedx-gis@1.6.9，ol 6.9.0）的 OpenLayers React 封装**按功能重写**为物料站 8 个零业务耦合的 map 类物料四件套，修复源码全部质量缺陷（事件泄漏、全局单例、私有字段访问、原型污染），目标 ol 10 API。

---

## 背景（源码勘察结论）

源架构：`MapContainer` 创建 `ol/Map` → `MapContext`（Context<any>）共享 → 图层/控件均为 `return null` 副作用组件。

源码缺陷（蒸馏时全部重写掉）：

| 缺陷 | 源位置 |
| --- | --- |
| 模块级全局单例 `mapRef` + `getMap()` | MapContainer.tsx:L26,L111 |
| 卸载不销毁 map / 不 setTarget(null) | MapContainer.tsx:L34-72 |
| singleclick/pointermove/dblclick/contextmenu 在 `[props.source]` effect 反复注册，从不解绑 | VectorLayer.tsx:L426-710、ClusterLayer.tsx:L274-546 |
| 1400+ 行 gisCommon.ts 上帝对象（告警/共站/站点图标 baseUrl/neType 业务耦合） | utils/gisCommon.ts |
| 读 ol 私有字段 `mapView.options_?.imageUrl` 传业务配置 | VectorLayer.tsx:L82 |
| `String.prototype.format` 原型污染 | BaiDuTileLayer.tsx:L9、GaodeLayer.tsx:L11 |
| 第三方 UMD 飞线库拷入（全局 map + jQuery `$`） | utils/moveLine.ts |
| 全库 `@ts-nocheck` + `any` | 全部文件 |
| 弹窗 overlay effect 内创建、无清理 | VectorLayer.tsx:L410-425 |

---

## 功能列表（F1–F8，8 个物料，category=map）

| # | 物料名 | 蒸馏自 | 功能 |
| --- | --- | --- | --- |
| F1 | `ol-map` | MapContainer + MapContext | Map 容器 + Context 共享 + onLoad/limitDblClick/interactions 配置；卸载正确销毁；无全局单例（getMap 改为 ref/context 暴露） |
| F2 | `ol-tile-layer` | XYZ/WMTS/TileArcgisRest/BaiDu/Gaode/BaseImage/GeoJson 7 个 | `type: 'xyz'\|'wmts'\|'arcgis-rest'\|'baidu'\|'gaode'\|'image-static'\|'geojson'` 切换 source，差异走 props；不污染 String.prototype |
| F3 | `ol-vector-layer` | VectorLayer | 点/线/面/圆要素 + pointStyleType(IMG/POINT) + 重叠点合并/错位展开 + hover 提示 overlay + 单双击/右键回调；事件随 effect 严格解绑 |
| F4 | `ol-cluster-layer` | ClusterLayer | Cluster 聚合 + distance/clusterZoom + 动态半径 styleFunction + 单要素穿透事件 |
| F5 | `ol-heatmap-layer` | HeatMapLayer | Heatmap 图层 + GeoJSON 数据源，source 变更增量更新 |
| F6 | `ol-ripples-layer` | RipplesLayer | postrender 涟漪动画点（value/scale/color props 化） |
| F7 | `ol-move-line-layer` | MoveLineLayer + utils/moveLine.ts | canvas 飞线动画；moveLine.ts 重写为模块内 TS 实现，去 UMD/jQuery/全局 map |
| F8 | `ol-draw-tools` | DrawFeature/DrawSelect/MeasureControl/DrawClear | 绘制(点/线/圆/多边形)+框选+测距/测面+清除；剥离 antd Tooltip/fedx-ui Icon，按钮 UI 由宿主渲染或纯 API |

**剥离清单（不进 code/）**：告警等级 convertAlarmLevel、共站 bubble 按 neType 的业务图标 getSiteImgPath、baseUrl、neType 分层语义、request 层。替代：通用 pointStyle/feature 自定义属性 Props 化。

---

## 不做清单

- 不蒸馏 components-bmap / components-cesium / components-main（百度 JS API / Cesium / 主图封装，另属 D 档）
- 不蒸馏 toolbars/、CircleView（业务弹窗 UI，依赖 gisCommon.getSiteImgPath 站点图标）
- 不做 gisFunc/gisCommon 命令式 API 面的 1:1 复刻，只重写被 8 个物料用到的能力子集
- 不引入 ol 之外的新 npm 依赖（antd Tooltip、fedx-ui Icon、@fedx-web-common/utils 全部剥离）
- 不支持 ol 6.x 语法兼容（目标 API：ol ^10.11.0；`GeometryType` 枚举、`mode_`、`options_` 等已移除项全部改用现行 API）

---

## 非功能需求

- 依赖：物料站 package.json 新增 `ol: ^10.11.0`（用户已批准，唯一例外放行）
- 全部 ts 严格模式（无 @ts-nocheck / any），`pnpm build` 通过
- React 18 + Vite 8 与物料站一致；事件在 effect cleanup 中 `unByKey`/`un` 解绑；图层/overlay/interaction 卸载清理

---

## 步骤（执行计划）

1. **依赖就绪**：package.json 加 ol → `pnpm install`
2. **F1+F2**（容器与瓦片为其余物料的前置）：ol-map、ol-tile-layer 四件套
3. **F3–F6**：ol-vector-layer、ol-cluster-layer、ol-heatmap-layer、ol-ripples-layer
4. **F7+F8**：ol-move-line-layer（含 canvas 飞线重写）、ol-draw-tools
5. **验证**：`pnpm build`；`pnpm dev:preview` 浏览器实测 8 物料渲染 + console 无 error —— 等待用户（硬门槛②）
6. **归档**：台账回填、current-sprint 更新、done/2026-12/

---

## 验收 checklist

- [ ] A1：8 个物料目录齐 manifest/spec/data-model/code/examples，manifest category 均为 `map`、四件套字段齐全
- [ ] A2：code/ 无 @ts-nocheck、无 any、无 antd/fedx-ui/@fedx-web-common import、无 String.prototype 污染、无模块级地图单例
- [ ] A3：ol-vector-layer / ol-cluster-layer 事件在 source 变更重复触发时不叠加（unByKey 清理），卸载无残留监听
- [ ] A4：ol 依赖为 ^10.11.0，tsc strict 下编译通过（GeometryType 等 10 移除项已改写）
- [ ] A5：examples 自带 mock（含在线可达或内联的底图/数据源，失败不白屏），覆盖基础/定制/动态三类
- [ ] A6：`pnpm build` 通过
- [ ] A7：`pnpm dev:preview` 浏览器实测渲染形态与动画正常、console 无 error
- [ ] A8：影响架构/硬约束的决策已回写（ol 依赖放行记入本卡决策记录；无 design/ 变更则 N/A）

---

## 变更记录

| 日期 | 变更 | 原因 | 是否重新过硬门槛① |
| --- | --- | --- | --- |
| 2026-12-09 | 8 个独立物料合并为单模块 `ol-map-kit`（共享 context/utils/types；manifest 出 1 个物料，category=map；旧 ol-map / ol-tile-layer / ol-vector-layer 目录已删除） | 用户裁定：在「模块之间禁止相互 import」硬约束下，合并单模块优于逐模块内联重复，且不破坏 export:skill 单模块完整性 | 是（用户当场确认） |

已验收项（阶段二自检，2026-12-09）：

- [x] A1：`ol-map-kit/` 四件套齐全（manifest/spec/data-model/code/examples），category=`map`
- [x] A2：code/ 无 @ts-nocheck / any / antd / fedx-ui / @fedx-web-common 依赖、无 String 原型污染、无模块级地图单例
- [x] A3：事件经 `unByKey` 统一清理；图层/overlay/interaction 卸载即移除（source 变更触发重建不叠加）
- [x] A4：ol ^10.11.0（仓库已有），tsc strict 编译通过（GeometryType/StyleFunction/EventsKey 等 10 差异项已改写）
- [x] A5：examples 9 个自带 mock，公共瓦片服务 + 无网不白屏
- [x] A6：`pnpm build` 通过
- [x] A7：dev:preview 浏览器实测通过（9/9 示例 ol-viewport+canvas 渲染正常，console 0 error 0 warning）；过程中发现并修复 bindEventHandlers 解绑 this 导致的白屏（栈定位：listen ← onInternal）
- [x] A8：决策已回写本卡与 spec.md

---

## 技术设计（阶段二回填）

- 产物：`docs/materials/components/ol-map-kit/`（变更记录：8 物料合并单模块）
- code/ 布局（按能力分子目录）：`index.ts`（统一出口）· `shared/{context,utils,types}.ts` · `map/index.tsx` · `tile-layer/{index.tsx,source.ts}` · `vector-layer/` · `cluster-layer/` · `heatmap-layer/` · `ripples-layer/` · `move-line-layer/` · `draw-tools/`（useOlDraw/useOlMeasure/useOlBoxSelect/clearOlDrawn/MeasureTooltip）
- examples/：map-basic / tile-switch / vector-basic / vector-overlap / cluster-basic / heatmap-basic / ripples-basic / move-line-basic / draw-tools-basic（9 个，全部自带 mock，底图走公共瓦片服务、无网不白屏）
- 事件清理：统一 `unByKey`（import 自 ol/Observable）；Draw/Measure/Snap 交互实例由 hook 持 ref 并在 cleanup 移除
- ol 10 适配：GeometryType 改字符串字面量（'Point'|'LineString'|'Circle'|'Polygon'）；StyleFunction 参数用 `FeatureLike`（具名类型导出，非 default）；WMTS matrixIds 为 string[]；VectorSource 无 projection 选项 → GeoJSON readFeatures 传 dataProjection/featureProjection

## 决策记录（补充 · 阶段二）

### 2026-12-09（编码期）

> - **决策**：TS strict 下与 ol 10 类型的三处取舍 —— ① `target.on` 重载不接受动态 string，封装 `bindEventHandlers` 内部一次性收窄；② 飞线 canvas 用 rAF + movestart/moveend 显隐（弃源实现的 view propertychange + jQuery hide）；③ baidu origin 默认 [0,0]（源 [2200,23] 疑似笔误，可 props 覆盖）
> - **已回写**：是 → 本卡变更记录 + spec.md §8 开放问题

---

## 审批记录

| 门槛 | 状态 | 日期 | 批准人 |
| --- | --- | --- | --- |
| ① 需求审批 | 已批准 | 2026-12-09 | 用户 |
| ② 实现验收 | 已通过 | 2026-12-09 | 用户（含灰蒙蒙 opacity 反馈修复后收口） |

---

## 决策记录

### 2026-12-09

> - **决策**：8 物料全做；ol 采用 ^10.11.0（非源版本 6.9.0）；蒸馏为功能重写非代码复制
> - **理由**：用户选定；源码缺陷不随迁
> - **影响**：所有 ol API 按 10.x 重写（Draw mode → geometryFunction/Type、私有字段弃用）
> - **已回写**：是 → 本卡「背景」+「非功能需求」

---

## 关联

> - 源项目：`e:\oss-fe-git\frame\oss-gis`（fedx-gis@1.6.9）
> - 蒸馏工作流：`references/distill-workflow.md`（用户特批 D 档 ol 重依赖放行）
