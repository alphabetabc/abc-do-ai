# task-2026-12-09-051 · AI 入口层重建（Pi SDK 运行时 + chat-demo 聊天面板，删 Hermes）

## 任务元信息

| 项 | 值 |
| --- | --- |
| 编号 | `task-2026-12-09-051-ai-entry-rebuild` |
| Status | 进行中（硬门槛②：A1/A4 已通过；A3/A5 的自主自纠质量待验） |
| 类型 | 编码 |
| 影响范围 | `platform-apps/builder/server/index.ts`（删 Hermes 代理/会话；新增 `/api/chat` SSE 端点与 chat-panel 静态服务）；`builder/server/pi.ts`（Pi SDK 运行时）；`platform-apps/chat-panel/`（chat-demo fork，workspace 子包，独立构建）；`builder/src/pages/WorkspacePage.tsx`（Hermes iframe → ChatPanel iframe）；`builder/package.json`（Pi SDK 依赖）；`.env` 约定（HERMES_* → `ZHIPU_API_KEY`）；引导词注入（system prompt）；`AGENTS.md` / `design/v2-chat-mcp/` 回填 |
| Roadmap | v2 聊天窗 + MCP 平台化——AI 运行时本地化 |
| 验收标准 | 无任何 HERMES_* 环境变量与外部服务依赖下，「新建场景 → 聊天面板对话 → AI 调 tool 出屏 → 大屏 SSE 热刷新 → 退出重进会话与 schema 均恢复」全链路跑通 |
| 前置依赖 | 2026-12-09 决策 2（底层 = Pi，UI 骨架 = chat-demo，DSH = B 计划）；用户裁定跳过独立冒烟卡——原 050 三项验证（工具裁剪 / 事件流契约 / GLM 质量）改为 **F1 编码时 spike 即时验证**，风险由 B 计划（DSH）兜底 |

---

## 目标（Goal）

把 builder 的 AI 入口层从 Hermes（外部实例 + iframe + JWT 代理）切换为本地自闭环：**Pi SDK 作运行时**（BFF 进程内 agent 编排）+ **chat-demo 二开作聊天面板**（嵌入 builder 工作区），mcp-server 与其 7 个 tool 零改动。

## 架构（决策 2 定稿，基准视图：design/v2-chat-mcp/architecture.html）

```
builder 工作区页（:5173）
├── 左：ChatPanel（apps/chat-panel，chat-demo fork）
│     │ ① POST /api/chat（BFF，SSE 流式转发 Pi 事件）
│     ▼
├── BFF（builder/server）
│     │ ② Pi SDK 会话（场景 1:N，一个激活；内置工具裁剪，仅留 MCP tool）
│     │ ③ 模型 = GLM-4.7-Flash（智谱 OpenAI 兼容端点）
│     │ ④ Pi 经 MCP 调 :8787/mcp?sceneId=<id> 的 7 个 tool
│     ▼
└── mcp-server（零改动）→ schema 落盘 → SSE → 大屏热刷新
```

分层职责：**Pi 管推理编排，chat-panel 管呈现，mcp-server 管事实**。MCP 协议保留给外部 consumer（Pi CLI / DSH / 第三方），Panel↔BFF 走 SDK 进程内对接。

## 功能列表

