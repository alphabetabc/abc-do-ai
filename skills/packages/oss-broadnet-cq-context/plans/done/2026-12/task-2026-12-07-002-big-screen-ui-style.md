# Task · 2026-12-07-002-big-screen-ui-style

---

## 任务元信息

| 项 | 值 |
| --- | --- |
| 编号 | `task-2026-12-07-002-big-screen-ui-style` |
| Status | 已完成（阶段收口：方案拍板与骨架视觉部分；剩余实装项并入 001 M2/M3，见进度日志末条） |
| 类型 | 编码 |
| 影响范围 | `frontend/src/components/large-screen/**`（新增，自参考仓移植）；`frontend/src/pages/big-screen/**`（001 已规划，本卡定其视觉层）；`frontend/public/static/images/big-screen/**`（背景图，2026-12-07 已引入） |
| Roadmap | 大屏监控（[spec 028](docs/specs/028-big-screen/spec.md)），随 [task-2026-12-07-001](../../task-2026-12-07-001-big-screen.md) 的 M1 执行 |
| 验收标准 | 视觉对照基准截图通过；`frontend/` 下 `pnpm lint`、`pnpm build` 通过；新增依赖仅限 ECharts 系（echarts / echarts-for-react / ahooks） |
| 前置依赖 | task-2026-12-07-001-big-screen（硬门槛①） |

---

## 目标（Goal）

028 大屏页的视觉与通用交互组件借用 `oss-mtc-transition-ln`（工作区第二根）大屏既有实现：统一观感、复用成熟组件、少造轮子。图表方案按用户拍板（2026-12-07）引入 **ECharts**，替代 spec 028 原文的「沿用 SVG、不新增图表库」（spec 回填延后，见变更记录）；页面形态仍守 spec 决策（Shell 内多页签）。

---

## 背景与动机

- spec 028 原型 `scr.css` 与参考项目大屏同为「深蓝底 + 青色辉光」风格，色板几乎一致，借用无违和。
- 参考项目已有成熟的 1920×1080 缩放容器、加载/空态/错误态、轮询、时钟组件，均为自包含实现。
- 用户指示（2026-12-07）：spec 不回填，视觉方案以本卡承载，待审批。

---

## 技术方案（待拍板）

### 直接移植清单（均已 Read 核实存在、无 ECharts 依赖）

| 来源（`oss-mtc-transition-ln:frontend/src/components/large-screen/…`） | 用途 |
| --- | --- |
| `scaler-container/`（index / context / overlay-context / utils） | 1920×1080 等比缩放容器，纯 DOM（ResizeObserver + transform） |
| `data-status/` | 加载 / 空态 / 错误三态（spec 028 §6 要求） |
| `use-polling/` | 自动轮询（spec 028 §4.3 可选增强） |
| `time-display/` | 顶部时钟 |
| `pages/visual/big-screen/components/background/` | 整屏底图 + 电流动画贴图（资产 `public/static/images/background-1.png`、`background-animate-1.png`，已拷入本仓 `frontend/public/static/images/big-screen/`） |

### 适配项

- 全屏 CSS 钩子：参考项目隐藏 `.app-shell-*`，本仓 fedx 框架壳为 `layout-*`（`packages/framework-frontend/src/layouts/MainLayout.tsx`）；若走全屏，优先用 ScalerContainer 自带 `enableFullScreen` portal 模式，不改壳 CSS。
- 移植组件的文案/样式接入本仓 i18n（`frontend/src/i18n/`），实施时逐组件核对。
- 两仓均为 antd 6.x + React 19 + Vite 8，无版本冲突。

### 图表方案（ECharts，用户拍板）

- 新增依赖：`echarts@^6.1.0` + `echarts-for-react@^3.0.6`（版本对齐参考仓 package.json，已核实）；移植组件若用到 `ahooks` 随需引入。
- 面板落位：P2/P3 排行条、P5 故障构成、P8 CDN 折线/面积、P9 TOP10 用 ECharts 渲染（原型 SVG 手绘图表全部替换）；封装深色主题基础包装供九面板共用。
- 重庆地图（P4）：ECharts `registerMap` + 重庆 GeoJSON，复用原型 `scr-map.js` 的阿里云 DataV 抽稀数据；参考仓 `ec-map` 的 geo 写法/贴图可借鉴，但组件本体耦合参考仓 `@/utils/appBase`、`usePersistActions`、ahooks，不整体搬。

### 不搬清单

