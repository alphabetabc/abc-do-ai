# task-2026-12-09-046 · point-scheduler 蒸馏（ol-map-kit 空闲分片调度增补）

- Status：已完成（2026-12-09 用户验收通过，硬门槛②通过；已归档）
- 日期：2026-12-09
- 来源：用户提出「分析 oss-visual-15th-national-game-gd 十多万点 CSV 渲染逻辑，评估能否沉淀到 docs/materials」

## 目标

将源项目 OpenLayers 海量点位渲染的分片调度方案增补到 `components/ol-map-kit`（既有物料，非新模块），提供 requestIdleCallback 空闲分片加点的通用调度能力。

## 源码依据（已 Read 验证）

- 调度器：`oss-visual-15th-national-game-gd/web/components/ui/emap-gis/emap-scheduler.ts`
  - TaskScheduler：queue/pending/ricTimer/historyStack/destroyed 状态机
  - `requestIdleCallback` 且 `deadline.timeRemaining() > 10` 才执行任务，逐片 shift
  - addTask 返回取消句柄；clearQueue 暂存 historyStack；flushHistoryQueue 恢复（下钻返回复用）；destroy 全清
- 渲染模式：`web/pages/national-game-middle-pc/modules/resource-coverage/components/gis/station-points/index.tsx`
  - `chunk(1000)` 每片一个 point layer（预分组 layerId），首次挂载调度加点，后续仅 `layer.setVisible` 切图例可见性
  - addDestroy 注册销毁回调（取消任务 + remove layer + 缓存清理）

## 功能列表

- F1：`point-scheduler` 子模块（TaskScheduler 泛化，零依赖，不依赖 EMapLib）
- F2：分片加点模式文档（chunk 分层 + 可见性切换，spec 层沉淀模式说明）
- F3：examples：基于 ol-map-kit 既有 map/vector-layer 演示数万分片渲染 + 队列取消/恢复
- F4：ol-map-kit 的 manifest / spec / data-model / module code 同步回填

## 不做清单

- 不迁移 emap-gis / EMapLib 本体（与 task-2026-12-09-044 裁定一致）
- 不做业务基站语义（macro/micro/room 分组仅作示例）
- 不引入新第三方依赖（requestIdleCallback 原生 API，必要时文档注明 polyfill 边界）

## 步骤

1. 技术设计回填本卡（调度器接口命名对齐 ol-map-kit 既有 Ol* 风格）→ 等待用户：否
2. 编码增补 + examples → 输出至 `docs/materials/components/ol-map-kit/`
3. 质量门槛：`pnpm build` + `pnpm check:material-registry` → 等待用户（硬门槛②，浏览器实测由用户验收）

## 验收 checklist

- [ ] A1：ol-map-kit 四件套与 code/ 增补一致，新子模块可独立 import
- [ ] A2：`pnpm build` 与 `pnpm check:material-registry` 通过
- [ ] A3：示例在预览站点可运行，分片加载期间主线程不阻塞（用户浏览器验收）
- [ ] 引用一致性：current-sprint 索引更新后归档

## 进度日志（按需追加）

### 2026-12-09

> - 阶段二完成：`code/point-scheduler/index.ts`（OlPointScheduler + useOlMassPoints）、`code/webgl-points-layer/index.tsx`（OlWebglPointsLayer，ol 10 flat style circle-* 表达），index.ts 出口、manifest（12 能力）、spec §3/§4/§7、data-model §4b 回填
> - examples：`mass-points-scheduler.tsx` / `webgl-points-basic.tsx`（用户指令：数据源对齐源项目基站 CSV `/static/mock-data/view-province/whole-province-region-get-antenna-stations.csv`，d3 csv 解析归类制式/形态；叠加 datav 广东边界 geojson）
> - F3 描述更新：examples 由 mock 生成点改为源项目真实 CSV + 边界渲染
> - `pnpm build`（tsc -b + vite）通过；WebGLPointsLayer 泛型为 VectorSource 类型、flat style 为 `circle-radius`/`circle-fill-color`（ol 10 无旧版 symbol 字面量）

## 变更记录

