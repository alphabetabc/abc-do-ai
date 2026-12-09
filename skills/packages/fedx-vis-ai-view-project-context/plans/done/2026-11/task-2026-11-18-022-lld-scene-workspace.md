# Task · 2026-11-18-022-lld-scene-workspace

## 任务元信息

| 项 | 值 |
| --- | --- |
| 编号 | `task-2026-11-18-022-lld-scene-workspace` |
| Status | 已完成 |
| 类型 | docs（详细设计 LLD） |
| 影响范围 | 新建 `design/v2-chat-mcp/lld.md`；修订 `hld.md`（§2 部署形态 / §8）；021 归档卡补变更记录；`current-sprint.md` 索引 |
| Roadmap | v2 聊天窗 + MCP 平台化（design/v2-chat-mcp/） |
| 验收标准 | HLD 评审遗留的全部实现细节缺口（builder 后端 / 场景数据空间 / mcp-server 内部 / 素材管理 / 进程编排）在 lld.md 中逐一闭合，无「未设计」残留 |
| 前置依赖 | 020 ✅（Hermes 实测）、021 ✅（P0 边界冻结）、2026-11-18 场景形态讨论收敛（B 方案 + 独立场景 monorepo + SQLite） |

---

## 目标（Goal）

产出 `design/v2-chat-mcp/lld.md`（详细设计），把概要设计（hld.md）遗留的实现细节全部落定，使 P0 开发任务（纵向切片）可以直接按图施工，不再有结构性决策悬空。

---

## 背景与动机

HLD 冻结了模块划分与链路，但深度 review 发现三类缺口未设计：① builder 的后端形态（BFF / 场景登记 / 进程编排）；② mcp-server 内部细节（tool zod schema / 落盘事务性 / 错误码）；③ 素材管理后端。2026-11-18 与用户讨论又确立了三个新决策，必须先落文档再开工：

- **D-场景形态（B 方案）**：运行态 = builder 单工程多路由（`/screen/:sceneId`），常驻一个 dev server；「真实项目」承诺由场景资产包 + P1 导出满足。推翻 021「每场景独立运行项目」的原表述，走变更记录。
- **D-场景资产空间**：`.scene-workspace/` 为**独立 pnpm monorepo**（gitignore，整个拷走即交付物）：`scenes/<id>/` 每场景一个 package（薄包：schema + registry + 少量真实文件），`packages/`（screen-renderer 同步副本 / 共享物料池 / shared）。
- **D-边界规则**：场景包「存在但不启动」——P0 渲染由 builder 常驻进程经 Vite alias 跨目录引用完成，场景包自己的 dev/build 脚本仅供 P1 导出独立运行用。
- **D-核心数据**：SQLite（`metadata.db` 置于 .scene-workspace 内）：scenes / scene_sessions / asset_refs（+P1 schema_versions）；「DB 是 workspace 文件的索引层，可由文件重建」单向依赖。

---

## 步骤（执行计划）

### 步骤 1：撰写 lld.md

- **动作**：按下述「LLD 内容清单」逐节落设计；涉及与 hld.md/021 冲突处同步修订并在变更记录注明
- **输出**：`design/v2-chat-mcp/lld.md`
- **等待用户**：否

### 步骤 2：回填与索引

- **动作**：hld.md 增补「场景数据空间」节并关闭 §8 剩余问题（1/2/3/5）；021 归档卡补变更记录（场景形态 B + 场景 monorepo）；design README 索引 lld.md；current-sprint 更新
- **输出**：上述文件修订
- **等待用户**：否

### 步骤 3：评审（硬门槛②）

- **动作**：用户逐节评审 lld.md，重点 §场景空间结构 / §create-scene 原子性 / §双 monorepo 同步
- **输出**：定稿或修改意见
- **等待用户**：是

---

## LLD 内容清单（验收范围 · 步骤 1 逐节覆盖）

### A. builder 后端

- A1 BFF 形态与选型（Vite 中间件 vs 独立 Node；框架——倾向 hono/原生 http，零重依赖）
- A2 SQLite 访问层（哪个进程持有写权：BFF or mcp-server——并发写策略必须定）
- A3 场景 CRUD REST 契约（列表/新建/删除/重命名，与 Hermes 会话创建的事务组合）
- A4 Hermes JWT 持有边界（BFF 代理持有，前端零接触；env 注入）
- A5 进程编排（一条命令拉起 builder dev + mcp-server；场景包不启动）
- A6 builder Vite 跨 monorepo 引用配置（server.fs.allow / alias 指向 .scene-workspace）

### B. .scene-workspace（场景资产 monorepo）

