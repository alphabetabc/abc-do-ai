# Task · 2026-12-07-001-big-screen

---

## 任务元信息

| 项 | 值 |
| --- | --- |
| 编号 | `task-2026-12-07-001-big-screen` |
| Status | 已完成 |
| 类型 | 编码 |
| 影响范围 | `frontend/src/pages/big-screen/**`、`frontend/src/api/bigScreen.ts`、`frontend/src/App.tsx`（businessRoutes）、`i18n/locales/*`、`backend/app/routers/big_screen.py`、`backend/app/services/big_screen_service.py`、`backend/alembic/versions/{dm,postgresql}/product0003_big_screen_menu.py` |
| Roadmap | 大屏监控（[spec 028](docs/specs/028-big-screen/spec.md)） |
| 验收标准 | acceptance-tests.md 全部勾选（含 mock M1 基线；dpdb 真实数据项以映射确认为前提） |
| 前置依赖 | dpdb 表映射确认（M2 前置；M1 不依赖） |

---

## 目标（Goal）

将 `pm-inputs/iptv-ops-platform` 原型中的大屏模块迁为产品页面 `/big-screen`（Shell 内多页签），数据经 dpdb 只读聚合接口提供。

---

## 用户故事

- As an 运营值班人员, I want 一屏看到全市 IPTV 规模/分布/故障/质量/CDN/收视态势, So that 无需进多个子模块即可掌握全局并快速定位异常区县。

---

## 功能列表

- F1：`/big-screen` 一级菜单页，P1–P9 九面板（spec §4.2）
- F2：`GET /api/v1/big-screen/overview` 聚合接口（dpdb 只读）
- F3：菜单种子 product0003（幂等，授 admin）
- F4：手动刷新 + dpdb 不可达降级

---

## 不做清单

- 不迁原型中告警管理、资源管理、性能、报表等其他模块（归属其他 spec/负责人）
- 不做群障 → 故障看板跳转（告警模块未迁入，spec §7 边界）
- 不新增产品自有表、不做实体迁移（仅菜单种子）
- 图表依赖仅限 echarts / echarts-for-react / ahooks（2026-12-07 用户拍板改用 ECharts，原「不引入 ECharts、沿用原型 SVG」条款废止；见 task-2026-12-07-002 变更记录）
- 不做自动轮询（可选增强，验收以原型行为为准）

---

## 步骤（执行计划）

### 步骤 1：阶段一产出（spec 五件套 + 登记）

- **动作**：写 spec/plan/tasks/data-model-extensions/acceptance-tests，登记 index / routes / api README
- **输出**：`docs/specs/002-big-screen/*`、三处登记表、本任务卡
- **等待用户**：是（硬门槛①）

### 步骤 2：M1 前端迁移

- **动作**：按 tasks.md M1 清单实现面板组件 + mock
- **输出**：本地 mock 下整屏可运行
- **等待用户**：否

### 步骤 3：M2 数据接入

- **动作**：dpdb 映射确认 → router/service/种子 → 前端切真实接口
- **输出**：真实数据渲染 + 空态/降级
- **等待用户**：否（映射确认需等待资源管理负责人）

### 步骤 4：验收与归档

- **动作**：acceptance-tests 勾选、质量门槛命令、引用一致性、文档回填
- **输出**：任务归档 `done/2026-12/`
- **等待用户**：是（硬门槛②）

---

## 前置 / 必读

- [x] 已读：pm-inputs 原型（scr-boot/scr-monitor/scr-map/scr-data/scr.css）
- [x] 已读：`backend/app/datasources.py`（dpdb 已注册只读）
- [ ] 已读（步骤 2 前）：`backend/app/routers/quality.py`、`alembic/versions/dm/product0002_quality_menus.py`
- [ ] 依赖已就绪：dpdb 表映射（步骤 3 前）

---

## 开放问题

| # | 问题 | 负责人 | 状态 | 结论 |
| - | ---- | ------ | ---- | ---- |
| 1 | dpdb 各面板数据对应的表/视图与字段 | 资源管理（冯海超） | 开放 | 待确认后回填 spec §3 / data-model-extensions §3 |
| 2 | 大屏「实时」面板在原型中是否有自动轮询 | 金博 | 开放 | 验收阶段对照原型确认 |

---

## 验收 checklist

- [x] A1：`acceptance-tests.md` —— M1 mock 基线项已随各面板卡（003–009 / P6-002）交付与浏览器验收覆盖；dpdb 真实数据项移交 [task-2026-12-08-004-big-screen-m2-dpdb-integration](./task-2026-12-08-004-big-screen-m2-dpdb-integration.md)，本卡不再承载
- [x] A2：接口无 spec §3 之外字段；未虚构 dpdb 表名 —— M2 接口未实施（随 A1 移交 004 卡），M1 范围内仅 mock 数据无接口字段变更
- [x] A3：影响架构/硬约束的决策已回写 `docs/design/`（routes / api 登记完成，见进度日志）
- [x] A4：质量门槛命令 —— 各改动卡按零新增红口径执行（005–009 / P6-002 / P4-003 卡一致；全仓存量红基线另议）

