# `netlify/functions/leaderboard.mjs` 排行榜扩展补丁说明

为支持第四玩法「钢琴节奏突破 (`mode = 'rhythm'`)」及内置守关对手「阿狸小猫」，请在 `netlify/functions/leaderboard.mjs` 中做以下两处修改：

## 1. 放行 `rhythm` 模式白名单
在 `GET` 与 `POST` 校验 `mode` 参数处，将允许列表从 `['easy', 'challenge']` 扩展为：
```javascript
const VALID_MODES = ['easy', 'challenge', 'rhythm'];
```

## 2. 为 `rhythm` 榜单添加内置 NPC（含守关BOSS「阿狸小猫」）
```javascript
const DEFAULT_NPCS_RHYTHM = [
  { name: '街球小旋风', score: 28500, gender: 'boy',  stars: 3, maxCombo: 12, npc: true },
  { name: '琴键小能手', score: 24800, gender: 'girl', stars: 3, maxCombo: 9,  npc: true },
  { name: '节奏小将',   score: 21200, gender: 'boy',  stars: 2, maxCombo: 7,  npc: true },
  { name: '阿狸小猫',   score: 18500, gender: 'cat',  stars: 2, maxCombo: 6,  npc: true },
  { name: '快乐投篮手', score: 15000, gender: 'girl', stars: 2, maxCombo: 5,  npc: true }
];
```

## 3. 提交成绩接口扩展字段（向后兼容）
`POST /api/leaderboard` 请求体支持额外透传 `stars`（1~3）与 `maxCombo`（整数）：
```json
{
  "mode": "rhythm",
  "name": "街球小旋风",
  "score": 28500,
  "gender": "boy",
  "stars": 3,
  "maxCombo": 12
}
```