- B1 目录结构与 workspace 配置（pnpm-workspace.yaml / packages 清单）
- B2 场景包模板（薄包内容清单：package.json / registry / schema / vite.config 预留）
- B3 `create-scene` 原子操作（脚手架生成 + workspace install + 失败回滚；秒级预算）
- B4 双 monorepo 同步机制（主仓 renderer/materials → scene-workspace 的同步脚本 + 校验命令，对齐 check:skeleton-mirror 风格）
- B5 `.gitignore` 与目录命名（gitignore 条目、sceneId 生成规则）

### C. mcp-server 内部

- C1 5 个 tool 的 zod schema 精确定义（入参/出参/示例，upsert_component 的 component 结构）
- C2 写入事务性（内存 → 校验 → 原子落盘 schema + registry → DB 更新 + SSE 广播的顺序与失败回滚）
- C3 并发写策略（同场景串行化；version 单调递增）
- C4 错误码表（code / message / zod issues 透传格式）
- C5 `--root` 与 .scene-workspace 的路径契约（mcp-server 只见 root，不见主仓）

### D. 素材管理

- D1 上传/落盘/`asset://id` 索引；D2 删除保护（asset_refs 引用校验）；D3 素材 REST 契约

### E. SSE 与渲染链路细节

- E1 事件载荷与重连语义；E2 builder `/screen/:sceneId` 路由挂 renderer 的数据流（alias 引场景包 schema/registry → SSE 更新重挂）

---

## 不做清单

- 不写任何工程代码（builder / mcp-server 实现留 P0 开发卡）
- 不设计 P1 导出打包的具体实现（LLD 只留接口预留：场景包结构不锁死导出）
- 不做 Hermes 侧改动（020 已定全部走既有能力）
- 不重新打开已冻结的产品能力边界（021 定稿；场景形态 B 的修订除外，已列变更）

---

## 验收 checklist

- [ ] A1–A6 / B1–B5 / C1–C5 / D1–D3 / E1–E2 全部有明确设计结论（选定方案或「留待开发卡 + 理由」），无「未设计」残留
- [ ] 2026-11-18 新决策（B 方案 / 场景 monorepo / SQLite / 边界规则）全部落入 lld.md 且与 hld.md 无矛盾
- [ ] 021 归档卡变更记录已补；hld.md §8 剩余待评审问题全部关闭
- [ ] 影响架构 / 硬约束的决策已回写 `design/`
- [ ] `env/AGENTS.md` 声明的质量门槛命令已通过（纯文档，N/A）

---

## 开放问题

| # | 问题 | 状态 |
| --- | --- | --- |
| 1 | SQLite 写权归属（BFF vs mcp-server 单写者） | LLD 中定，倾向 mcp-server 单写、BFF 只读+经 MCP/内部 API 触发 |
| 2 | 场景包「薄包」在 P0 的最小内容集（够文档视图即可 vs 带 registry 完整） | LLD 中定 |

---

## 审批记录（硬门槛）

| 门槛 | 状态 | 日期 | 批准人 |
| --- | --- | --- | --- |
| ① 需求审批 | 已批准 | 2026-11-18 | 用户 |
| ② 实现验收 | 已通过 | 2026-11-18 | 用户 |

## 验收记录（硬门槛②）

- lld.md 21 项内容清单（A1-A6 / B1-B5 / C1-C5 / D1-D3 / E1-E2）全覆盖，无「未设计」残留。
- 评审期间增补（用户逐项确认）：① SQLite 维持 P0 索引层、Oracle 定位 P2 数据层数据源（§8.5，含连接信息记录）；② workspace 路径规则——开发固定 `.scene-workspace/`、生产经 `SCENE_WORKSPACE_ROOT` 统一配置（Linux）；③ 生产 Node 运行时前提 ≥ 20.19（目标机 Node 12 不满足，两条解法）；④ MCP TS SDK v2 官方支持 Hono adapter 核实（联网确认），transport 定 Streamable HTTP + SSE 回退；⑤ 不采用 FastAPI 全栈（TS 单语言贯通 ScreenSchema 类型链，FastAPI 留 P2 数据/鉴权服务候选）。
- 回填完成：hld.md §8.5 场景数据空间 + §8 剩余问题关闭 + 变更记录；021 归档卡变更记录（场景形态 B）；design README 索引 lld.md；current-sprint 更新。

---

## 关联

> - 相关 task：task-2026-11-17-020 / 021（前置，已归档）
> - 相关设计：design/v2-chat-mcp/（chat-mcp.md / hld.md / lld.md 本任务产出）
> - 后续：023 纵向切片（依赖本卡定稿）
