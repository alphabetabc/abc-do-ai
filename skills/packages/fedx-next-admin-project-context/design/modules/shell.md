# 应用壳（spec 000）

## 职责

统一鉴权后 Shell：antd Layout + 自研 MainLayout、路由守卫、动态菜单、多页签与保活、iframe 嵌入。公开页仅 `/login`、`/change-password`、`/sso/callback`、403、404。

## 关键机制

- 多页签保活：`react-activation`，`AliveScope` + `KeepAlive saveScrollPosition`；页签列表不跨浏览器刷新持久化。
- 布局：mix / side / top 三模式，单/多页签可切；固定页签为 `defaultRoutePath`。
- 无权限直链进 403；全站无面包屑。

## 前端入口

- `packages/framework-frontend/src/router/index.tsx`：`createAppRouter`，参数 `businessRoutes` / `standaloneRoutes` / `shellToolbar` / `basename` / `dashboardElement`
- `packages/framework-frontend/src/layouts/MainLayout.tsx`
- `packages/framework-frontend/src/activationSetup.ts`
- `packages/framework-frontend/src/components/PageContainer`、`PageCard`

## 后端依赖

消费 `/api/v1/users/me` 与 `/platform/settings/shell`（`packages/framework-backend` 内 `api/v1/users.py`、`platform_settings.py`），框架不设壳专属新表。

## 产品边界

- 顶栏工具区只留扩展槽，产品经 `shellToolbar` 注入；框架不内置外部运行时连接 UI（ADR-001）。
- 业务页面经 `businessRoutes` 注册，不复制 Shell。

## 权威文档

- `packages/framework-docs/specs/000-framework/spec.md`
- `packages/framework-docs/specs/000-framework/acceptance-tests.md`
- 同目录：`toolbar-config-guide.md`、`embed-partner-guide.md`、`i18n-guide.md`、`version-release-guide.md`
