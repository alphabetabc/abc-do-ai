# task-2026-12-09-044 · center GIS 能力蒸馏（gis-command-map + ol-map-kit 增补）

- Status：已完成（2026-12-09 用户验收通过，归档 done/2026-12/）
- 日期：2026-12-09
- 来源：用户提出「评估 oss-visual-gd-emergency-support-next center 下 GIS 组件能否实现 ol-map-kit，蒸馏到 business」

## 勘察结论

- center 下地图本体全部构建在 **emap**（厂商基于 OL 旧版的封装）之上：MapWidgetWFSLayer（WFS+CQL）、AnimatePointsLayer（泛光）、EMap.Popup（tooltip/popup）均为强依赖 → 按 D 档不迁移 emap 本体。
- 能力与 ol-map-kit（ol ^10.11.0 直写）高度重叠：泛光 ≈ OlRipplesLayer、tooltip ≈ OlVectorLayer Overlay。
- 用户裁定：不拆独立图例物料；蒸馏**一个复杂功能 GIS 业务组件**，组合引用 ol-map-kit（跨物料引用为本卡批准的例外）；缺失的特殊地图能力下沉 ol-map-kit。

## 交付物

1. `business/gis-command-map`（四件套 + 3 examples）：dispatch-gis / warn-gis 双版本 C 档合并。自包含业务编排：分区着色 + 点位/路由 + 图例勾选联动（全选/半选/maxSelect/hiddenKeys 泛化）+ tooltip/弹窗（GisPointCard 双模式）+ 告警泛光 + 区域下钻。请求层/WFS 协议剥离，Props 化。
2. ol-map-kit 增补（含 spec/data-model/manifest/examples 回填）：
   - `OlHtmlOverlay`：HTML 弹层投影（源 EMap.Popup 语义；position/positioning/offset/stopEvent + React 子树 + onPositionChange）
   - `OlVectorLayer.style.label`：line/polygon/circle 文字标签（源区域标签点模式）
   - `OlVectorLayer.selectedId` 扩展：面/线要素选中高亮（源 currentZone 联动）

## 零依赖映射

antd Checkbox/Table/Row/Col → div+CSS；styled-components → less；ahooks(useLatest) → useRef；厂商图片 → Props mark.type='image'；message.warning → onLegendLimitExceed 回调。

## 验收

- [x] `pnpm build`（tsc -b + vite）通过
- [x] 浏览器实测由用户验收（2026-12-09；含飞线交互修复、OlHtmlOverlay portal 化、drill 真实边界数据、底图透明度去除）
- [x] 不做清单：不迁移 emap 本体、不做 WFS/CQL 协议、不独立蒸图例物料、台风列表/支援线弹窗（UI 薄，D/A 档搁置）

## 变更记录

- 初稿曾拆 gis-map-legend 独立物料，用户否决后删除，改为 gis-command-map 组合形态。
