# 达梦数据源账号表（重庆广电 PTV）

> 本地资料，`.trae` 已被 `.git/info/exclude` 排除，**禁止提交或外传**。来源：2026-12 用户提供的环境信息表。

## 实例

| 项 | 值 |
| --- | --- |
| 数据库类型 | 达梦（DM） |
| IP | `10.10.6.53` |
| 端口 | `5236` |
| 备注 | 应用程序与数据库部署在同一台机器上 |

## 系统级账号

| 类型 | 用户名 | 密码 |
| --- | --- | --- |
| DM 系统用户（超级管理员） | `SYSDBA` | `dmdb123456` |
| 操作系统用户 | `root` | `yiyangboco` |

## 模块账号

| 模块 | 用户名 | 密码 | 来源 | 负责人 | 实现方案 |
| --- | --- | --- | --- | --- | --- |
| 首页 | `dpdb` | `dpoptr` | AI coding | 金博 | 依据框架 AI 开发 |
| 资源管理 | `nrmdb` | `nrmoptr` | 低代码平台 | 冯海超 | 现有模块 |
| 端到端拓扑管理 | `topodb` | `topooptr` | 低代码平台 | 冯海超 | 现有模块 |
| 告警管理 | `fmdb` / `nmosdb` | `fmoptr` / `nmosoptr` | 综合监控 | 丁小孩 | 现有模块+轻量化调整 |
| 性能管理 | `kpidb` | `kpioptr` | 综合监控 | 曹阳 | 现有模块 |
| 质量监测分析 | `qltydb` | `qltyoptr` | AI coding | 金博 | 依据框架 AI 开发 |
| 端到端一键诊断 | `hlj_irms_rofh` | `hlj_irms_rofh` | 家宽系统 | 冯海超 | 现有模块+调整 |
| 大屏 | `dpdb` | `dpoptr` | AI coding | 金博 | 依据框架 AI 开发 |
| 报表 | `dpdb` | `dpoptr` | AI coding | 金博 | 依据框架 AI 开发 |
| 系统管理 | `authdb` | `authoptr` | 框架 | 金博 | 框架能力 |
| 数据采集 | 全库 | 全库 | 统一采集/资源采集 | 曹阳/冯海超 | 现有模块 |
| 软探针采集 | `qltydb` | `qltyoptr` | 统一采集 | 陈明德/曹阳 | 预研开发 |

## 本产品（oss-broadnet-cq）当前实际使用

连接串格式：`dm+dmPython://<用户>:<密码>@10.10.6.53:5236`（达梦用户名即 schema）。

| 配置文件 | 键 | 用户 | 是否迁移 |
| --- | --- | --- | --- |
| `backend/.env` | `DATABASE_URL` | `authdb` / `authoptr` | 系统库，alembic 管理版本 |
| `backend/.env.datasources` | `NRMDB_DATABASE_URL` | `nrmdb` / `nrmoptr` | 否（外部维护，只查询） |
| `backend/.env.datasources` | `DPDB_DATABASE_URL` | `dpdb` / `dpoptr` | 否（外部维护，只查询） |
| `backend/.env.datasources` | `QLTYDB_DATABASE_URL` | `qltydb` / `qltyoptr` | 是（应用自有，`-x datasource=qltydb`） |

尚未接入的账号（topodb / fmdb / nmosdb / kpidb / hlj_irms_rofh）属于未登记模块，接入前先在 `apps/oss-broadnet-cq/docs/specs/` 登记 spec。

## 相关文件

- `apps/oss-broadnet-cq/backend/.env`（本地，git 忽略）
- `apps/oss-broadnet-cq/backend/.env.datasources`（本地，git 忽略）
- 产品 README 数据库一节：`apps/oss-broadnet-cq/README.md`