- `@ant-design/plots`（用户仅拍板 ECharts，plots 不引入）。
- `ec-map` 组件本体（耦合参考仓 `@/utils/appBase` / `usePersistActions` / ahooks，仅借鉴其 registerMap/geo 写法与贴图）。
- 参考项目 Header 四宫格菜单导航 + `?menu=` 多屏路由形态（028 是单页九面板）。
- 沉浸式独立路由形态。

### 方案对比（审批时二选一）

| | 方案 A · 皮肤借用（推荐） | 方案 B · 沉浸式增强 |
| --- | --- | --- |
| 布局 | Shell 页签内按原型 `scr.css` 三列网格 + 滚动 | 在 A 基础上引入 ScalerContainer（1920×1080 基准，页签内 contain 缩放）+ `enableFullScreen` 全屏按钮 |
| spec 影响 | 无，不动 spec 028 任何决策 | 页面形态决策不变，但 §4.3 视觉基准/§7 风险条款后续需回填（本次按用户指示不动 docs/） |
| 观感 | 接近原型 s0/s7 | 最接近参考项目 |
| 验收基准 | 原型 `shots/s0-screen.png`、`s7-1920.png` | 同左，另加参考项目截图 |
| 代价 | 最小 | 页签区非 16:9 时有留白；多一层缩放复杂度 |

---

## 步骤（执行计划）

### 步骤 1：方案拍板（本卡审批，硬门槛①）

- **动作**：用户对方案 A/B、资产引入、（若 B）留白表现拍板
- **输出**：本卡 Status → 已批准，结论记入开放问题
- **等待用户**：是

### 步骤 2：移植共享组件

- **动作**：安装 echarts / echarts-for-react；拷贝「直接移植清单」组件至 `frontend/src/components/large-screen/**`，按本仓规范改名、接 i18n；封装深色主题 ECharts 基础包装（九面板共用）
- **输出**：组件 + 图表包装可用，`pnpm lint`、`pnpm build` 通过
- **等待用户**：否

### 步骤 3：大屏页视觉实现

- **动作**：随 001 步骤 2（M1）实现九面板时，按拍板方案套皮肤 / 缩放
- **输出**：本地 mock 下整屏可运行且视觉达标
- **等待用户**：否

### 步骤 4：验收与归档

- **动作**：对照基准截图验收；001 卡进度日志回填本卡结论；更新索引后归档
- **输出**：任务归档 `done/2026-12/`
- **等待用户**：是（硬门槛②，与 001 合并验收）

---

## 不做清单

- 不改 `docs/specs/028-big-screen/*`（用户明确本次不回填）
- 不引入 `@ant-design/plots`；除 echarts / echarts-for-react / ahooks 外不新增其他运行时依赖
- 不搬参考项目菜单导航 / `?menu=` 路由形态
- 不动 fedx 框架壳 `packages/framework-frontend`（AGENTS.md Do-Not）

---

## 开放问题

| # | 问题 | 负责人 | 状态 | 结论 |
| - | ---- | ------ | ---- | ---- |
| 1 | 方案 A / B 二选一 | 用户 | 已解决 | 2026-12-07 用户拍板方案 B：引入 ScalerContainer，按 1920×1080 设计稿绘制 + scaleFull 等比缩放适配 Shell 内容区；全屏按钮待后续 |
| 2 | 背景素材引入 | 用户 | 已解决 | 2026-12-07 按用户要求引入两张 PNG（底图 1.7MB + 流光贴图 12KB）至 `frontend/public/static/images/big-screen/`；字体不涉及——参考仓大屏 CSS 无 font 引用（此前「YouSheBiaoTiHei/思源黑体」表述有误，已纠正） |
| 3 | （若选 B）页签区非 16:9 时留白是否接受 | 用户 | 已解决 | 2026-12-07 采用参考仓 `visual/big-screen/index.tsx#L68-71` 方案：平时 mode=none 原生 1920×1080 渲染（Shell 内容区滚动，无 letterbox 留白），全屏时 enableFullScreen portal 到 body + scaleFull 铺满 + 深色底兜底；全屏按钮移植参考仓 FullscreenButton（左缘悬浮 hover 展开） |

---

## 验收 checklist

- [ ] A1：移植组件后 `frontend/` 下 `pnpm lint`、`pnpm build` 通过
- [ ] A2：大屏视觉对照基准截图通过（A → 原型 `shots/s0-screen.png`、`s7-1920.png`；B → 另加参考项目截图）
- [ ] A3：`frontend/package.json` 新增依赖仅限 `echarts@^6.1.0`、`echarts-for-react@^3.0.6`（及确需的 `ahooks`），无 `@ant-design/plots`
- [ ] A4：docs/design 回写：N/A（本次不动 docs/，方案以本卡承载）
- [ ] A5：task-001 卡进度日志已追加本卡结论

