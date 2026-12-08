# Task · 2026-12-08-001-big-screen-p9-view-rank

---

## 任务元信息

| 项 | 值 |
| --- | --- |
| 编号 | `task-2026-12-08-001-big-screen-p9-view-rank` |
| Status | 已完成 |
| 类型 | 编码 |
| 影响范围 | `frontend/public/static/mock-data/big-screen/tv.json`（新增）、`frontend/src/api/big-screen/index.ts`、`frontend/src/pages/big-screen/panels/view-rank/index.tsx`（新增）、`frontend/src/pages/big-screen/big-screen.css`、`frontend/src/pages/big-screen/index.tsx`、`docs/specs/028-big-screen/tasks.md`（docs/ 有限度回填） |
| Roadmap | 大屏监控（[spec 028](docs/specs/028-big-screen/spec.md)）M1 前端迁移 · 第六批面板实装 |
| 验收标准 | 见下方验收 checklist |
| 前置依赖 | task-2026-12-07-006（自包含面板模式已稳定，已完成）；task-2026-12-07-007 代码已落地（与本卡无耦合） |

---

## 目标（Goal）

实装大屏 P9「收视排行 TOP10」面板：按收视用户数的 10 行节目排行列表（前三金/银/铜徽标、节目名+频道、类型色块、收视用户数万户、收视份额%），对齐原型 `scr-monitor.js` 的 `tvHtml()`，替换 [index.tsx](frontend/src/pages/big-screen/index.tsx) 中的占位 BsPanel。

---

## 原型口径（已 Read 核实）

- 数据：`scr-data.js` L95-107 `TOPTV`——10 行 `{ nm 节目名, ch 频道, tp 类型, u 收视用户数(万户·1位小数), s 收视份额%(1位小数) }`，已按 u 降序（128.4 → 42.6）
- 渲染：`scr-monitor.js` L167-177 `tvHtml()`——每行 = 排名徽标（i<3 加 `.r1/.r2/.r3` 金/银/铜）+ `.tv-nm`（节目名 b + 频道 i）+ `.tv-tp` 类型色块 + `.tv-u`（值 + em「万户」）+ `.tv-s` 份额%；容器 `.tvs-w > .tvs` 纵向列表
- 面板：`scr-monitor.js` L218-219 `s-tv`——标题「收视排行 TOP10」+ 副题「按收视用户数」，body scroll
- 样式：`scr.css` L119-122 `.rkn/.r1/.r2/.r3`（P2/P3 已移植为 `bs-rkn`，直接复用）；L234-244 `.tvs/.tvrow/.tv-nm/.tv-tp/.tv-u/.tv-s`（行高 18.4px、字号 11.5px、hover rgba(56,214,255,.06)、类型块 rgba(46,123,255,.14) 圆角 2px、u 列 #D8E8FF、s 列 var(--s-cyan)）

---

## 功能列表

- F1：mock 分文件 `tv.json`（10 行 `{ name, channel, type, users, share }`，响应包装 `{ code, message, data }`；数值取原型 `scr-data.js` TOPTV 字面量）
- F2：`bigScreenApi.viewRank()` + `BigScreenViewRankRow` 类型（[api/big-screen/index.ts](frontend/src/api/big-screen/index.ts)）
- F3：面板组件 `panels/view-rank/index.tsx`（自包含模式对齐 P2/P3/P7/P8：自取数、上层零状态；列表按 users 降序渲染；前三名复用既有 `bs-rkn--r1/2/3` 徽标；新增 `bs-tv-*` 行样式段）
- F4：[index.tsx](frontend/src/pages/big-screen/index.tsx) P9 占位 BsPanel 替换为 `<ViewRankPanel />`，头部注释的面板清单同步更新
- F5：`big-screen.css` 新增 P9 列表样式段（`bs-tv-*` 类，色值/尺寸对齐原型 scr.css `.tvs` 段）
- F6：docs/ 有限度回填（用户指令 2026-12-08）——[tasks.md](docs/specs/028-big-screen/tasks.md) M1 面板实装状态行同步（P9 落地）；docs/ 属公司文档树，仅随代码同步做状态行级回填，不改写其正文其他内容（对齐 env/AGENTS.md 文档权威约定）

