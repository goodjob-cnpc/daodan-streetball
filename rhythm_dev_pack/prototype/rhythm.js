// ============================================================================
// 《捣蛋街头篮球 · Street Hoop》第四玩法：钢琴节奏 · 突破投篮 (prototype/rhythm.js)
// 加载顺序：audio.js -> pk.js -> rhythm.js -> draw.js -> game.js
// 严格遵守：原生 Canvas 2D、无 ES import/export、统一左下(左/中/右)+右下(投篮)操控
// ============================================================================

const RHYTHM_DIFFICULTIES = {
  easy: {
    key: 'easy',
    label: '萌新入门',
    starsText: '★☆☆',
    perfectMs: 160,
    goodMs: 260,
    approachBeats: 3.0
  },
  normal: {
    key: 'normal',
    label: '节奏进阶',
    starsText: '★★☆',
    perfectMs: 120,
    goodMs: 200,
    approachBeats: 2.6
  },
  hard: {
    key: 'hard',
    label: '街球挑战',
    starsText: '★★★',
    perfectMs: 85,
    goodMs: 150,
    approachBeats: 2.2
  }
};

// 公版无版权知名钢琴曲库（每 4 拍或 1 乐句构成一次「左手运球晃人 -> 右手重音投篮」突破回合）
const RHYTHM_BEATMAPS = {
  twinkle_easy: {
    id: 'twinkle_easy',
    title: '小星星变奏曲',
    composer: '莫扎特',
    difficulty: 'easy',
    bpm: 88,
    desc: '4拍基础突破 · 易上手',
    starsThreshold: [35, 75, 115],
    notes: [
      // 回合 1：一闪一闪亮晶晶（左 -> 左 -> 中 -> 投篮）
      { beat: 4.0,  lane: 0, type: 'dribble', pitch: 60 },
      { beat: 5.0,  lane: 0, type: 'dribble', pitch: 60 },
      { beat: 6.0,  lane: 1, type: 'dribble', pitch: 67 },
      { beat: 7.0,  lane: 1, type: 'shoot',   pitch: 67 },

      // 回合 2：满天都是小星星（右 -> 右 -> 中 -> 投篮）
      { beat: 8.0,  lane: 2, type: 'dribble', pitch: 69 },
      { beat: 9.0,  lane: 2, type: 'dribble', pitch: 69 },
      { beat: 10.0, lane: 1, type: 'dribble', pitch: 67 },
      { beat: 11.0, lane: 1, type: 'shoot',   pitch: 67 },

      // 回合 3：挂在天空放光明（左 -> 左 -> 中 -> 投篮）
      { beat: 12.0, lane: 0, type: 'dribble', pitch: 65 },
      { beat: 13.0, lane: 0, type: 'dribble', pitch: 65 },
      { beat: 14.0, lane: 1, type: 'dribble', pitch: 64 },
      { beat: 15.0, lane: 1, type: 'shoot',   pitch: 64 },

      // 回合 4：好像许多小眼睛（右 -> 中 -> 左 -> 投篮）
      { beat: 16.0, lane: 2, type: 'dribble', pitch: 62 },
      { beat: 17.0, lane: 1, type: 'dribble', pitch: 62 },
      { beat: 18.0, lane: 0, type: 'dribble', pitch: 60 },
      { beat: 19.0, lane: 1, type: 'shoot',   pitch: 60 },

      // 回合 5：变奏重复加强段（左 -> 中 -> 右 -> 投篮）
      { beat: 20.0, lane: 0, type: 'dribble', pitch: 67 },
      { beat: 21.0, lane: 1, type: 'dribble', pitch: 67 },
      { beat: 22.0, lane: 2, type: 'dribble', pitch: 65 },
      { beat: 23.0, lane: 2, type: 'shoot',   pitch: 65 },

      // 回合 6（右 -> 中 -> 左 -> 投篮）
      { beat: 24.0, lane: 2, type: 'dribble', pitch: 64 },
      { beat: 25.0, lane: 1, type: 'dribble', pitch: 64 },
      { beat: 26.0, lane: 0, type: 'dribble', pitch: 62 },
      { beat: 27.0, lane: 0, type: 'shoot',   pitch: 62 },

      // 回合 7：终章回归（左 -> 中 -> 右 -> 绝杀投篮）
      { beat: 28.0, lane: 0, type: 'dribble', pitch: 60 },
      { beat: 29.0, lane: 1, type: 'dribble', pitch: 67 },
      { beat: 30.0, lane: 2, type: 'dribble', pitch: 69 },
      { beat: 31.0, lane: 1, type: 'shoot',   pitch: 72 }
    ]
  },

  turkish_normal: {
    id: 'turkish_normal',
    title: '土耳其进行曲',
    composer: '莫扎特',
    difficulty: 'normal',
    bpm: 112,
    desc: '切分音变向 · 节奏紧密',
    starsThreshold: [55, 105, 155],
    notes: [
      // 回合 1：经典折返（左 -> 中 -> 右 -> 中 -> 投篮）
      { beat: 4.0,  lane: 0, type: 'dribble', pitch: 71 },
      { beat: 4.5,  lane: 1, type: 'dribble', pitch: 69 },
      { beat: 5.0,  lane: 2, type: 'dribble', pitch: 68 },
      { beat: 5.5,  lane: 1, type: 'dribble', pitch: 69 },
      { beat: 6.0,  lane: 2, type: 'shoot',   pitch: 72 },

      // 回合 2：高位推进（右 -> 中 -> 左 -> 中 -> 投篮）
      { beat: 8.0,  lane: 2, type: 'dribble', pitch: 74 },
      { beat: 8.5,  lane: 1, type: 'dribble', pitch: 72 },
      { beat: 9.0,  lane: 0, type: 'dribble', pitch: 71 },
      { beat: 9.5,  lane: 1, type: 'dribble', pitch: 72 },
      { beat: 10.0, lane: 0, type: 'shoot',   pitch: 76 },

      // 回合 3：连续变向晃猫（左 -> 右 -> 左 -> 右 -> 投篮）
      { beat: 12.0, lane: 0, type: 'dribble', pitch: 77 },
      { beat: 12.5, lane: 2, type: 'dribble', pitch: 76 },
      { beat: 13.0, lane: 0, type: 'dribble', pitch: 75 },
      { beat: 13.5, lane: 2, type: 'dribble', pitch: 76 },
      { beat: 14.0, lane: 1, type: 'shoot',   pitch: 81 },

      // 回合 4：大调高潮绝杀（左 -> 中 -> 右 -> 左 -> 投篮）
      { beat: 16.0, lane: 0, type: 'dribble', pitch: 76 },
      { beat: 16.5, lane: 1, type: 'dribble', pitch: 78 },
      { beat: 17.0, lane: 2, type: 'dribble', pitch: 79 },
      { beat: 17.5, lane: 0, type: 'dribble', pitch: 76 },
      { beat: 18.0, lane: 2, type: 'shoot',   pitch: 81 }
    ]
  },

  carmen_hard: {
    id: 'carmen_hard',
    title: '斗牛士之歌',
    composer: '比才',
    difficulty: 'hard',
    bpm: 128,
    desc: '快速交叉运球 · 对抗强悍',
    starsThreshold: [75, 135, 195],
    notes: [
      // 回合 1：六连变向 + 强投绝杀
      { beat: 4.0,  lane: 0, type: 'dribble', pitch: 67 },
      { beat: 4.5,  lane: 2, type: 'dribble', pitch: 69 },
      { beat: 5.0,  lane: 1, type: 'dribble', pitch: 67 },
      { beat: 5.5,  lane: 0, type: 'dribble', pitch: 64 },
      { beat: 6.0,  lane: 2, type: 'dribble', pitch: 64 },
      { beat: 6.5,  lane: 1, type: 'dribble', pitch: 62 },
      { beat: 7.0,  lane: 1, type: 'shoot',   pitch: 60 },

      // 回合 2：反方向急停交叉
      { beat: 8.0,  lane: 2, type: 'dribble', pitch: 64 },
      { beat: 8.5,  lane: 0, type: 'dribble', pitch: 67 },
      { beat: 9.0,  lane: 1, type: 'dribble', pitch: 69 },
      { beat: 9.5,  lane: 2, type: 'dribble', pitch: 72 },
      { beat: 10.0, lane: 0, type: 'dribble', pitch: 71 },
      { beat: 10.5, lane: 1, type: 'dribble', pitch: 69 },
      { beat: 11.0, lane: 2, type: 'shoot',   pitch: 67 },

      // 回合 3：极限花式过猫
      { beat: 12.0, lane: 0, type: 'dribble', pitch: 67 },
      { beat: 12.5, lane: 1, type: 'dribble', pitch: 69 },
      { beat: 13.0, lane: 2, type: 'dribble', pitch: 71 },
      { beat: 13.5, lane: 0, type: 'dribble', pitch: 72 },
      { beat: 14.0, lane: 2, type: 'dribble', pitch: 74 },
      { beat: 14.5, lane: 1, type: 'dribble', pitch: 76 },
      { beat: 15.0, lane: 1, type: 'shoot',   pitch: 79 }
    ]
  }
};

