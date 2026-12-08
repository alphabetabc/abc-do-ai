# architecture.md

## 技术栈

- 前端：React 19、antd 6、Vite 8、TypeScript 6、React Router 7、i18next、TanStack Query；基于 `@fedx/framework-frontend`。
- 后端：FastAPI、SQLAlchemy 2.0（`>=2.0.50,<2.1`）、Alembic、达梦驱动 `dmPython` + `dmSQLAlchemy 2.0`；Python >= 3.12。
- 构建：前端 `pnpm`；后端 `uv`；部署 Docker Compose。

## 仓库结构概要

```text
frontend/   React 应用：App.tsx 壳路由、pages/dashboard、pages/quality、api、i18n
backend/    FastAPI：app/main.py、app/datasources.py、app/routers/quality.py、app/services/、app/models/quality/
deploy/     Compose 编排、env 模板、启停脚本
docs/       公司产品文档：design/ 与 specs/
```

- 前端业务路由在 `frontend/src/pages/quality/routes.tsx`，经 `createAppRouter({ businessRoutes })` 注册。
- 后端业务接口在 `backend/app/routers/quality.py`，前缀 `/api/v1/quality`。
- 结构权威文档：`docs/design/architecture.md`、`docs/design/data-models.md`、`docs/design/routes-business.md`。

## 数据边界

| 数据源 | 用户 | 用途 | 迁移 |
| --- | --- | --- | --- |
| 系统库 | `authdb` | 框架 `sys_*`、登录、RBAC | `alembic upgrade head` |
| 资源库 | `nrmdb` | 资源管理，只查询 | 否 |
| 大屏库 | `dpdb` | 大屏 / 报表，只查询 | 否 |
| 质量库 | `qltydb` | 质量检测分析，应用自有 | `alembic -x datasource=qltydb upgrade head` |

- 系统库连接串在 `backend/.env`；三个业务库连接串在 `backend/.env.datasources`。
- 框架 `Settings` 拒绝 `.env` 未知键，两文件不可合并。

## 质量模块（spec 001）

- 路由：`/quality-analysis` 下 4 个二级、16 个三级页面；菜单由迁移幂等写入 `sys_menu`。
- 接口：37 条路径；列表统一返回 `{code, message, data}`，`data` 含 `columns`、`items`、`total`、`page`、`size`。
- 表：`qltydb` 内 21 张 `qm_*` 表，模型在 `backend/app/models/quality/`，独立 Alembic 修订树。
- 阈值：判定统一读 `qm_threshold`，前端不硬编码门限。
- 契约详见 `docs/specs/001-quality-analysis/spec.md` 与 `docs/design/api/README.md`。

## 运行与部署

- 本地端口：前端 20020、后端 20021（`app.yaml`）。
- 容器端口：前端 80→20020，后端 8000→20021；nginx 将 `/api` 反代到后端。
- 镜像内置达梦驱动；部署说明见 `deploy/README.md`。

## 关键决策

- `qltydb` 独立迁移树，首个修订不继承框架修订。
- 框架依赖 `@fedx/framework-frontend` 与 `framework-backend` 指向检出外 monorepo；独立检出内不可执行 monorepo 级安装与构建。
- 前端 `buildId` 取自 `.git`；无 `.git` 的构建会退化为 `local-*`。
