# 《捣蛋街头篮球 · Street Hoop》游戏开发与 AI 接手交接文档（v2.0）

> 本文档面向后续承接开发的设计师、工程师与 AI Coding Agent，完整汇总《捣蛋街头篮球》已上线的 **4 种游戏玩法规则、数值参数、前后端代码架构、Serverless 接口协议、日漫美术与微信端适配规范、测试与部署流程**。

---

## 1. 项目概览与线上环境

- **游戏定位**：面向手机（尤其是微信内置浏览器）、iPad 与桌面浏览器的 Q 版热血日漫街头篮球休闲竞技 H5 小游戏。
- **技术栈**：原生 HTML5 Canvas 2D + 原生 HTML 弹窗 + WebAudio API 实时合成音效/BGM + Netlify Functions (ESM) + `@netlify/blobs`（零构建工具、零前端打包依赖，修改 `prototype/` 与 `netlify/functions/` 即可直接部署测试）。
- **线上生产地址（Netlify，含静态页面与全部联机/榜单 API）**：
  - 主站：https://daodan-streetball-2026.netlify.app
  - 站点名 / Site ID：`daodan-streetball-2026` / `a18c304d-9922-43f8-8049-a1c526ebc9ff`
- **代码仓库与镜像**：
  - GitHub 仓库（分支 `main`）：https://github.com/goodjob-cnpc/daodan-streetball
  - GitHub Pages 镜像：https://goodjob-cnpc.github.io/daodan-streetball/（前端通过跨域访问 Netlify 正式站 `/api/leaderboard` 与 `/api/room`）

---

## 2. 当前四大游戏玩法与完整数值规则

游戏目前已上线 **2 种单人街机打榜模式** + **2 种双人联机 / AI 对战模式**，四种模式共用同一套核心操作习惯：**「左手选左/中/右方向 + 右手盯顶部金属力度条踩点出手」**。

### 2.1 单人 · 入门模式（`mode = 'easy'`）
- **定位**：单指轻松热身，适合快速上手节奏踩点。
- **时长与冷却**：`DURATION = 60` 秒；投篮防连点冷却 `SHOOT_COOLDOWN = 0.85` 秒。
- **篮筐机制**：固定居中（`hoopLane = 1`），捣蛋小浣熊仅在场边做表情互动，不移动篮筐。
- **操作方式**：单指点击右下 **「投篮」** 按钮或屏幕任意空处（键盘 `Space / J / K / Enter`）。
- **力度条判定与速度**：
  - 指针往返扫描周期从 `1.60s` 随局内进度平滑加速到 `1.28s`。
  - 判定区间（相对目标中心 `0.5`）：**`PERFECT` 半宽 `±0.11`**、**`GOOD` 半宽 `±0.24`**，超出为 `MISS`。
- **计分、连击与星级**：
  - 基础分：`PERFECT = 4 分`，`GOOD = 2 分`，加上连击加成 `Math.min(4, Math.floor(combo / 3))`。
  - **着火机制（`st.fire`）**：连续 `2` 个 `PERFECT`（`pStreak >= 2`）触发着火觉醒，后续每次进球总得分 **`×2`**，BGM 同步提速（`114 BPM → 130 BPM` 且整体升 `2` 个半音），直到 `MISS` 熄火。
  - 三星门槛：`STARS.easy = [40, 85, 130]`。

### 2.2 单人 · 挑战模式（`mode = 'challenge'`）
- **定位**：双手指脑协调，对应第一阶段完整核心体验。
- **时长与冷却**：`DURATION = 60` 秒；`SHOOT_COOLDOWN = 0.85` 秒。
- **双操作**：左手点击左下 **`◀ 左` / `▲ 中` / `▶ 右`**（键盘 `A/S/W/D/方向键`）切换主角朝向，右手点击右下 **「投篮」**（触屏 `x > LW * 0.45` 区域）。
- **力度条判定与速度**：
  - 扫描周期从 `1.45s` 加速至 `1.08s`。
  - 判定区间：**`PERFECT` 半宽 `±0.095`**、**`GOOD` 半宽 `±0.22`**。
