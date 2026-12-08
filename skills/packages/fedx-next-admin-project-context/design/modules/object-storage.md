# 对象存储（spec 004，optional）

## 职责

MinIO / S3 / Local 统一存储抽象，供产品内部读写大二进制；默认关闭。

## 关键机制

- `services/object_storage/` 抽象 + 三实现（base / local / s3）。
- 不暴露通用 `/files` REST。
- Capability Registry 键 `storage.object-storage`，默认关闭。
- Shell 静态资产（Logo / 头像 / 图标）走本地文件系统，独立于本能力。

## 前端入口

无独立页面。

## 后端入口

- `packages/framework-backend` 内 `services/object_storage/{base,local,s3}.py`
- Shell 小文件走 `api/v1/assets.py`

## 产品边界

- 产品按 Capability 启用并自配 bucket。
- 无通用文件管理 UI。

## 权威文档

- `packages/framework-docs/specs/004-object-storage/spec.md`
- `packages/framework-docs/specs/004-object-storage/acceptance-tests.md`