---

## 审批记录（硬门槛）

| 门槛 | 状态 | 日期 | 批准人 |
| --- | --- | --- | --- |
| ① 需求审批 | 已批准 | 2026-12-07 | 用户（方案 B / 素材 / 全屏方案 / ECharts 均逐项拍板，见开放问题与进度日志） |
| ② 实现验收 | 待验收 | — | — |

---

## 进度日志（按需追加）

### 2026-12-07

> - 建卡：用户确认 028 大屏视觉参考 `oss-mtc-transition-ln` 大屏样式；spec 不回填，方案以本卡承载
> - 已核实：两仓同为 React 19 + antd 6 + Vite 8；scaler-container / data-status / use-polling / time-display 均无 ECharts 依赖；fedx 壳类名为 `layout-*`（与参考仓 `app-shell-*` 不同）；spec 028 目录号为 `028-big-screen`（001 卡 Roadmap 链接指向 `002-big-screen` 为死链，待用户决定是否顺手修）
> - 补：用户拍板图表方案改用 ECharts；已核实参考仓版本 echarts ^6.1.0 / echarts-for-react ^3.0.6，ec-map 耦合点（appBase / usePersistActions / ahooks）不整体搬
> - 补：背景素材与 Background 组件随骨架先行落地（用户要求）：`frontend/src/pages/big-screen/components/background.{tsx,css}` + 两张 PNG；电流贴图坐标按参考仓 1920×1080 硬编码，Shell 内有偏移，布局定稿后校准
> - 补：echarts ^6.1.0 / echarts-for-react ^3.0.6 已写入 frontend/package.json（版本对齐参考仓）；pnpm install 未跑（用户指示暂缓执行类操作），面板开发前需安装
> - 补：用户反馈容器尺寸不对 → 拍板方案 B；移植 scaler-container 4 文件（index/utils/context/overlay-context，自参考仓原样拷贝，纯 React 无第三方依赖）至 `frontend/src/pages/big-screen/components/scaler-container/`；big-screen.css 重写为 1920×1080 固定坐标系（header 76 / 主区 700 / 底部 248），index.tsx 以 mode=scaleFull 包裹并兜底深色背景；流光贴图坐标随设计稿坐标系生效
> - 补：用户拍板全屏方案对齐参考仓 `visual/big-screen/index.tsx#L68-71`——平时 mode=none 原生渲染 + 全屏 scaleFull；全屏走 ScalerContainer `enableFullScreen` portal（fixed 铺满 z-9999，盖住壳 `layout-*`，不改壳 CSS，比参考仓 body class 方案干净）
> - 补：按用户指示直接复制参考仓 Header 的全屏按钮逻辑——移植 `fullscreen-button` 组件至 `frontend/src/pages/big-screen/components/fullscreen-button/`（hover 左缘悬浮条 + full-screen-show/hidden.svg 两张 SVG 已拷入本仓 `public/static/images/big-screen/`；参考仓 `resolvePublicAssetUrl` 依赖去除，改本仓静态路径）；替换掉此前自制的标题条按钮（.bs-fs-btn CSS 已删）
> - 阶段收口并归档（用户指示「先到这，移动到 done」）：本卡已批准并完成的部分=方案 B 落地（ScalerContainer + 绝对定位布局 + 背景素材 + 全屏 portal/按钮）+ ECharts 依赖登记；**剩余项并入 001 卡 M2/M3 跟踪**：① `pnpm install`（echarts 已登记未安装）② 移植 data-status / use-polling / time-display 组件（步骤 2 未开工）③ ECharts 深色主题包装与九面板填充实装 ④ lint/build 与基准截图验收（硬门槛②）

---

## 变更记录（提案修订，尚未过门槛①）

| 日期 | 变更 | 原因 | 是否重新过硬门槛① |
| --- | --- | --- | --- |
| 2026-12-07 | 图表方案由「沿用原型 SVG、不新增图表库」改为「引入 ECharts」 | 用户 review 指示（我们要用 echarts） | 否（本卡尚未批准，属提案修订；spec 028 对应表述回填延后至用户点头） |

---

## 引用一致性（归档前必走）

- [ ] `current-sprint.md` —— 移除该任务索引行
- [ ] `roadmap.md` —— 按需更新进度

---

## 关联

> - 相关 task：task-2026-12-07-001-big-screen（本卡随其 M1 执行，验收合并硬门槛②）