- **捣蛋小浣熊搬筐 AI（`updatePrank`）**：
  - 状态机：`idle`（5.5s→2.8s）→ `tele` 预告冒泡（1.35s→0.90s，目标槽位红框闪烁）→ `move` 推筐位移（0.55s→0.35s，跨两格耗时 `×1.35`）。
  - **防挫败宽容窗口（`isDirMatch`）**：起动前 `0.15s` 仍算原位置有效，抵达前 `0.20s` 提前预判切到目标位也算命中。
- **结算三大演出与全服榜单**：
  - 未进前 5（`fail`）：主角蹲地瀑布泪 + 小浣熊捂肚大笑。
  - 全服第 2–5 名（`win`）：聚光灯 + 金奖杯跳跃欢呼 + 彩带。
  - 全服第 1 名隐藏彩蛋（`champ`）：主角乘**篮球火箭**震屏升空 + 弹幕 + 满屏烟花 + 小浣熊被炸飞。
  - 结算顶部原生输入浮条支持修改昵称并实时提交至全服 Top 10 榜（星级门槛 `STARS.challenge = [35, 75, 115]`）。

### 2.3 联机 / AI · 1v1 斗牛模式（`scene = 'pk_duel'`）
- **定位**：回合制盲选心理博弈 + 力度条准度对决，彻底消除实时网络延迟不公。
- **胜负赛制（`checkDuelWinner`）**：**抢 5 净胜 2 分（Win by 2）**——率先达到 `5` 分且领先对手 `>= 2` 分即获胜（如 `5:3`、`6:4`）；若打到 `5:4`、`5:5` 则自动继续加赛直到拉开 `2` 分分差。
- **回合流转**：
  1. 攻防轮换：`round % 2 === slot` 为进攻方，下一回合自动互换攻守。
  2. **同步暗选阶段（`pick`，限时 `5.5s`）**：双方各自选定 `左(0) / 中(1) / 右(2)` 并点击行动键锁定力度条完成度（进攻方按钮为 **「投篮」**，防守方切换为青色盾牌 **「🛡️ 封盖」**）。锁定前互相不可见（联机时服务端严格隐藏对手选择）。
  3. **等待与防挂机倒计时（`wait`，服务端 `5.5s` 超时兜底）**：先锁定的一方进入等待态，顶部圆环切换为**青色 5 秒倒计时环**，横幅显示 `已锁定！等待对手出招（Xs）`；若对手超过 `5.5s` 仍未操作，服务端自动替超时方写入中路 `MISS`（`autoTimeout: true`）并直接结算本回合。
  4. **揭晓演出（`reveal`）**：展示顶部红蓝对撞横幅（`攻: 左/中/右 TIER ⚡ 守: 左/中/右 TIER`）与双方漫画反应特写，播放飞身封盖、空心火球或 `50/50 颠筐悬念` 动画。
- **完整判定矩阵（`resolveDuelRound`）**：

| 方向匹配情况 | 进攻方完成度 | 防守方完成度 | 结果与演出 |
| :--- | :--- | :--- | :--- |
| **方向未猜中**（空位） | `PERFECT` / `GOOD` | 任意 | **进攻得分 +1**（`open_perfect` / `open_good`） |
| **方向未猜中** | `MISS` | 任意 | **自己打铁**（`self_miss`，不得分） |
| **方向猜中**（同路） | `PERFECT` | `GOOD` / `MISS` | **强投顶进 +1**（`tough_shot`） |
| **方向猜中** | `GOOD` | `MISS` | **擦板打进 +1**（`bank_in`） |
| **方向猜中** | 低于防守方 | 高于进攻方 | **暴力大帽扇飞**（`block`，不得分） |
| **方向猜中** | `MISS` | `MISS` | **双 `MISS` 判投丢**（`double_miss`，不得分） |
| **方向猜中且同级** | 双 `PERFECT` 或双 `GOOD` | 同级 | **50/50 颠筐悬念判定**（由双方共同对局种子哈希 `hashCoin(seed, matchId, round)` 确定性抛硬币，球在篮筐上颠跳两次后决定进 `rim50_in` 或出 `rim50_out`） |

