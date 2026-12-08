# vision.md

## 定位

企业后台框架模板 monorepo：文档 + 可运行代码。框架能力为 000–004（应用壳、认证鉴权、账号管理、日志中心、对象存储可选）与 `apps/app-template` 薄应用。业务产品以独立 Git 仓维护，本地挂载到 `apps/<product>/` 联调。

## 北极星

新增产品不改框架代码；框架仓与产品仓提交边界严格分离。

## 禁止清单

1. 无对应 spec 不实现业务页面，不臆造需求。
2. 产品文档、业务代码、产品专有配置不进框架仓；业务设计只在 `apps/<product>/docs/`。
3. `packages/` 只跟踪 `framework-docs`、`framework-backend`、`framework-frontend`，不加第四个包。
4. 产品专有概念、SSO claims、业务表与代理接口不写入框架 spec / design / OpenAPI。

## 假设

- 框架升级与产品发布解耦：框架打 tag，产品在 `app.yaml` 的 `framework.ref` 对齐。
- 需要新增框架能力时，单独开框架任务或 MR，不与产品业务变更混在同一提交。
- 本地可挂载多个产品；框架仓对 `apps/<product>` 无 git 变更。
