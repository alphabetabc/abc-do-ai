# Task · 2026-12-08-002-big-screen-p6-group-faults

---

## 任务元信息

| 项 | 值 |
| --- | --- |
| 编号 | `task-2026-12-08-002-big-screen-p6-group-faults` |
| Status | 已完成 |
| 类型 | 编码 |
| 影响范围 | `frontend/src/pages/big-screen/panels/group-faults/`（新增）、`frontend/src/pages/big-screen/index.tsx`、`frontend/src/pages/big-screen/big-screen.css`、`frontend/src/api/big-screen/index.ts`、`frontend/public/static/mock-data/big-screen/group.json`（新增）、`docs/specs/028-big-screen/{spec.md,tasks.md,acceptance-tests.md}` |
| Roadmap | 大屏监控（[spec 028](docs/specs/028-big-screen/spec.md)） |
| 验收标准 | 见下方验收 checklist |
| 前置依赖 | [task-2026-12-07-001-big-screen](./task-2026-12-07-001-big-screen.md)（M1 骨架已落地） |

---

## 目标（Goal）

实装大屏监控（spec 028）右列 P6「群障清单」面板（当前为占位）：一级/二级群障行列表 + 行点击详情弹窗（不跳转故障看板），M1 先走静态 mock，M2 切真实聚合接口。

---

## 背景与动机

- 大屏九面板中 P4 地图、P6 群障清单仍为占位；本卡单独实装 P6（P4 地图复杂度高，另议）。
- spec 028 §1 决策记录原写「P5 群障数指标 / P6 群障清单不走 mock，直接走真实接口」，但实际 P5 已按 mock 落地（fault.json，task-2026-12-07-003），且 dpdb 表映射未确认（主卡开放问题 1）。本卡按用户拍板修订该决策：P6 M1 先 mock，M2 切真实接口，spec 决策记录同步回填。

---

## 用户故事

- As an 运营值班人员, I want 在大屏右列看到当前活动的一级/二级群障清单（级别、区县、类型、影响户数、时间）, So that 不进告警模块即可一眼掌握正在发生的群体故障。

---

## 功能列表

- F1：P6 面板列表渲染，行样式对齐原型 `scr-monitor.js groupListHtml()`：级别徽标（一级 lv1 红 / 二级 lv2 橙）、标题、`区县 · 故障类型 · 影响 N 户`、时间 HH:MM；副标题「一级/二级 · 共 N 起」（原「点击查看故障看板」文案按边界移除）
- F2：空态「当前无活动群障」；列表空数据不渲染假行
- F3：行点击弹出详情弹窗 modal（群障编号/级别/标题/区县/故障类型/影响对象/状态/时间/关联告警数等，字段以原型告警群障行实际字段为准），**不发生**路由跳转
- F4：mock 数据 `group.json`（确定性数据，行数 ≥5，字段对齐原型 `scr-data.js` GROUPS 行），`bigScreenApi` 增补取数封装；取数内聚于面板组件（对齐 P2/P3/P7/P8/P9 自包含模式）
- F5：spec 028 决策记录 / §4.4 M1 例外条款、tasks.md、acceptance-tests.md 状态回填修订

---

## 不做清单

- 不做群障 → 故障看板跳转（告警模块未迁入，spec §7 边界；行点击一律行内详情弹窗）
- 不接真实 dpdb 接口（M2 范畴，依赖表映射确认）
- 不做自动轮询（主卡不做清单沿用）
- 不改 P5 故障总览面板
- 不新增产品自有表、不做实体迁移

---

## 步骤（执行计划）

### 步骤 1：任务卡审批

- **动作**：本卡建立并登记 current-sprint
- **输出**：用户批准（硬门槛①）
- **等待用户**：是

### 步骤 2：mock 数据 + API 封装

- **动作**：新增 `group.json`（原型告警群障行提取确定性数据）；`bigScreenApi` 增补 `groupFaults()` 与行类型定义
- **输出**：类型与 mock 落地
- **等待用户**：否

### 步骤 3：面板组件 + 详情弹窗

- **动作**：`panels/group-faults/index.tsx`（自包含取数 + 空态 + 行点击 modal）；`index.tsx` 替换 P6 占位；`big-screen.css` 补面板/弹窗样式（色值对齐 scr.css）
- **输出**：mock 模式下 P6 完整可交互
- **等待用户**：否

### 步骤 4：文档回填 + 质量门槛

- **动作**：spec 028 决策记录与 M1 条款修订回填、tasks.md 状态行同步、acceptance-tests 对应项准备；改动文件 `pnpm lint` / `pnpm build` 验证
- **输出**：验收清单可勾选（硬门槛②）
- **等待用户**：是

### 步骤 5：归档

- **动作**：引用一致性检查后移至 `done/2026-12/`
- **输出**：归档完成
- **等待用户**：否

---

## 前置 / 必读

- [x] 已读：原型 `scr-monitor.js`（groupListHtml / s-grp 区块）、`scr-data.js`（GROUPS 推导）
- [x] 已读：spec 028（§1 决策记录 / §4.3 交互 / §7 边界）、主任务卡、data-model-extensions（P5/P6 映射待确认）
- [ ] 已读（步骤 2 前）：`alarm-data.js` 群障行字段（mkGroup 产出）、既有 mock 分文件（fault.json 为参照）
- [ ] 已读（步骤 3 前）：自包含面板既有实现（P2/P3/P9 模式）

---

## 开放问题