// 全局节奏模式状态对象
const rhythm = {
  selectedDiff: 'easy',
  selectedSongId: 'twinkle_easy',
  song: RHYTHM_BEATMAPS.twinkle_easy,
  elapsed: 0,
  lastWholeBeat: -1,
  notes: [],
  score: 0,
  combo: 0,
  maxCombo: 0,
  fire: false,
  cleanPhrasesStreak: 0,
  ankleBrokenCount: 0,
  totalPhrases: 0,
  phraseClean: true, // 当前回合左手运球是否零失误
  playerLane: 1,     // 0=左, 1=中, 2=右
  // 中间力度条实时反馈光标 (-1.0 早 ~ 0 正中 ~ +1.0 晚)
  meterCursor: 0,
  meterTimer: 0,
  meterTier: '',     // 'PERFECT' | 'GOOD' | 'MISS'
  // 阿狸小猫防守状态机
  catState: 'defend', // 'defend' | 'dizzy' | 'block'
  catTimer: 0,
  catLane: 1,
  // 投篮抛物线动画
  ballAnim: null,
  // 飘字与粒子特效
  popups: [],
  keyFlash: [0, 0, 0],
  shootFlash: 0
};

/**
 * 初始化并开始一局「钢琴节奏 · 突破投篮」
 * @param {string} songId 曲目 ID（如 'twinkle_easy' | 'turkish_normal' | 'carmen_hard'）
 */
