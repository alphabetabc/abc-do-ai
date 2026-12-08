# scripts/ · 机械 I/O

只做 symlink / 校验类机械操作，不为临时状态发明持久机制。

| 脚本 | 用途 |
| --- | --- |
| `oss-broadnet-cq-context/scripts/sync-symlinks.mjs` | 将 `env/AGENTS.md`、`env/package.json`、`env/.editorconfig` 链接到项目根 |
| `oss-broadnet-cq-context/scripts/setup-rules.mjs` | 将 `oss-broadnet-cq-context/env/rules/*.md` 链接到 IDE rules 目录 |

在 skill 根目录执行：

```text
node scripts/setup-rules.mjs --target 项目根绝对路径
node scripts/sync-symlinks.mjs --help
```

默认不执行；仅在用户明确要求同步时运行。`setup-rules` 跳过 `README.md`；同名冲突默认不覆盖，`--force` 仅替换 symlink（普通文件仍拒绝）。必须在执行沙箱外运行：沙箱可能把新建 symlink 的物理 target 重写到缓存镜像路径，脚本创建后会用跨进程 readlink 校验，发现重写即报错（exit ≠ 0）。
