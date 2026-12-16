'use strict';

// ================== WebAudio 复古街球 Hip-Hop/Funk BGM + 街机音效 ==================
let AC=null,muted=false;
function ac(){
  if(!AC){
    try{
      const Ctx=(typeof window!=='undefined')&&(window.AudioContext||window.webkitAudioContext);
      if(Ctx)AC=new Ctx();
    }catch(e){}
  }
  if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});
  return AC;
}

if(typeof document!=='undefined'){
  document.addEventListener('visibilitychange',()=>{
    if(!AC)return;
    if(document.hidden){if(AC.state==='running')AC.suspend().catch(()=>{});}
    else if(!muted&&AC.state==='suspended'){AC.resume().catch(()=>{});}
  });
}

function tone(f,dur,type='sine',vol=.2,when=0,slide=0){
  if(!AC||muted||AC.state!=='running')return;
  const t=AC.currentTime+when,o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+dur);
  g.gain.setValueAtTime(0.0001,t);
  g.gain.linearRampToValueAtTime(vol,t+0.008);
  g.gain.exponentialRampToValueAtTime(0.0008,t+dur);
  o.connect(g).connect(AC.destination);o.start(t);o.stop(t+dur+0.03);
}

let noiseBuf=null;
function noise(dur,vol=.2,freq=3000,when=0,filterType='bandpass'){
  if(!AC||muted||AC.state!=='running')return;
  if(!noiseBuf){
    noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);
    const d=noiseBuf.getChannelData(0);
    for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  }
  const t=AC.currentTime+when,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=noiseBuf;f.type=filterType;f.frequency.value=freq;f.Q.value=0.9;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.0008,t+dur);
  s.connect(f).connect(g).connect(AC.destination);s.start(t);s.stop(t+dur+0.03);
}

function funkBass(freq,dur,when=0){
  if(!AC||muted||AC.state!=='running')return;
  const t=AC.currentTime+when;
  const o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();
  o.type='sawtooth';o.frequency.setValueAtTime(freq,t);
  f.type='lowpass';f.frequency.setValueAtTime(620,t);f.frequency.exponentialRampToValueAtTime(170,t+dur);
  g.gain.setValueAtTime(0.001,t);g.gain.linearRampToValueAtTime(0.11,t+0.01);
  g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  o.connect(f).connect(g).connect(AC.destination);o.start(t);o.stop(t+dur+0.02);
}

function epChord(freqs,dur,when=0,vol=0.042){
  if(!AC||muted||AC.state!=='running')return;
  freqs.forEach(fr=>tone(fr,dur,'triangle',vol,when));
}

// 4小节 Dm9 -> G13 -> Cmaj9 -> A7 复古街球 Funk 编曲
const BGM_CHORDS=[
  {bass:146.83,chord:[293.66,349.23,440.00,523.25]}, // Dm9
  {bass:98.00, chord:[349.23,440.00,493.88,659.25]}, // G13
  {bass:130.81,chord:[329.63,392.00,493.88,587.33]}, // Cmaj9
  {bass:110.00,chord:[392.00,554.37,659.25]}         // A7
];
const KICK_PAT =[1,0,0,0, 0,0,1,0, 1,0,1,0, 0,0,0,0];
const SNARE_PAT=[0,0,0,0, 1,0,0,0, 0,0,0,0, 1,0,0,1];
const HAT_PAT  =[1,0,1,1, 1,0,1,1, 1,0,1,0, 1,1,1,0];
const BASS_PAT =[1,0,0,2, 0,0,1,0, 3,0,0,1, 0,2,0,0]; // 1:根音 2:高八度 3:五度
const CHORD_PAT=[1,0,0,0, 0,0,1,0, 0,0,1,0, 0,0,1,0];