function startRhythmGame(songId) {
  const song = RHYTHM_BEATMAPS[songId] || RHYTHM_BEATMAPS.twinkle_easy;
  rhythm.selectedSongId = song.id;
  rhythm.selectedDiff = song.difficulty;
  rhythm.song = song;
  rhythm.elapsed = 0;
  rhythm.lastWholeBeat = -1;
  rhythm.score = 0;
  rhythm.combo = 0;
  rhythm.maxCombo = 0;
  rhythm.fire = false;
  rhythm.cleanPhrasesStreak = 0;
  rhythm.ankleBrokenCount = 0;
  rhythm.phraseClean = true;
  rhythm.playerLane = 1;
  rhythm.meterCursor = 0;
  rhythm.meterTimer = 0;
  rhythm.meterTier = '';
  rhythm.catState = 'defend';
  rhythm.catTimer = 0;
  rhythm.catLane = 1;
  rhythm.ballAnim = null;
  rhythm.popups = [];
  rhythm.keyFlash = [0, 0, 0];
  rhythm.shootFlash = 0;

  // 深拷贝谱面音符并计算精确目标秒数
  const secPerBeat = 60 / song.bpm;
  let shootCount = 0;
  rhythm.notes = song.notes.map(function (n, idx) {
    if (n.type === 'shoot') shootCount++;
    return {
      idx: idx,
      beat: n.beat,
      time: n.beat * secPerBeat,
      lane: n.lane,
      type: n.type,
      pitch: n.pitch,
      hit: false,
      missed: false,
      tier: ''
    };
  });
  rhythm.totalPhrases = shootCount;

  if (typeof ac === 'function') ac();
  if (typeof scene !== 'undefined') {
    scene = 'rhythm_play';
  }
}

