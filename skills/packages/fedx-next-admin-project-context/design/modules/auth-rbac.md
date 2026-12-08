# 认证与 RBAC（spec 001）

## 职责

登录（用户名 + 密码 + 验证码）、JWT、强制改密、菜单级与操作级 RBAC、可信伙伴 SSO 换票。

## 关键机制

- 强制改密：`mustChangePassword` 时仅放行 `/change-password`。
- 操作级 RBAC：权限码默认 deny，后端 `require_permission(code)`（`api/deps.py`）；内置 `admin` bypass。
- 前端权限：`usePermission` + `<Permission>` 组件。
- SSO：可信伙伴 JWT ticket 换票，免验证码；`createIfNotExists` 自动开户。

## 前端入口

- `packages/framework-frontend/src/pages/login/`
- `packages/framework-frontend/src/pages/change-password/`
- `packages/framework-frontend/src/pages/sso-callback/`
- `packages/framework-frontend/src/hooks/usePermission.ts`
- `packages/framework-frontend/src/components/Permission/`

## 后端入口

- 路由与服务：`api/v1/auth.py`、`core/security.py`、`core/captcha.py`、`services/auth_tokens.py`、`sso_service.py`
- 数据表：`sys_user`、`sys_sso_provider`、`sys_sso_ticket_used`、`sys_user_sso_identity`

## 产品边界

- SSO 核心 claims 归框架契约；产品专有 claims（如外部凭据）放产品 `docs/design/extensions/`（ADR-002），不得写入框架契约。

## 权威文档

- `packages/framework-docs/specs/001-authentication/spec.md`
- `packages/framework-docs/specs/001-authentication/acceptance-tests.md`
- `packages/framework-docs/specs/001-authentication/sso-partner-guide.md`
