# Tetris

一个使用 Vue 3 + TypeScript + Vite 构建的简易俄罗斯方块小游戏。包含基本玩法、计分/等级、暂停、下一块预览、音效和最高分持久化等功能。

## 功能特点

- 经典 7 种方块与 7-bag 随机机制，出生点自动居中
- 自动下落、左右移动、旋转、软降与硬降，堆叠碰撞逻辑
- 消行与计分：
  - 计分表：单消/双消/三消/四消 = 40/100/300/1200 × (当前等级 + 1)
  - 每累计 10 行提升 1 级
  - 最高等级限制（默认上限 10），等级越高下落越快
- 下一块预览：固定 4×4 预览格，居中显示各形状
- 暂停/继续：支持覆盖层提示与按钮恢复
- 设置弹窗：暂停但不遮盖棋盘，支持调整等级、开启/关闭音效与音量；应用后重开新局
- 最高分：本地持久化保存，首页显示最高分；结束时提示是否刷新纪录

## 操作说明

- ← →：左右移动
- ↑：顺时针旋转
- Z：逆时针旋转
- 空格：硬降（直接落到底并锁定）
- ↓：软降（加速下落一格）
- 暂停/继续：页面右侧按钮
- 设置：页面右侧“设置”按钮（可调等级与音效）

## 开发与运行

前置依赖：建议 Node.js ≥ 18。

安装依赖：

```sh
npm install
```

本地开发（热更新）：

```sh
npm run dev
```

类型检查：

```sh
npm run type-check
```

生产构建（包含类型检查）：

```sh
npm run build
```

预览构建产物：

```sh
npm run preview
```

## 项目结构（摘要）

- src/views
  - HomeView.vue：首页，显示最高分与操作提示
  - PlayView.vue：游戏页，棋盘/侧栏/预览/覆盖层/设置弹窗
- src/stores
  - game.ts：核心游戏状态与逻辑（下落、旋转、消行、计分、等级、暂停、最高分等）
- src/game/core
  - types.ts / tetromino.ts / board.ts：基础类型、方块形状与棋盘工具
- src/utils
  - sfx.ts：音效（Web Audio）
- src/router
  - index.ts：路由（/ → 首页，/play → 游戏）
- src/main.ts：应用入口，注册 Pinia、Router、Element Plus 与全局样式
- src/assets/main.css：基础样式与布局

## 技术栈

- 框架：Vue 3
- 状态管理：Pinia
- 路由：Vue Router
- 组件库：Element Plus（设置弹窗与按钮）
- 构建工具：Vite
- 语言：TypeScript