const BGM={
  acc:0,step:0,stepCount:0,
  reset(){this.acc=0;this.step=0;this.stepCount=0;},
  tick(dt,active,fire){
    if(!active)return 0;
    const bpm=fire?130:114;
    const stepDur=60/bpm/4;
    this.acc+=dt;
    let pulse=0;
    while(this.acc>=stepDur){
      this.acc-=stepDur;
      const s=this.step%16,bar=(this.step/16|0)%4;
      const swing=(s%2===1)?0.015:0;
      const mult=fire?1.12246:1; // 着火整体升2个半音
      const prog=BGM_CHORDS[bar];

      if(KICK_PAT[s]){
        tone(135,0.14,'sine',0.24,swing,-92);
        pulse=1;
      }
      if(SNARE_PAT[s]){
        const ghost=(s===15);
        noise(ghost?0.05:0.11,ghost?0.05:0.12,1850,swing,'bandpass');
        if(!ghost)tone(195,0.06,'triangle',0.08,swing,-60);
      }
      if(HAT_PAT[s]){
        const open=(s===14);
        noise(open?0.10:0.035,open?0.055:0.035,7600,swing,'highpass');
      }
      if(BASS_PAT[s]){
        const bm=BASS_PAT[s]===2?2:(BASS_PAT[s]===3?1.5:1);
        funkBass(prog.bass*bm*mult,stepDur*1.4,swing);
      }
      if(CHORD_PAT[s]){
        epChord(prog.chord.map(f=>f*mult),stepDur*2.4,swing,0.038);
      }
      if(s%4===0)pulse=Math.max(pulse,0.55);
      this.step=(this.step+1)%64;
      this.stepCount++;
    }
    return pulse;
  }
};