| 日期 | 变更 | 原因 | 是否重新过硬门槛① |
| --- | --- | --- | --- |
| 2026-12-09 | 范围扩展：F5 新增 `OlWebglPointsLayer`（ol/layer/WebGLPoints + flat style，一次性批量建要素、无调度、visible 切换不重建）；与 F1 scheduler+普通 VectorLayer 路线并列，文档写明选型边界（需要逐要素交互/中规模 → scheduler+vector；10 万+ 纯渲染 → webgl） | 用户指令：两条渲染路线并行沉淀，scheduler 仅服务普通 layer 路线 | 已用户对话确认（2026-12-09） |
| 2026-12-09 | 调度器执行机制改造：requestIdleCallback（源实现）→ rAF 时间切片（每帧 8ms 预算）。浏览器实测：页面存在常驻动画（涟漪/飞线 rAF）时 rIC 长期饥饿不触发，任务队列永不推进 | 修复实测缺陷；rAF 前台必有进度、掉帧有上界、后台标签自动暂停 | 否（缺陷修复，范围不变） |
| 2026-12-09 | 新增 `OlMassPoints` 组件形态（内部调 useOlMassPoints，须置于 OlMapContainer 内经 Context 取 map）；示例由 hook 容器外调用改为容器内组件调用 | 示例 hook 在容器外调用拿不到 map，图层未创建（渲染不出点的首因） | 否（缺陷修复） |
| 2026-12-09 | WebGL 配色裁定：分类配色 = 每色一个图层实例（12 色示例）。本 ol 版本 WebGLPoints flat style 的 circle-fill-color 引用 `["get", x]` 属性表达式静默失效（点被画成透明，无报错），禁用逐点颜色属性 | 用户要求每类点独立配色；表达式路线实测不可行 | 否（实现方式调整，能力不变） |
| 2026-12-09 | 边界可视化修正：示例省界 strokeWidth 1 → 2.5、色 #0e3f7a、zIndex 9（置于点位上层）。原 1px 浅青色在点位与浅色底图下不可辨识（链路本身正常，红线对照实验证实） | 用户反馈「轮廓没有呈现」排查结论 | 否（样式修正） |
| 2026-12-09 | WebGL 配色最终方案：改用 `styleRules`（单图层多 `{style, filter}` 规则，filter 内 `["get", x]` 引用要素顶层属性）实现逐类配色；组件换用 `ol/layer/WebGLVector`（ol ≥10 WebGLPointsLayer 已 @deprecated，用户指出）；示例移除 12 图层方案 | 用户反馈：① filter 分支可用 `["get", x]`（此前仅在 `circle-fill-color` 内静默失效）；② 废弃 API 应替换 | 否（用户对话确认，2026-12-09） |
| 2026-12-09 | 调度器性能调优接口：`OlPointScheduler` / `useOlMassPoints` / `OlMassPoints` 新增 `budgetMs`（每帧预算，默认 8），示例传 5 | 用户反馈调度器对页面帧率影响较大；可配预算平衡加载速度与流畅度 | 否（参数化，能力不变） |

## 验收自检（2026-12-09）

- [x] `pnpm build` 通过（tsc -b + vite build）
- [x] `pnpm check:material-registry` 通过（14/14）
- [x] 浏览器实测：mass-points-scheduler 分片加载推进（rAF 预算切片）、12 组独立配色按钮 setVisible 切换、广东边界轮廓可见
- [x] 浏览器实测：webgl-points-basic 单图层 styleRules filter 12 色分组全量出图、边界可见、setVisible 切换
- [x] 用户最终浏览器验收（2026-12-09 用户确认，任务归档）

## 审批记录

| 门槛 | 状态 | 日期 | 批准人 |
| --- | --- | --- | --- |
| ① 需求审批 | 已批准 | 2026-12-09 | 用户 |
| ② 实现验收 | 已通过 | 2026-12-09 | 用户 |

## 关联

- 相关 task：task-2026-12-09-045（mass-point-scatter，同源立项）、task-2026-12-09-044（center GIS 蒸馏，emap 边界裁定前置）