/**
 * 触发顶部力度条反馈与飘字
 */
function rhythmShowFeedback(offsetMs, goodMs, tier, labelText, color) {
  rhythm.meterCursor = Math.max(-1, Math.min(1, offsetMs / goodMs));
  rhythm.meterTimer = 0.45;
  rhythm.meterTier = tier;
  rhythm.popups.push({
    text: labelText,
    color: color,
    timer: 0.75,
    maxTimer: 0.75,
    yOffset: 0
  });
}

/**
 * 左手按键处理：0(左) / 1(中) / 2(右) 节奏运球踩点
 */
function rhythmHandleLane(lane) {
  rhythm.playerLane = lane;
  rhythm.keyFlash[lane] = 0.25;

  const diffCfg = RHYTHM_DIFFICULTIES[rhythm.selectedDiff] || RHYTHM_DIFFICULTIES.easy;
  const now = rhythm.elapsed;

  // 寻找该轨道上未判定且在有效窗口内的运球音符
  let target = null;
  let bestAbs = Infinity;
  for (let i = 0; i < rhythm.notes.length; i++) {
    const n = rhythm.notes[i];
    if (n.hit || n.missed || n.type !== 'dribble' || n.lane !== lane) continue;
    const diffMs = (now - n.time) * 1000;
    const absMs = Math.abs(diffMs);
    if (absMs <= diffCfg.goodMs * 1.25 && absMs < bestAbs) {
      bestAbs = absMs;
      target = { note: n, diffMs: diffMs };
    }
  }

  if (!target) {
    // 空按时仍播放轻声拍球与对应音阶反馈，保持儿童手感顺滑
    if (SFX && SFX.dribbleStep) SFX.dribbleStep([60, 64, 67][lane]);
    return;
  }

  const n = target.note;
  const absMs = Math.abs(target.diffMs);
  if (absMs <= diffCfg.perfectMs) {
    n.hit = true;
    n.tier = 'PERFECT';
    rhythm.combo++;
    rhythm.maxCombo = Math.max(rhythm.maxCombo, rhythm.combo);
    rhythm.score += rhythm.fire ? 4 : 2;
    rhythm.catLane = (lane + 2) % 3; // 阿狸小猫被晃开身位
    if (SFX && SFX.dribbleStep) SFX.dribbleStep(n.pitch);
    rhythmShowFeedback(target.diffMs, diffCfg.goodMs, 'PERFECT', 'PERFECT! 变向!', '#FFD700');
  } else if (absMs <= diffCfg.goodMs) {
    n.hit = true;
    n.tier = 'GOOD';
    rhythm.combo++;
    rhythm.maxCombo = Math.max(rhythm.maxCombo, rhythm.combo);
    rhythm.score += rhythm.fire ? 2 : 1;
    rhythm.catLane = lane;
    if (SFX && SFX.dribbleStep) SFX.dribbleStep(n.pitch);
    rhythmShowFeedback(target.diffMs, diffCfg.goodMs, 'GOOD', 'GOOD! 运球', '#4ADE80');
  } else {
    n.missed = true;
    n.tier = 'MISS';
    rhythm.phraseClean = false;
    rhythm.combo = 0;
    rhythm.fire = false;
    rhythmShowFeedback(target.diffMs, diffCfg.goodMs, 'MISS', '节奏偏了!', '#94A3B8');
  }
}

/**
 * 右手按键处理：重音踩点投篮终结
 */