---

## 不做清单

- 不做后端接口与 M2 真实数据接入（统一属 task-001 M2 推进）
- 不用 ECharts（列表类面板，DOM 列表直接移植，同 P2/P3 惯例）
- 不做行点击跳转/详情弹层（原型 tvHtml 无此交互；spec §4.3 仅群障行有行内详情且属 P6）
- 不做自动轮播/滚动动画（原型为静态列表 + body scroll）
- 不抽公共排行列表组件（P9 列结构 nm/ch/tp/u/s 为首见，按「三次相似再抽象」惯例内聚）
- 不动 P1/P2/P3/P5/P7/P8 已实装面板、不动 P4/P6 占位面板、不动布局坐标与皮肤

---

## 步骤（执行计划）

### 步骤 1：任务卡建立与登记

- **动作**：本卡 + `current-sprint.md` 追加索引
- **输出**：任务卡（待审批）+ 索引行
- **等待用户**：是（硬门槛①）

### 步骤 2：编码实现

- **动作**：F1→F6 顺序落地（被依赖的 mock/API 先行，docs/ 回填在代码落地后）
- **输出**：mock 下 P9 面板可渲染；spec 028 tasks.md M1 状态行已同步
- **等待用户**：否

### 步骤 3：质量门槛与自验

- **动作**：照 005/006/007 用户拍板口径——免除 lint/build 与浏览器自验；仅做改动文件自查（TS 类型、既有模式一致性、色值与原型逐项对齐）
- **输出**：自查结果记入进度日志
- **等待用户**：否

### 步骤 4：验收与归档

- **动作**：验收 checklist 勾选、核对 spec 028 tasks.md M1 状态行与实际一致（步骤 2 已回填）、引用一致性、移 `done/2026-12/`
- **输出**：任务归档
- **等待用户**：是（硬门槛②）

---

## 验收 checklist

- [x] A1：`/big-screen` P9 面板实装——10 行节目排行（按收视用户数降序）：前三名金/银/铜徽标、节目名（溢出省略）+ 频道灰字、类型色块（新闻/剧集/生活/体育/少儿/资讯/民生）、收视用户数「128.4万户」格式（1 位小数）、收视份额「6.8%」格式（1 位小数）、行 hover 高亮，视觉对齐原型 `tvHtml()` 与 scr.css `.tvs` 段（代码级核对；浏览器自验按 A5 口径免除）
- [x] A2：标题条 = 「收视排行 TOP10」+「按收视用户数」
- [x] A3：mock 响应包装 `{ code, message, data }`；加载失败面板内提示、不整页崩溃；空数据空态展示
- [x] A4：docs/ 有限度回填完成：[spec 028 tasks.md](docs/specs/028-big-screen/tasks.md) M1 面板实装状态行同步（P9 落地、其余面板状态与实际一致）、current-sprint 状态更新，无死链；docs/ 正文其他内容未被改写
- [x] A5：质量门槛照 005/006/007 口径免除 lint/build 与浏览器自验（用户拍板 2026-12-08），改动文件自查通过

---

## 审批记录（硬门槛）

| 门槛 | 状态 | 日期 | 批准人 |
| --- | --- | --- | --- |
| ① 需求审批 | 已批准 | 2026-12-08 | 用户 |
| ② 实现验收 | 已批准 | 2026-12-08 | 用户 |

---

## 进度日志（按需追加）

### 2026-12-08

> - 阶段一完成：已 Read 原型（scr-data.js L95-107 TOPTV / scr-monitor.js L167-177 tvHtml() 与 L218-219 面板头 / scr.css L119-122 + L234-244）、既有 P3/P7 自包含面板、BsPanel（headerExtra 插槽）、api/big-screen 封装、mock 分文件包装、big-screen.css `bs-panel--tv` 坐标（486×277 @ 1420,768）、spec 028 tasks.md M1、任务卡模板与 007 卡式样；产出本卡并登记 current-sprint
> - 用户确认（AskUserQuestion 2026-12-08）：① 范围 = 大屏 P9「收视排行 TOP10」面板；② 质量门槛照 005/006/007 口径延续免除 lint/build 与浏览器自验
> - 用户指令补充（2026-12-08）：任务卡须体现 docs/（`e:\...\oss-broadnet-cq\docs`）的**有限度回填**——新增 F6（spec 028 tasks.md M1 状态行同步，不改写 docs 正文其他内容），影响范围 / 步骤 2 / A4 同步更新

