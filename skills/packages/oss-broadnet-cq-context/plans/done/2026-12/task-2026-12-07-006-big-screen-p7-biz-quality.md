# Task · 2026-12-07-006-big-screen-p7-biz-quality

---

## 任务元信息

| 项 | 值 |
| --- | --- |
| 编号 | `task-2026-12-07-006-big-screen-p7-biz-quality` |
| Status | 已完成 |
| 类型 | 编码 |
| 影响范围 | `frontend/public/static/mock-data/big-screen/biz.json`（新增）、`frontend/src/api/big-screen/index.ts`、`frontend/src/pages/big-screen/panels/biz-quality/index.tsx`（新增）、`frontend/src/pages/big-screen/big-screen.css`、`frontend/src/pages/big-screen/index.tsx` |
| Roadmap | 大屏监控（[spec 028](docs/specs/028-big-screen/spec.md)）M1 前端迁移 · 第四批面板实装 |
| 验收标准 | 见下方验收 checklist |
| 前置依赖 | task-2026-12-07-003/004/005（P1/P2/P3/P5 已实装，自包含面板模式与 CSS 基座就绪） |

---

## 目标（Goal）

实装大屏 P7「业务质量数据」面板：六项业务指标卡（3×2 网格，标签 + 数值 + 单位 + 同比涨跌），mock M1，对齐原型 `scr-monitor.js` 的 `bizHtml()`，替换 [index.tsx](frontend/src/pages/big-screen/index.tsx) 中的占位 BsPanel。

---

## 原型口径（已 Read 核实）

- 数据：原型 `scr-data.js` L82-90 `BIZ` 六项（全市口径，`d`=同比）——播放成功率 99.32%（+0.06，good）、卡顿时长占比 1.86%（-0.23，good）、EPG响应成功率 98.91%（+0.11，good）、EPG响应时延 412ms（-36，good）、首次加载时长 1,680ms（+45，**bad**）、视频播放优良率 96.42%（+0.31，good）；`good` 标记该同比方向是否健康
- 渲染：原型 `scr-monitor.js` L133-141 `bizHtml()`——`.bizs` 3 列 grid → `.bizc` 卡片（`.biz-l` 标签 / `.biz-v` 数值 + `<em>` 单位 / `.biz-d` 同比文字，类 `gd`|`bd`），文案前缀「同比 」
- 面板头：原型 `scr-monitor.js` L213 标题「业务质量数据」+ 副题「全市 · 同比」（现占位 BsPanel 已对齐，无需改标题）
- 色值：原型 `scr.css` L208-216；同比色 `gd`=`var(--s-ok)`=#3FE0B0、`bd`=`var(--s-err)`=#FF6B7A（`scr.css` L15-17）；卡片底渐变 `rgba(46,123,255,.12→.04)`、描边 `rgba(64,150,255,.16)`
- 换算惯例：沿用本仓 ×1.2 规则（biz-l 10.5→13px、biz-v 17/20→20/24px weight 600、单位 em 10→12px、biz-d 9.5/13→11/16px、gap 6→7px、radius 4→5px），对齐 P1/P5 已落地写法

---

## 功能列表

- F1：mock 分文件 `biz.json`（6 行 `{ label, value, unit, delta, good }`，响应包装 `{ code, message, data }`；数值取自原型 `scr-data.js` BIZ 字面量）
- F2：`bigScreenApi.bizQuality()` + `BigScreenBizItem` 类型（[api/big-screen/index.ts](frontend/src/api/big-screen/index.ts)）
- F3：面板组件 `panels/biz-quality/index.tsx`（自包含模式对齐 P2/P3：`useRequest` 自取数、上层零状态；3×2 指标卡，value 千分位 `toLocaleString('zh-CN')`，delta 保留正负号前缀「同比 」，good/bd 双色）
- F4：[index.tsx](frontend/src/pages/big-screen/index.tsx) P7 占位 BsPanel 替换为实装面板
- F5：[big-screen.css](frontend/src/pages/big-screen/big-screen.css) 新增 `bs-bizs/bs-bizc/…` 段（对齐原型 `.bizs` 段 ×1.2 换算）

---

## 不做清单

- 不做后端接口与 M2 真实数据接入（统一属 task-001 M2 推进）
- 不做自动轮询（原型无，验收以原型行为为准）
- 不做任何交互（原型 P7 无页签无点击，纯指标卡展示）
- 不抽公共指标卡组件（P1/P5/P7 三张卡结构差异明显：kpi 带图标、fkpi 带红橙分级、biz 带同比，继续按「实现内聚」惯例）
- 不动 P1/P2/P3/P5 及其余占位面板、不动布局坐标与皮肤

