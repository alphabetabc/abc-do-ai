# vision.md

## 定位

PTV 端到端运维系统（重庆广电），面向 IPTV 终端与传输链路网元的运维分析。

## 北极星

运维人员在一个入口完成 IPTV 质差的发现、定位与处置。

## 现状基线

- 首页 `/dashboard`：登录与应用壳验证，快捷入口见 `frontend/src/pages/dashboard/shortcuts.ts`。
- 质量检测分析 `/quality-analysis`：4 个二级、16 个三级页面（spec 001），数据沉淀在 `qltydb`。
- 业务路由、数据模型与接口契约的权威文档在 `docs/design/`。

## Do-Not

- 不改框架仓 `packages/*`；本产品仓只改 `frontend/`、`backend/`、`deploy/`、`docs/`。
- 不把密钥与真实口令写进文档、仓库或 skill。

## 假设与依赖

- 质量指标由外部探针上报；本应用只负责沉淀、判定、展示与处置记录。
- `qltydb` 由本应用建表与迁移；`nrmdb`、`dpdb` 为外部只读库。
- 构建与部署依赖框架 monorepo；本检出是其中的产品子树。