function rhythmHandleShoot() {
  rhythm.shootFlash = 0.3;
  const diffCfg = RHYTHM_DIFFICULTIES[rhythm.selectedDiff] || RHYTHM_DIFFICULTIES.easy;
  const now = rhythm.elapsed;

  let target = null;
  let bestAbs = Infinity;
  for (let i = 0; i < rhythm.notes.length; i++) {
    const n = rhythm.notes[i];
    if (n.hit || n.missed || n.type !== 'shoot') continue;
    const diffMs = (now - n.time) * 1000;
    const absMs = Math.abs(diffMs);
    if (absMs <= diffCfg.goodMs * 1.3 && absMs < bestAbs) {
      bestAbs = absMs;
      target = { note: n, diffMs: diffMs };
    }
  }

  if (!target) {
    return;
  }

  const n = target.note;
  const absMs = Math.abs(target.diffMs);
  const mult = rhythm.fire ? 2 : 1;

  if (absMs <= diffCfg.goodMs) {
    n.hit = true;
    const isPerfect = absMs <= diffCfg.perfectMs;
    n.tier = isPerfect ? 'PERFECT' : 'GOOD';

    if (rhythm.phraseClean && isPerfect) {
      // 完美突破绝杀：晃倒阿狸小猫 + 空心刷网
      rhythm.combo++;
      rhythm.maxCombo = Math.max(rhythm.maxCombo, rhythm.combo);
      rhythm.ankleBrokenCount++;
      rhythm.cleanPhrasesStreak++;
      if (rhythm.cleanPhrasesStreak >= 2 || rhythm.combo >= 8) {
        rhythm.fire = true;
      }
      const comboBonus = Math.min(4, Math.floor(rhythm.combo / 3));
      rhythm.score += (6 + comboBonus) * mult;
      rhythm.catState = 'dizzy';
      rhythm.catTimer = 1.1;
      rhythm.ballAnim = { progress: 0, made: true, fire: true };
      if (SFX && SFX.catDizzy) SFX.catDizzy();
      if (SFX && SFX.perfectSwish) SFX.perfectSwish(n.pitch);
      rhythmShowFeedback(target.diffMs, diffCfg.goodMs, 'PERFECT', 'SWISH! 晃倒绝杀!', '#FFD700');
    } else if (rhythm.phraseClean) {
      // 顺利突破上篮
      rhythm.combo++;
      rhythm.maxCombo = Math.max(rhythm.maxCombo, rhythm.combo);
      rhythm.cleanPhrasesStreak++;
      rhythm.score += 4 * mult;
      rhythm.catState = 'dizzy';
      rhythm.catTimer = 0.8;
      rhythm.ballAnim = { progress: 0, made: true, fire: rhythm.fire };
      if (SFX && SFX.perfectSwish) SFX.perfectSwish(n.pitch);
      rhythmShowFeedback(target.diffMs, diffCfg.goodMs, 'GOOD', '好球! 突破得分', '#4ADE80');
    } else {
      // 左手有漏拍，贴防强投擦板进（基础分，连击清零）
      rhythm.combo = 0;
      rhythm.fire = false;
      rhythm.cleanPhrasesStreak = 0;
      rhythm.score += 2;
      rhythm.catState = 'defend';
      rhythm.ballAnim = { progress: 0, made: true, fire: false };
      if (SFX && SFX.playPianoNote) SFX.playPianoNote(n.pitch, 0.4, 0.45);
      rhythmShowFeedback(target.diffMs, diffCfg.goodMs, 'GOOD', '强投擦板 +2', '#38BDF8');
    }
  } else {
    // 右手投篮时机 Miss -> 阿狸小猫飞身封盖
    n.missed = true;
    n.tier = 'MISS';
    rhythm.combo = 0;
    rhythm.fire = false;
    rhythm.cleanPhrasesStreak = 0;
    rhythm.catState = 'block';
    rhythm.catTimer = 0.9;
    rhythm.ballAnim = { progress: 0, made: false, fire: false };
    rhythmShowFeedback(target.diffMs, diffCfg.goodMs, 'MISS', '阿狸封盖拦截!', '#F87171');
  }

  // 开启下一乐句的左手清白标记
  rhythm.phraseClean = true;
}

/**
 * 每帧逻辑更新
 */
