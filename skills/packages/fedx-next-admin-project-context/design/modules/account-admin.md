# 账号管理（spec 002）

## 职责

用户 / 角色 / 菜单 / 权限码 / 组织 / 字典 / 动作 / SSO 提供方 / 平台设置的系统管理页与 API。

## 关键机制

- 权限码登记：`{域}:{资源}:{操作}` 命名；角色严格模式绑定。
- 字典 SDK：前端 `useDict` / `DictSelect`。
- 动作：`sys_action` 多 kind 执行器（http_request / ws_publish / host_post_message）。
- 平台设置：单行策略 deep-merge；key 为固定枚举。
- 重置密码后触发强制改密。

## 前端入口

- `packages/framework-frontend/src/pages/system/{users,roles,menus,permissions,organizations,dictionaries,actions,settings}/`
- `packages/framework-frontend/src/pages/account/sso-providers/`

## 后端入口

- 路由：`api/v1/{users,roles,menus,permissions,organizations,dictionaries,actions,sso_providers,platform_settings}.py`
- 数据表：`sys_role`、`sys_menu`、`sys_permission`、`sys_dict_type`、`sys_dict_item`、`sys_action`、`sys_setting`、`sys_organization`

## 产品边界

- 框架不 seed 业务权限码；产品权限码在产品内登记。
- 平台设置 key 固定枚举，不自造。
- 字典与动作可被产品扩展事件与 kind。

## 权威文档

- `packages/framework-docs/specs/002-account-administration/spec.md`
- `packages/framework-docs/specs/002-account-administration/acceptance-tests.md`
- 同目录：`dictionary-sdk-guide.md`、`action-kind-catalog.md`、`action-invoke-guide.md`