- F1：Pi SDK 运行时——**Pi 以 npm 依赖进 builder（`@earendil-works/pi-coding-agent`），不用全局安装**；provider（智谱）/ MCP server URL（每会话自带 sceneId）/ 工具裁剪全部经 SDK 编程式传入，不依赖 `~/.pi` 全局配置（全局 pi CLI 仅作开发期探针，可卸）；沿用「1 schema + N 会话」模型（场景 ↔ 会话 1:N，同一时刻一个激活，`scene_sessions` 表已按此实现）
- F2：ChatPanel——chat-demo fork 至 `apps/chat-panel/`：数据源改 BFF `/api/chat`（消费 Pi 事件流）；保留多会话/流式/Markdown；新增 tool 调用状态展示（tool 名 / 成功 / 结构化错误 `{code, message, issues[]}`）
- F3：Hermes 解耦删除——`/api/hermes/*` 透传、`createHermesSession()`、`HERMES_*` env、WorkspacePage iframe 及降级文案（独立可验证，先行）
- F4：会话持久化——Pi 会话文件落盘位置技术设计定；退出重进场景恢复聊天上下文
- F5：降级与错误路径——`ZHIPU_API_KEY` 未配置给可操作提示；GLM 429 透出可读信息（不算链路失败）
- F6：引导词注入——BFF 创建 Pi 会话时经 SDK 注入 system prompt（工作流方法论 + 错误码自纠对照表 + 场景上下文：标题/sceneId）；**物料零事实纪律**：引导配置内不出现具体物料 type / spec / props 值，物料事实一律运行时经 tool 获取

## 必读：历史实现要点摘录（原 023/024 卡踩坑记录，编码前 Read 相关源码）

- **BFF 挂 Vite 中间件**：rolldown 编译 vite.config 后 `app.fetch(...)` 返回非 Promise，需 `Promise.resolve(app.fetch(req))` 包裹
- **双 React 实例**：/@fs 动态 import workspace 渲染器会 `Cannot read properties of null (reading 'useRef')`；builder vite.config 已加 resolve.alias（react / react-dom / jsx-runtime 指向 builder 自己 node_modules）；ChatPanel 接入时同样注意隔离
- **/@fs 跨目录**：`server.fs.allow: [searchForWorkspaceRoot(process.cwd())]`
- **SSE 热刷新**：EventSource 直连 mcp-server `:8787/events?sceneId=`（/events 已 cors）；registry.ts 用 `?t=Date.now()` 绕模块缓存整屏重挂
- **MCP stateless**：每请求新建 transport，客户端 Accept 必须含 `application/json, text/event-stream`
- **node:sqlite**：`DatabaseSync` 无 `.transaction()`，手写 `BEGIN IMMEDIATE`/`COMMIT`/`ROLLBACK`（runTx）
- **dev-platform.mjs**：win32 路径含空格须整体加引号；builder 经 tsx 启动 vite

## 技术设计（2026-12-09 spike 后草案，待用户确认）

### F1 spike 实测结论（本地 fake provider + fake MCP，未接 GLM）

- Pi SDK `v1.8.0` 可 npm 依赖；Node 要求 ≥22.19，当前 v26.13.0 满足；`pnpm view` 与安装均通。
- 不依赖 `~/.pi`：显式 `ModelRuntime.create({ authPath, modelsPath, allowModelNetwork: false, refreshOnCreate: false })` + `SettingsManager.inMemory(...)` + `SessionManager.create(cwd, sessionDir)` + 自定义 `ResourceLoader`。
- 工具裁剪（Q3/Q7）：`noTools: "builtin"` 只关内置 read/bash/edit/write，MCP / 自定义工具仍激活；实测 `getActiveToolNames()` 仅含 `mcp__screen__assemble_screen`。`tools: []` / `noTools: "all"` 会连 MCP 一起关，**禁用**。
- MCP 编程式配置（Q7）：`createMcpExtension({ loadConfig: () => ({ servers: [{ name: 'screen', config: { url: \`.../mcp?sceneId=${id}\`, exposure: 'direct' }, source: 'builder-bff', scope: 'extension' }], errors: [] }) })`；`session.bindExtensions({})` 后工具上线，无需 `mcp.json` / 全局配置。
- 事件流（Q2）实测序列：`agent_start → turn_start → message_start → message_end(工具请求) → tool_execution_start → tool_execution_end → message_update(text_delta) → message_end → turn_end → agent_end → agent_settled`。建议 BFF SSE 映射为 `text_delta / tool_start / tool_end / done / error` 五类帧；`tool_execution_end.isError` 与 `result.content[].text` 承载成功/错误展示。
- 状态 / 持久化（Q4 已实现）：`SessionManager.findById/open/create({ id: sessionId })`，sessionDir 落 `.scene-workspace/sessions/<sceneId>/`；根 `.gitignore` 已整体忽略 `.scene-workspace/`；`scene_sessions` 表存会话 ID 与激活态。
- GLM（Q5 已实现）：`glm-4.7-flash`，OpenAI 兼容端点 `https://open.bigmodel.cn/api/paas/v4`；429/1305 映射为可读 `error` 帧，先不做自动重试（保留手动重试），错峰由使用约定兜底。早前「跳过实测」的决定已被用户后续「已放 key，可以测试」覆盖：真实工具链已跑通，但免费档持续 429，出屏尚未验收。
- Q6（暂不决定）：维持现状——`/mcp` 无鉴权、仅绑 127.0.0.1；mcp-server 零改动。