### 2.4 联机 / AI · 15 秒竞速罚点模式（`scene = 'pk_speed'`）
- **定位**：高心跳压迫感的极速竞速 PK。
- **核心参数**：限时 **`SPEED_DURATION = 15` 秒**、每人上限 **`SPEED_MAX_SHOTS = 10` 球**、快节奏连投冷却 **`SPEED_COOLDOWN = 0.35` 秒**。
- **力度条动态提速（`speedMeterDur`）**：单程扫动周期从开局 `1.55s`（`×1.0`）随已用时间与已投球数进度平滑加速至 **`0.62s`（`×2.5`）**，左上角实时显示 `⚡ 提速 ×1.X`。
- **公平同步捣蛋轨（`buildSpeedTimeline`）**：
  - 投篮主角固定站在中路，红帽小浣熊沿着场底青色 **`同步捣蛋轨`** 来回搬动篮筐。
  - 所有搬框预告与位移时间点均由房间随机种子 `seed` 通过 `mulberry32(seed)` 确定性生成，保证联机双方在同一秒面对完全相同的篮筐位置，100% 公平。
- **双人实时赛况条**：顶部并列展示自己与对手的 **「总进球数 + ★完美数 + 10 颗彩色篮球进度点」**（金=完美、绿=进球、灰=打铁、半透明=未投），对手每次打出 `PERFECT` 时实时弹出 **`对手 PERFECT! 🔥`** 提示条。
- **胜负判定优先级（`resolveSpeedWinner`）**：
  1. **总进球数多者胜**（`perfect` 与 `good` 均计入总进球数）；
  2. 总进球数相同，**`PERFECT` 完美进球数多者胜**；
  3. 总进球数与完美球数均一致，**判打平（`draw`）**。

### 2.5 联机大厅、微信好友房与系统设置
- **联机大厅（`scene = 'pk_lobby'`）**：
  - 切换 `🔥 1v1 斗牛` / `⚡ 竞速罚点` 模式卡。
  - **微信好友房**：点击 **「🏠 创建好友房」** 生成 4 位数字房号，点击 **「📤 发微信邀好友」** 一键复制含 `?room=XXXX` 的邀请文案与直链（含兼容微信 WebView 的 `<textarea>` 兜底复制逻辑）；好友点击链接会自动进入联机大厅并进房，也可手动点击 **「🔑 房号加入」** 打开原生数字输入框进房。
  - **AI 陪练**：无需联网等待好友，点击 **「🤖 AI 陪练开打」** 可随时与同风格 AI 对手开打两种 PK 模式。
- **系统设置与局内暂停（`#settingsOverlay`）**：
  - 支持修改玩家昵称（最多 12 字）、切换 **👦 男生（绿鞋少年） / 👧 女生（绿鞋少女）** 主角形象、开关音效、切换 **📱手机 / iPad 画幅**。
  - 单人模式与 AI PK 局内点右上角 `⚙️` 会暂停时间，支持继续、重开、退出回首页；联机真人 PK 局内打开设置时提示「对局继续进行」，不冻结服务端计时。

---

## 3. 代码目录、加载顺序与状态机架构

### 3.1 目录结构
```text
/Users/pc/Downloads/play&game
├── index.html                        # 根入口：跳转至 ./prototype/（兼容 GitHub Pages）
├── netlify.toml                      # Netlify 配置：publish = "prototype", functions = "netlify/functions"
├── package.json                      # 声明 @netlify/blobs (^8.2.0)
├── README.md                         # 项目简介与游玩入口
├── docs/
│   ├── game_design.md                # 第一阶段一页设计文档
│   └── GAME_DEV_DOC.md               # 本开发与交接文档（v2.0）
├── netlify/
│   └── functions/
│       ├── leaderboard.mjs           # 全服排行榜 Serverless API (/api/leaderboard)
│       └── room.mjs                  # 联机对战房间 Serverless API (/api/room)
└── prototype/
    ├── index.html                    # 主页面、Canvas、#scoreSubmitBar / #settingsOverlay / #joinRoomOverlay 原生弹窗
    ├── audio.js                      # WebAudio 16步 Funk BGM 编曲器与全套街机音效
    ├── pk.js                         # 第二阶段核心：1v1 斗牛 & 竞速罚点状态机、轮询、AI、确定性算法
    ├── draw.js                       # 全界面日漫 UI、角色/道具精灵绘制、特效粒子与转场
    ├── game.js                       # 主循环、响应式布局、输入监听、单人核心、排行榜同步、?room= 跳转
    └── assets/                       # 23 个已抠图/优化的风格 A 日漫素材文件
```

