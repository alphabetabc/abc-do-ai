# task-2026-12-09-045 · mass-point-scatter 蒸馏（echarts 海量 geo 散点）

- Status：已完成（2026-12-09 用户验收通过，归档 done/2026-12/）
- 日期：2026-12-09
- 来源：用户提出「分析 oss-visual-15th-national-game-gd 十多万点 CSV 渲染逻辑，评估能否沉淀到 docs/materials」

## 目标

将源项目全省基站地图的海量散点渲染方案沉淀为 `components/rc-echarts/mass-point-scatter` 物料（四件套），提供十几万点级 geo 散点的性能渲染模式。

## 源码依据（已 Read 验证）

- 渲染核心：`oss-visual-15th-national-game-gd/web/pages/national-game-middle-pc/modules/resource-coverage/view-province/components/center/map/province-map/StationPoints.tsx`
  - 按 `{组}-{制式}` 拆多个 `type:'scatter'` series，`large: true + symbolSize: 1 + silent: true`，geo 坐标系，z: 9
  - 图例切换不重建数据：setOption 仅传 series id + `itemStyle.opacity` 1↔0
  - WeakMap 按 ecInstance 记录 mounted 状态，增量 setOption（首建全量 series / 后续只切可见性）
- 数据解析参照（仅进 data-model 文档）：`web/services/national-game-middle-pc/resource-coverage/center-map/index.ts` `getGisStationsApi`（d3 csvParse → `_computed` 字段 → 四桶分组）

## 功能列表

- F1：多 series large 散点渲染（series 按 category 维度拆分，Props 传入分组点位数据）
- F2：图例/类别可见性切换（opacity 切换，零数据重建）
- F3：增量 setOption（实例级 mounted 状态）
- F4：symbolSize / 颜色 / geoIndex 可配置
- examples：mock 生成数万点（含 categories 切换示例）

## 不做清单

- 不迁移业务 CSV 解析（getGisStationsApi / 电信字段语义），只作 data-model 契约示例
- 不搬 46MB CSV 源文件，examples 用生成器造点
- 不改动既有 `echarts-map` 物料本体（本组件依赖其 overlay context 时仅文档说明用法）

## 步骤

1. 技术设计回填本卡（依赖顺序：确认与 echarts-map 的关系后编码）→ 等待用户：否
2. 编码四件套 + examples → 输出 `docs/materials/components/rc-echarts/mass-point-scatter/`
3. 质量门槛：`pnpm build` + `pnpm check:material-registry` → 等待用户（硬门槛②，浏览器实测由用户验收）

## 验收 checklist

- [x] A1：四件套齐全（manifest/spec/data-model/code/examples），manifest category 合法
- [x] A2：`pnpm build` 与 `pnpm check:material-registry` 通过（2026-12-09 实测通过）
- [x] A3：示例在预览站点可运行，数万点切换类别无卡顿（2026-12-09 浏览器实测通过：471,260 点渲染 / d3.csv 解析 1919ms / 图例 opacity 切换 / 无 console 错误 / 无横向溢出；期间修复全量 CSV 引号解析与面板溢出）
- [x] 引用一致性：current-sprint 索引更新后归档

## 技术设计（阶段二回填）

- 形态裁定：源组件是 echars-map OverlayContext 下的 null 渲染挂件；物料站模块隔离约定禁止跨物料 import，故改为**自包含组件**（自带 geojson 注册 + 单层 silent 描边 geo），与 echarts-map 同屏叠加能力在 spec 中说明（用 z 控制层级）。
- 交付物：`docs/materials/components/rc-echarts/mass-point-scatter/`（manifest 无 runtime 块，与 echarts-pie 同形态，不涉 registry 契约）
- 两条更新通道：visibleIds → opacity-only setOption（零数据重建）；categories/渲染参数变化 → 按 series id 合并或 notMerge 重建。关键实现约束：数据重建 effect 经 `visibleIdsRef` 读可见性，不把 visibleIds 放进依赖（防图例切换误入数据重建通道）。
- examples：basic.tsx 与 mass-toggle.tsx 均使用源项目**全量业务 CSV**（471,260 站 / 46MB）。数据加载经用户多轮裁定：CSV 放 `public/static/mock-data/view-province/`（与源项目 localMockUrl 路径一致），examples 运行时 `d3.csv()` 请求解析（不用 `?raw` / `?url` import，不手写解析）；广东 geojson 用 datav 在线 URL 运行时请求（不落库）。示例面板 `width:100% + maxWidth:900` 防页面列溢出（实测修复）。浏览器实测（2026-12-09）：471,260 点渲染、图例 opacity 切换、无 console 错误、无横向溢出。

## 审批记录

| 门槛 | 状态 | 日期 | 批准人 |
| --- | --- | --- | --- |
| ① 需求审批 | 已批准 | 2026-12-09 | 用户 |
| ② 实现验收 | 已通过 | 2026-12-09 | 用户 |

## 关联

- 相关 task：task-2026-12-09-046（point-scheduler，同源立项）、task-2026-12-09-044（center GIS 蒸馏，前置上下文）