---

## 审批记录（硬门槛）

| 门槛 | 状态 | 日期 | 批准人 |
| --- | --- | --- | --- |
| ① 需求审批 | 已批准（范围：M1 框架骨架先行，九面板占位；面板内容与视觉待 PM 确认模样后继续） | 2026-12-07 | 用户 |
| ② 实现验收 | 待验收 | — | — |

---

## 进度日志（按需追加）

### 2026-12-07

> - 阶段一完成：002 spec 五件套 + index/routes/api 登记 + 任务卡建立
> - 决策：Shell 内多页签 / dpdb 只读 / React 迁移（用户确认）
> - 变更（提案修订，未批准）：图表方案由「沿用 SVG」改为「引入 ECharts」（用户拍板）；spec 028「不新增图表库」表述的回填延后，视觉与组件方案见 task-2026-12-07-002
> - M1 骨架完成（用户指示框架先行、面板占位）：新增 `frontend/src/pages/big-screen/{index.tsx,big-screen.css,routes.tsx}`，路由接入 App.tsx，首页「大屏监控」快捷卡挂 menuPath `/big-screen`，routes-business.md 状态更新；lint/build 质量门槛按用户指示暂缓（用户自行 review 后补跑）
> - M1 骨架补：背景素材接入（用户确认引入）——拷贝参考仓 background-1.png / background-animate-1.png 至 `frontend/public/static/images/big-screen/`，新增 `components/background.{tsx,css}`（整屏底图 + 电流动画，移植自 oss-mtc-transition-ln）
> - M1 骨架补：用户反馈容器尺寸不对，拍板方案 B——移植 scaler-container（1920×1080 等比缩放），big-screen.css 改按设计稿固定坐标系绘制，骨架页面形态由「Shell 内流式布局」改为「设计稿等比缩放」
> - M1 骨架补：用户要求摆放位置严格照 demo——按原型 scr-monitor.js 精确重排：左列 P1/P2/P3、中列 P4、右列 P5/P6、下区三模块（与上区同宽三列）P7/P8/P9；标题文案改「IPTV 网络运营监控大屏」绝对居中、时钟右置带实时呼吸点；配色/描边/卡片渐变取 scr.css 色值（×1.2 换算）
> - M1 骨架补：用户拍板面板改绝对定位——放弃 grid/flex 流式布局，九面板与标题条均按 1920×1080 设计稿坐标绝对定位（坐标见 big-screen.css 注释：上区 467/915/486 三列 + 下区同宽三列），面板标题条高 28px、内容区占满剩余
> - M1 骨架补：全屏方案对齐参考仓——平时 mode=none 原生 1920×1080 渲染（Shell 内容区滚动），全屏走 ScalerContainer enableFullScreen portal（fixed 铺满盖住壳 layout-*）+ scaleFull；全屏按钮移植参考仓 fullscreen-button（左缘悬浮 hover 展开，SVG 素材已拷本仓）；面板坐标微调（上排 top=80 对齐、下区上移 20px）
> - 归档：伴随卡 task-2026-12-07-002-big-screen-ui-style 阶段收口移至 `done/2026-12/`（方案 B/全屏/ECharts 登记已完成）；其剩余项并入本卡后续里程碑跟踪：① pnpm install（echarts 已登记未装）② data-status / use-polling / time-display 移植 ③ ECharts 深色主题包装与九面板填充实装（M2/M3）④ lint/build + 基准截图验收（硬门槛②）

### 2026-12-08

> - 九面板全部实装完毕（P1–P9 分卡 2026-12-07-003 ～ 2026-12-08-003 各自验收交付）
> - 用户拍板「前端开发基本完成」，本卡收口归档；剩余事项分流单独立项记录：① M2 dpdb 真实数据接入与联调 → [task-2026-12-08-004-big-screen-m2-dpdb-integration](./task-2026-12-08-004-big-screen-m2-dpdb-integration.md)（dpdb 表映射确认后启动）；② P6「看板 ›」调用外部故障看板能力 → [task-2026-12-08-005-big-screen-fault-board-call](./task-2026-12-08-005-big-screen-fault-board-call.md)（调用方式届时再定）；③ P6 详情弹窗字段集 PM 确认后启用（随 005 卡）
> - 硬门槛②：以用户归档指令验收（对齐 003–009 先例）；Status → 已完成，移至 done/2026-12/
