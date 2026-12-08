# user-story-map.md

## 角色

| 角色 | 职责 |
| --- | --- |
| 框架维护者 | 演进 `packages/framework-*`，维护框架 spec / design，管理 `app-template` 与工具链 |
| 产品开发者 | 从 `app-template` 建独立产品仓，注册业务路由 / 工具栏 / 后端路由，维护产品 docs 与迁移 |
| 平台管理员 | 通过系统管理配置用户、角色、菜单、组织、字典、动作、平台设置与日志策略 |
| 业务用户 | 登录或 SSO 后经 Shell 菜单进入业务页，在页签内完成业务操作 |

## 主旅程

### 1. 框架演进

1. 在 `packages/framework-docs/specs/` 评审框架 spec（000–004）。
2. 实现 `packages/framework-*` 并回填 design / acceptance-tests。
3. 框架仓打 tag；产品在 `app.yaml` 的 `framework.ref` 对齐。

### 2. 新产品接入

1. 复制 `apps/app-template` 为独立 Git 仓，改包名、库名与 `app.yaml` 端口。
2. 填写产品 `docs/index.md`、`docs/design/product-overview.md`，登记业务 spec 000+。
3. 注册 `businessRoutes` / `shellToolbar`、`register_business_routers`，追加产品 migration。
4. 本地挂载到 `apps/<product>/`，`APP=<product> pnpm install:all` 与 `pnpm dev` 联调。

### 3. 管理员配置

1. 首次登录强制改密。
2. 配置菜单、角色与权限码，分配组织与字典。
3. 在日志中心查询操作、登录、异常记录。

### 4. 业务用户使用

1. 经 `/login` 或 `/sso/callback` 完成认证。
2. 按菜单级 RBAC 进入 Shell，多页签切换业务页。
3. 按操作级权限码执行业务操作；写操作产生审计。
