#!/usr/bin/env node
// sync-symlinks.mjs · 资产隔离 symlink 同步
//
// 角色：
//   把 skill 内 `env/` 的标准入口资产链接到项目根：
//   `env/AGENTS.md` → `AGENTS.md`；`env/package.json` → `package.json`；
//   `env/.editorconfig` → `.editorconfig`。
//   不自动推断目标、不自动覆盖已有文件、不读取/解释规则内容。
//
// 调用：
//   node scripts/sync-symlinks.mjs --target <项目根绝对路径> [--entry <AGENTS 入口名>] [--force]
//
// 行为（冲突严格化）：
//   1. --target 不传 → 只做健康校验，不创建任何 symlink
//   2. 目标位置已存在同名文件 / symlink / 目录 → **直接报错**并退出，由用户决定
//   3. 不写入跨平台硬编码路径（Windows / Unix 由 Node.js 原生 fs 处理）
//   4. 不假设目标系统或权限模型
//   5. 只做：① 检查源文件存在；② 创建 symlink；③ 校验健康状态（三项都是机械 I/O）
//   6. 已指向同一源 → 幂等成功；探测冲突用 lstat（含断链 symlink）
//   7. 必须在执行沙箱外运行：沙箱可能把新建 symlink 的物理 target 重写到缓存镜像路径；
//      创建后用跨进程 readlink 校验物理值，发现重写即报错退出