---

## 步骤（执行计划）

### 步骤 1：任务卡建立与登记

- **动作**：本卡 + `current-sprint.md` 追加索引
- **输出**：任务卡（待审批）+ 索引行
- **等待用户**：是（硬门槛①）

### 步骤 2：编码实现

- **动作**：F1→F5 顺序落地（被依赖的 mock/API 先行）
- **输出**：mock 下 P7 面板可渲染
- **等待用户**：否

### 步骤 3：质量门槛与自验

- **动作**：`frontend/` 下 `pnpm lint`、`pnpm build`（改动文件零新增红，存量红基线另议；如用户指示免除则按指示执行）；浏览器对照原型自验（如用户指示免除则跳过）
- **输出**：门槛结果记入进度日志
- **等待用户**：否

### 步骤 4：验收与归档

- **动作**：验收 checklist 勾选、spec 028 tasks.md M1 对应项按 003/004/005 同口径回填、引用一致性、移 `done/2026-12/`
- **输出**：任务归档
- **等待用户**：是（硬门槛②）

---

## 验收 checklist

- [x] A1：`/big-screen` P7 面板实装——六项指标卡 3×2 网格，文案与数值对齐原型 BIZ 六项（含「同比 」前缀与正负号），good=绿 #3FE0B0 / bad=红 #FF6B7A（「首次加载时长」+45 为唯一 bad），字号色值 ×1.2 对齐既有 P1/P5 写法（实现口径对照原型逐项核对；浏览器自验经用户指示免除）
- [x] A2：无页签无点击交互；卡片网格占满面板内容区（bs-bizs flex:1 + 3×2 grid，复用 BsPanel 既有内容区布局）
- [x] A3：mock 响应包装 `{ code, message, data }`；加载失败面板内提示、不整页崩溃（BsPanel children 优先、error 时回退 hint，与 P2/P3/P5 同模式）
- [x] A4：质量门槛——用户拍板免除（照 005 口径「不用 lint build」，仅浏览器目视验收），改动文件静态核对无新增红；存量红基线照 004 卡记录另议
- [x] A5：文档回填完成：spec 028 tasks.md M1 对应项注记更新（P1/P2/P3/P5/P7 已实装）、current-sprint 索引移除，无死链

---

## 审批记录（硬门槛）

| 门槛 | 状态 | 日期 | 批准人 |
| --- | --- | --- | --- |
| ① 需求审批 | 已批准 | 2026-12-07 | 用户 |
| ② 实现验收 | 已通过 | 2026-12-07 | 用户（归档指令视同验收） |

---

## 进度日志（按需追加）

### 2026-12-07

> - 阶段一完成：已 Read 原型（scr-data.js L82-90 / scr-monitor.js L133-141+L213 / scr.css L208-216）、既有 P1/P3/P5 面板与 CSS 基座、api/big-screen 封装、task-005 批次卡惯例；产出本卡并登记 current-sprint，待硬门槛①
> - 硬门槛①通过：用户批准本卡；同时拍板步骤 3 质量门槛**免除**（照 005 卡结尾「不用 lint build」口径，仅浏览器目视验收），A4 将按免除记录
> - 编码完成（F1–F5）：`biz.json`（六项，value 数字千分位渲染、delta 字符串保留正负号、good 布尔）、`bigScreenApi.bizQuality()` + `BigScreenBizItem`、`panels/biz-quality/index.tsx`（自包含取数、3×2 网格、「同比 」前缀、gd/bd 双色）、`big-screen.css` 新增 bs-bizs 段（原型 .bizs 段 ×1.2 换算）、`index.tsx` P7 占位换 `<BizQualityPanel />` + 头注释同步为 P1/P2/P3/P5/P7 已实装
> - 质量门槛：按用户拍板免除（照 005 口径），不跑 lint/build、浏览器自验由用户目视完成；待用户验收（硬门槛②）
> - 归档（2026-12-07）：用户下达归档指令（硬门槛②通过，与 005 卡同批）；checklist A1–A5 勾选、spec 028 tasks.md M1 注记更新、current-sprint 索引移除，移 `done/2026-12/`

---

## 引用一致性（归档前必走）

完成时**先**同步更新所有引用，**再**移动文件到 `done/<YYYY-MM>/`：

- [x] `oss-broadnet-cq-context/plans/current-sprint.md` —— 移除该任务索引行
- [x] `oss-broadnet-cq-context/plans/roadmap.md` —— 无需更新（当前条目为 spec 001，与本卡无关）

> 禁止：未完成引用更新前移动文件。

---

## 关联

> - 相关 task：task-2026-12-07-001（主卡）、task-2026-12-07-003/004/005（前三批面板）
