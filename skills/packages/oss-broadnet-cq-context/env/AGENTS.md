# AGENTS.md

本仓项目治理 skill 为 `oss-broadnet-cq-context`。接手会话时先读该 skill 的 `oss-broadnet-cq-context/SKILL.md`，再按 Pointer Map 加载上下文。

## 文档权威

- 产品文档入口：`docs/index.md`；冲突时的权威顺序以该文件正文为准。
- `docs/` 属公司项目文档树，只随代码同步做简单维护，本 skill 不复写其正文。
- `docs/` 不引用本 skill 内部资料；本 skill 也不搬运 docs 正文。

## 可观察范围

- 可观察：仓库根、`frontend/`、`backend/`、`deploy/`、`docs/`、根配置文件。
- 不可观察：任何 `.env*`、`.opencode/skills/*/local.env`、`data/` 下的真实数据、`.git` 内部对象、`node_modules/`、`dist/`。

## Do-Not

- 不改框架仓 `packages/*`；本产品仓只改 `frontend/`、`backend/`、`deploy/`、`docs/`。
- 不把密钥、真实口令写进文档、仓库或 skill。

## 质量门槛与外部依赖

- 前端：在 `frontend/` 运行 `pnpm lint`、`pnpm build`。
- 后端：无独立测试脚本；改动后至少验证应用可导入、迁移命令可解析。
- `@fedx/framework-frontend` 与 `framework-backend` 指向本检出外的框架 monorepo；本仓独立检出内不可直接执行 monorepo 级安装与构建。

## 维护责任与节奏

- 公司项目，简单维护。
- 节奏：`free 按需`；优先级唯一入口 `oss-broadnet-cq-context/plans/roadmap.md`。