import { execFileSync } from "node:child_process";
import { existsSync, lstatSync, symlinkSync, readlinkSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SKILL_ROOT = resolve(__dirname, "..");

// ---- 配置：默认源 / 目标 / 入口名（约定优于配置） ----
const ASSETS = [
  { sourceRel: "env/AGENTS.md", entry: "AGENTS.md", customEntry: true }, // 项目级 AI 工作守则
  { sourceRel: "env/package.json", entry: "package.json", customEntry: false }, // 仓库根入口配置
  { sourceRel: "env/.editorconfig", entry: ".editorconfig", customEntry: false }, // 编辑器基线
];

// ---- 参数解析 ----
function parseArgs(argv) {
  const out = { target: null, entry: "AGENTS.md", force: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--target" || a === "-t") {
      out.target = argv[++i];
    } else if (a === "--entry" || a === "-e") {
      out.entry = argv[++i];
    } else if (a === "--force") {
      out.force = true;
    } else if (a === "--help" || a === "-h") {
      printHelp();
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  return out;
}

function printHelp() {
  console.log(`Usage:
  node scripts/sync-symlinks.mjs [--target <project-root>] [--force] [--entry <filename>]

Options:
  --target, -t   项目根绝对路径；不传则只做健康校验
  --entry,  -e   AGENTS.md 的入口文件名（默认 AGENTS.md；package.json 固定）
  --force        强制替换已存在的同名 symlink / 文件（目录仍拒绝）
  --help,  -h    显示本帮助

Examples:
  # 健康校验（仅校验，不创建）
  node scripts/sync-symlinks.mjs

  # 创建 AGENTS.md 与 package.json symlink 到项目根
  node scripts/sync-symlinks.mjs --target /path/to/project

  # 自定义 AGENTS 入口文件名
  node scripts/sync-symlinks.mjs --target /path/to/project --entry CLAUDE.md

Safety:
  - 同步 env/AGENTS.md、env/package.json 与 env/.editorconfig
  - 同名冲突直接报错（不覆盖），除非显式 --force
  - 已指向同一源时幂等成功
  - 必须在执行沙箱外运行；沙箱可能重写 symlink target（脚本会跨进程校验并报错）
  - 跨平台路径由 Node.js 原生 fs 处理，不硬编码
`);
}

/** 路径是否已有条目（含断链 symlink；existsSync 对断链返回 false） */
function linkExists(p) {
  try {
    lstatSync(p);
    return true;
  } catch {
    return false;
  }
}

function readLinkAbs(linkPath) {
  try {
    const raw = readlinkSync(linkPath);
    return resolve(dirname(linkPath), raw);
  } catch {
    return null;
  }
}

/** Windows 路径大小写不敏感；统一按平台比较 */
function samePath(a, b) {
  if (!a || !b) return false;
  return process.platform === "win32"
    ? a.toLowerCase() === b.toLowerCase()
    : a === b;
}

/** 用新进程 readlink 获取物理 target（同进程 readback 可能只看到沙箱的逻辑视图） */
function crossProcessReadLinks(links) {
  const code =
    'const fs=require("fs");' +
    "const links=JSON.parse(process.argv[1]);" +
    "console.log(JSON.stringify(links.map((p)=>{try{return fs.readlinkSync(p)}catch{return null}})));";
  try {
    const out = execFileSync(process.execPath, ["-e", code, JSON.stringify(links)], {
      encoding: "utf8",
    });
    return JSON.parse(out.trim().split(/\r?\n/).pop());
  } catch {
    return links.map(() => null);
  }
}

// ---- 健康校验 ----
function checkHealth(linkPath, expectedSourceAbs = null) {
  if (!linkExists(linkPath)) {
    return { ok: false, reason: "missing" };
  }
  const lst = lstatSync(linkPath);
  if (!lst.isSymbolicLink()) {
    return { ok: false, reason: "not-a-symlink" };
  }
  let target;
  try {
    target = readlinkSync(linkPath);
  } catch {
    return { ok: false, reason: "unreadable" };
  }
  const absTarget = resolve(dirname(linkPath), target);
  if (!existsSync(absTarget)) {
    return { ok: false, reason: "broken", target, absTarget };
  }
  if (expectedSourceAbs && !samePath(absTarget, resolve(expectedSourceAbs))) {
    return { ok: false, reason: "wrong-target", target, absTarget };
  }
  return { ok: true, target, absTarget };
}

// ---- 主流程 ----
function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (e) {
    console.error(`[sync-symlinks] ${e.message}`);
    printHelp();
    process.exit(2);
  }

  const assets = ASSETS.map((a) => ({
    ...a,
    entry: a.customEntry ? args.entry : a.entry,
  }));

  // 源校验：任一缺失即退出，避免部分同步
  for (const asset of assets) {
    const sourceAbs = join(SKILL_ROOT, asset.sourceRel);
    if (!existsSync(sourceAbs)) {
      console.error(`[sync-symlinks] source not found: ${sourceAbs}`);
      process.exit(1);
    }
  }

  // 健康校验模式：--target 未传
  if (!args.target) {
    console.log(`[sync-symlinks] health-check only (no --target provided)`);
    let failed = false;
    for (const asset of assets) {
      const sourceAbs = join(SKILL_ROOT, asset.sourceRel);
      const targetPath = join(process.cwd(), asset.entry);
      const r = checkHealth(targetPath, sourceAbs);
      if (r.ok) {
        console.log(`[sync-symlinks] OK: ${targetPath} -> ${r.target}`);
      } else {
        console.log(`[sync-symlinks] NOT OK (${r.reason}): ${targetPath}`);
        failed = true;
      }
    }
    process.exit(failed ? 1 : 0);
  }

  // 创建模式：--target 已传
  const targetRoot = resolve(args.target);
  if (!existsSync(targetRoot)) {
    console.error(`[sync-symlinks] target root not found: ${targetRoot}`);
    process.exit(1);
  }
  let targetRootStat;
  try {
    targetRootStat = lstatSync(targetRoot);
  } catch (e) {
    console.error(`[sync-symlinks] cannot stat target root: ${e.message}`);
    process.exit(1);
  }
  if (!targetRootStat.isDirectory()) {
    console.error(`[sync-symlinks] target root is not a directory: ${targetRoot}`);
    process.exit(1);
  }

  let exitCode = 0;
  const createdLinks = []; // 本轮新建的链接，用于沙箱重写检测

  for (const asset of assets) {
    const sourceAbs = join(SKILL_ROOT, asset.sourceRel);
    const linkPath = join(targetRoot, asset.entry);

    if (linkExists(linkPath)) {
      let absExisting = null;
      try {
        if (lstatSync(linkPath).isSymbolicLink()) {
          absExisting = readLinkAbs(linkPath);
        }
      } catch {
        /* fall through to conflict / force */
      }

      // 幂等：已指向同一源 → 跳过
      if (samePath(absExisting, resolve(sourceAbs))) {
        console.log(`[sync-symlinks] already linked: ${linkPath} -> ${absExisting}`);
        continue;
      }

      if (!args.force) {
        console.error(`[sync-symlinks] conflict: ${linkPath} already exists.`);
        console.error(`  existing -> ${absExisting ?? "(not-a-symlink/unreadable)"}`);
        console.error(`  wanted   -> ${sourceAbs}`);
        console.error(`  Refusing to overwrite. Use --force if you really mean it.`);
        exitCode = exitCode || 3;
        continue;
      }

      // --force: 仅移除文件或 symlink，不递归删目录
      try {
        const st = lstatSync(linkPath);
        if (st.isDirectory() && !st.isSymbolicLink()) {
          console.error(`[sync-symlinks] --force refused: ${linkPath} is a directory`);
          exitCode = exitCode || 4;
          continue;
        }
        rmSync(linkPath, { recursive: false, force: false });
        console.log(`[sync-symlinks] --force: removed existing ${linkPath}`);
      } catch (e) {
        console.error(`[sync-symlinks] --force failed to remove ${linkPath}: ${e.message}`);
        exitCode = exitCode || 4;
        continue;
      }
    }

    // 创建 symlink
    try {
      symlinkSync(sourceAbs, linkPath);
      console.log(`[sync-symlinks] created: ${linkPath} -> ${sourceAbs}`);
    } catch (e) {
      console.error(`[sync-symlinks] failed to create symlink: ${e.message}`);
      exitCode = exitCode || 5;
      continue;
    }

    // 创建后健康校验
    const r = checkHealth(linkPath, sourceAbs);
    if (!r.ok) {
      console.error(`[sync-symlinks] post-create health-check failed: ${r.reason}`);
      exitCode = exitCode || 6;
      continue;
    }
    console.log(`[sync-symlinks] health-check OK: ${linkPath} -> ${r.target}`);
    createdLinks.push({ linkPath, sourceAbs });
  }

  // 沙箱重写检测：新进程读到的物理 target 必须与请求源一致
  if (createdLinks.length > 0) {
    const readbacks = crossProcessReadLinks(createdLinks.map((c) => c.linkPath));
    createdLinks.forEach(({ linkPath, sourceAbs }, i) => {
      const raw = readbacks[i];
      const physical = raw ? resolve(dirname(linkPath), raw) : null;
      if (!raw || !samePath(physical, resolve(sourceAbs))) {
        console.error(`[sync-symlinks] sandbox-rewritten symlink target: ${linkPath}`);
        console.error(`  requested -> ${sourceAbs}`);
        console.error(`  physical  -> ${physical ?? "(unreadable)"}`);
        console.error(`  re-run this script outside the execution sandbox`);
        exitCode = exitCode || 7;
      }
    });
  }

  process.exit(exitCode);
}

main();