### 3.2 脚本加载顺序与全局状态约定
`prototype/index.html` 采用无打包器的经典 `<script>` 顺序加载（所有顶层变量与函数共享浏览器全局作用域）：
1. `audio.js`：暴露 `AC`、`muted`、`ac()`、`BGM`、`SFX`、`vib()`。
2. `pk.js`：暴露 `ROOM_API_URL`、`pk`、`pkPid`、确定性算法（`mulberry32`、`hashCoin`、`resolveDuelRound`、`checkDuelWinner`、`resolveSpeedWinner`、`buildSpeedTimeline`、`evalSpeedHoop`、`speedMeterDur`）、房间与对局更新逻辑（`updatePk`、`pkAction`、`pkSetFacing`、`openJoinModal` 等）。
3. `draw.js`：暴露 `INK`、绘图原语、`drawViewToggle(customY)`、`drawMeter()`、`drawMenu()`、`drawPkLobby()`、`drawPkDuel()`、`drawPkSpeed()`、`drawPkEnd()`、`draw()`。
4. `game.js`：暴露 `L` 布局对象、`PORTRAITS` / `SPRITES` 资源表、`scene` / `mode`、`startGame()`、`update()`、事件监听与 `requestAnimationFrame(loop)` 主循环，并在启动时检测 `?room=XXXX` 自动进房。

> **给后续 AI 的重要提醒**：由于采用多文件共享全局词法作用域，**禁止在无打包情况下引入 ES `import/export` 到 `prototype/*.js` 中**；若重构为 Vite/ESM，需一并更新 `prototype/index.html` 与 Node 测试加载方式。

### 3.3 `scene` 状态机一览
- 单人链路：`menu` → `intro`（3 秒入场倒计时）→ `play`（60 秒）→ `over`（1.6 秒吹哨缓冲）→ `end`（三大结局动效 + 结算浮条上榜）
- 联机 / AI PK 链路：`menu` → `pk_lobby` → `pk_duel`（`intro` → `pick` → `wait` → `reveal` 循环直至分出胜负）或 `pk_speed`（`intro` → `play` → `wait`）→ `pk_end`（支持同模式重开、一键切换另一模式、返回大厅）

---

## 4. 后端 Serverless API 与 Blobs 存储规范

### 4.1 `/api/leaderboard`（[leaderboard.mjs](file:///Users/pc/Downloads/play&game/netlify/functions/leaderboard.mjs)）
- **Blob Store**：`"streetball-leaderboard"`
- **防并发覆盖设计**：每条成绩以倒排分数为键名写入独立不可变对象 `scores/${mode}/${99999 - score}_${ts}_${rand}`，读取时拉取前缀字典序前 25 条再与 5 名内置 NPC 合并取 Top 10。
- **接口**：
  - `GET /api/leaderboard?mode=easy|challenge` → 返回 `{ ok, mode, online, list }`
  - `POST /api/leaderboard`（`{ mode, name, score, gender }`）→ 返回 `{ ok, mode, online, rank, entry, list }`

### 4.2 `/api/room`（[room.mjs](file:///Users/pc/Downloads/play&game/netlify/functions/room.mjs)）
- **Blob Store**：`getStore({ name: "streetball-rooms", consistency: "strong" })`
  - **关键坑点已修复**：必须显式传 `consistency: "strong"`，否则 Netlify Blobs 默认 `eventual` 边缘缓存会导致最高数十秒的读取延迟，破坏双人同步与超时判定。
- **房间生命周期**：有效期 `ROOM_TTL_MS = 3 小时`，超时返回 `410 room_expired`。
- **防竞态分键存储**：
  - `rooms/${code}/meta.json`：`{ code, mode, status, seed, matchId, startedAt, createdAt, players: [{ slot, id, name, gender }] }`
  - `rooms/${code}/m${matchId}/duel_r${round}_p${slot}.json`：按玩家槽位 `0/1` 各自独立写入，互不覆盖。
  - `rooms/${code}/m${matchId}/speed_p${slot}.json`：按玩家槽位 `0/1` 各自独立刷新竞速进度。