function updateRhythm(dt) {
  const song = rhythm.song;
  const diffCfg = RHYTHM_DIFFICULTIES[rhythm.selectedDiff] || RHYTHM_DIFFICULTIES.easy;
  rhythm.elapsed += dt;

  // 整拍节拍器提示音
  const currentBeat = Math.floor((rhythm.elapsed * song.bpm) / 60);
  if (currentBeat > rhythm.lastWholeBeat && currentBeat >= 0) {
    rhythm.lastWholeBeat = currentBeat;
    if (SFX && SFX.playRhythmBeatTick) {
      SFX.playRhythmBeatTick(currentBeat, rhythm.fire);
    }
  }

  // 自动判定漏掉的过期音符
  const missThresholdSec = diffCfg.goodMs / 1000;
  for (let i = 0; i < rhythm.notes.length; i++) {
    const n = rhythm.notes[i];
    if (!n.hit && !n.missed && rhythm.elapsed - n.time > missThresholdSec) {
      n.missed = true;
      n.tier = 'MISS';
      rhythm.combo = 0;
      rhythm.fire = false;
      rhythm.cleanPhrasesStreak = 0;
      if (n.type === 'dribble') {
        rhythm.phraseClean = false;
      } else {
        rhythm.catState = 'block';
        rhythm.catTimer = 0.75;
        rhythm.phraseClean = true;
      }
    }
  }

  // 更新计时器与动画
  if (rhythm.meterTimer > 0) rhythm.meterTimer = Math.max(0, rhythm.meterTimer - dt);
  if (rhythm.shootFlash > 0) rhythm.shootFlash = Math.max(0, rhythm.shootFlash - dt);
  for (let k = 0; k < 3; k++) {
    if (rhythm.keyFlash[k] > 0) rhythm.keyFlash[k] = Math.max(0, rhythm.keyFlash[k] - dt);
  }

  if (rhythm.catTimer > 0) {
    rhythm.catTimer -= dt;
    if (rhythm.catTimer <= 0) {
      rhythm.catState = 'defend';
    }
  }

  if (rhythm.ballAnim) {
    rhythm.ballAnim.progress += dt * 1.9;
    if (rhythm.ballAnim.progress >= 1) {
      rhythm.ballAnim = null;
    }
  }

  for (let p = rhythm.popups.length - 1; p >= 0; p--) {
    rhythm.popups[p].timer -= dt;
    rhythm.popups[p].yOffset += dt * 36;
    if (rhythm.popups[p].timer <= 0) {
      rhythm.popups.splice(p, 1);
    }
  }

  // 曲目结束判断（最后一个音符后 2.2 秒进入结算）
  const lastNote = rhythm.notes[rhythm.notes.length - 1];
  if (lastNote && rhythm.elapsed > lastNote.time + 2.2) {
    if (typeof scene !== 'undefined') {
      scene = 'rhythm_end';
    }
  }
}

/**
 * 渲染钢琴节奏突破投篮主画面（对齐全屏横向布局 + 左下/右下统一按键）
 */
