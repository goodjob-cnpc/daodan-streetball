# 捣蛋街头篮球（Street Hoop）

Q 版热血日漫街头篮球网页小游戏，零构建依赖，支持手机（微信直接点开）、iPad 与桌面浏览器游玩，包含单人街机打榜与双人联机 / AI PK 四大玩法。

## 在线试玩

- **正式站（推荐，含全球实时排行榜 & 微信好友联机房）**：https://daodan-streetball-2026.netlify.app
- **GitHub Pages 镜像**：https://goodjob-cnpc.github.io/daodan-streetball/

## 当前四大玩法一览

1. **入门模式（60 秒单指热身）**：单指点投篮或屏幕空处，配合顶部 `GOOD | PERFECT | GOOD` 力量条踩点投篮；连续 2 个完美触发「🔥 着火 ×2」与加速 BGM。
2. **挑战模式（60 秒双手对决）**：左手 `◀ 左 / ▲ 中 / ▶ 右` 切方向，右手踩力量条投篮，躲避反戴红帽小浣熊的随机搬筐捣乱，冲击全服实时 Top 10（第 1 名有篮球火箭隐藏彩蛋）。
3. **1v1 斗牛模式（抢 5 · 净胜 2 分）**：攻防回合轮换 + 5.5 秒同步盲选方向与力量条（攻「投篮」/ 守「🛡️ 封盖」），同路同档触发「50/50 颠筐悬念」，双 `MISS` 判投丢，服务端 5.5 秒防挂机自动结算。
4. **15 秒竞速罚点（10 球极速 PK）**：15 秒内最多投 10 球，力量条从 `×1.0` 提速至 `×2.5`，红帽小浣熊按双方完全一致的「同步捣蛋轨」推筐；先比总进球数，相同再比完美进球数，仍一致则打平。

> 联机模式同时支持 **微信好友房（生成 4 位房号 / 一键复制 `?room=XXXX` 直链邀请）** 与 **单人随时 AI 陪练**。

## 电脑键盘快捷操作

- `A / S / W / D` 或 `方向键`：切换左 / 中 / 右方向
- `空格 / J / K / 回车`：投篮 / 封盖 / 连投
- `Esc / P`：打开系统设置 / 暂停

## 目录结构

```text
.
├── index.html                        # 根路径跳转入口（跳转至 ./prototype/）
├── netlify.toml                      # Netlify 构建与云函数配置
├── package.json                      # 云函数依赖（@netlify/blobs）
├── docs/
│   ├── game_design.md                # 第一阶段一页设计文档
│   └── GAME_DEV_DOC.md               # 完整游戏开发与 AI 接手交接文档（v2.0）
├── netlify/functions/
│   ├── leaderboard.mjs               # 全服实时排行榜 API (/api/leaderboard)
│   └── room.mjs                      # 联机好友房 API (/api/room)
└── prototype/
    ├── index.html                    # 主页面与原生 HTML 弹窗
    ├── audio.js                      # WebAudio Hip-Hop/Funk BGM 与街机音效
    ├── pk.js                         # 1v1 斗牛 & 竞速罚点状态机、轮询与 AI 陪练
    ├── draw.js                       # 日漫风球场、角色、HUD 与结算动效绘制
    ├── game.js                       # 主循环、响应式布局、单人模式与排行榜同步
    └── assets/                       # 日漫风背景、角色四态、特写与道具透明素材
```

## 开发与交接文档

后续需求扩展与 AI 协同开发请先阅读完整开发文档：[docs/GAME_DEV_DOC.md](docs/GAME_DEV_DOC.md)。