- **服务端安全与反作弊**：
  - **斗牛盲选保密**：若某回合只有一名玩家锁定，`GET` / `POST` 响应中 `oppChoice` 强制为 `null`，直到双方都落盘后才统一揭示 `picks` 与 `outcome`。
  - **5.5 秒防挂机自动结算**：`DUEL_WAIT_TIMEOUT_MS = 5500`；当一方已落盘超过 `5.5s` 另一方仍未提交时，`buildRoomState` 先二次校验缺失键确保不覆盖并发刚到达的真实操作，再自动写入 `{ lane: 1, tier: "miss", autoTimeout: true }` 并当场完成该回合结算（返回 `autoTimeoutSlot`）。
  - **竞速分数服务端重算**：`speed_update` 接收 `shots` 数组（截断至 10 个且只允许 `'perfect'|'good'|'miss'`），由服务端重新计算 `goals` 与 `perfects`。
- **支持 Action**：
  - `GET /api/room?code=XXXX&pid=YYY`
  - `POST /api/room`：`create`、`join`、`set_mode`、`start`、`rematch`、`duel_pick`、`speed_update`

---

## 5. 美术风格规范、素材清单与移动端/微信避坑指南

### 5.1 美术规范（强约束）
- **严禁代码手绘火柴人/粗糙几何小人**：用户明确要求保持 **方案 A 热血日漫赛璐璐风（3.5 头身）**。若后续新增动作姿态（如专门的防守张臂/飞身封盖透明 PNG），必须先产出同画风概念图与分镜表确认，再抠成干净透明 PNG 接入 `SPRITES`。
- **角色形象基准**：
  - **男生主角（绿鞋少年）**：短黑刺猬发、白色 T 恤（胸前绿色小标）、深蓝运动长裤（裤腿白色小标）、亮绿色球鞋。
  - **女生主角（绿鞋少女）**：高马尾黑发、同款绿鞋白 T 深蓝裤运动装扮（立绘与精灵均已成套）。
  - **捣蛋鬼**：灰色条纹尾小浣熊，反戴红色棒球帽。

### 5.2 现有素材清单（`prototype/assets/`，共 23 个文件）
| 分类 | 文件名 | 用途 |
| :--- | :--- | :--- |
| 球场背景 | `court_bg.jpg` | 4:3 黄昏涂鸦街头球场（iPad 全展，手机居中裁剪） |
| 男生精灵 | `player_hold.png`、`player_shoot.png`、`player_cheer.png`、`player_cry.png` | 持球/投篮/欢呼/蹲哭透明 PNG |
| 女生精灵 | `girl_hold.png`、`girl_shoot.png`、`girl_cheer.png`、`girl_cry.png` | 女生四态透明 PNG |
| 漫画特写 | `portrait_happy.jpg`、`portrait_fire.jpg`、`portrait_cry.jpg`、`girl_portrait_happy.jpg`、`girl_portrait_fire.jpg`、`girl_portrait_cry.jpg` | 右侧漫画 Cut-in 框、头像设置与火箭舷窗 |
| 小浣熊 | `raccoon_idle.png`、`raccoon_push.png`、`raccoon_angry.png`、`raccoon_laugh.png` | 坏笑待机/推筐/生气/大笑透明 PNG |
| 道具彩蛋 | `prop_hoop.png`、`prop_fireball.png`、`prop_rocket.png`、`prop_trophy.png` | 青光亚克力篮筐、火焰球、第 1 名火箭、金奖杯 |

### 5.3 移动端 / 微信 WebView 必守工程规范
1. **底部操作安全边距**：Netlify 免费版会在右下角注入约 `46px` 高的 `Powered by Netlify` 角标，因此手机模式 `bottomPad` 必须保持 **`>= 74px`**（见 `game.js` `layout()` 与 `draw.js` `drawPkLobby()`），避免「投篮 / 连投 / 封盖」被角标或手机底部横条遮挡。
2. **输入法兼容性**：iOS/Android 微信内置浏览器对 `<canvas>` 无法稳定调起中文软键盘，所有文本/数字输入（改名、上榜、输入房号）必须使用定位在 Canvas 上方的 **原生 HTML 弹窗/浮条**（如 `#settingsOverlay`、`#scoreSubmitBar`、`#joinRoomOverlay`）。
3. **顶部画幅切换键避让**：游戏内手机模式 `L.viewBtn` / `L.setBtn` 位于 `y = L.hudTop + 54`，而首页（`drawMenu`）与联机大厅（`drawPkLobby`）需调用 `drawViewToggle(L.safeT + 14)` 使其贴顶对齐，避免遮挡大标题或模式卡片。
4. **微信剪贴板兼容**：复制邀请链接必须同时提供 `navigator.clipboard.writeText` 与隐藏 `<textarea>` + `document.execCommand('copy')` 兜底（已在 `pkCopyWeChatInvite()` 实现）。
5. **WebAudio 生命周期**：必须在首个 `pointerdown` / `keydown` 手势中调用 `ac()` 解锁音频，并在 `document.visibilitychange` 切后台时自动 `suspend()`，避免微信切出后 BGM 继续外放。

