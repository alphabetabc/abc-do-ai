# v2 详细设计 · LLD（聊天窗 + MCP 平台化）

> 状态：待评审（硬门槛②） · 日期：2026-11-18
> 上游：[chat-mcp.md](./chat-mcp.md)（产品 / 契约 / 分期）、[hld.md](./hld.md)（概要设计）
> 本文定位：**详细设计（LLD）**——闭合 HLD 评审遗留的全部实现细节：builder 后端、`.scene-workspace` 场景 monorepo、mcp-server 内部、素材管理、进程编排、SSE 与渲染链路。P0 开发任务（023 纵向切片）按本文施工。
>
> 覆盖范围对照任务卡 `plans/task-2026-11-18-022-lld-scene-workspace.md`：A1–A6（§2）/ B1–B5（§3）/ C1–C5（§4）/ D1–D3（§5）/ E1–E2（§6）。

## 0. 顶层决策回顾（本文全部设计的锚点）

| # | 决策 | 一句话 |
| --- | --- | --- |
| D1 | 运行形态 B | builder 单工程多路由（`/screen/:sceneId`），常驻 1 个 dev server；新建场景毫秒~秒级，不 spawn 新进程 |
| D2 | 场景资产空间 | `.scene-workspace/` 是**独立 pnpm monorepo**（gitignore），整体拷走即交付物 |
| D3 | 存在但不启动 | 场景包 P0 不运行自己的 dev server；渲染由 builder 常驻进程经 Vite 跨目录引用完成；场景包自身 dev/build 脚本仅供 P1 导出 |
| D4 | SQLite 索引层 | `metadata.db` 置于 `.scene-workspace/`；**DB 是 workspace 文件的索引层，可由文件重建**（单向依赖：文件为权威，DB 为索引） |
| D5 | 真实项目承诺 | 右侧画布渲染真实文件落盘的产物（schema/registry/组件）；「可独立运行」由场景资产包结构 + P1 导出满足，P0 不兑现启动 |

## 1. 进程与端口总览

```
主仓（fedx-vis-ai-view）
├── builder dev server（Vite，:517x）         ← platform-apps/builder，常驻
│   ├── 前端：场景列表页 + 工作区页（chat iframe + live-screen）
│   └── BFF（Vite 中间件内嵌 hono app）        ← §2.1
└── mcp-server（Node，:8787，MCP_PORT 可配）   ← packages-platform/mcp-server，常驻

.scene-workspace/（独立 monorepo，gitignore）  ← §3
├── scenes/<sceneId>/     场景薄包（文件为权威）
├── packages/             renderer 同步副本 / 共享物料池 / shared
└── metadata.db           SQLite 索引层
```

**workspace 路径规则（2026-11-18 用户确认）**：

- **开发环境**：固定 `<主仓根>/.scene-workspace/`（默认值，零配置）。
- **生产环境（Linux）**：workspace 位置必须可指定——经统一配置解析，优先级 `SCENE_WORKSPACE_ROOT` 环境变量 > 默认值。约定生产部署路径 `/data/scene-workspace/`（示例，实际以部署文档为准）。所有进程（builder BFF / mcp-server `--root` / sync/reindex 脚本）一律从这一个配置取路径，**禁止散落硬编码**；mcp-server 生产启动形态：`node dist/index.js --root $SCENE_WORKSPACE_ROOT`。
- **运行时前提（2026-11-18 用户确认本地 Node 很新，生产待核）**：整条依赖链（MCP TS SDK / Vite 8 / pnpm / zod / tsx / better-sqlite3）要求 **Node ≥ 20.19，建议 22 LTS**。目标 Linux 机器自带 Node 约 12，**不满足**——部署前必须解决，二选一：
  1. 不动系统 Node，装 nvm/fnm 或解压独立 Node 22 到如 `/data/node22/`，启动脚本 `PATH=/data/node22/bin:$PATH`（不影响机器上老服务）；
  2. Docker 镜像 `node:22-slim` 交付（环境零侵入，可复用 oss-mtc 的 Docker/Jenkins 套路）。
  生产部署卡（后续另立）须先实测目标机 Node 版本再定路径。

拉起命令（§2.5 详）：`pnpm dev:platform` 一条命令同时起 builder dev 与 mcp-server（concurrently 或 npm scripts 串并行）。

## 2. A · builder 后端

### 2.1 A1 BFF 形态与选型