### 改动点清单（步骤 2 执行）

- `platform-apps/builder/server/index.ts`：删 `/api/hermes/*`、`createHermesSession()`、`HERMES_*`；新增 `/api/chat`（POST + SSE）、Pi 会话工厂、sceneId→sessionDir 映射、`ZHIPU_API_KEY` 检查。
- `platform-apps/builder/package.json`：新增 `@earendil-works/pi-coding-agent`。
- `platform-apps/chat-panel/`：chat-demo fork（MIT LICENSE 与来源声明保留），新增 `services/api/bff.ts` 将 `/api/chat` 事件翻译成 chat-demo `MessageStreamEvent`，tool 状态以文本块呈现；独立 rspack 构建，产物由 BFF `/chat-panel/*` 静态服务。
- `platform-apps/builder/src/pages/WorkspacePage.tsx`：Hermes iframe → ChatPanel iframe（带 `sceneId` / `sessionId`）。
- `.env.local` 约定：`ZHIPU_API_KEY`（`HERMES_*` 删除）；`.scene-workspace/` 已被根 `.gitignore` 整体忽略，无需新增规则。
- `AGENTS.md` / `design/v2-chat-mcp/architecture.html`：回填 051 口径（架构图残留「047 冒烟」改为 F1 spike），修正死链。

### 依赖顺序

已完成：F3 删 Hermes → F1 Pi 运行时（含 F6 system prompt）→ F2 ChatPanel → F4/F5 实现；Q6 与 GLM 实测按用户决定挂起，不阻塞编码。剩余：E2E 全链路 + 文档回填 + 硬门槛②验收。

### 风险

- chat-demo fork 源码由用户放置于 `platform-apps/chat-panel/`（未提交前为未跟踪目录），LICENSE / README 来源声明保留。
- GLM 429 与工具调用质量未实测（用户决定跳过）；若推翻前提按 B 计划评估，不硬写。
- 双 React 实例风险通过 chat-panel 独立构建 + iframe 规避；builder `/@fs` 隔离沿用 023 卡要点。

## 不做清单

- Panel ↔ BFF 内部通道不走 MCP 协议
- 不迁 Hermes 历史会话数据
- 不动 mcp-server 的 tool 定义与协议（tool description 内嵌 `SCREEN_GUIDE` 兜底保留）
- DSH 不进产品架构（B 计划配置保留不删）
- 不做聊天历史跨场景迁移 / 多用户鉴权（单机单用户沿用 P0 边界）
- 不做 skill zip / payload 格式（物料分发走既有 inject-skill 机制，缺口另立）
- 素材上传/物料库页不动（既有交付保持）

## 开放问题