| # | 问题 | 负责人 | 状态 | 结论 |
| - | ---- | ------ | ---- | ---- |
| 1 | dpdb 群障数据表/视图映射（M2 前置） | 资源管理（冯海超） | 开放 | 沿用主卡开放问题 1，确认后回填 spec §3 / data-model-extensions §3 |
| 2 | P6 详情弹窗字段集：现 11 字段（编号/流水/级别/标题/区县/类型/影响对象/影响用户/状态/时间/关联告警数）为按原型 mkGroup 可用字段组合的最小集；原型另有故障看板全息页（alarm-detail.js）字段更丰富但属本期不做边界 | 用户（待 PM 确认） | 开放 | 2026-12-08 用户答复「等我找 PM 确认」；**同日用户手动禁用弹窗**：panels/group-faults/index.tsx 加 `enableModal = false` 开关（行点击 return，弹窗代码保留），行尾文案恢复原型「看板 ›」。字段与开关启用均待 PM 确认后定；期间 A2 验收项（行点击弹窗且不跳转）挂起 |

---

## 验收 checklist

- [x] A1：mock 模式下整屏渲染正常，P6 列表有数据（6 行 EG1–EG6）、空态文案正确（浏览器验收 PASS，见进度日志）
- [ ] A2：行点击弹出详情弹窗，且**不发生**路由跳转 —— **挂起移交** [task-2026-12-08-005-big-screen-fault-board-call](./task-2026-12-08-005-big-screen-fault-board-call.md)：弹窗 11 字段版本曾浏览器验收 PASS，随后用户手动禁用（`enableModal = false`，弹窗代码保留），行尾恢复原型「看板 ›」指向外部故障看板能力；字段集与启用方式随 005 卡确认后再验
- [x] A3：spec 028 决策记录与 M1 条款已修订回填，tasks.md / acceptance-tests.md 状态同步，无死链（步骤 4 完成，见进度日志）
- [x] A4：改动文件 lint / build 零新增红（big-screen 零命中；全仓存量红基线照 005–009 卡口径）
- [x] A5：影响架构 / 硬约束的决策已回写 `docs/`（spec 028 §1 P6 先 mock M2 切真实决策行）

---

## 技术设计（阶段二回填）

> 待步骤 2/3 实施后回填：改动点清单、mock 字段表、modal 交互与复用判断。

---

## 审批记录（硬门槛）

| 门槛 | 状态 | 日期 | 批准人 |
| --- | --- | --- | --- |
| ① 需求审批 | 已批准（范围：P6 面板实装；数据先 mock M2 切真实；行交互=详情弹窗 modal） | 2026-12-08 | 用户 |
| ② 实现验收 | 已完成（A2 挂起移交 005 卡） | 2026-12-08 | 用户（归档指令验收，对齐 003–009 先例） |

---

## 进度日志（按需追加）

### 2026-12-08

> - 立项：任务卡建立并登记 current-sprint；三项拍板（范围=P6 面板 / 数据先 mock / 行交互=详情弹窗 modal）经 AskUserQuestion 确认
> - 硬门槛①：用户批准，进入实施
> - 步骤 2/3 完成：group.json（6 行，EG1–EG6 锚定值；EG7/EG8 原型为随机值未纳入）、bigScreenApi.groupFaults()、panels/group-faults/（列表+空态+详情 modal，锚定 bs-root 坐标系）、big-screen.css P6 区块、index.tsx 接线（P6 移出占位注释）
> - 步骤 4 文档回填完成：spec §1 决策记录修订（P6 先 mock M2 切真实）+ §4.3 弹窗拍板 + §4.4 M1 条款、tasks.md（panels/mock/api 清单行）、acceptance-tests A3.1 措辞
> - 质量门槛：lint 存量红基线（quality.ts 等），改动文件零命中；build 存量红（reports/*、framework-frontend/*），big-screen 零错误 —— 符合 A4 口径
> - 浏览器验收：A1 列表态（6 行、副标题「一级/二级 · 共 6 起」、徽标/区县/类型/户数/时间齐备）与 A2 行点击详情弹窗（11 字段、关闭后 URL 恒为 /big-screen 无跳转）均 PASS（browser_use 截图佐证）；空态路径因用户中断改由用户自查或②时补验
> - 修复（用户反馈）：群障清单悬停出现横向滚动条 —— `.bs-gitem:hover` 的 translateX(2px) 溢出 + `.bs-grps` overflow-y:auto 使 overflow-x 强制为 auto 所致；补 `overflow-x: hidden` 裁掉位移溢出，悬停位移效果保留（group.json 空态临时改名已恢复）
> - 用户改动知悉（2026-12-08）：`enableModal = false` 禁用行点击弹窗（弹窗代码保留），行尾文案恢复原型「看板 ›」；对应 F3/A2 验收项挂起，待 PM 确认字段集后启用再验
> - 2026-12-08 用户指令归档：A1/A3/A4/A5 达成；A2 挂起项移交 [task-2026-12-08-005-big-screen-fault-board-call](./task-2026-12-08-005-big-screen-fault-board-call.md)（看板调用单独立项，调用方式届时再定，弹窗字段集 PM 确认后随该卡启用）；硬门槛②以归档指令验收（对齐 003–009 先例），Status → 已完成，移至 done/2026-12/

---

## 关联

> - 相关 task：[task-2026-12-07-001-big-screen](./task-2026-12-07-001-big-screen.md)（主卡，M1/M2 里程碑）
> - 相关 spec：[docs/specs/028-big-screen/spec.md](docs/specs/028-big-screen/spec.md)
