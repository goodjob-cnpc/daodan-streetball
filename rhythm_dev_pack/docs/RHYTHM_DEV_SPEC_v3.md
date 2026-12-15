# 《捣蛋街头篮球 · Street Hoop》第四玩法「钢琴节奏 · 突破投篮」开发与 AI 接手资源包手册（v3.0）

> 本文档承接 v2.0 开发文档，完整汇总第四玩法的**玩法闭环、儿童向操控与 3 档难度数值、全场横向 UI 与 6 格动作分镜、阿狸小猫精灵清单、WebAudio 钢琴合成音效、公版曲目谱面及全服榜单扩展方案**。

---

## 1. 资源包目录一览

```text
rhythm_dev_pack/
├── docs/
│   └── RHYTHM_DEV_SPEC_v3.md          # 本开发交接手册
├── prototype/
│   ├── rhythm.js                      # 第四玩法核心状态机、3档曲库谱面、判定引擎与 Canvas 渲染
│   └── audio_rhythm_patch.js          # WebAudio 钢琴音符合成器、运球/晃猫/刷网音效与 Fever 节拍器
├── netlify_patch/
│   └── leaderboard_rhythm_patch.md    # /api/leaderboard 支持 mode='rhythm' 与阿狸小猫守关榜补丁
└── assets_manifest.json               # 新增美术精灵与 UI 切片规范清单（对应 prototype/assets/）
```

---

## 2. 核心玩法与判定矩阵

### 2.1 节奏突破闭环（左手运球晃人 ➔ 右手重音绝杀）
* **全横向球场视角**：主角位于球场左侧，面向右侧篮筐发起进攻；对手 **阿狸小猫（红 8 号球衣）** 在右侧禁区前防守。
* **左手三键踩点（运球晃人）**：乐句前半段由钢琴音符沿中央三色透视轨（`左=蓝`、`中=黄`、`右=绿`）下落，玩家按下左下角放大版 `◀ 左 / ▲ 中 / ▶ 右` 键变向运球。
* **右手重音踩点（起跳投篮）**：乐句最后一拍落下橙色篮球音符，玩家踩点按下右下角 `投篮` 大圆键出手。
* **顶部金属力度条联动**：每次无论左手还是右手按键，顶部居中 `MISS | GOOD | ⚡ PERFECT ⚡ | GOOD | MISS` 力度条都会实时显示游标位置（偏左=按早、居中=完美、偏右=按晚），方便儿童直观修正节奏。

### 2.2 判定与得分矩阵

| 左手运球节奏 | 右手投篮判定 | 得分与连击 | 角色与篮球动画演出 |
| :--- | :--- | :--- | :--- |
| **全中**（零 MISS） | `PERFECT` | 基础 `6` 分 + 连击加成（着火 `×2`） | **完美晃倒绝杀**：阿狸小猫吃晃跌倒冒金星，火焰音符球空心刷网 `SWISH!` |
| **全中**（零 MISS） | `GOOD` | 基础 `4` 分 + 连击加成（着火 `×2`） | **顺利突破上篮**：阿狸小猫失位扑空，篮球稳稳入网 |
| **漏拍**（有 MISS） | `PERFECT / GOOD` | 基础 `2` 分，连击清零 | **贴防强投擦板**：阿狸小猫贴脸干扰，球擦板惊险打进 |
| **任意** | `MISS` | `0` 分，连击清零，熄火 | **阿狸飞身封盖**：阿狸小猫跃起拦截拍飞篮球，音乐继续不中断 |

---

## 3. 儿童向 3 档难度与无版权公版曲库

| 难度档位 | 代表曲目（公版名曲） | BPM | 判定宽容度 | 三星门槛 |
| :--- | :--- | :--- | :--- | :--- |
| **萌新入门 `★☆☆`** | 《小星星变奏曲》（莫扎特） | 88 | `PERFECT ±160ms` / `GOOD ±260ms` | `[35, 75, 115]` |
| **节奏进阶 `★★☆`** | 《土耳其进行曲》（莫扎特） | 112 | `PERFECT ±120ms` / `GOOD ±200ms` | `[55, 105, 155]` |
| **街球挑战 `★★★`** | 《斗牛士之歌》（比才） | 128 | `PERFECT ±85ms` / `GOOD ±150ms` | `[75, 135, 195]` |

---

## 4. 工程接入步骤（严格遵守 v2.0 架构红线）

1. **脚本加载顺序（`prototype/index.html`）**：
   - 保持无构建工具经典 `<script>` 加载，**严禁使用 ES `import/export`**：
   ```html
   <script src="audio.js"></script>
   <script src="pk.js"></script>
   <script src="rhythm.js"></script>
   <script src="draw.js"></script>
   <script src="game.js"></script>
   ```
2. **输入事件绑定（`prototype/game.js`）**：
   - 当 `scene === 'rhythm_play'` 时：
     - 左下三键触控与键盘 `A/S/W/D/方向键` 映射调用 `rhythmHandleLane(0 | 1 | 2)`；
     - 右下投篮键触控（`x > L.W * 0.45`）与键盘 `Space / J / K / Enter` 映射调用 `rhythmHandleShoot()`。
   - 主循环 `update(dt)` 中增加 `else if (scene === 'rhythm_play') updateRhythm(dt);`；
   - 主渲染 `draw()` 中增加 `else if (scene === 'rhythm_play') drawRhythm();`。
3. **移动端 / 微信 WebView 适配红线**：
   - 底部操作区 `bottomPad` 必须保持 `>= 74px`，避开 Netlify 底部角标；
   - 结算上榜与改名必须使用原生 HTML 浮条 `#scoreSubmitBar` 与 `#settingsOverlay`。
4. **语法验收命令**：
   ```bash
   node --check netlify/functions/room.mjs netlify/functions/leaderboard.mjs prototype/audio.js prototype/pk.js prototype/rhythm.js prototype/draw.js prototype/game.js
   ```
