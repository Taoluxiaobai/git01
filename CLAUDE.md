# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

一款 "Apple Style" 桌面端番茄钟应用。技术栈：**Tauri 2 + React 19 + TypeScript 6 + Tailwind CSS 4 + Vite 8**。

## 常用命令

```bash
# 前端开发（纯 Vite，不启动 Tauri）
npm run dev          # 启动 Vite 开发服务器 (http://localhost:5173)
npm run build        # TypeScript 类型检查 + Vite 构建，输出到 dist/
npm run lint         # Oxlint 代码检查
npm run preview      # 预览构建产物

# Tauri 桌面应用开发
npx tauri dev        # 启动 Tauri 开发模式（自动调用 npm run dev，打开桌面窗口）
npx tauri build      # 生产构建，生成 macOS 原生应用

# Rust 后端（在 src-tauri/ 目录下）
cargo build          # 编译 Rust 代码
cargo check          # 仅类型检查，不编译
```

## 架构概览

```
first-cc/
├── src/                    # React 前端
│   ├── main.tsx            # 入口，挂载到 #root
│   ├── App.tsx             # 根组件（当前为 Vite 模板代码，待替换为番茄钟 UI）
│   └── index.css           # 全局样式（CSS 变量 + Tailwind）
├── src-tauri/              # Tauri/Rust 后端
│   ├── src/main.rs         # Rust 入口，调用 app_lib::run()
│   ├── src/lib.rs          # Tauri Builder 配置（插件注册、窗口设置）
│   ├── tauri.conf.json     # Tauri 配置：窗口 800×600、dev/build 命令
│   ├── Cargo.toml          # Rust 依赖：tauri 2.11、tauri-plugin-log、serde
│   └── capabilities/       # Tauri 权限声明
└── .claude/要求文件         # 完整产品需求文档，分 4 步开发流程
```

**数据流**：React 前端通过 `@tauri-apps/api` 调用 Tauri 原生 API（窗口控制、系统托盘等），Rust 后端通过 `tauri::Builder` 注册命令供前端调用。

## 产品需求（来自 `.claude/要求文件`）

开发分 4 步进行：

1. **项目初始化** — 已完成（当前状态）
2. **静态 UI** — 无边框毛玻璃窗口、环形进度条、大号倒计时数字、深色/浅色自适应
3. **计时器逻辑** — 状态机（空闲/运行/暂停/完成），管理 25 分钟专注 / 5 分钟短休 / 15 分钟长休
4. **桌面特性** — 窗口置顶、系统托盘倒计时显示及快速控制

**设计规范**：
- 无边框、大圆角（~20px）、半透明毛玻璃（`backdrop-filter: blur(40px)`）
- 系统无衬线字体（San Francisco / Inter）
- 弹性缓动动画（`cubic-bezier(0.34, 1.56, 0.64, 1)`）
- 极简布局，留白充足，系统强调色为主

## Tauri 配置要点

- `tauri.conf.json` 中 `frontendDist` 指向 `../dist`，`devUrl` 为 `http://localhost:5173`
- 开发时 `beforeDevCommand` 自动执行 `npm run dev`；构建时 `beforeBuildCommand` 自动执行 `npm run build`
- 窗口默认 800×600，可缩放，不可全屏
- Rust 代码中使用 `tauri-plugin-log` 进行调试日志输出（仅在 debug 模式启用）