| # | 问题 | 负责人 | 状态 | 结论 |
| - | ---- | ------ | ---- | ---- |
| 1 | chat-demo 落位：独立构建产物 iframe 嵌 vs 源码级并入 builder（rspack 与 vite 隔离） | 用户 + AI | 已定 | 用户放置于 `platform-apps/chat-panel/`；采用独立子包构建 + BFF 静态服务 + iframe 嵌入 |
| 2 | Pi SDK 事件流 → BFF SSE 的数据契约 | AI | 已实测 | F1 spike 确定五类帧：`text_delta / tool_start / tool_end / done / error`，详见「技术设计」 |
| 3 | Pi SDK 内置工具裁剪的具体配置方式 | AI | 已实测 | `noTools: "builtin"` 只关内置工具、保留 MCP；Q3 通过，不触发 B 计划 |
| 7 | Pi SDK 能否编程式传入 providers / mcpServers / 工具配置（不依赖 ~/.pi 全局配置；README 口径支持嵌应用，OpenClaw 先例） | AI | 已实测 | `createMcpExtension({ loadConfig })` + 显式 modelsPath/authPath 可完全编程式，Q7 通过 |
| 4 | Pi 会话文件落盘位置与 `.gitignore` 范围 | AI | 已定 | `.scene-workspace/sessions/<sceneId>/`；根 `.gitignore` 已整体忽略 `.scene-workspace/` |
| 5 | GLM 429 的应对（退避重试 / 错峰约定） | AI + 用户 | 已实测 | 可读 `error` 帧 + 手动重试，不自动退避；真实测试确认 429/1305 持续出现，出屏验收需错峰或换更高配额模型/key |
| 6 | `/mcp` 远端 consumer 的鉴权（当前无鉴权，仅 `/internal/*` loopback 保护） | 用户 + AI | 暂不决定 | 维持现状（无鉴权，仅绑 127.0.0.1）；不触碰 mcp-server |

## 步骤（执行计划）

### 步骤 1：技术设计 + F1 spike（编码首日先验证两个前提）

- **动作**：chat-demo 取/改/剥清单 + 事件流契约草案；**F1 spike 先行**——Pi SDK 最小集成跑通「GLM 调一次 assemble_screen」，顺带实测工具裁剪与事件流真实形状（替代被取消的独立冒烟）；spike 失败触发 B 计划评估，不硬写
- **等待用户**：是（技术方案确认）

### 步骤 2：编码（依赖顺序）

- **动作**：F3 删 Hermes（先行）→ F1 Pi SDK 运行时 → F2 ChatPanel → F4/F5/F6
- **工期预估**：F3 0.5 天 / F1 1.5 天 / F2 1.5 天 / F4+F5+F6 1.5 天，合计约 5~6 天
- **等待用户**：否

### 步骤 3：验证 + 文档回填

- **动作**：E2E 验收链路；`pnpm build` / 三 check 全绿；chat-demo LICENSE 与来源声明保留（MIT 义务）；回填 design 与 AGENTS.md
- **等待用户**：是（硬门槛②）

## 验收 checklist

- [x] A1：无 HERMES_* env、无外部服务下全链路跑通（建场景 → 聊天 → 出屏 → SSE 刷新 → 重进恢复）
- [x] A2：仓库运行时代码 grep `hermes` 零残留（历史文档归档除外）
- [ ] A3：tool 调用失败时面板展示结构化错误，AI 可自纠迭代
- [x] A4：无 `ZHIPU_API_KEY` 时提示可操作不白屏；429 信息可读
- [ ] A5：全新会话、零物料知识提问下，AI 完成「检索 → 填 props → 提交 → 自纠 → 迭代」全流程；引导配置 grep 无物料事实
- [x] A6：`pnpm build` + 三 check 全绿；`pnpm dev:platform` 冷启动自举不回退（含 chat-panel 预构建）
- [x] A7：chat-demo LICENSE / 来源声明保留，改造清单回填；design 与 AGENTS.md 回填无死链

## 实现与验证记录（2026-12-09）

