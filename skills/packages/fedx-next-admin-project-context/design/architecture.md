# architecture.md

## 技术栈

| 层 | 选型 |
| --- | --- |
| 前端 | React 19、Ant Design 6、自研 Shell（antd Layout）、react-activation、TanStack Query、Vite 8、TypeScript |
| 后端 | FastAPI、SQLAlchemy 2、Alembic |
| 数据库 | PostgreSQL 16（默认）或达梦，由 `DATABASE_URL` 选择方言 |
| 包管理 | pnpm 工作区 + uv 工作区 |
| 部署 | Docker Compose；根 `docker-compose.yml` 按 `APP` 隔离镜像、容器与库名 |

## 仓库结构概要

| 路径 | 职责 |
| --- | --- |
| `packages/framework-docs` | 框架权威文档：design / specs 000–004 / skills / workflows / standards |
| `packages/framework-frontend` | Shell、系统页、框架 API、Query、路由工厂 |
| `packages/framework-backend` | `sys_*` 模型、auth 与系统路由、框架 Alembic baseline |
| `apps/app-template` | 脚手架薄应用（其 `frontend` 为 pnpm workspace 成员） |
| `apps/<product>` | 本地挂载的产品仓，框架 git 不跟踪（`.gitignore` 排除 `app-template` 外的 `apps/*`） |
| `scripts/` | `clone-app`、`resolve-app`、`run-app`、`install-deps`、`check-repo-boundaries` 等工具链 |
| 根配置 | `pnpm-workspace.yaml`（三框架包 + `app-template/frontend`）、`pyproject.toml`（uv 仅含 framework-backend）、`dev.mjs`、`mise.toml`、`.env.example` |

## 包边界

- 前端：`createAppRouter({ businessRoutes, shellToolbar })`；产品或模板只注册业务路由与工具栏，不复制 Shell。
- 后端：`include_framework_routers(app)` 挂框架路由；产品用 `register_business_routers` 注入业务路由，不修改框架包。
- 依赖：`app-template` 用 `workspace:*` 与 path 依赖；挂载产品用 `link:../../../packages/framework-frontend` 与 `framework-backend` path 依赖，自带 `frontend/pnpm-lock.yaml`，不得写入框架根 lock。
- 迁移：框架 baseline 在已安装的 `framework_backend`；产品 migration 追加到 `apps/<product>/backend/alembic/versions/<dialect>/`，由产品 `env.py` 挂接。

## 关键决策

| 决策 | 权威 |
| --- | --- |
| Shell 顶栏工具区只提供扩展槽，框架不内置外部运行时连接 UI | `packages/framework-docs/design/decisions/adr-001-shell-extension-slot.md` |
| SSO 核心 claims 归框架，产品专有 claims 放产品 `docs/design/extensions/` | `packages/framework-docs/design/decisions/adr-002-sso-core-vs-product-extensions.md` |
| PostgreSQL / 达梦双方言 Alembic，revision id 对齐 | `packages/framework-docs/design/decisions/adr-004-multi-dialect-alembic.md` |
| 框架仓与产品仓提交边界 | `packages/framework-docs/standards/repo-boundaries.md` |

## 文档权威

- 框架：`packages/framework-docs/index.md`（design、specs、skills、workflows、standards）。
- 产品：`apps/<product>/docs/index.md`（design、specs 000+）。
- 冲突顺序见仓库根 `AGENTS.md`。
