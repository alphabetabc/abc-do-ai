# scripts/ · 机械 I/O

只做 symlink / 校验类机械操作，不为临时状态发明持久机制。

| 脚本 | 用途 |
| --- | --- |
| `sync-symlinks.mjs` | 把 `fedx-next-admin-project-context/env/AGENTS.md` 链接到项目标准入口 |
| `setup-rules.mjs` | 把 `fedx-next-admin-project-context/env/rules/*.md` 以相对目标 symlink 部署到 IDE rules 目录（Windows EPERM 时降级硬链接） |

调用参数见各脚本 `--help`。同名冲突不覆盖，交人工处理。