- F3：`platform-apps/builder/server/index.ts` 删除 Hermes 代理 / 会话创建 / `HERMES_*`，会话 ID 改为本地生成并注册 `scene_sessions`；`src/api.ts`、`WorkspacePage.tsx` 同步移除 Hermes 配置与 iframe。运行时代码 grep `hermes` 零残留。
- F1：新增 `builder/server/pi.ts`——显式 models.json / auth.json、`glm-4.7-flash`、`noTools: 'builtin'`、`createMcpExtension({ loadConfig })` 带 sceneId、system prompt 注入、Pi session 按 `SessionManager.findById/open/create({ id })` 持久化；`server/index.ts` 新增 `POST /api/chat` SSE 五类帧与 chat-panel 静态服务。
- F2：`platform-apps/chat-panel/` 保留 chat-demo 结构 / LICENSE / README，新增 `services/api/bff.ts` 适配 `/api/chat`，`store.ts` 换用 `streamBffMessage`，`App.tsx` 去掉 DeepSeek API Key 弹窗；独立 rspack 构建，builder 工作区 iframe 带 `sceneId` / `sessionId` 接入。
- F4/F5/F6：session 目录 `.scene-workspace/sessions/<sceneId>/`（已被根 `.gitignore` 覆盖）；无 key 返回可操作 `ZHIPU_API_KEY_MISSING` 帧，429/1305 映射 `GLM_RATE_LIMITED` 可读帧；引导词只含方法论与场景上下文，零物料事实。
- 修复：chat-demo 原有 `ensureApiKey()` 在发送/编辑消息时仍会弹 API Key 设置并校验 DeepSeek key，导致「API Key 无效，请检查后重试」；已改为 BFF 模式下恒放行，并从设置弹窗移除 API Key 输入/校验项（服务端 `ZHIPU_API_KEY` 是唯一来源）。
- 验证：`pnpm exec tsc --noEmit -p platform-apps/builder/tsconfig.json`、`pnpm --filter ./platform-apps/chat-panel type`、`pnpm build`、`pnpm check:renderer-isolation` / `check:material-registry` / `check:skeleton-mirror` / `check:mcp-isolation`、`pnpm --filter ./platform-apps/chat-panel build` 全绿。`pnpm dev:platform` 冷启动冒烟：`/api/config` 返回 `chatConfigured:false`、`/api/chat` 返回 `ZHIPU_API_KEY_MISSING` SSE 帧、`/chat-panel/` 返回 200 HTML。
- 未验证（早期状态）：GLM 实际工具质量与 429；用户后续提供 key 并要求实测，以下为真实测试结果。
- 真实 GLM 测试（用户提供 key）：`platform-apps/builder/.env.local` 存在有效格式 `ZHIPU_API_KEY`（仅核长度 49，不打印）；场景 `sc-20261209-sna4` / 会话 `pi-mxfxyogj-0hmzas`。聊天面板真实跑通 `mcp__screen__get_current_screen`、`list_materials`、4×`get_material_detail`、`assemble_screen`，确认 GLM → Pi → MCP 工具链可用；`assemble_screen` 参数在 2507 字符处截断（缺末尾 `}`），工具返回结构化参数错误，面板展示 ❌ 错误详情；随后自纠请求撞 429/1305，schema 仍为空（0 section），SSE 热刷新未触发。
- 修复：`builder/server/pi.ts` 增补 `message_end` 中 `assistant.stopReason === 'error'` → `errorFrame()` 映射；此前模型级 429 只落在会话文件，SSE 只发 `done`，现已稳定返回 `GLM_RATE_LIMITED`。`chat-panel` 的 `bff.ts` 导出 URL `sessionId`，`store.ts` 初始化时把该 ID 绑定为面板本地会话（不存在则建），刷新后历史恢复到同一会话；浏览器实测刷新后消息与中断状态仍在。
- 429 复测：多次错峰重试均返回 `GLM_RATE_LIMITED`（1.5~2.8s 内结束），免费档容量不足；但一次 UI 请求在服务端继续执行成功，`assemble_screen`/`upsert_component` 最终写入 schema v2（2 section：`screen-title` + `center-ind-cards`），并触发 registry 变更导致大屏热重载。A1 全链路通过。
- 会话恢复修正（用户反馈「测试聊天记录在 chatpanel 看不到」）：新增 `GET /api/scenes/:sceneId/sessions/:sessionId/messages`，从 Pi 会话 JSONL 还原 user/assistant/thinking/toolCall/toolResult 为面板消息；chat-panel 绑定会话为空或历史遗留 `rootMessageId:null` 时用该接口回填并 `normalizeSession` 重建分支链。浏览器实测刷新后历史 28 条、23103 字符（含工具调用与成功结果）稳定显示，会话与 schema 均恢复。
- 复验：`pnpm exec tsc --noEmit -p platform-apps/builder/tsconfig.json`、`pnpm --filter ./platform-apps/chat-panel type && build`、`pnpm build` + 四 check 全绿。