// 音效 1：街机爽感混搭套（方向键融入 Dm9 和声）
const SFX={
  tap(){tone(920,0.05,'square',0.05)},
  key(i){tone([587.33,698.46,880.00][i],0.22,'triangle',0.16)},
  coolBlocked(){tone(175,0.055,'triangle',0.09);tone(135,0.055,'triangle',0.07,0.045)},
  shoot(){noise(0.12,0.14,1400);tone(320,0.09,'sine',0.07,0,180)},
  perfect(){
    noise(0.28,0.3,5200);
    [587.33,698.46,880.00,1046.50,1318.51].forEach((f,i)=>tone(f,0.22,'triangle',0.12,0.03+i*0.05));
    noise(0.35,0.11,1600,0.08,'bandpass');
  },
  swish(){
    tone(190,0.07,'sine',0.14);
    noise(0.22,0.22,4600,0.03);
    tone(880,0.15,'triangle',0.11,0.05);
  },
  rim(){tone(340,0.09,'square',0.11);tone(245,0.14,'square',0.08,0.06)},
  miss(){tone(340,0.34,'sawtooth',0.09,0,-210)},
  bounce(){tone(145,0.08,'sine',0.18)},
  tele(){tone(420,0.14,'sine',0.15,0,380);tone(560,0.16,'sine',0.12,0.15,-260)},
  count(){tone(660,0.14,'sine',0.22)},
  go(){tone(1320,0.45,'sine',0.25);tone(990,0.45,'sine',0.12)},
  buzzer(){tone(160,0.9,'sawtooth',0.2);tone(163,0.9,'square',0.08)},
  fire(){noise(0.6,0.3,700);tone(200,0.6,'sawtooth',0.1,0,700)},
  fever(){[587.33,698.46,880,1046.5,1318.5,1567.98].forEach((f,i)=>tone(f,0.22,'square',0.07,i*0.07))},
  curtainClose(){noise(0.35,0.16,800);tone(240,0.22,'triangle',0.12,0.18,-90)},
  curtainOpen(){noise(0.4,0.18,1600);tone(360,0.24,'triangle',0.12,0.05,220)},
  sadEnd(){[392,370,349,330].forEach((f,i)=>tone(f,0.32,'sawtooth',0.1,i*0.28,i===3?-120:0))},
  winEnd(){[587.33,698.46,880,1174.66].forEach((f,i)=>tone(f,0.26,'triangle',0.15,i*0.11));noise(0.5,0.14,4200,0.25)},
  champStart(){[587.33,698.46,880,1046.5,1318.5,1567.98].forEach((f,i)=>tone(f,0.22,'triangle',0.16,i*0.08));noise(0.7,0.18,4500,0.2)},
  rocketLaunch(){noise(1.8,0.35,220);tone(110,1.6,'sawtooth',0.16,0,280);tone(75,1.6,'sine',0.24,0,60)},
  firework(){noise(0.22,0.22,3800);tone(750+Math.random()*550,0.14,'sine',0.1,0.03,-400)},
  lockIn(){tone(620,0.07,'triangle',0.14);tone(930,0.09,'triangle',0.12,0.05)},
  clash(){noise(0.22,0.25,1200);tone(280,0.16,'sawtooth',0.14,0,240);tone(560,0.18,'triangle',0.14,0.05)},
  block(){noise(0.24,0.34,900);tone(190,0.2,'sawtooth',0.18,0,-110);tone(120,0.16,'sine',0.2,0.02,-50)},
  rimSuspense(){tone(370,0.08,'square',0.12);tone(350,0.08,'square',0.11,0.34);tone(420,0.06,'triangle',0.1,0.68)},
  oppAlert(){tone(880,0.07,'triangle',0.09);tone(1174.66,0.1,'triangle',0.09,0.06)},
  // ================== 第四玩法：钢琴音符与节奏突破音效 ==================
  playPianoNote(midiNote,duration=0.42,volume=0.45){
    if(muted)return;
    const ctx=ac();if(!ctx||ctx.state==='closed')return;
    const now=ctx.currentTime,freq=440*Math.pow(2,(midiNote-69)/12);
    const o1=ctx.createOscillator(),o2=ctx.createOscillator(),hg=ctx.createGain(),mg=ctx.createGain();
    o1.type='triangle';o1.frequency.setValueAtTime(freq,now);
    o2.type='sine';o2.frequency.setValueAtTime(freq*2,now);
    hg.gain.setValueAtTime(0.28,now);
    mg.gain.setValueAtTime(0.0001,now);
    mg.gain.linearRampToValueAtTime(volume*0.85,now+0.015);
    mg.gain.exponentialRampToValueAtTime(volume*0.35,now+0.14);
    mg.gain.exponentialRampToValueAtTime(0.0001,now+duration);
    o1.connect(mg);o2.connect(hg);hg.connect(mg);mg.connect(ctx.destination);
    o1.start(now);o2.start(now);o1.stop(now+duration+0.02);o2.stop(now+duration+0.02);
  },
  dribbleStep(midiNote){
    if(muted)return;
    const ctx=ac();if(!ctx||ctx.state==='closed')return;
    const now=ctx.currentTime;
    const bo=ctx.createOscillator(),bg=ctx.createGain();
    bo.type='triangle';bo.frequency.setValueAtTime(145,now);bo.frequency.exponentialRampToValueAtTime(48,now+0.085);
    bg.gain.setValueAtTime(0.42,now);bg.gain.exponentialRampToValueAtTime(0.001,now+0.09);
    bo.connect(bg);bg.connect(ctx.destination);bo.start(now);bo.stop(now+0.1);
    const so=ctx.createOscillator(),sg=ctx.createGain();
    so.type='sine';so.frequency.setValueAtTime(1680,now);so.frequency.exponentialRampToValueAtTime(1180,now+0.05);
    sg.gain.setValueAtTime(0.10,now);sg.gain.exponentialRampToValueAtTime(0.001,now+0.055);
    so.connect(sg);sg.connect(ctx.destination);so.start(now);so.stop(now+0.06);
    if(midiNote)SFX.playPianoNote(midiNote,0.38,0.5);
  },
  catDizzy(){
    if(muted)return;
    const ctx=ac();if(!ctx||ctx.state==='closed')return;
    const now=ctx.currentTime;
    for(let i=0;i<3;i++){
      const t=now+i*0.065,o=ctx.createOscillator(),g=ctx.createGain();
      o.type='sine';o.frequency.setValueAtTime(640+i*180,t);o.frequency.linearRampToValueAtTime(220+i*40,t+0.14);
      g.gain.setValueAtTime(0.18,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.15);
      o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+0.16);
    }
  },
  perfectSwish(midiNote){
    if(muted)return;
    const ctx=ac();if(!ctx||ctx.state==='closed')return;
    noise(0.24,0.45,1150,0,'bandpass');
    const root=midiNote||60;
    [root,root+4,root+7,root+12].forEach((n,idx)=>SFX.playPianoNote(n,0.55,idx===0?0.45:0.24));
  },
  playRhythmBeatTick(beatIndex,isFire){
    if(muted)return;
    const ctx=ac();if(!ctx||ctx.state==='closed')return;
    const now=ctx.currentTime,down=beatIndex%4===0,back=beatIndex%2===1;
    const o=ctx.createOscillator(),g=ctx.createGain();
    if(down){
      o.type='sine';o.frequency.setValueAtTime(isFire?130:110,now);o.frequency.exponentialRampToValueAtTime(42,now+0.11);
      g.gain.setValueAtTime(isFire?0.36:0.20,now);
    }else if(back&&isFire){
      o.type='triangle';o.frequency.setValueAtTime(240,now);o.frequency.exponentialRampToValueAtTime(90,now+0.08);
      g.gain.setValueAtTime(0.24,now);
    }else{
      o.type='sine';o.frequency.setValueAtTime(520,now);o.frequency.exponentialRampToValueAtTime(260,now+0.04);
      g.gain.setValueAtTime(0.08,now);
    }
    g.gain.exponentialRampToValueAtTime(0.001,now+0.12);
    o.connect(g);g.connect(ctx.destination);o.start(now);o.stop(now+0.13);
  },
  rhythmHit(tier,combo,lane){
    if(muted)return;
    const ctx=ac();if(!ctx||ctx.state!=='running')return;
    // 清脆拍球低频 + 高亮音游打击铃音（随连击微升调）
    tone(155,0.075,'sine',0.22,0,-95);
    noise(0.055,tier==='PERFECT'?0.16:0.10,4800,0,'highpass');
    const penta=[60,64,67,69,72,76,79,84];
    const midi=penta[Math.min(penta.length-1,(Math.max(0,combo-1)+lane)%penta.length)];
    const freq=440*Math.pow(2,(midi-69)/12);
    if(tier==='PERFECT'){
      tone(freq,0.19,'triangle',0.16,0);
      tone(freq*2,0.16,'sine',0.08,0.015);
    }else{
      tone(freq,0.14,'triangle',0.11,0);
    }
  },
  rhythmTap(lane){
    if(muted)return;
    const ctx=ac();if(!ctx||ctx.state!=='running')return;
    tone(140+lane*20,0.055,'triangle',0.11,0,-55);
    noise(0.03,0.05,2800,0,'bandpass');
  }
};