---

## 6. 本地开发、自动化测试与部署验收手册

### 6.1 本地运行与语法检查
- 纯静态页面可在 `prototype/` 目录启动任意本地静态服务（例如 `python3 -m http.server`）打开；联机/榜单接口在非 `*.netlify.app` 域名下会自动指向线上 `https://daodan-streetball-2026.netlify.app/api/*`。
- 提交前必跑全量语法检查：
  ```bash
  node --check netlify/functions/room.mjs netlify/functions/leaderboard.mjs prototype/audio.js prototype/pk.js prototype/draw.js prototype/game.js
  ```

### 6.2 无头单元测试要点
- **Node 环境 Mock 注意事项**：Node 22+ 中 `globalThis.navigator` 为只读 getter，不可直接赋值（需用 `Object.defineProperty`）；`globalThis.performance` 不可整对象覆盖，应使用 `Object.assign(globalThis.performance, ...)` 以免破坏内部计时。
- **测试覆盖点**：
  - 模拟 `@netlify/blobs` 内存 Store，校验 `room.mjs` 的创建、加入、房主切模式、`duel_pick` 盲选隐藏、超过 `5.5s` 自动判 `MISS` 结算、`5:4` 加赛与 `6:4` 胜出、`speed_update` 并发不覆盖。
  - `vm.runInThisContext` 顺序加载 `audio.js → pk.js → draw.js → game.js`，校验 `resolveSpeedWinner`（进球 > 完美 > 平局）、`buildSpeedTimeline(seed)` 确定性，以及 `phone` / `ipad` 双画幅遍历全部 `scene` 执行 `draw()` 无报错。

### 6.3 线上部署命令与安全红线
- **Git 推送**：`git push origin main`（账号 `goodjob-cnpc`）。
- **Netlify 生产部署**（在 `/Users/pc/Downloads/play&game` 目录执行）：
  ```bash
  npx --yes netlify-cli deploy --prod --site=a18c304d-9922-43f8-8049-a1c526ebc9ff
  ```
- **安全红线（严禁触碰）**：
  1. **严禁向线上 `"streetball-leaderboard"` 写入任何测试脏数据**（仅使用 `/tmp` Mock 或独立房间做测试）。
  2. **严禁修改或部署 Netlify 账号下的其他无关站点**（如 `ops-inventory-report`）。

---

## 7. 后续可扩展方向与交接提示（给接手 AI）

以下为当前刻意保持轻量、最适合后续迭代扩展的方向：
1. **补齐专属防守/封盖贴图**：待图像生成配额充裕时，可按方案 A 补绘「防守蹲姿 + 飞身双臂封盖」的男女主角专属透明 PNG 替换当前 `drawDefenderSprite` 对 `hold`/`cheer` 精灵的复用。
2. **全服随机匹配与大厅列表**：当前为微信好友房（4 位房号）+ AI 陪练，后续可在 `room.mjs` 增加 `matchmaking` 队列键实现「快速匹配陌生对手」。
3. **局内互动表情 / 语音包**：在 `pk_duel` 等待态或 `pk_speed` 赛中增加快捷气泡表情（如「好球！」「再来一局」），直接通过现有轮询状态透传即可。
4. **若需更高实时性玩法**：若未来要新增「实时抢球/同时按键抢帽」等低于 100ms 延迟的玩法，建议将房间状态从 HTTP 轮询升级为 **Netlify Server (WebSocket / SSE)** 或外部实时通道（如 Supabase Realtime），当前回合博弈与 15 秒竞速采用轮询已足够稳定省资源。
