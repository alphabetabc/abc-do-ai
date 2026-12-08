# 日志中心（spec 003）

## 职责

操作审计 / 登录日志 / 系统异常的统一查询页与上报链路；查询侧只读消费审计与登录表。

## 关键机制

- 写侧 SDK：`record_audit`（`services/logging_platform.py`）+ audit_dispatcher；写操作审计必用。
- 数据范围：org_tree 复用 `data_scope_service`。
- 异常上报防递归风暴：client-exceptions 通道有限流语义。
- 事件中文名走字典 `sys_audit_event`。
- 审计不存密码 / secret / body。

## 前端入口

- `packages/framework-frontend/src/pages/log-center/{operation-logs,login-logs,exception-logs}/`
- `packages/framework-frontend/src/api/logCenter.ts`

## 后端入口

- 路由与服务：`api/v1/{log_center,audit_logs}.py`、`services/{logging_policy,exception_dispatcher,log_center_service}.py`
- 数据表：`sys_audit_log`、`sys_login_log`、`sys_exception_log`

## 产品边界

- 使用 / 行为统计不做；产品自建统计表可挂子菜单。
- 审计分层开关由平台设置控制。

## 权威文档

- `packages/framework-docs/specs/003-log-center/spec.md`
- `packages/framework-docs/specs/003-log-center/acceptance-tests.md`
- 同目录：`logging-platform-sdk.md`、`data-model-extensions.md`