// ================== 第四玩法：主流音游连贯曲目 BGM 编曲引擎 ==================
const RHYTHM_TRACKS={
  twinkle_easy:{
    intro:[60,64,67,72, 60,64,67,64],
    melody:{
      // 4..31 拍完整《小星星》主旋律（按半拍 step=beat*2 编排）
      8:60,10:60,12:67,14:67, 16:69,18:69,20:67,22:64,
      24:65,26:65,28:64,30:64, 32:62,34:62,36:60,38:67,
      40:67,42:67,44:65,46:65, 48:64,50:64,52:62,54:67,
      56:67,58:67,60:65,62:65, 64:64,66:64,68:62,70:60
    },
    chords:[
      {bass:130.81,chord:[261.63,329.63,392.00]}, // C
      {bass:174.61,chord:[349.23,440.00,523.25]}, // F
      {bass:196.00,chord:[293.66,392.00,493.88]}, // G
      {bass:130.81,chord:[261.63,329.63,392.00]}  // C
    ]
  },
  turkish_normal:{
    intro:[69,72,76,72, 71,69,68,69],
    melody:{
      8:71,9:69,10:68,11:69,12:72,14:69,
      16:74,17:72,18:71,19:72,20:76,22:72,
      24:77,25:76,26:75,27:76,28:81,29:79,30:77,31:76,
      32:76,33:78,34:79,35:76,36:81,38:79,
      40:79,41:78,42:76,43:74,44:76,46:74,
      48:72,49:74,50:76,51:79,52:81,54:76,55:72
    },
    chords:[
      {bass:110.00,chord:[220.00,261.63,329.63]}, // Am
      {bass:130.81,chord:[261.63,329.63,392.00]}, // C
      {bass:146.83,chord:[293.66,349.23,440.00]}, // Dm
      {bass:164.81,chord:[246.94,329.63,415.30]}  // E
    ]
  },
  carmen_hard:{
    intro:[67,69,71,72, 74,72,69,67],
    melody:{
      8:67,9:69,10:67,11:64,12:64,13:62,14:60,15:64,
      16:64,17:67,18:69,19:72,20:71,21:69,22:67,23:69,
      24:67,25:69,26:71,27:72,28:74,29:76,30:79,31:76,
      32:76,33:74,34:72,35:71,36:69,37:67,38:72,39:76,
      40:67,41:72,42:76,43:79,44:76,45:74,46:84,48:79
    },
    chords:[
      {bass:130.81,chord:[261.63,329.63,392.00]}, // C
      {bass:146.83,chord:[293.66,349.23,440.00]}, // Dm
      {bass:196.00,chord:[293.66,392.00,493.88]}, // G
      {bass:130.81,chord:[261.63,329.63,392.00]}  // C
    ]
  }
};