### 2026-12-08（阶段二）

> - 硬门槛①用户批准（「批准 开始编码」），Status → 进行中
> - F1 落地：[tv.json](frontend/public/static/mock-data/big-screen/tv.json)——10 行 TOPTV 字面量（逐行复核原型 scr-data.js L96-107），响应包装 `{ code, message, data }`
> - F2 落地：[api/big-screen/index.ts](frontend/src/api/big-screen/index.ts)——`BigScreenViewRankRow`（name/channel/type/users/share）+ `viewRank()` 方法
> - F3 落地：[panels/view-rank/index.tsx](frontend/src/pages/big-screen/panels/view-rank/index.tsx)——自包含面板（自取数、上层零状态），按 users 降序，前三名复用 `bs-rkn--r1/2/3` 徽标，error/空数据走 BsPanel hint（A3）
> - F4 落地：[index.tsx](frontend/src/pages/big-screen/index.tsx)——P9 占位 BsPanel 替换为 `<ViewRankPanel />`，头部注释面板清单同步（P1/P2/P3/P5/P7/P8/P9 已实装，P4/P6 占位）
> - F5 落地：[big-screen.css](frontend/src/pages/big-screen/big-screen.css#L598-L692)——`bs-tv-*` 样式段（行高 18.4px/字号 11.5px/hover/类型块/万户/份额，原值移植对齐原型 P2/P3 同款未缩放惯例；dim→#8aa6ce、cyan→#38d6ff 对齐既有移植值）
> - F6 落地：docs 有限度回填——[spec 028 tasks.md](docs/specs/028-big-screen/tasks.md#L18-L21) L18（P9 已实装 2026-12-08）、L20-21（tv.json 加入 mock 分文件清单、viewRank 加入 api 清单）状态行同步，正文其他内容未动
> - 质量门槛：照免除口径，改动文件自查通过（grep 复核 bs-tv*/ViewRankPanel/viewRank 全量引用无残留冲突、类名无重复定义、导入路径与 comm-rank 同构）
> - 验收 checklist A1–A5 已勾选（A1 为代码级核对，浏览器自验按 A5 口径免除）；待硬门槛②（用户验收）后归档
> - 验收反馈调整（2026-12-08）：用户反馈行间距太小——`.bs-tvrow` 行高 18.4px→21px、字号 11.5px→12px（面板内容区 10 行 × 21px = 210px < 约 234px 可用高度，无滚动；与 P2/P3 `bs-rrow` 行距一致），CSS 段注释同步标注调整原因
> - 验收反馈二次调整（2026-12-08）：用户反馈「再大一点」——行高 21px→23px（10×23=230px ≤ 约 234px 可用，无滚动），注释同步更新

### 2026-12-08 · 验收归档

> - 用户「归档」指令验收（硬门槛②，照 005/006/007 口径浏览器自验免除）：验收 checklist A1–A5 全过；两轮行距反馈调整（18.4→21→23px）均已落地并回填本卡
> - 引用一致性：current-sprint 索引行更新为 done/2026-12/（沿用 003–007 先例保留已完成行）；roadmap 无面板批次粒度，无需更新；backlog 未登记 N/A
> - 任务卡移入 `plans/done/2026-12/`，Status → 已完成

---

## 引用一致性（归档前必走）

完成时**先**同步更新所有引用，**再**移动文件到 `done/<YYYY-MM>/`：

- [x] `oss-broadnet-cq-context/plans/current-sprint.md` —— 索引行更新为 done/2026-12/（沿用 003–007 先例保留已完成行）
- [x] `backlog.md` —— 未登记，N/A
- [x] `oss-broadnet-cq-context/plans/roadmap.md` —— 无面板批次粒度，无需更新

---

## 关联

> - 相关 task：task-2026-12-07-001（大屏迁入总卡）、task-2026-12-07-004/005/006/007（P2/P3/P7/P8 同模式批次）
