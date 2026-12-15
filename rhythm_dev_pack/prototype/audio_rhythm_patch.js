// ============================================================================
// 《捣蛋街头篮球 · Street Hoop》新玩法音效与钢琴合成器扩展 (追加至 prototype/audio.js)
// 规范：无 ES import/export，直接挂载至全局 SFX / RhythmBGM，兼容微信 WebView 音频解锁
// ============================================================================

if (typeof SFX === 'undefined') {
  window.SFX = {};
}

/**
 * 1. 物理质感钢琴音符合成器（基频三角波 + 二次泛音正弦波 + ADSR 包络）
 * @param {number} midiNote MIDI 音高（60=C4, 62=D4, 64=E4, 65=F4, 67=G4, 69=A4, 71=B4, 72=C5）
 * @param {number} duration 持续时长（秒）
 * @param {number} volume 音量 0~1
 */
SFX.playPianoNote = function (midiNote, duration, volume) {
  if (typeof muted !== 'undefined' && muted) return;
  const ctx = typeof ac === 'function' ? ac() : window.AC;
  if (!ctx) return;

  const dur = duration || 0.42;
  const vol = volume !== undefined ? volume : 0.45;
  const now = ctx.currentTime;
  const freq = 440 * Math.pow(2, (midiNote - 69) / 12);

  const oscMain = ctx.createOscillator();
  oscMain.type = 'triangle';
  oscMain.frequency.setValueAtTime(freq, now);

  const oscHarmonic = ctx.createOscillator();
  oscHarmonic.type = 'sine';
  oscHarmonic.frequency.setValueAtTime(freq * 2, now);

  const harmonicGain = ctx.createGain();
  harmonicGain.gain.setValueAtTime(0.28, now);

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.linearRampToValueAtTime(vol * 0.85, now + 0.015);
  masterGain.gain.exponentialRampToValueAtTime(vol * 0.35, now + 0.14);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

  oscMain.connect(masterGain);
  oscHarmonic.connect(harmonicGain);
  harmonicGain.connect(masterGain);
  masterGain.connect(ctx.destination);

  oscMain.start(now);
  oscHarmonic.start(now);
  oscMain.stop(now + dur + 0.02);
  oscHarmonic.stop(now + dur + 0.02);
};

/**
 * 2. 左手运球变向踩点音效（低频拍球 + 球鞋摩擦地板 Squeak + 对应音高钢琴音）
 * @param {number} midiNote 谱面音高（可选）
 */
SFX.dribbleStep = function (midiNote) {
  if (typeof muted !== 'undefined' && muted) return;
  const ctx = typeof ac === 'function' ? ac() : window.AC;
  if (!ctx) return;

  const now = ctx.currentTime;

  // 拍球低频
  const bounceOsc = ctx.createOscillator();
  bounceOsc.type = 'triangle';
  bounceOsc.frequency.setValueAtTime(145, now);
  bounceOsc.frequency.exponentialRampToValueAtTime(48, now + 0.085);

  const bounceGain = ctx.createGain();
  bounceGain.gain.setValueAtTime(0.45, now);
  bounceGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

  bounceOsc.connect(bounceGain);
  bounceGain.connect(ctx.destination);
  bounceOsc.start(now);
  bounceOsc.stop(now + 0.1);

  // 球鞋急停摩擦音 (Squeak)
  const squeakOsc = ctx.createOscillator();
  squeakOsc.type = 'sine';
  squeakOsc.frequency.setValueAtTime(1680, now);
  squeakOsc.frequency.exponentialRampToValueAtTime(1180, now + 0.05);

  const squeakGain = ctx.createGain();
  squeakGain.gain.setValueAtTime(0.11, now);
  squeakGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

  squeakOsc.connect(squeakGain);
  squeakGain.connect(ctx.destination);
  squeakOsc.start(now);
  squeakOsc.stop(now + 0.06);

  if (midiNote) {
    SFX.playPianoNote(midiNote, 0.38, 0.5);
  }
};

/**
 * 3. 阿狸小猫吃晃晕眩音效（卡通打滑滑音 + 星星旋转叮当声）
 */
SFX.catDizzy = function () {
  if (typeof muted !== 'undefined' && muted) return;
  const ctx = typeof ac === 'function' ? ac() : window.AC;
  if (!ctx) return;

  const now = ctx.currentTime;
  for (let i = 0; i < 3; i++) {
    const t = now + i * 0.065;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640 + i * 180, t);
    osc.frequency.linearRampToValueAtTime(220 + i * 40, t + 0.14);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.16);
  }
};

/**
 * 4. 完美重音空心刷网音效 (Swish! + 金色大和弦 + 音符音高)
 * @param {number} midiNote 主旋律音高
 */
SFX.perfectSwish = function (midiNote) {
  if (typeof muted !== 'undefined' && muted) return;
  const ctx = typeof ac === 'function' ? ac() : window.AC;
  if (!ctx) return;

  const now = ctx.currentTime;

  // 滤波白噪声刷网声
  const bufferSize = Math.floor(ctx.sampleRate * 0.24);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1150, now);
  filter.frequency.exponentialRampToValueAtTime(680, now + 0.2);
  filter.Q.setValueAtTime(3.8, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.65, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
  noise.stop(now + 0.24);

  // 叠加主音与大三和弦
  const root = midiNote || 60;
  [root, root + 4, root + 7, root + 12].forEach(function (n, idx) {
    SFX.playPianoNote(n, 0.55, idx === 0 ? 0.45 : 0.24);
  });
};

/**
 * 5. Fever 着火模式街头底鼓/军鼓节拍（每拍触发，增强儿童节奏感）
 * @param {number} beatIndex 整数拍序号
 * @param {boolean} isFire 是否处于着火觉醒状态
 */
SFX.playRhythmBeatTick = function (beatIndex, isFire) {
  if (typeof muted !== 'undefined' && muted) return;
  const ctx = typeof ac === 'function' ? ac() : window.AC;
  if (!ctx) return;

  const now = ctx.currentTime;
  const isDownbeat = beatIndex % 4 === 0;
  const isBackbeat = beatIndex % 2 === 1;

  // 基础节拍器木鱼/底鼓提示（帮助儿童稳定找拍）
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  if (isDownbeat) {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isFire ? 130 : 110, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
    gain.gain.setValueAtTime(isFire ? 0.42 : 0.22, now);
  } else if (isBackbeat && isFire) {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.08);
    gain.gain.setValueAtTime(0.28, now);
  } else {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.04);
    gain.gain.setValueAtTime(0.09, now);
  }

  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.13);
};