## 后续待办（未完成事项交接 · 2026-12-09）

基线：commit `dadd2cd`；硬门槛② **A1 / A2 / A4 / A6 / A7 已通过**，**A3 / A5 未勾选**。验证场景 `sc-20261209-sna4` / 会话 `pi-mxfxyogj-0hmzas`，`ZHIPU_API_KEY` 位于 `platform-apps/builder/.env.local`（不入库）。验收环境 running 时先 `pnpm dev:platform`。

### 1. [必做] A3：工具失败后 AI 自主自纠成功

- 现状：**失败可见**已验证——`assemble_screen` 参数在 2507 字符处缺末尾 `}` 时，面板展示 `❌ 失败` 与结构化错误；Pi 会话里也能看到模型随后发起了重试。但重试均被 429/1305 打断，**未观察到「收到结构化错误 → 自行修正参数 → 工具成功」的完整闭环**。
- 验收口径：新会话中故意触发一次校验错误；同一轮 SSE 需出现 `tool_end(isError)` → 再次 `tool_start` → 成功 `tool_end`，schema 更新，面板同时呈现失败与最终成功。
- 建议做法：先用 fake provider + fake MCP 复现自纠逻辑，排除 SDK/MCP 问题；再用配额充足的 key 或错峰跑真实 GLM。不要因为此项把物料事实写回 system prompt（违反 F6）。

### 2. [必做] A5：零物料知识下的完整搭屏

- 现状：首次真实请求完成了「检索 → 读 spec → 尝试提交」，但 `assemble_screen` 单次参数过长截断；最终 v2 schema 的成功依赖后续用户明确指定 `upsert_component` 与 2 个 section，不算“零物料知识自主完成”。
- 验收口径：全新会话只给模糊需求（如「搭一个数据总览大屏」），不提供任何物料 type / props；AI 自行完成检索 → 按 spec 填 props → 提交 → 自纠 → 迭代，生成合理 section 并触发大屏热刷新。
- 关键约束：F6「引导配置零物料事实」必须保持；物料事实只能运行时经 MCP 工具获取。

### 3. [阻塞 / 需决策] GLM 免费档 429 与模型质量

- 现象：多次错峰重试仍在 1.5~2.8s 内返回 `GLM_RATE_LIMITED`（429/1305）；`glm-4.7-flash` 免费档当前容量不足，且长参数工具调用质量不稳定。
- 当前设计：不做自动退避，只透出可读错误并支持手动重试（F5 / 开放问题 #5）。
- 需用户决策：① 换更高配额 key 或模型；② 是否引入有限自动重试/退避（会改 F5 与任务卡口径）；③ 是否触发 DSH B 计划兜底。决策前不要默默改模型或加自动重试。

### 4. [待决策] Q6：`/mcp` 鉴权

- 开放问题 #6 仍为「暂不决定」：当前无鉴权、仅绑 127.0.0.1，mcp-server 零改动。若要开放远端 consumer，需先定鉴权方案再动 mcp-server。

### 5. [已知限制 / 回归缺口]

- `assemble_screen` 单次 schema 参数过长时，GLM 生成的 JSON 在约 2500 字符处截断；短期可引导模型用 `upsert_component` 分块提交或精简 props，长期考虑工具侧分片协议。该问题不是 Pi/MCP 改写导致。
- 聊天面板内部「开启新对话」会创建面板本地随机会话，但 BFF 仍按 iframe URL 的 `sessionId` 发给 Pi，二者会脱钩。BFF 模式下建议禁用该按钮，或改为让 builder「新建会话」按钮换 iframe `sessionId` 触发重载。
- 多场景 / 多会话切换、并发流式刷新、会话更多/删除后的回填行为尚未回归；目前只验证了单场景单会话。
- Pi 会话历史回填会展开完整 `toolResult` 文本（截断到 4000 字符/条），会话变长后面板体积与渲染性能需观察。

