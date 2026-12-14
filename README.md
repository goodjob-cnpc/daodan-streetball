# 捣蛋街头篮球（Street Hoop）

Q 版街头篮球单机网页小游戏，零外部依赖，支持手机、iPad 与电脑浏览器直接打开试玩。

## 在线试玩

- **GitHub Pages**：https://goodjob-cnpc.github.io/daodan-streetball/

## 操作方式

- **手机 / iPad 触屏**：
  - **入门模式**：单指点击投篮键或屏幕空处，在水平力度条指针进入中央发光区时出手。
  - **挑战模式**：左手点击左下角 `◀ 左 / ▲ 中 / ▶ 右` 控制主角朝向，右手盯住力度条点击投篮，躲开捣蛋小浣熊的篮筐搬家捣乱。
- **电脑键盘**：`A / S / D`（或方向键）切换朝向，`空格 / J / K / 回车` 投篮。

## 目录结构

```text
.
├── index.html          # 根路径跳转入口（跳转至 ./prototype/）
├── docs/
│   └── game_design.md  # 游戏一页设计文档（v0.2）
└── prototype/
    ├── index.html      # 游戏主页面
    ├── draw.js         # 街头球场、人物、幕布转场与结算动效绘制
    ├── game.js         # 核心逻辑、力度条判定、WebAudio 音效与本地排行榜
    └── netlify.toml    # 静态部署配置
```

## 本地运行

直接在浏览器中双击打开 `prototype/index.html` 即可开始试玩。