**选型：Vite dev server 中间件内嵌 [hono](https://hono.dev) app**（不独立 Node 进程）。

- 理由：① BFF 与前端同源，免 CORS / cookie / 代理配置；② hono 零重依赖（单包，无 Express 中间件生态包袱），API 风格简洁，TS 一等公民；③ 随 `vite` 生命周期自动启停，不需要额外进程编排。
- 形态：`platform-apps/builder/server/index.ts` 导出 hono app；`vite.config.ts` 中 `configureServer(server) { server.middlewares.use('/api', honoApp) }`。生产构建（若做）同代码可挂 Node http，P0 不处理。
- BFF 职责边界（**薄**）：Hermes 会话代理、场景 CRUD 编排、素材文件上传/删除、SSE 转发（可选，见 §6.1）。**不做** schema 读写——写路径全在 mcp-server（§2.2）。

### 2.2 A2 SQLite 访问层与写权归属

**结论：mcp-server 单写者，BFF 只读。**

| 操作 | 执行者 | 说明 |
| --- | --- | --- |
| scenes / scene_sessions / asset_refs 的 INSERT/UPDATE/DELETE | **mcp-server** | 经内部 HTTP API（`POST /internal/*`，仅监听 127.0.0.1，简单 token 鉴权 `INTERNAL_TOKEN` env）暴露给 BFF 触发 |
| 上述表的 SELECT | BFF + mcp-server 均可 | BFF 用 `node:sqlite` 只读连接 |

- 选型 **`node:sqlite`**（Node ≥ 22.5 内置，2026-11-18 修订替代 better-sqlite3：零原生编译依赖，Windows/Node 26 无工具链风险；同步 API 风格相近），两个进程各持连接。
- **不引入 WAL 之外的并发机制**：开 `PRAGMA journal_mode=WAL`，单写者模型下无锁竞争；BFF 只读连接在 WAL 下与写并发安全。
- DB 重建：`pnpm workspace:reindex`（§3.4）扫描 `.scene-workspace` 文件全量重建 DB——「文件为权威」的兜底证明。
- mcp-server 内部 API 清单：
  - `POST /internal/scenes`（BFF 新建场景后登记：sceneId、title、schemaPath、sessionId）
  - `POST /internal/scenes/:id/sessions`（绑定 Hermes 会话到场景）
  - `PATCH /internal/scenes/:id`（重命名）
  - `DELETE /internal/scenes/:id`（逻辑删除标记，配合 §3.3 级联清理）
  - `POST /internal/assets/:id/refs` / `DELETE /internal/assets/:id/refs`（素材引用登记/解除，供 schema 校验与删除保护）

### 2.3 A3 场景 CRUD REST 契约（BFF 暴露给前端）

均 JSON，前缀 `/api`。

| Method | Path | 入参 | 出参 | 编排 |
| --- | --- | --- | --- | --- |
| GET | `/api/scenes` | — | `{scenes: [{id, title, status, componentCount, updatedAt}]}` | 读 DB scenes + 读各场景 schema 统计组件数 |
| POST | `/api/scenes` | `{title}` | `{scene}` | ① 调 `create-scene` 脚手架（§3.3，经 mcp-server `POST /internal/scenes` 或主仓脚本）→ ② 调 Hermes REST 建会话（§2.4）→ ③ 登记映射。**事务组合失败语义**：任一步失败回滚已做步骤（脚手架删除目录、Hermes 会话 DELETE），返回 `{code:'CREATE_SCENE_FAILED', step, message}` |
| PATCH | `/api/scenes/:id` | `{title}` | `{scene}` | DB update + `scenes/<id>/package.json` name/description 同步 |
| DELETE | `/api/scenes/:id` | — | `{ok}` | asset_refs 校验该场景无被他人引用的素材（有则 409）→ 删目录 → DB 级联删 |
| GET | `/api/scenes/:id/sessions` | — | `{sessions, activeSessionId}` | DB scene_sessions + Hermes 会话列表合并 |
| POST | `/api/scenes/:id/sessions` | `{title?}` | `{session}` | Hermes 建会话 + 绑定 |
| DELETE | `/api/scenes/:id/sessions/:sid` | — | `{ok}` | Hermes 删会话 + 解绑；若是激活会话则场景失去聊天入口（前端提示） |

场景 status 取值：`active`（正常）/ `archived`（P1 软删除预留）。

### 2.3.1 物料库页与 REST（2026-11-18 增补进 P0）

builder 增「物料库」页（与场景列表平级；**不是** preview 站复刻——开发者视角的四件套浏览/在线运行 example 均不做）：

- 页面：卡片列表（manifest 的 name/category/tags/description）+ [注入 skill 包]（上传 zip → 解包合入 workspace 池 → registry 重建）+ 卡片卸载（**引用保护**：被任何场景 schema 引用的 type 禁卸，409 + 引用场景列表）。
- BFF 薄 REST：`GET /api/materials`（列 workspace 池 manifest）、`POST /api/materials/inject`（multipart zip，复用 workspace:inject-skill 解包逻辑）、`DELETE /api/materials/:type`（引用校验后删目录 + registry 重建）。
- 物料卡在线预览（example 运行时渲染）留 P1。

### 2.3.2 skill 发布与物料回流（2026-11-18 定案）

- **skill → Hermes 发布**：ekko 无直接部署渠道，引导知识（构图概念、搭屏话术）**经对话框进入会话**（人工带给智能体）；mcp tool description 内嵌基线引导词兜底——平台**不做** skill 自动部署管道。
- **物料回流**：`workspace:export-materials`（新增）——列出 workspace 相对基线新增/改动的物料 → 打包 zip（附对账信息）；物料库页加「导出」按钮。导出 zip 走**既有 `import:material` 管道**（三门槛 + 人工 review）合入 docs/materials，不新增合入通道——本仓保持唯一真源。
- **`materials.lock`**：workspace 根维护 `type → 版本 → 来源 hash` 清单，`workspace:sync` / `inject-skill` / 手动改动均更新；导出时附带。私有化管控的诚实边界：现场物料天然离线失控，平台只保证**真源不被污染**（回流门槛）与**现场漂移可审计**（lock 对账），不做远程管控/license。

### 2.4 A4 Hermes JWT 持有边界

- JWT（`hermes_api_key`，约 30 天）**只存在于服务端**：builder `.env.local` → `HERMES_API_KEY` + `HERMES_BASE_URL`（默认 `http://10.10.6.175:6060`），BFF 读 env 注入 `Authorization: Bearer <key>`。
- 前端零接触 token；所有 Hermes REST（会话增删查）经 BFF 代理：`/api/hermes/*` → `${HERMES_BASE_URL}/api/studio/*`。
- iframe 嵌 `${HERMES_BASE_URL}/#/hermes/session/<id>`：CSP `frame-src` 允许该域；登录态依赖 Hermes 自身 cookie（020 已实测共享可行）。token 过期表现：BFF 代理返回 401 → 前端提示「聊天服务登录态过期，需运维刷新 HERMES_API_KEY」。

### 2.5 A5 进程编排

- `pnpm dev:platform`（主仓根 package.json）：`concurrently -n builder,mcp "pnpm --filter @fedx/builder dev" "pnpm --filter @fedx/mcp-server dev"`。
- mcp-server dev：`tsx watch src/index.ts --root <repoRoot>/.scene-workspace`（`--root` 相对主仓根解析，见 C5）。
- 依赖顺序：无硬启动顺序（BFF 只读 DB，mcp-server 起来前 BFF 请求降级 503 提示）；健康检查 `GET :8787/healthz`。
- **场景包永不启动**：builder dev server 是唯一 Vite 进程，经 alias 引场景包文件（§2.6）。
- 停止：concurrently 统一 SIGINT；mcp-server 退出前 SQLite WAL checkpoint（`node:sqlite` 执行 `PRAGMA wal_checkpoint`）。

### 2.6 A6 builder Vite 跨 monorepo 引用配置

`platform-apps/builder/vite.config.ts`：

```ts
resolve: {
  alias: {
    // 场景包按 sceneId 动态解析：@scene/<sceneId>/schema → .scene-workspace/scenes/<sceneId>/src/schema.json
    // 实现为自定义 resolver（见下）
  },
},
server: {
  fs: { allow: [repoRoot, sceneWorkspaceRoot] }, // 允许 serve workspace 下文件
},
```

- 动态 alias 用 `resolve.alias` 数组形式 + 自定义函数：`find: /^@scene\/([^/]+)\/(.+)$/` → `<sceneWorkspaceRoot>/scenes/$1/src/$2`。
- registry 引用同理：`@scene/<id>/registry` → 场景包 `src/registry.ts`。
- HMR：schema 是 JSON，写入后经 SSE 触发重挂（§6），**不依赖** Vite HMR；registry.ts 属于 TS 模块，走 Vite 正常 HMR。
- 依赖解析：场景包 import `@scene-shared/renderer` 等 workspace 依赖时，Vite 需能解析 `.scene-workspace` 内 node_modules —— 因场景包经 `pnpm install` 装过依赖（§3.3），符号链接链在 workspace 内自洽；builder 的 `fs.allow` 已覆盖整个 workspace 根，无需额外处理。

### 2.3.3 AI 入口层：双轨 skill 与物料 payload 解耦（2026-11-18 修订 5 补入）

v2 平台链路此前未定义「Hermes 侧消费入口」——默认沿用 v1 的 large-screen-builder skill，但其方法论（读 specs → 物料源码落宿主 → 改工程）与 v2 实际操作（纯 schema 生成，零拷贝、零工程操作）不符。定案为**双轨**：

| 轨道 | skill | 场景 | AI 产出 | 物料事实来源 |
| --- | --- | --- | --- | --- |
| v1（宿主仓） | `large-screen-builder`（既有 `export:skill`，**不动**） | AI 在宿主项目源码仓工作 | 真实工程代码（物料拷入宿主 src） | skill 内置 specs/ + skeleton |
| v2（平台） | `large-screen-helper`（**新增**，薄） | AI 经 MCP 远程操作平台 | schema.json（物料零拷贝，registry 桥接） | 运行时 `list_materials` / `get_material_detail`，skill 内零物料事实 |

- **helper 内容**：纯 MCP 工作流方法论——`list_materials` 检索 → `get_material_detail` 拿 props 契约 → 填 schema（遵守 §4.1 zod 校验规则）→ `assemble_screen` / `upsert_component` 提交 → SSE 看效果迭代。零 specs、零 skeleton。
- **物料 payload 与 builder skill zip 解耦**：v2 池扩充通道（`injectSkill()`）不再复用 builder 产物 zip，定义独立 payload zip 格式（物料模块目录集合 + 清单），与 `import:material` / workspace 池同构。§3.4「skill 升级为 v1 AI 视图 + v2 物料分发载具双重身份」的表述**作废**，改为：builder skill 只服务 v1；v2 物料运输载体是独立 payload zip。
- **AGENTS.md「最终交付物是 large-screen-builder」定位句**：helper 落地后更新为双轨表述（避免文档先于实现失真）。
- 设计归属任务卡：`plans/task-2026-11-18-025-large-screen-helper.md`。

## 3. B · .scene-workspace（场景资产 monorepo）

### 3.1 B1 目录结构与 workspace 配置（2026-11-18 · 024 重构后实态）

```
.scene-workspace/
├── pnpm-workspace.yaml        # packages: ['scenes/*', 'packages/*']
├── package.json               # private: true, name: scene-workspace
├── metadata.db                # SQLite（§2.2）
├── materials.lock.json        # 物料池清单（registry 生成依据；键 = runtime.type，source: sync/inject）
├── assets/                    # 素材落盘（§5）：assets/<assetId>.<ext> + assets/<assetId>.meta.json
├── materials/                 # 共享物料池（B4 从主仓 docs/materials 同步；纯数据 + registry.ts；2026-11-18 024 定案：纯目录非 pnpm 包，workspace.yaml 只含 scenes/*，场景经 vite alias 解析）
├── renderer-dist/             # 渲染器 IIFE 产物（源：主仓 packages/screen-renderer/dist，B4 同步；场景包与 builder 只消费产物，不引 renderer 源码）
├── scenes/
│   └── <sceneId>/             # 每场景一个薄包（B2）
```

> 024 重构：原 `packages/renderer/`（源码副本）与 `packages/shared/`（类型副本）已删除——renderer 改为 IIFE 产物目录 `renderer-dist/`（对齐 skeleton 的 vendors 模式，修 bug 只改主仓包内重 build:renderer + sync）；shared 类型随物料池 registry 的 `ScreenRegistry` 类型自带，无需独立包。

- 独立 node_modules（独立 install），与主仓 pnpm store 共享缓存，无重复下载。
- 整体拷走即交付物：`.scene-workspace` 自包含（renderer IIFE 产物 + 物料池 + 全部场景），**不含**主仓任何路径引用——这是 D2 的验收口径（024 已验证：`check:mcp-isolation` PASS + 冷启动 E2E 通过）。

### 3.2 B2 场景薄包模板（2026-11-18 · 024 按 skeleton 实际形态重构）

```
scenes/<sceneId>/
├── package.json          # name: scene-<sceneId>；deps: {"@scene-shared/materials": "workspace:*"}；dev/build 脚本可独立跑
├── index.html
├── vite.config.ts        # 对齐 skeleton：renderer 产物源 = workspace 级 renderer-dist/（buildStart 自动拷入 public/vendors/）；base 按 /scenes/<sceneId>/
└── src/
    ├── main.tsx          # 入口（HashRouter）
    ├── App.tsx           # glob 收集 src/schemas/*.schema.json → 路由（#/home 等）
    ├── boot.ts           # 单 React 实例 + IIFE 懒加载（幂等）：注入 window.React/ReactDOM → 动态 import IIFE → create() 拿实例
    ├── schemas/home.schema.json   # ScreenSchema 落盘（mcp-server 写，C2 事务）
    └── components/
        ├── schema-screen/index.tsx  # 渲染容器（boot 拿渲染器实例 + setSchema）
        └── materials/registry.ts    # 场景物料注册表（mcp-server 重写，扁平条目）
```

- `registry.ts` 形态（024 定稿，boot 消费 `screenRegistry`）：

```ts
import { screenRegistry as __all, type ScreenRegistry } from '@scene-shared/materials/registry';
export const screenRegistry: ScreenRegistry = { 'digital-flop': __all['digital-flop'], /* ... */ };
```

- schema 初始内容：空 canvas（1920×1080）+ 空 sections 的 **v1 绝对定位形态**（渲染器直接可消费，见 §4.1 修订）；布局由对话逐块确定，不做模板枚举。
- builder 工作区页（E2）不依赖场景包自身 vite：直接 IIFE + `/@fs` 动态 import 场景 registry（双 React 副本隔离）；场景包 dev/build 用于独立运行/导出。

### 3.3 B3 create-scene 原子操作

主仓脚本 `scripts/create-scene.mjs`（`pnpm scene:create -- <title>`，也被 mcp-server `POST /internal/scenes` 复用）：

```
1. sceneId 生成：sc-<yyyyMMdd>-<4位随机 base36>（如 sc-20261118-k3f9），校验目录不存在
2. 脚手架：从 docs/skeleton 的场景包模板（模板入 _templates，非物料）复制 → scenes/<sceneId>/
   （写 package.json / schema.json / registry.ts / vite.config.ts）
3. 登记：INSERT scenes 行（status=active, schema_path, created_at）
4. install：pnpm install --filter scene-<id>（workspace 已含依赖，实际为秒级 symlink 操作）
5. 失败回滚：任一步失败 → 删除已建目录 + DELETE scenes 行（DB 与文件系统都恢复），exit 非 0 并输出失败 step
```

- 预算：步骤 2/3 毫秒级，步骤 4 因 workspace:* 依赖已装（共享 packages 不变时 pnpm 秒级返回）→ **整体 < 2s**。
- 首次初始化：`.scene-workspace` 不存在时 `pnpm workspace:init`（模板生成 monorepo 骨架 + 首次全量 install）。
- 并发：同一时刻仅允许一个 create-scene（脚本内文件锁 `.scene-workspace/.lock`，stale 锁 30s 自动清除）。

### 3.4 B4 双 monorepo 同步机制

主仓 → workspace 的同步是**单向拷贝**，对齐 `check:skeleton-mirror` 风格：

| 同步项 | 源（主仓） | 目标（workspace） | 命令 |
| --- | --- | --- | --- |
| renderer IIFE 产物 | `packages/screen-renderer/dist`（主仓先 `pnpm build:renderer`） | `renderer-dist/` | `pnpm workspace:sync` |
| 物料池 | `docs/materials` **全量**（2026-11-18 修订：不再蒸馏 playground 子集；playground 14 个物料是其子集） | `packages/materials/` | 同上 |

> 024 重构：shared 类型副本同步项已删除（§3.1 注）。`workspace:sync` 及全部 workspace 操作收敛进 `packages-platform/workspace-manager` TS 包（`@platform/workspace-manager`）：ensure / createScene / injectSkill / exportMaterials / reindex 为运行时 API（进程内调用，builder 已去 spawn 改直调）；`sync-from-repo` 为 CLI-only 子路径（主仓路径由 `--repo` 显式传入，生产链路禁止 import —— check:mcp-isolation 兜底）。

- 物料池形态（sync 自动生成，零手工注册）：拷入 `manifest.json / spec.md / data-model.md / code/ / examples/`，并按 `manifest.runtime.type` 自动生成 `packages/materials/registry.ts`（键 = runtime.type，值 = code 入口 re-export）；`schemaable: true` 的模块才进 registry。
- `pnpm workspace:sync`：执行上述拷贝 + registry 生成 + 目标侧 `pnpm install`；**每次 renderer/物料变更后必须重跑**（AGENTS.md 常用命令表补充）。
- `pnpm check:workspace-mirror`：校验同步无漂移（源 hash vs 目标 hash，不含 node_modules / scenes / metadata.db），进 CI 与本地门槛。
- 反向不同步：workspace 内场景私有物料永不回流主仓（P1 导出走打包，不走 sync）。

**运行时物料扩充通道（2026-11-18 增补，`workspace:inject-skill`）**：开发态/运行态两形态分离后的结论——

- 开发态（本仓）：物料唯一入口仍是 `import:material` 收料进 `docs/materials`，`export:skill` 出 `dist-skill/`（版本化分发物）。
- 运行态（生产/演示机）：无法跑收料管道，扩充 = 分发物料 payload zip → `pnpm workspace:inject-skill <payload.zip>`：解包物料模块目录 → 按 `runtime.type` 合入 workspace 物料池（同名覆盖 = 升级）→ 重生成 registry.ts → 立即可聊可渲染。**payload zip 格式独立定义，与 builder skill zip 解耦**（2026-11-18 修订 5，见 §2.3.3）。
- 开发态本机不绕 skill 一圈（sync 直拷 docs/materials）；inject 与 sync 的合入逻辑同源同一模块，两格式不漂移。
- 物料持有权一句话：**真源 docs/materials，运行时副本 workspace，AI 视图 skill，mcp/builder 零持有只读 workspace 池**。

### 3.5 B5 .gitignore 与命名

- 主仓 `.gitignore` 增：`.scene-workspace/`（整目录，metadata.db 与 node_modules 一并排除）。
- 排除例外：`!.scene-workspace/pnpm-workspace.yaml` 等骨架是否入库？**不入库**——骨架由 `workspace:init` 生成（模板在主仓 `scripts/workspace-template/`，受版本控制），保持 workspace「纯生成物 + 纯用户数据」语义。
- 命名：目录 `sceneId`（§3.3 规则）；内部包名 `scene-<sceneId>`；共享包 `@scene-shared/*`。

## 4. C · mcp-server 内部

### 4.0 C5 --root 路径契约（先行，约束其余各节）

- mcp-server 启动必传 `--root <abs-path>`（P0 = `<主仓根>/.scene-workspace`）；**进程内不出现任何主仓路径硬编码**。
- root 内可见物：`scenes/`、`packages/`、`assets/`、`metadata.db`。物料读取（material-repo）P0 读 root 下 `packages/materials/`（B4 同步产物），**不直读主仓 docs/materials**——保证「拷走即用」成立。
- `check:mcp-isolation` 增强一条：grep mcp-server 源码禁现 `docs/materials`、`../`、主仓目录字面量。

**SDK 与 HTTP 壳选型（2026-11-18 联网核实）**：

- MCP TS SDK **v2**（2026-07-28 spec RC 配套）已官方拆包为 `@modelcontextprotocol/server` / `client`，并提供 Node.js / **Express / Hono** 官方 thin adapters——hono 是一等公民，与 BFF 统一框架无重复造轮子风险；v1（`@modelcontextprotocol/sdk`）+ hono 自接也可行。开发卡以当时 SDK 稳定版实测为准。
- transport：SDK 官方推荐 **Streamable HTTP**（HTTP+SSE 仅向后兼容）。020 实测 Ekko 验证的是 http+SSE 形态——实现采用 SDK 的 Streamable HTTP 端点并保留 SSE 回退能力（SDK 内建），两种客户端形态均覆盖，不再单独维护纯 http+SSE 老路径。

### 4.1 C1 5 个 tool 的 zod schema

公共：`sceneId` **内部自动解析，用户/智能体零配置**（2026-11-18 定）：优先级 ① MCP 端点 URL 参数 `?sceneId=<id>`（Hermes 侧按场景配一条 MCP 连接时携带）→ ② 缺省取「最近更新的活跃场景」（演示单场景足够）。解析失败返回 `SCENE_NOT_FOUND`。tool 入参不传 sceneId。

```ts
// list_materials
in : { category?: enum(layout|chart|indicator|table|card|map|media|embed|decoration|feedback|form|business),
       keyword?: string }
out: { materials: Array<{ name: string, category: Category, description: string, tags: string[] }> }

// get_material_detail
in : { name: string }
out: { name, spec: string(md), dataModel: string(md),
       propsSchema: Record<string, { type, default?, required? }>,   // 由 spec Props 表结构化
       examples: Array<{ name, code: string }> }

// get_current_screen
in : {}
out: { screenId, version, schema: ScreenSchema }

// assemble_screen
in : { schema: ScreenSchema }      // v1 绝对定位形态（canvas + sections[]），全量替换
out: { ok: true, screenId, version }

// upsert_component（section 级：一个 section 视觉壳包一个物料组件，与 renderer types.ts 对形）
in : { section: {
         id?: string,              // 缺省 = 新增（自动生成 sec-<rand4>）；同 id = 原位替换（「换成翻牌器」）
         type: string,             // 物料名，必须在 registry（materials 池）内
         title?: string,           // 视觉壳标题（WidgetShell）
         x: number, y: number, w: number, h: number,   // canvas 内像素坐标，必填，越界校验
         props: Record<string, unknown>,   // 经该物料 propsSchema 惰性校验（未知键警告不阻断）
       } }
out: { ok: true, version, sectionId }
```

`ScreenSchema`（zod，与 `packages/shared` 同源 = renderer types.ts **同形**，不做二次方言）：

```ts
{ version: string,                       // 与 DB scenes.version（整数）一致，落盘转 string
  canvas: { width: number, height: number, mode?: ScaleMode, background?: string, backgroundImage?: string },
  sections: Array<{ id: string, type: string,
    layout: { x: number, y: number, w: number, h: number, zIndex?: number, title?: string, shell?: SectionShellDecl },
    props?: Record<string, unknown>, data?: SectionDataDecl, events?: SectionEventDecl[], subscribe?: string[] }> }
```

**布局预设（2026-11-18 修订，替代原 layout 枚举方案）**：预设只是**引导概念**——构图参考（标题条 + 左右堆叠小卡 + 中央大图 / 左右三栏等）进引导词（Hermes skill / tool description），智能体按概念主动逐块确认「放什么、多大、在哪」，产出即 v1 绝对定位 schema。**不做** layout 枚举、**不做** 模板→坐标转换层；renderer 契约零改动。

### 4.2 C2 写入事务性（顺序与回滚）

assemble_screen / upsert_component / create-scene 统一管线：

```
1. 内存锁定该场景写锁（§4.3）
2. zod 校验 + 物料 type ∈ registry 校验 + 素材引用（props 内 asset://id）存在性校验
   失败 → 返回 {code:'VALIDATION_FAILED', issues[]}，不落任何状态
3. 内存态更新（新 schema 对象，version+1）
4. 原子落盘：schema.json 写 <tmp> 同目录临时文件 → fsync → rename 覆盖（POSIX 原子；Windows rename-over 同样用于既有脚本，失败率可接受，失败则步骤 6 回滚）
5. DB 更新（scenes.version / updated_at）+ asset_refs 重算（diff 新旧 schema 的 asset:// 引用）
6. 失败回滚：4/5 任一步失败 → 内存态回退旧对象、旧 version；临时文件清理；返回 {code:'PERSIST_FAILED'}
7. SSE 广播 {type:'schema-updated', screenId, version, schema}（best-effort，广播失败不影响写成功）
8. 释放写锁，返回 ok
```

registry 写入（场景引入新物料时）：assemble/upsert 检测 schema 用到的 type 不在场景 registry → 自动向 `registry.ts` 追加 re-export 行（文本模板生成，非 AST）→ 纳入步骤 4 同一落盘批次（先写 registry 再写 schema，同锁内）。

### 4.3 C3 并发写策略

- **同场景串行化**：每场景一把内存 async mutex（`Map<sceneId, Promise>` 链式排队）；跨场景并行。
- version 单调递增：仅写锁内递增，DB 与 schema.json 内 version 一致；SSE 事件带 version，客户端可丢弃乱序旧事件。
- 进程崩溃恢复：内存态丢失后首个读操作从 schema.json 重建（文件为权威）；version 取 DB 与文件较大者。

### 4.4 C4 错误码表

MCP tool error 统一载荷（isError + 内容为下述 JSON 字符串）：

```json
{ "code": "VALIDATION_FAILED", "message": "schema 校验失败", "issues": [{ "path": "sections[0].components[1].type", "message": "unknown material 'foo-chart'" }] }
```

| code | 场景 | HTTP 语义参考 |
| --- | --- | --- |
| `VALIDATION_FAILED` | zod / registry / asset 引用校验失败（issues 透传 zod issues + 自定义 path） | 400 |
| `SCENE_NOT_FOUND` | 会话绑定场景不存在或已删除 | 404 |
| `SECTION_NOT_FOUND` | upsert 的 sectionId 不存在 | 404 |
| `PERSIST_FAILED` | 落盘/DB 失败（已回滚，可重试） | 500 |
| `LOCK_TIMEOUT` | 写锁等待 > 10s | 503 |
| `INTERNAL_ERROR` | 未分类（附 stack 摘要进日志，不进响应） | 500 |

智能体自纠约定：`VALIDATION_FAILED` 的 issues 必含可定位 path；`SCENE_NOT_FOUND` 提示智能体停止并告知用户。

## 5. D · 素材管理

### 5.1 D1 上传 / 落盘 / asset:// 索引

- 上传：BFF `POST /api/assets`（multipart，type: background|decoration|icon，≤5MB，白名单扩展名 png/jpg/svg/webp/mp4[P0 拒绝]）。
- 落盘：`assets/<assetId>.<ext>` + 旁车 `assets/<assetId>.meta.json`（`{id, name, type, ext, createdAt}`）。assetId = `as-<rand8>`。
- 索引：mcp-server `POST /internal/assets` 登记 DB `assets` 表（P0 与 asset_refs 分表）；访问 URL = BFF 静态服务 `/assets/<assetId>.<ext>`（Vite `publicDir` 之外，BFF 中间件直读 root/assets）。
- schema 内引用：props 值写 `asset://<assetId>`；renderer 渲染前经 shared 工具函数 `resolveAssetUrl` 替换为实际 URL（builder 侧注入映射表，场景包导出时替换为相对路径）。
- MCP 侧 `list_assets` / `get_asset`（chat-mcp.md §4）读 DB + meta。

### 5.2 D2 删除保护

- BFF `DELETE /api/assets/:id`：mcp-server 查 `asset_refs` 表（记录 `{assetId, sceneId, componentId}`，由 C2 步骤 5 的 diff 维护）→ 有引用则 `409 {code:'ASSET_IN_USE', refs:[...]}`（前端列出引用场景）；无引用则删文件 + meta + DB 行。
- DB 不可信兜底：删除前再全量 grep 各场景 schema.json 的 `asset://<id>`（场景数量小，可承受）。

### 5.3 D3 素材 REST 契约

| Method | Path | 入参 | 出参 |
| --- | --- | --- | --- |
| GET | `/api/assets` | `?type=` | `{assets: [{id, name, type, url, createdAt, refCount}]}` |
| POST | `/api/assets` | multipart | `{asset}` |
| DELETE | `/api/assets/:id` | — | `{ok}` 或 `409 ASSET_IN_USE` |
| PATCH | `/api/assets/:id` | `{name}` | `{asset}`（仅改名） |

## 6. E · SSE 与渲染链路

### 6.1 E1 事件载荷与重连语义

- 端点：`GET :8787/events?sceneId=<id>`（mcp-server 直出 SSE；builder 前端 EventSource 直连 8787，dev CORS 已开）。BFF 不做 SSE 转发（少一跳），跨域凭证无需求。
- 事件：

```
event: schema-updated
data: {"screenId":"sc-...","version":7,"schema":{...}}

event: heartbeat        # 每 15s，防代理断连
data: {}
```

- 重连：EventSource 原生自动重连；重连后前端先 `GET /api/scenes/:id`（BFF 读 mcp-server `GET /internal/screens/:id` 或直读文件）拉一次全量 + 用最大 version 对齐，后续事件 `version <= 本地` 则丢弃。
- 前端渲染刷新粒度 P0 = **整屏重挂**（schema 全量在事件里，screen-renderer 重挂成本可接受）；局部刷新留 P1。

### 6.2 E2 /screen/:sceneId 路由数据流

```
builder 工作区页 /workspace/:sceneId
  ├─ chat-panel：<iframe src="${HERMES_BASE_URL}/#/hermes/session/${activeSessionId}">
  └─ live-screen：动态 import(`@scene/${sceneId}/registry`) + fetch schema 初始态（GET /api/scenes/:id/schema）
        → <ScreenRenderer schema={...} registry={...}/>
        → EventSource(:8787/events?sceneId) onmessage → setState(新 schema) → 重挂
```

- 动态 import 的 sceneId 来自路由参数（用户输入），Vite 动态 alias（§2.6）运行时解析；未知场景 → 404 页。
- registry 热更新：C2 自动追加 registry.ts 行后，Vite HMR 会使动态 import 缓存失效，前端在收到 schema-updated 时同时 `import(/* @vite-ignore */ url + '?t=' + Date.now())` 强制取新 registry（简单粗暴，P0 够用）。
- 大屏/文档视图切换（021 定稿）：文档视图调 BFF `GET /api/scenes/:id/files`（只读文件树 + 内容，BFF 读 `scenes/<id>/` 目录，MCP 写入文件黄标 = mtime > 场景 createdAt 的 heuristic，P0 简化为「registry.ts 与 schema.json 标黄」）。

## 7. SQLite 表结构（D4 索引层全貌）

```sql
CREATE TABLE scenes (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'active',
  schema_path TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE scene_sessions (
  session_id TEXT PRIMARY KEY, scene_id TEXT NOT NULL REFERENCES scenes(id) ON DELETE CASCADE,
  activated INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL
);
CREATE TABLE assets (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, type TEXT NOT NULL, ext TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE asset_refs (
  asset_id TEXT NOT NULL REFERENCES assets(id) ON DELETE CASCADE,
  scene_id TEXT NOT NULL REFERENCES scenes(id) ON DELETE CASCADE,
  component_id TEXT NOT NULL, PRIMARY KEY (asset_id, scene_id, component_id)
);
-- P1: schema_versions (scene_id, version, snapshot_path, created_at)
```

重建命令 `pnpm workspace:reindex`：清空表 → 扫描 scenes/*/（schema.json + package.json title）与 assets/（meta.json）回填；scene_sessions 不可重建（Hermes 侧映射，损坏需人工重绑，文档标注）。

## 8. 与 hld.md 的差异（本文关闭/修订）

| hld 项 | 原表述 | 本文修订 |
| --- | --- | --- |
| §2.1 mcp-server `--root` 指向「builder 的场景数据目录」 | 目录未定义 | 定义为 `.scene-workspace/`（D2） |
| screen-store 职责 | 内存权威 + 落盘 | 归并入 mcp-server（表/文件结构见 §4），packages-platform 仍保留 screen-store/screen-events 作为 mcp-server 的内部模块划分 |
| 部署形态 | 未明确场景包运行方式 | D1/D3：builder 单工程多路由 + 场景包存在但不启动 |

## 8.5 数据库选型备注（2026-11-18 用户确认）

- P0 索引层**维持 SQLite**：metadata.db 定位是「workspace 文件的索引层，可重建、随目录拷走」，引入外部数据库会破坏「整体拷走即交付物」与演示零运维。
- Oracle 是 **P2 数据层**的数据源（chat-mcp.md §7.1 真实数据查询），届时经数据源配置接入，不参与场景/素材索引。P2 备用连接信息（用户提供，仅内网演示环境，勿入公开仓库）：

```
host: 10.10.5.94  port: 1521  sid: oracle
username: ovddb   password: root123
```

## 9. 留给开发卡（023 纵向切片）的事项

- hono app 骨架、zod schema 文件组织、mutex 实现等纯编码事项
- MCP initialize 携带 sceneId 的客户端侧配置（Hermes/Ekko 侧如何传，023 实测定）
- 文档视图文件树的 UI 细节
- `?t=` 强刷 registry 的实际必要性验证（若 Vite HMR 已覆盖则删）

## 变更记录

- 2026-11-18 初稿（覆盖任务卡 A1–E2 全部 21 项；关闭开放问题 1 = mcp-server 单写 / BFF 只读，开放问题 2 = 薄包带完整 registry）
- 2026-11-18 修订 2（023 开工前用户确认）：**布局预设降级为引导概念**——MCP 直接收 renderer 同形的 v1 绝对定位 schema（canvas + sections，删除原 layout 枚举与 components 嵌套方言），**不做** 模板→坐标转换层；`upsert_component` 语义改为 section 级（x/y/w/h 必填，同 id 原位替换）；初始 schema.json = 空 canvas(1920×1080) + 空 sections；预设构图（标题条 + 左右堆叠小卡 + 中央大图等）进引导词（skill / tool description），不进 schema 与代码。见 §3.2 / §4.1。
- 2026-11-18 修订 3（023 开工前用户确认，运行时/开发态分离）：① 物料池源改为 **docs/materials 全量**（不再蒸馏 playground），registry.ts 由 sync 按 `runtime.type` 自动生成；② 新增运行时扩充通道 **`workspace:inject-skill`**（skill 包 = 物料分发载具，解包 specs 合入 workspace 池）；③ builder 新增**物料库页**（列表/注入/卸载引用保护）进 P0；④ SQLite 驱动改 **`node:sqlite`**（替代 better-sqlite3，免原生编译）；⑤ `sceneId` 内部自动解析（URL 参数 → 最近活跃场景兜底），用户/智能体零配置。见 §2.2 / §2.3.1 / §3.4 / §4.1。
- 2026-11-18 修订 4（物料生命周期闭环定案）：① skill→Hermes 发布：ekko 无部署渠道，引导知识经对话框带入会话 + tool description 兜底，平台不做自动部署；② 新增 `workspace:export-materials`（现场物料导出 zip）+ 物料库页导出按钮，回流走既有 import:material 管道（三门槛 + review），本仓唯一真源不变；③ `materials.lock` 对账机制（sync/inject/手动改动更新）。见 §2.3.2。
- 2026-11-18 修订 5（AI 入口层补缺）：新增 §2.3.3 双轨 skill 定案——v1 builder（宿主仓写代码，`export:skill` 不动）+ v2 **large-screen-helper**（新增薄 skill，指导 Hermes 纯 MCP 工作流生成 schema.json，物料事实零内置）；物料 payload zip 与 builder skill zip 解耦，§3.4「skill 双重身份」表述作废。设计缺口归因：v2 从基础设施向上长，AI 入口层无人认领，对话中用户提问暴露。
- 2026-11-18 修订 6（024 workspace-manager 重构落地）：① workspace 操作收敛为 `packages-platform/workspace-manager` TS 包（运行时 API + CLI-only sync-from-repo）；② workspace 结构去 `packages/renderer` / `packages/shared`，renderer 改 `renderer-dist/` IIFE 产物（对齐 skeleton vendors 模式）；③ 场景模板按 skeleton 实际形态重构（src/schemas/home.schema.json + boot.ts 单 React 实例 + IIFE 懒加载 + 扁平 registry 条目 `{ component, name }`），builder 工作区页渲染改 IIFE + `/@fs` 直 import 场景 registry；④ D2 验收口径验证通过（check:mcp-isolation PASS + 冷启动 E2E：sync 57 物料 → 建场景 → MCP 写 schema/registry → SSE → 浏览器实渲染）。见 §3.1 / §3.2 / §3.4。