const RHYTHM_BGM={
  lastHalfBeat:-1,
  reset(){this.lastHalfBeat=-1;},
  tick(song,elapsed,fire){
    if(!song)return 0;
    const halfBeat=Math.floor((elapsed*song.bpm)/30);
    if(halfBeat<=this.lastHalfBeat||halfBeat<0)return 0;
    this.lastHalfBeat=halfBeat;
    const tr=RHYTHM_TRACKS[song.id]||RHYTHM_TRACKS.twinkle_easy;
    const stepLen=30/song.bpm;
    const isDown=(halfBeat%2===0),barBeat=(halfBeat>>1)%4,barIdx=(halfBeat>>3)%tr.chords.length;
    const chordObj=tr.chords[barIdx];
    const mult=fire?1.05946:1; // 着火微升半音更燃

    // 1. 动感鼓组与贝斯律动（全程不间断）
    if(isDown&&(barBeat===0||barBeat===2)){
      tone(fire?138:118,0.13,'sine',0.20,0,-82);
    }
    if(isDown&&(barBeat===1||barBeat===3)){
      noise(0.085,0.09,1900,0,'bandpass');
      tone(205,0.055,'triangle',0.07,0,-55);
    }
    if(!isDown){
      noise(0.032,0.032,7600,0,'highpass');
    }
    if(halfBeat%4===0){
      funkBass(chordObj.bass*mult,stepLen*2.6,0);
      epChord(chordObj.chord.map(f=>f*mult),stepLen*3.2,0,0.034);
    }else if(halfBeat%4===2){
      funkBass(chordObj.bass*1.5*mult,stepLen*1.4,0);
    }

    // 2. 连贯主旋律自动演奏（不需要玩家弹对才出歌）
    let midi=null;
    if(halfBeat<8){
      midi=tr.intro[halfBeat];
    }else{
      const loopSpan=tr===RHYTHM_TRACKS.twinkle_easy?64:(tr===RHYTHM_TRACKS.turkish_normal?48:42);
      const localStep=8+((halfBeat-8)%loopSpan);
      midi=tr.melody[localStep]??tr.melody[halfBeat];
    }
    if(midi){
      const adjMidi=fire?(midi+1):midi;
      SFX.playPianoNote(adjMidi,stepLen*(isDown?1.75:1.1),0.32);
    }
    return isDown?(barBeat===0?1:0.55):0;
  }
};
function vib(ms){try{typeof navigator!=='undefined'&&navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}