function drawRhythm() {
  if (typeof ctx === 'undefined' || typeof L === 'undefined') return;
  const W = L.W;
  const H = L.H;

  // 1. 绘制黄昏涂鸦球场背景（复用现有背景图）
  if (typeof SPRITES !== 'undefined' && SPRITES.court_bg && SPRITES.court_bg.complete) {
    ctx.drawImage(SPRITES.court_bg, 0, 0, W, H);
  } else {
    ctx.fillStyle = '#2b2440';
    ctx.fillRect(0, 0, W, H);
  }

  // 2. 顶部中心：金属力度条（同步反馈左手与右手踩点早晚偏差）
  const meterW = Math.min(W * 0.48, 420);
  const meterH = 34;
  const meterX = (W - meterW) / 2;
  const meterY = L.safeT + 56;

  ctx.save();
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(meterX, meterY, meterW, meterH, 17);
  ctx.fill();
  ctx.stroke();

  // 绿色 GOOD 区与闪金 PERFECT 区
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(meterX + meterW * 0.2, meterY + 4, meterW * 0.6, meterH - 8);
  ctx.fillStyle = rhythm.fire ? '#f59e0b' : '#facc15';
  ctx.fillRect(meterX + meterW * 0.37, meterY + 3, meterW * 0.26, meterH - 6);

  // 实时按键游标
  if (rhythm.meterTimer > 0) {
    const cursorX = meterX + meterW * 0.5 + rhythm.meterCursor * (meterW * 0.44);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(cursorX, meterY + meterH / 2, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  ctx.restore();

  // 3. 中央透视三色钢琴音轨（蓝/黄/绿）
  const bottomPad = Math.max(L.bottomPad || 78, 78);
  const judgeY = H - bottomPad - 36;
  const trackTopY = H * 0.46;
  const topHalfW = W * 0.09;
  const botHalfW = W * 0.19;
  const laneColors = ['rgba(56, 189, 248, 0.34)', 'rgba(250, 204, 21, 0.34)', 'rgba(74, 222, 128, 0.34)'];
  const laneSolid = ['#38bdf8', '#facc15', '#4ade80'];

  for (let lane = 0; lane < 3; lane++) {
    const t0 = -1 + (lane * 2) / 3;
    const t1 = -1 + ((lane + 1) * 2) / 3;
    ctx.fillStyle = laneColors[lane];
    ctx.beginPath();
    ctx.moveTo(W / 2 + t0 * topHalfW, trackTopY);
    ctx.lineTo(W / 2 + t1 * topHalfW, trackTopY);
    ctx.lineTo(W / 2 + t1 * botHalfW, judgeY);
    ctx.lineTo(W / 2 + t0 * botHalfW, judgeY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // 判定琴键线
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(W / 2 - botHalfW, judgeY - 4, botHalfW * 2, 8);

  // 4. 下落音符球渲染
  const diffCfg = RHYTHM_DIFFICULTIES[rhythm.selectedDiff] || RHYTHM_DIFFICULTIES.easy;
  const secPerBeat = 60 / rhythm.song.bpm;
  const approachSec = diffCfg.approachBeats * secPerBeat;

  for (let i = 0; i < rhythm.notes.length; i++) {
    const n = rhythm.notes[i];
    if (n.hit || n.missed) continue;
    const timeToHit = n.time - rhythm.elapsed;
    if (timeToHit > approachSec || timeToHit < -0.25) continue;

    const p = 1 - timeToHit / approachSec; // 0(顶部) -> 1(判定线)
    const y = trackTopY + (judgeY - trackTopY) * p;
    const halfW = topHalfW + (botHalfW - topHalfW) * p;
    const laneCenterNorm = -2 / 3 + (n.lane * 2) / 3;
    const x = W / 2 + laneCenterNorm * halfW;
    const radius = (n.type === 'shoot' ? 20 : 15) * (0.65 + 0.35 * p);

    ctx.save();
    ctx.fillStyle = n.type === 'shoot' ? '#f97316' : laneSolid[n.lane];
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold ' + Math.round(radius * 0.95) + 'px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(n.type === 'shoot' ? '🏀' : '♪', x, y + 1);
    ctx.restore();
  }

  // 5. 统一左下角三键（左/中/右）与右下角投篮大圆键（留足底部安全边距 >= 78px）
  const btnSize = Math.min(76, Math.floor(W * 0.11));
  const btnGap = 10;
  const leftStartX = 18;
  const btnY = H - bottomPad - btnSize + 18;
  const btnLabels = ['◀ 左', '▲ 中', '▶ 右'];

  for (let b = 0; b < 3; b++) {
    const bx = leftStartX + b * (btnSize + btnGap);
    ctx.save();
    ctx.fillStyle = rhythm.keyFlash[b] > 0 ? '#ffffff' : laneSolid[b];
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(bx, btnY, btnSize, btnSize, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(btnLabels[b], bx + btnSize / 2, btnY + btnSize / 2);
    ctx.restore();
  }

  // 右下角独立投篮圆键
  const shootR = Math.min(44, Math.floor(W * 0.065));
  const shootCx = W - 24 - shootR;
  const shootCy = btnY + btnSize / 2;
  ctx.save();
  ctx.fillStyle = rhythm.shootFlash > 0 ? '#fde047' : '#ea580c';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(shootCx, shootCy, shootR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('投篮', shootCx, shootCy);
  ctx.restore();

  // 6. 飘字判定反馈
  for (let p = 0; p < rhythm.popups.length; p++) {
    const pop = rhythm.popups[p];
    ctx.save();
    ctx.globalAlpha = Math.min(1, pop.timer * 2);
    ctx.fillStyle = pop.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    const py = meterY + 72 - pop.yOffset;
    ctx.strokeText(pop.text, W / 2, py);
    ctx.fillText(pop.text, W / 2, py);
    ctx.restore();
  }
}