### 6. 复测入口

```bash
pnpm dev:platform
curl -s http://localhost:5173/api/config
curl -s "http://localhost:5173/api/scenes/sc-20261209-sna4/sessions/pi-mxfxyogj-0hmzas/messages"
pnpm exec tsc --noEmit -p platform-apps/builder/tsconfig.json
pnpm --filter ./platform-apps/chat-panel type
pnpm --filter ./platform-apps/chat-panel build
pnpm build
pnpm check:renderer-isolation && pnpm check:material-registry && pnpm check:skeleton-mirror && pnpm check:mcp-isolation
```

关键文件：`platform-apps/builder/server/pi.ts`（运行时与错误映射）、`platform-apps/builder/server/index.ts`（`/api/chat` 与权威历史接口）、`platform-apps/chat-panel/src/services/api/bff.ts`、`platform-apps/chat-panel/src/services/chat/store.ts`（会话绑定与历史回填）。

## 审批记录

| 门槛 | 状态 | 日期 | 批准人 |
| --- | --- | --- | --- |
| ① 需求审批 | 已批准 | 2026-12-09 | 用户（对话审批「审批通过」） |
| ② 实现验收 | 待验收 |  |  |

## 变更记录

| 日期 | 变更 | 原因 |
| --- | --- | --- |
| 2026-12-09 | 立项：任务板重置后新立（继承 2026-12-09 决策 1/2 与 047/048/049 卡已验证内容；原 023 卡 Hermes 轨道废弃，其验收②随之豁免；关键实现要点摘录至本卡「必读」节） | 用户裁定任务板重置 |
| 2026-12-09 | 硬门槛①通过：用户对话审批「审批通过」；状态改已批准，进入步骤 1（技术设计 + F1 spike） | 用户审批 |
| 2026-12-09 | F1 spike 离线部分完成：Pi SDK v1.8.0 安装/编程式 provider+MCP/工具裁剪/事件流均实测通过；GLM 质量与 429 因 `ZHIPU_API_KEY` 未配置未验证；技术设计草案写入本卡，等待用户确认 | F1 spike |
| 2026-12-09 | 用户确认技术方案：chat-demo 源码置于 `platform-apps/chat-panel/`，Q6 暂不决定，GLM 实测跳过（B 计划兜底）；F1~F6 编码完成，类型检查 / 构建 / 四 check / 冷启动冒烟全绿 | 方案确认 + 编码完成 |
| 2026-12-09 | 修复 chat-panel 仍弹 DeepSeek API Key 校验的问题：`ensureApiKey()` 恒放行，设置弹窗移除 API Key 输入/校验；chat-panel type + build 复验通过 | 用户反馈「API Key 无效，请检查后重试」 |
| 2026-12-09 | 修复 Pi 模型级错误静默：`message_end` 的 `assistant.stopReason==='error'` 映射为 `errorFrame()`，429/1305 稳定透出 `GLM_RATE_LIMITED` | 真实 GLM 测试发现 SSE 只发 `done` |
| 2026-12-09 | 修复退出重进会话不恢复：chat-panel 将 URL `sessionId` 绑定为本地会话 ID，初始化时选中/创建同 ID 会话；刷新后历史与中断状态可恢复 | 硬门槛② A5 验收发现 |
| 2026-12-09 | 修复聊天记录看不到：BFF 新增 Pi 会话历史接口，面板本地为空/分支链损坏时从服务端权威回填并重建分支；换浏览器/清缓存后仍可看到完整对话 | 用户反馈「测试的聊天记录在 chatpanel 看不到」 |

## 关联

> - 前置：task-2026-12-09-050（三项冒烟结论）
> - 架构基准：design/v2-chat-mcp/architecture.html（决策 2 定稿视图）
> - B 计划：DSH 整体切换（本机配置保留，切换成本 ≈ 1~2 天集成）
