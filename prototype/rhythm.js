'use strict';

// ============================================================================
// 《捣蛋街头篮球 · Street Hoop》第四玩法：钢琴节奏 · 突破投篮 (prototype/rhythm.js)
// 加载顺序：audio.js -> pk.js -> rhythm.js -> draw.js -> game.js
// 严格遵守：原生 Canvas 2D、无 ES import/export、统一左下(左/中/右)+右下(投篮)操控
// ============================================================================

const RHYTHM_DIFFICULTIES={
  easy:{
    key:'easy',
    labelKey:'rhyDiffEasy',
    starsText:'★☆☆',
    perfectMs:160,
    goodMs:260,
    approachBeats:3.0,
    scoreMult:100
  },
  normal:{
    key:'normal',
    labelKey:'rhyDiffNormal',
    starsText:'★★☆',
    perfectMs:120,
    goodMs:200,
    approachBeats:2.6,
    scoreMult:120
  },
  hard:{
    key:'hard',
    labelKey:'rhyDiffHard',
    starsText:'★★★',
    perfectMs:85,
    goodMs:150,
    approachBeats:2.2,
    scoreMult:135
  }
};

// 公版无版权知名钢琴曲库（×100 街机分制，匹配全服榜 15000~28500 分梯度）
const RHYTHM_BEATMAPS={
  twinkle_easy:{
    id:'twinkle_easy',
    titleKey:'songTwinkleTitle',
    composerKey:'songTwinkleComp',
    descKey:'songTwinkleDesc',
    difficulty:'easy',
    bpm:88,
    starsThreshold:[7000,13000,18000],
    notes:[
      {beat:4.0,lane:0,type:'dribble',pitch:60},{beat:5.0,lane:0,type:'dribble',pitch:60},
      {beat:6.0,lane:1,type:'dribble',pitch:67},{beat:7.0,lane:1,type:'shoot',pitch:67},

      {beat:8.0,lane:2,type:'dribble',pitch:69},{beat:9.0,lane:2,type:'dribble',pitch:69},
      {beat:10.0,lane:1,type:'dribble',pitch:67},{beat:11.0,lane:1,type:'shoot',pitch:67},

      {beat:12.0,lane:0,type:'dribble',pitch:65},{beat:13.0,lane:0,type:'dribble',pitch:65},
      {beat:14.0,lane:1,type:'dribble',pitch:64},{beat:15.0,lane:1,type:'shoot',pitch:64},

      {beat:16.0,lane:2,type:'dribble',pitch:62},{beat:17.0,lane:1,type:'dribble',pitch:62},
      {beat:18.0,lane:0,type:'dribble',pitch:60},{beat:19.0,lane:1,type:'shoot',pitch:60},

      {beat:20.0,lane:0,type:'dribble',pitch:67},{beat:21.0,lane:1,type:'dribble',pitch:67},
      {beat:22.0,lane:2,type:'dribble',pitch:65},{beat:23.0,lane:2,type:'shoot',pitch:65},

      {beat:24.0,lane:2,type:'dribble',pitch:64},{beat:25.0,lane:1,type:'dribble',pitch:64},
      {beat:26.0,lane:0,type:'dribble',pitch:62},{beat:27.0,lane:0,type:'shoot',pitch:62},

      {beat:28.0,lane:0,type:'dribble',pitch:60},{beat:29.0,lane:1,type:'dribble',pitch:67},
      {beat:30.0,lane:2,type:'dribble',pitch:69},{beat:31.0,lane:1,type:'shoot',pitch:72}
    ]
  },

  turkish_normal:{
    id:'turkish_normal',
    titleKey:'songTurkishTitle',
    composerKey:'songTurkishComp',
    descKey:'songTurkishDesc',
    difficulty:'normal',
    bpm:112,
    starsThreshold:[9000,16000,22000],
    notes:[
      {beat:4.0,lane:0,type:'dribble',pitch:71},{beat:4.5,lane:1,type:'dribble',pitch:69},
      {beat:5.0,lane:2,type:'dribble',pitch:68},{beat:5.5,lane:1,type:'dribble',pitch:69},
      {beat:6.0,lane:2,type:'shoot',pitch:72},

      {beat:8.0,lane:2,type:'dribble',pitch:74},{beat:8.5,lane:1,type:'dribble',pitch:72},
      {beat:9.0,lane:0,type:'dribble',pitch:71},{beat:9.5,lane:1,type:'dribble',pitch:72},
      {beat:10.0,lane:0,type:'shoot',pitch:76},

      {beat:12.0,lane:0,type:'dribble',pitch:77},{beat:12.5,lane:2,type:'dribble',pitch:76},
      {beat:13.0,lane:0,type:'dribble',pitch:75},{beat:13.5,lane:2,type:'dribble',pitch:76},
      {beat:14.0,lane:1,type:'shoot',pitch:81},

      {beat:16.0,lane:0,type:'dribble',pitch:76},{beat:16.5,lane:1,type:'dribble',pitch:78},
      {beat:17.0,lane:2,type:'dribble',pitch:79},{beat:17.5,lane:0,type:'dribble',pitch:76},
      {beat:18.0,lane:2,type:'shoot',pitch:81},

      {beat:20.0,lane:2,type:'dribble',pitch:79},{beat:20.5,lane:1,type:'dribble',pitch:78},
      {beat:21.0,lane:0,type:'dribble',pitch:76},{beat:21.5,lane:1,type:'dribble',pitch:74},
      {beat:22.0,lane:1,type:'shoot',pitch:76},

      {beat:24.0,lane:0,type:'dribble',pitch:72},{beat:24.5,lane:2,type:'dribble',pitch:74},
      {beat:25.0,lane:1,type:'dribble',pitch:76},{beat:25.5,lane:2,type:'dribble',pitch:79},
      {beat:26.0,lane:1,type:'shoot',pitch:81}
    ]
  },

  carmen_hard:{
    id:'carmen_hard',
    titleKey:'songCarmenTitle',
    composerKey:'songCarmenComp',
    descKey:'songCarmenDesc',
    difficulty:'hard',
    bpm:128,
    starsThreshold:[11000,19000,25500],
    notes:[
      {beat:4.0,lane:0,type:'dribble',pitch:67},{beat:4.5,lane:2,type:'dribble',pitch:69},
      {beat:5.0,lane:1,type:'dribble',pitch:67},{beat:5.5,lane:0,type:'dribble',pitch:64},
      {beat:6.0,lane:2,type:'dribble',pitch:64},{beat:6.5,lane:1,type:'dribble',pitch:62},
      {beat:7.0,lane:1,type:'shoot',pitch:60},

      {beat:8.0,lane:2,type:'dribble',pitch:64},{beat:8.5,lane:0,type:'dribble',pitch:67},
      {beat:9.0,lane:1,type:'dribble',pitch:69},{beat:9.5,lane:2,type:'dribble',pitch:72},
      {beat:10.0,lane:0,type:'dribble',pitch:71},{beat:10.5,lane:1,type:'dribble',pitch:69},
      {beat:11.0,lane:2,type:'shoot',pitch:67},

      {beat:12.0,lane:0,type:'dribble',pitch:67},{beat:12.5,lane:1,type:'dribble',pitch:69},
      {beat:13.0,lane:2,type:'dribble',pitch:71},{beat:13.5,lane:0,type:'dribble',pitch:72},
      {beat:14.0,lane:2,type:'dribble',pitch:74},{beat:14.5,lane:1,type:'dribble',pitch:76},
      {beat:15.0,lane:1,type:'shoot',pitch:79},

      {beat:16.0,lane:2,type:'dribble',pitch:76},{beat:16.5,lane:1,type:'dribble',pitch:74},
      {beat:17.0,lane:0,type:'dribble',pitch:72},{beat:17.5,lane:2,type:'dribble',pitch:71},
      {beat:18.0,lane:1,type:'dribble',pitch:69},{beat:18.5,lane:0,type:'dribble',pitch:67},
      {beat:19.0,lane:2,type:'shoot',pitch:72},

      {beat:20.0,lane:0,type:'dribble',pitch:67},{beat:20.5,lane:2,type:'dribble',pitch:72},
      {beat:21.0,lane:1,type:'dribble',pitch:76},{beat:21.5,lane:0,type:'dribble',pitch:79},
      {beat:22.0,lane:2,type:'dribble',pitch:76},{beat:22.5,lane:1,type:'dribble',pitch:74},
      {beat:23.0,lane:1,type:'shoot',pitch:84}
    ]
  }
};

const RHYTHM_SONG_ORDER=['twinkle_easy','turkish_normal','carmen_hard'];

const rhythm={
  selectedDiff:'easy',
  selectedSongId:'twinkle_easy',
  song:RHYTHM_BEATMAPS.twinkle_easy,
  elapsed:0,
  lastWholeBeat:-1,
  notes:[],
  score:0,
  combo:0,
  maxCombo:0,
  perfectCount:0,
  goodCount:0,
  missCount:0,
  fire:false,
  cleanPhrasesStreak:0,
  ankleBrokenCount:0,
  totalPhrases:0,
  phraseClean:true,
  playerLane:1,
  playerHopT:0,
  playerShotT:0,
  meterCursor:0,
  meterTimer:0,
  meterTier:'',
  catState:'defend',
  catTimer:0,
  catLane:1,
  catJumpT:0,
  cutIn:{who:'cat',key:'cat',text:'',t:0,dur:0},
  ballAnim:null,
  popups:[],
  keyFlash:[0,0,0],
  laneBeam:[0,0,0],
  shootBeamT:0,
  hitRings:[],
  comboPopT:0,
  shootFlash:0,
  finished:false,
  stars:0
};

function getRhythmBest(songId){
  try{
    const raw=localStorage.getItem('ddb_rhythm_best_v1');
    if(raw){const map=JSON.parse(raw);if(map&&map[songId])return map[songId];}
  }catch(e){}
  return {score:0,stars:0,maxCombo:0};
}

function saveRhythmBest(songId,score,stars,maxCombo){
  try{
    const raw=localStorage.getItem('ddb_rhythm_best_v1');
    const map=raw?(JSON.parse(raw)||{}):{};
    const prev=map[songId]||{score:0,stars:0,maxCombo:0};
    map[songId]={
      score:Math.max(prev.score||0,score),
      stars:Math.max(prev.stars||0,stars),
      maxCombo:Math.max(prev.maxCombo||0,maxCombo)
    };
    localStorage.setItem('ddb_rhythm_best_v1',JSON.stringify(map));
  }catch(e){}
}

function computeRhythmStars(song,score){
  const thr=(song&&song.starsThreshold)||[7000,13000,18000];
  return thr.filter(v=>score>=v).length;
}

function openRhythmLobby(){
  scene='rhythm_lobby';time=0;paused=false;
  mode='rhythm';
  hideSubmitBar();
  fetchGlobalLeaderboard('rhythm');
}

function startRhythmGame(songId){
  const song=RHYTHM_BEATMAPS[songId||rhythm.selectedSongId]||RHYTHM_BEATMAPS.twinkle_easy;
  rhythm.selectedSongId=song.id;
  rhythm.selectedDiff=song.difficulty;
  rhythm.song=song;
  rhythm.elapsed=0;
  rhythm.lastWholeBeat=-1;
  rhythm.score=0;
  rhythm.combo=0;
  rhythm.maxCombo=0;
  rhythm.perfectCount=0;
  rhythm.goodCount=0;
  rhythm.missCount=0;
  rhythm.fire=false;
  rhythm.cleanPhrasesStreak=0;
  rhythm.ankleBrokenCount=0;
  rhythm.phraseClean=true;
  rhythm.playerLane=1;
  rhythm.playerHopT=0;
  rhythm.playerShotT=0;
  rhythm.meterCursor=0;
  rhythm.meterTimer=0;
  rhythm.meterTier='';
  rhythm.catState='defend';
  rhythm.catTimer=0;
  rhythm.catLane=1;
  rhythm.catJumpT=0;
  rhythm.cutIn={who:'cat',key:'cat',text:'',t:0,dur:0};
  rhythm.ballAnim=null;
  rhythm.popups=[];
  rhythm.keyFlash=[0,0,0];
  rhythm.laneBeam=[0,0,0];
  rhythm.shootBeamT=0;
  rhythm.hitRings=[];
  rhythm.comboPopT=0;
  rhythm.shootFlash=0;
  rhythm.finished=false;
  rhythm.stars=0;

  const secPerBeat=60/song.bpm;
  let shootCount=0;
  rhythm.notes=song.notes.map((n,idx)=>{
    if(n.type==='shoot')shootCount++;
    return {idx,beat:n.beat,time:n.beat*secPerBeat,lane:n.lane,type:n.type,pitch:n.pitch,hit:false,missed:false,tier:''};
  });
  rhythm.totalPhrases=shootCount;

  mode='rhythm';
  paused=false;
  parts=[];pops=[];balls=[];
  BGM.reset();
  if(typeof RHYTHM_BGM!=='undefined')RHYTHM_BGM.reset();
  hideSubmitBar();
  if(typeof ac==='function')ac();
  scene='rhythm_play';time=0;
  fetchGlobalLeaderboard('rhythm');
}

function rhythmShowFeedback(offsetMs,goodMs,tier,labelText,color){
  rhythm.meterCursor=clamp(offsetMs/goodMs,-1,1);
  rhythm.meterTimer=0.50;
  rhythm.meterTier=tier;
  rhythm.popups.push({text:labelText,color,timer:0.85,maxTimer:0.85,yOffset:0});
}

function rhythmTriggerCutIn(who,key,text,dur=1.15){
  rhythm.cutIn={who,key,text,t:0,dur};
}

function rhythmArenaGeo(){
  const isPad=(viewMode==='ipad');
  const hoopH=isPad?196:148;
  const hoopBaseY=L.wallY+(isPad?58:50);
  const rightRimX=LW*(isPad?0.84:0.86);
  const leftRimX=LW-rightRimX;
  const rimY=(hoopBaseY-hoopH*0.95)+hoopH*0.327;
  const px=LW*(isPad?0.24:0.22);
  const py=L.wallY+(isPad?116:122)+(rhythm.playerLane-1)*(isPad?10:8);
  const catBaseX=LW*(isPad?0.75:0.77);
  const catY=L.wallY+(isPad?112:118);
  const judgeY=L.keys[0].y-(isPad?32:34)-8;
  const botHalfW=isPad?Math.min(122,LW*0.26):Math.min(94,LW*0.24);
  return {hoopH,hoopBaseY,leftRimX,rightRimX,rimY,px,py,catBaseX,catY,judgeY,botHalfW};
}

function rhythmSpawnHitFX(lane,tier,isShoot=false){
  const g=rhythmArenaGeo();
  const lx=L.cx+(-2/3+((isShoot?1:lane)*2)/3)*g.botHalfW;
  const isP=(tier==='PERFECT');
  const cols=isShoot?['#ffd23f','#ff8a00','#fff']:[isP?'#ffd23f':'#4ade80','#5ff2ff','#fff'];
  rhythm.laneBeam[lane]=isP?0.34:0.24;
  if(isShoot)rhythm.shootBeamT=0.38;
  rhythm.comboPopT=0.24;
  rhythm.hitRings.push({x:lx,y:g.judgeY,t:0,dur:0.36,color:cols[0],maxR:isShoot?46:(isP?38:28)});
  burst(lx,g.judgeY,isShoot?20:(isP?14:8),cols);
}

function drawRhythmSideHoop(rimX,baseY,h,flipX,shakeT){
  const img=SPRITES.prop_hoop_side;
  if(!img||!img._ready)return;
  const dw=h*(img.naturalWidth/img.naturalHeight);
  const dy=baseY-h*0.95;
  const rimY=dy+h*0.327;
  ctx.save();
  if(flipX){
    ctx.translate(rimX+dw*0.331,0);ctx.scale(-1,1);
    ctx.drawImage(img,0,dy,dw,h);
  }else{
    const dx=rimX-dw*0.331;
    ctx.drawImage(img,dx,dy,dw,h);
  }
  ctx.restore();
  if(shakeT>0.02){
    ctx.save();
    ctx.globalAlpha=clamp(shakeT*0.9);
    const swR=h*0.14*(1.2-shakeT*0.35);
    ctx.strokeStyle='#5ff2ff';ctx.lineWidth=2.8;
    circle(rimX,rimY,swR);ctx.stroke();
    ctx.strokeStyle='#ffd23f';ctx.lineWidth=2;
    for(let i=-1;i<=1;i++){
      ctx.beginPath();
      ctx.moveTo(rimX+i*6,rimY+4);
      ctx.lineTo(rimX+i*11,rimY+h*0.14);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function rhythmSpawnBall(made,fire,blocked=false){
  const g=rhythmArenaGeo();
  rhythm.ballAnim={
    x0:g.px+22,y0:g.py-102,
    x1:blocked?g.catBaseX-10:g.rightRimX,y1:blocked?g.rimY+14:g.rimY-2,
    progress:0,made,fire,blocked,netFired:false
  };
}

function rhythmHandleLane(lane){
  if(scene!=='rhythm_play'||paused||rhythm.finished)return;
  rhythm.playerLane=lane;
  rhythm.keyFlash[lane]=0.26;
  rhythm.playerHopT=0.22;

  const diffCfg=RHYTHM_DIFFICULTIES[rhythm.selectedDiff]||RHYTHM_DIFFICULTIES.easy;
  const now=rhythm.elapsed;
  let target=null,bestAbs=Infinity;
  for(let i=0;i<rhythm.notes.length;i++){
    const n=rhythm.notes[i];
    if(n.hit||n.missed||n.type!=='dribble'||n.lane!==lane)continue;
    const diffMs=(now-n.time)*1000,absMs=Math.abs(diffMs);
    if(absMs<=diffCfg.goodMs*1.25&&absMs<bestAbs){bestAbs=absMs;target={note:n,diffMs};}
  }

  if(!target){
    if(SFX&&SFX.rhythmTap)SFX.rhythmTap(lane);
    return;
  }

  const n=target.note,absMs=Math.abs(target.diffMs),sm=diffCfg.scoreMult||100;
  if(absMs<=diffCfg.perfectMs){
    n.hit=true;n.tier='PERFECT';
    rhythm.combo++;rhythm.maxCombo=Math.max(rhythm.maxCombo,rhythm.combo);
    rhythm.perfectCount++;
    rhythm.score+=(rhythm.fire?4:2)*sm;
    rhythm.catLane=(lane+2)%3;
    if(SFX&&SFX.rhythmHit)SFX.rhythmHit('PERFECT',rhythm.combo,lane);
    rhythmSpawnHitFX(lane,'PERFECT',false);
    rhythmShowFeedback(target.diffMs,diffCfg.goodMs,'PERFECT',T('rhyPerfCross'),'#ffd23f');
  }else if(absMs<=diffCfg.goodMs){
    n.hit=true;n.tier='GOOD';
    rhythm.combo++;rhythm.maxCombo=Math.max(rhythm.maxCombo,rhythm.combo);
    rhythm.goodCount++;
    rhythm.score+=(rhythm.fire?2:1)*sm;
    rhythm.catLane=lane;
    if(SFX&&SFX.rhythmHit)SFX.rhythmHit('GOOD',rhythm.combo,lane);
    rhythmSpawnHitFX(lane,'GOOD',false);
    rhythmShowFeedback(target.diffMs,diffCfg.goodMs,'GOOD',T('rhyGoodDrib'),'#4ade80');
  }else{
    n.missed=true;n.tier='MISS';
    rhythm.missCount++;
    rhythm.phraseClean=false;rhythm.combo=0;rhythm.fire=false;
    if(SFX&&SFX.coolBlocked)SFX.coolBlocked();
    rhythmShowFeedback(target.diffMs,diffCfg.goodMs,'MISS',T('rhyOffBeat'),'#94a3b8');
  }
}

function rhythmHandleShoot(){
  if(scene!=='rhythm_play'||paused||rhythm.finished)return;
  rhythm.shootFlash=0.3;
  rhythm.playerShotT=0.36;

  const diffCfg=RHYTHM_DIFFICULTIES[rhythm.selectedDiff]||RHYTHM_DIFFICULTIES.easy;
  const now=rhythm.elapsed;
  let target=null,bestAbs=Infinity;
  for(let i=0;i<rhythm.notes.length;i++){
    const n=rhythm.notes[i];
    if(n.hit||n.missed||n.type!=='shoot')continue;
    const diffMs=(now-n.time)*1000,absMs=Math.abs(diffMs);
    if(absMs<=diffCfg.goodMs*1.3&&absMs<bestAbs){bestAbs=absMs;target={note:n,diffMs};}
  }
  if(!target){
    if(SFX&&SFX.shoot)SFX.shoot();
    return;
  }

  const n=target.note,absMs=Math.abs(target.diffMs);
  const mult=rhythm.fire?2:1,sm=diffCfg.scoreMult||100;

  if(absMs<=diffCfg.goodMs){
    n.hit=true;
    const isPerfect=absMs<=diffCfg.perfectMs;
    n.tier=isPerfect?'PERFECT':'GOOD';
    if(isPerfect)rhythm.perfectCount++;else rhythm.goodCount++;

    if(rhythm.phraseClean&&isPerfect){
      rhythm.combo++;rhythm.maxCombo=Math.max(rhythm.maxCombo,rhythm.combo);
      rhythm.ankleBrokenCount++;rhythm.cleanPhrasesStreak++;
      if(rhythm.cleanPhrasesStreak>=2||rhythm.combo>=8){
        if(!rhythm.fire&&SFX&&SFX.fire)SFX.fire();
        rhythm.fire=true;
      }
      const comboBonus=Math.min(4,Math.floor(rhythm.combo/3));
      const pts=(6+comboBonus)*mult*sm;
      rhythm.score+=pts;
      rhythm.catState='dizzy';rhythm.catTimer=1.2;
      rhythmSpawnBall(true,true,false);
      rhythmSpawnHitFX(1,'PERFECT',true);
      if(SFX&&SFX.catDizzy)SFX.catDizzy();
      if(SFX&&SFX.swish)SFX.swish();
      shake=8;
      rhythmTriggerCutIn('cat','cat',T('rhyCutAnkle'),1.2);
      rhythmShowFeedback(target.diffMs,diffCfg.goodMs,'PERFECT',T('rhyPopAnkle',{pts}),'#ffd23f');
      vib(20);
    }else if(rhythm.phraseClean){
      rhythm.combo++;rhythm.maxCombo=Math.max(rhythm.maxCombo,rhythm.combo);
      rhythm.cleanPhrasesStreak++;
      const pts=4*mult*sm;
      rhythm.score+=pts;
      rhythm.catState='dizzy';rhythm.catTimer=0.85;
      rhythmSpawnBall(true,rhythm.fire,false);
      rhythmSpawnHitFX(1,'GOOD',true);
      if(SFX&&SFX.swish)SFX.swish();
      rhythmTriggerCutIn('player','happy',T('rhyCutDrive'),0.95);
      rhythmShowFeedback(target.diffMs,diffCfg.goodMs,'GOOD',T('rhyPopDrive',{pts}),'#4ade80');
      vib(12);
    }else{
      rhythm.combo=0;rhythm.fire=false;rhythm.cleanPhrasesStreak=0;
      const pts=2*sm;
      rhythm.score+=pts;
      rhythm.catState='defend';
      rhythmSpawnBall(true,false,false);
      rhythmSpawnHitFX(1,'GOOD',true);
      if(SFX&&SFX.rhythmHit)SFX.rhythmHit('GOOD',1,1);
      rhythmShowFeedback(target.diffMs,diffCfg.goodMs,'GOOD',T('rhyPopBank',{pts}),'#38bdf8');
    }
  }else{
    n.missed=true;n.tier='MISS';
    rhythm.missCount++;
    rhythm.combo=0;rhythm.fire=false;rhythm.cleanPhrasesStreak=0;
    rhythm.catState='block';rhythm.catTimer=0.95;rhythm.catJumpT=0;
    rhythmSpawnBall(false,false,true);
    if(SFX&&SFX.block)SFX.block();
    rhythmTriggerCutIn('cat','cat',T('rhyCutBlock'),1.0);
    rhythmShowFeedback(target.diffMs,diffCfg.goodMs,'MISS',T('rhyPopBlock'),'#f87171');
  }
  rhythm.phraseClean=true;
}

function finishRhythmGame(){
  if(rhythm.finished)return;
  rhythm.finished=true;
  rhythm.stars=computeRhythmStars(rhythm.song,rhythm.score);
  saveRhythmBest(rhythm.song.id,rhythm.score,rhythm.stars,rhythm.maxCombo);

  mode='rhythm';
  st.score=rhythm.score;
  st.maxCombo=rhythm.maxCombo;
  st.perfect=rhythm.perfectCount;
  st.good=rhythm.goodCount;
  st.miss=rhythm.missCount;
  st.shots=rhythm.perfectCount+rhythm.goodCount+rhythm.missCount;

  scene='rhythm_end';time=0;paused=false;
  const r=computePreviewRank('rhythm',rhythm.score);
  const outcome=r===1?'champ':(r>=2&&r<=5?'win':'fail');
  endInfo={rank:r,entryId:'',outcome,rocketLaunched:false,fwTimer:0,submitted:false};
  if(outcome==='fail')SFX.sadEnd();
  else if(outcome==='win'){SFX.winEnd();confetti();}
  else{SFX.champStart();confetti();}
  fetchGlobalLeaderboard('rhythm');
}

function updateRhythm(dt){
  const song=rhythm.song;
  const diffCfg=RHYTHM_DIFFICULTIES[rhythm.selectedDiff]||RHYTHM_DIFFICULTIES.easy;
  rhythm.elapsed+=dt;

  if(typeof RHYTHM_BGM!=='undefined'){
    const bp=RHYTHM_BGM.tick(song,rhythm.elapsed,rhythm.fire);
    if(bp>0)beatPulse=Math.max(beatPulse,bp);
  }else{
    const currentBeat=Math.floor((rhythm.elapsed*song.bpm)/60);
    if(currentBeat>rhythm.lastWholeBeat&&currentBeat>=0){
      rhythm.lastWholeBeat=currentBeat;
      if(SFX&&SFX.playRhythmBeatTick)SFX.playRhythmBeatTick(currentBeat,rhythm.fire);
    }
  }

  const missThresholdSec=diffCfg.goodMs/1000;
  for(let i=0;i<rhythm.notes.length;i++){
    const n=rhythm.notes[i];
    if(!n.hit&&!n.missed&&rhythm.elapsed-n.time>missThresholdSec){
      n.missed=true;n.tier='MISS';
      rhythm.missCount++;
      rhythm.combo=0;rhythm.fire=false;rhythm.cleanPhrasesStreak=0;
      if(n.type==='dribble'){
        rhythm.phraseClean=false;
      }else{
        rhythm.catState='block';rhythm.catTimer=0.8;rhythm.catJumpT=0;
        rhythm.phraseClean=true;
        if(SFX&&SFX.miss)SFX.miss();
        rhythmShowFeedback(diffCfg.goodMs,diffCfg.goodMs,'MISS',T('rhyPopMissShot'),'#f87171');
      }
    }
  }

  if(rhythm.meterTimer>0)rhythm.meterTimer=Math.max(0,rhythm.meterTimer-dt);
  if(rhythm.shootFlash>0)rhythm.shootFlash=Math.max(0,rhythm.shootFlash-dt);
  if(rhythm.playerHopT>0)rhythm.playerHopT=Math.max(0,rhythm.playerHopT-dt);
  if(rhythm.playerShotT>0)rhythm.playerShotT=Math.max(0,rhythm.playerShotT-dt);
  for(let k=0;k<3;k++){
    if(rhythm.keyFlash[k]>0)rhythm.keyFlash[k]=Math.max(0,rhythm.keyFlash[k]-dt);
    if(rhythm.laneBeam[k]>0)rhythm.laneBeam[k]=Math.max(0,rhythm.laneBeam[k]-dt);
  }
  if(rhythm.shootBeamT>0)rhythm.shootBeamT=Math.max(0,rhythm.shootBeamT-dt);
  if(rhythm.comboPopT>0)rhythm.comboPopT=Math.max(0,rhythm.comboPopT-dt);
  for(let ri=rhythm.hitRings.length-1;ri>=0;ri--){
    rhythm.hitRings[ri].t+=dt;
    if(rhythm.hitRings[ri].t>=rhythm.hitRings[ri].dur)rhythm.hitRings.splice(ri,1);
  }
  if(rhythm.cutIn.dur>0){rhythm.cutIn.t+=dt;if(rhythm.cutIn.t>=rhythm.cutIn.dur)rhythm.cutIn.dur=0;}

  if(rhythm.catTimer>0){
    rhythm.catTimer-=dt;
    rhythm.catJumpT+=dt;
    if(rhythm.catTimer<=0){rhythm.catState='defend';rhythm.catJumpT=0;}
  }

  if(rhythm.ballAnim){
    const b=rhythm.ballAnim;
    b.progress+=dt*2.1;
    if(b.fire&&b.progress<0.92){
      const u=clamp(b.progress),arcH=b.blocked?85:138;
      const fx=lerp(b.x0,b.x1,u),fy=lerp(b.y0,b.y1,u)-arcH*4*u*(1-u);
      flame({x:fx,y:fy});
    }
    if(b.progress>=0.92&&!b.netFired){
      b.netFired=true;
      if(b.made){netT=1;burst(b.x1,b.y1+12,b.fire?22:12,b.fire?['#ffd23f','#fff','#ff8a00']:['#5ff2ff','#fff']);}
      else{burst(b.x1,b.y1,14,['#38e8ff','#fff']);}
    }
    if(b.progress>=1)rhythm.ballAnim=null;
  }

  for(let p=rhythm.popups.length-1;p>=0;p--){
    rhythm.popups[p].timer-=dt;
    rhythm.popups[p].yOffset+=dt*34;
    if(rhythm.popups[p].timer<=0)rhythm.popups.splice(p,1);
  }

  const lastNote=rhythm.notes[rhythm.notes.length-1];
  if(lastNote&&rhythm.elapsed>lastNote.time+2.1)finishRhythmGame();
}

function drawRhythmCat(x,y){
  const stCat=rhythm.catState;
  const imgKey=stCat==='dizzy'?'cat_dizzy':(stCat==='block'?'cat_block':'cat_defend');
  const h=viewMode==='ipad'?122:114;
  let jy=0,jx=0;
  if(stCat==='defend'){
    jy=-Math.abs(Math.sin(rhythm.elapsed*Math.PI*rhythm.song.bpm/60))*6;
  }else if(stCat==='block'){
    jy=-Math.sin(clamp(rhythm.catJumpT/0.45,0,1)*Math.PI)*48;
  }else if(stCat==='dizzy'){
    jx=Math.sin(time*30)*3;
  }
  drawFloorShadow(x,y,28,7,jy);
  if(stCat==='block'){
    ctx.save();ctx.strokeStyle='rgba(56,232,255,.78)';ctx.lineWidth=3.5;
    circle(x,y-58+jy,44);ctx.stroke();ctx.restore();
  }
  if(!drawSprite(SPRITES[imgKey],x+jx,y+jy,viewMode==='ipad'?118:104,false)){
    ctx.fillStyle='#f97316';circle(x+jx,y-46+jy,22);ctx.fill();
  }
  if(stCat==='dizzy')bubble(x,y-h-8,T('rhyCatDizzy'),'#f59e0b');
}

function drawRhythm(){
  // 1. 顶部金属力度反馈条（早 ◄ | PERFECT | ► 晚）
  const m=L.meter;
  ctx.save();
  rr(m.x-8,m.y-4,m.w+16,m.h+8,12);
  const mg=ctx.createLinearGradient(0,m.y,0,m.y+m.h);
  mg.addColorStop(0,'#cbd6e6');mg.addColorStop(.5,'#7f90ab');mg.addColorStop(1,'#4d5b73');
  ctx.fillStyle=mg;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=rhythm.fire?'#ffd23f':INK;ctx.stroke();
  rr(m.x+4,m.y+2,m.w-8,m.h-4,7);ctx.fillStyle='#192038';ctx.fill();
  ctx.save();ctx.clip();
  ctx.fillStyle='rgba(255,70,95,.18)';ctx.fillRect(m.x,m.y,m.w,m.h);
  ctx.fillStyle='#00d9ff';ctx.fillRect(m.x+m.w*0.2,m.y,m.w*0.6,m.h);
  ctx.fillStyle=rhythm.fire?'#ff9d1c':'#ffcf24';ctx.fillRect(m.x+m.w*0.37,m.y,m.w*0.26,m.h);
  ctx.restore();
  txt(T('meterEarly'),m.x+24,m.y+m.h/2+0.5,I18N.isEn()?8.5:10,'#cde6ff',{stroke:INK,sw:2.5});
  txt('PERFECT',L.cx,m.y+m.h/2+0.5,11,'#fff',{stroke:'#8a3600',sw:3});
  txt(T('meterLate'),m.x+m.w-24,m.y+m.h/2+0.5,I18N.isEn()?8.5:10,'#cde6ff',{stroke:INK,sw:2.5});
  if(rhythm.meterTimer>0){
    const cursorX=m.x+m.w*0.5+rhythm.meterCursor*(m.w*0.42);
    const cc=rhythm.meterTier==='PERFECT'?'#ffd23f':(rhythm.meterTier==='GOOD'?'#5ff2ff':'#ff6b6b');
    circle(cursorX,m.y+m.h/2,10);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=cc;ctx.stroke();
  }
  ctx.restore();

  // 2. 全场侧面双篮筐 + 角色布局（左主角面向右篮筐，阿狸小猫右侧禁区防守）
  const g=rhythmArenaGeo();
  const catX=g.catBaseX+(rhythm.catLane-1)*(viewMode==='ipad'?14:7);
  drawRhythmSideHoop(g.leftRimX,g.hoopBaseY,g.hoopH,true,0);
  drawRhythmSideHoop(g.rightRimX,g.hoopBaseY,g.hoopH,false,netT);
  drawRhythmCat(catX,g.catY);

  // 投篮抛物线篮球动画
  if(rhythm.ballAnim){
    const b=rhythm.ballAnim,u=clamp(b.progress);
    const bx=lerp(b.x0,b.x1,u),arcH=b.blocked?85:138;
    const by=lerp(b.y0,b.y1,u)-arcH*4*u*(1-u);
    drawBall(bx,by,lerp(15,10,u),u*10,b.fire);
  }

  // 左侧主角（支持男女切换，侧面运球/起跳投篮面向右侧篮筐）
  const px=g.px,py=g.py;
  const hopY=rhythm.playerHopT>0?-Math.sin((rhythm.playerHopT/0.22)*Math.PI)*12:0;
  const shotY=rhythm.playerShotT>0?-Math.sin((rhythm.playerShotT/0.36)*Math.PI)*20:0;
  drawFloorShadow(px,py,28,7,hopY+shotY);
  if(rhythm.fire){
    const fg=ctx.createRadialGradient(px,py-58,8,px,py-58,86);
    fg.addColorStop(0,'rgba(255,140,0,.5)');fg.addColorStop(1,'rgba(255,80,0,0)');
    ctx.fillStyle=fg;circle(px,py-58,86);ctx.fill();
  }
  const shooting=(rhythm.playerShotT>0);
  const pImg=shooting?pSprite('shoot'):(pSprite('dribble')||pSprite('hold'));
  if(!drawSprite(pImg,px,py+hopY+shotY,viewMode==='ipad'?124:112,shooting)){
    ctx.fillStyle='#fff';circle(px,py-52+hopY+shotY,22);ctx.fill();
  }

  // 3. 中央透视三色钢琴音轨 + 立体黑白钢琴琴键打击台
  const kbH=viewMode==='ipad'?32:34;
  const kbY=L.keys[0].y-kbH-12;
  const judgeY=kbY+4;
  const trackTopY=Math.max(L.hudTop+(viewMode==='ipad'?76:92),L.base-14);
  const topHalfW=viewMode==='ipad'?46:34;
  const botHalfW=g.botHalfW;
  const laneColors=['rgba(56,189,248,0.34)','rgba(250,204,21,0.34)','rgba(74,222,128,0.34)'];
  const laneSolid=['#38bdf8','#facc15','#4ade80'];

  const diffCfg=RHYTHM_DIFFICULTIES[rhythm.selectedDiff]||RHYTHM_DIFFICULTIES.easy;
  const secPerBeat=60/rhythm.song.bpm;
  const approachSec=diffCfg.approachBeats*secPerBeat;
  const goodSec=diffCfg.goodMs/1000;
  const readyLane=[false,false,false];
  let readyShoot=false;
  for(let i=0;i<rhythm.notes.length;i++){
    const n=rhythm.notes[i];
    if(n.hit||n.missed)continue;
    if(Math.abs(n.time-rhythm.elapsed)<=goodSec){
      if(n.type==='shoot')readyShoot=true;
      else readyLane[n.lane]=true;
    }
  }

  for(let lane=0;lane<3;lane++){
    const t0=-1+(lane*2)/3,t1=-1+((lane+1)*2)/3;
    ctx.fillStyle=(readyLane[lane]||(lane===1&&readyShoot))?'rgba(255,255,255,0.22)':laneColors[lane];
    ctx.beginPath();
    ctx.moveTo(L.cx+t0*topHalfW,trackTopY);ctx.lineTo(L.cx+t1*topHalfW,trackTopY);
    ctx.lineTo(L.cx+t1*botHalfW,judgeY);ctx.lineTo(L.cx+t0*botHalfW,judgeY);
    ctx.closePath();ctx.fill();
    if(rhythm.laneBeam[lane]>0||(lane===1&&rhythm.shootBeamT>0)){
      const ba=lane===1?Math.max(rhythm.laneBeam[lane]/0.34,rhythm.shootBeamT/0.38):(rhythm.laneBeam[lane]/0.34);
      const bg=ctx.createLinearGradient(0,judgeY,0,trackTopY);
      bg.addColorStop(0,(lane===1&&rhythm.shootBeamT>0)?`rgba(255,210,63,${0.62*ba})`:`rgba(95,242,255,${0.55*ba})`);
      bg.addColorStop(1,'rgba(255,255,255,0)');
      ctx.fillStyle=bg;ctx.fill();
    }
    ctx.strokeStyle='rgba(255,255,255,0.5)';ctx.lineWidth=1.5;ctx.stroke();
  }

  // 立体黑白钢琴琴键打击台（9白键 + 黑键分组 + 按键/踩点高亮）
  ctx.save();
  const trayX=L.cx-botHalfW-8,trayW=botHalfW*2+16;
  rr(trayX,kbY-3,trayW,kbH+9,10);ctx.fillStyle=INK;ctx.fill();
  rr(trayX,kbY-5,trayW,kbH+8,10);
  ctx.fillStyle='#243054';ctx.fill();ctx.lineWidth=2.5;
  ctx.strokeStyle=(readyShoot||rhythm.shootFlash>0)?'#ffd23f':'#7fdcff';ctx.stroke();

  const kbX=L.cx-botHalfW,kbW=botHalfW*2,nWhite=9,kw=kbW/nWhite;
  for(let k=0;k<nWhite;k++){
    const lane=Math.floor(k/3);
    const active=rhythm.keyFlash[lane]>0||readyLane[lane]||(readyShoot&&lane===1);
    const kx=kbX+k*kw;
    rr(kx+1,kbY,kw-2,kbH-2,3);
    if(readyShoot&&lane===1)ctx.fillStyle='#ffe47a';
    else if(active)ctx.fillStyle=laneSolid[lane];
    else ctx.fillStyle='#f8fafc';
    ctx.fill();
    ctx.fillStyle='rgba(0,0,0,0.14)';
    ctx.fillRect(kx+1,kbY+kbH-6,kw-2,4);
    ctx.strokeStyle='#1e293b';ctx.lineWidth=1.2;ctx.stroke();
  }
  const hasBlack=[true,true,false,true,true,false,true,true];
  for(let k=0;k<nWhite-1;k++){
    if(!hasBlack[k])continue;
    const bwKey=kw*0.58,bhKey=kbH*0.58,bx=kbX+(k+1)*kw-bwKey/2;
    rr(bx,kbY,bwKey,bhKey,2);ctx.fillStyle='#0f172a';ctx.fill();
    ctx.fillStyle='rgba(255,255,255,0.22)';ctx.fillRect(bx+1.5,kbY+1.5,bwKey-3,3);
  }
  // 顶部发光判定线
  ctx.shadowColor=(readyShoot||rhythm.shootFlash>0)?'#ffd23f':'#38e8ff';
  ctx.shadowBlur=12;
  ctx.fillStyle=(readyShoot||rhythm.shootFlash>0)?'#ffd23f':'#ffffff';
  rr(kbX-2,judgeY-3,kbW+4,6,3);ctx.fill();
  ctx.shadowBlur=0;
  const laneLabels=[T('laneBadgeL'),T('laneBadgeM'),T('laneBadgeR')];
  for(let lane=0;lane<3;lane++){
    const lx=L.cx+(-2/3+(lane*2)/3)*botHalfW;
    const ly=judgeY-16;
    const on=readyLane[lane]||rhythm.keyFlash[lane]>0||(readyShoot&&lane===1);
    rr(lx-20,ly-9,40,18,6);
    ctx.fillStyle=on?laneSolid[lane]:'rgba(18,26,56,0.78)';ctx.fill();
    ctx.lineWidth=1.5;ctx.strokeStyle=on?'#fff':'rgba(255,255,255,0.45)';ctx.stroke();
    txt(laneLabels[lane],lx,ly,10.5,on?INK:'#fff',{stroke:on?null:INK,sw:2});
  }
  ctx.restore();

  // 4. 下落音符球渲染（运球=三色♪音符；投篮=居中金色火焰篮球+「投篮」标）
  for(let i=0;i<rhythm.notes.length;i++){
    const n=rhythm.notes[i];
    if(n.hit||n.missed)continue;
    const timeToHit=n.time-rhythm.elapsed;
    if(timeToHit>approachSec||timeToHit<-0.25)continue;
    const p=1-timeToHit/approachSec;
    const isShoot=(n.type==='shoot');
    const visLane=isShoot?1:n.lane;
    const ny=trackTopY+(judgeY-trackTopY)*p;
    const halfW=topHalfW+(botHalfW-topHalfW)*p;
    const nx=L.cx+(-2/3+(visLane*2)/3)*halfW;
    const radius=(isShoot?18:13.5)*(0.68+0.32*p);

    if(isShoot){
      ctx.save();
      const hg=ctx.createRadialGradient(nx,ny,radius*0.4,nx,ny,radius*1.9);
      hg.addColorStop(0,'rgba(255,210,63,0.85)');hg.addColorStop(1,'rgba(255,90,0,0)');
      ctx.fillStyle=hg;circle(nx,ny,radius*1.9);ctx.fill();
      drawBall(nx,ny,radius*0.92,rhythm.elapsed*5,true);
      if(p>0.42){
        rr(nx-20,ny+radius+2,40,15,7);ctx.fillStyle='#ea580c';ctx.fill();
        ctx.lineWidth=1.5;ctx.strokeStyle='#ffd23f';ctx.stroke();
        txt(T('btnShootBang'),nx,ny+radius+9.5,8.8,'#fff',{stroke:INK,sw:2});
      }
      ctx.restore();
    }else{
      ctx.save();
      ctx.fillStyle=laneSolid[visLane];
      ctx.strokeStyle='#fff';ctx.lineWidth=2.8;
      circle(nx,ny,radius);ctx.fill();ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,0.28)';
      circle(nx-radius*0.25,ny-radius*0.28,radius*0.36);ctx.fill();
      txt('♪',nx,ny+0.5,Math.round(radius*1.1),'#fff',{stroke:INK,sw:2.5});
      ctx.restore();
    }
  }

  // 命中瞬间扩散光环冲击波
  for(let ri=0;ri<rhythm.hitRings.length;ri++){
    const hr=rhythm.hitRings[ri],u=clamp(hr.t/hr.dur);
    ctx.save();
    ctx.globalAlpha=1-u;
    ctx.strokeStyle=hr.color;ctx.lineWidth=3.5*(1-u)+1;
    circle(hr.x,hr.y,8+hr.maxR*ease(u));ctx.stroke();
    ctx.restore();
  }

  // 5. 顶部 HUD（得分、曲目胶囊、连击、画幅/设置键）
  const t=L.hudTop;
  skewPanel(12,t,138,46,-10);ctx.fillStyle='#1f3563';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#5fc8ff';ctx.stroke();
  txt('SCORE',24,t+13,10.5,'#5ff2ff',{align:'left',stroke:INK,sw:2.5});
  txt(String(rhythm.score),24,t+33,21,'#ffd23f',{align:'left',stroke:INK,sw:3.5});

  if(viewMode==='ipad'){
    const songPillW=210;
    rr(L.cx-songPillW/2,t+8,songPillW,26,13);ctx.fillStyle='rgba(20,27,64,.88)';ctx.fill();
    ctx.lineWidth=2;ctx.strokeStyle='#ffd23f';ctx.stroke();
    txt(`${T(rhythm.song.titleKey)} · ${rhythm.song.bpm} BPM`,L.cx,t+21,11,'#fff',{stroke:INK,sw:2.5});
  }else{
    const songPillW=Math.min(208,LW-178);
    rr(12,t+54,songPillW,24,12);ctx.fillStyle='rgba(20,27,64,.88)';ctx.fill();
    ctx.lineWidth=2;ctx.strokeStyle='#ffd23f';ctx.stroke();
    txt(`${T(rhythm.song.titleKey)} · ${rhythm.song.bpm}`,12+songPillW/2,t+66,10,'#fff',{stroke:INK,sw:2.5});
  }

  skewPanel(LW-136,t,124,44,-10);
  ctx.fillStyle=rhythm.combo>=2?'#a82028':'#222c52';ctx.fill();
  ctx.lineWidth=3;ctx.strokeStyle=rhythm.combo>=2?'#ffae34':'#5fc8ff';ctx.stroke();
  if(rhythm.combo>=2){
    const cSc=1+(rhythm.comboPopT>0?0.18*Math.sin((rhythm.comboPopT/0.24)*Math.PI):0);
    ctx.save();ctx.translate(LW-74,t+22);ctx.scale(cSc,cSc);
    txt('COMBO ×'+rhythm.combo,0,0,15,'#ffd23f',{stroke:INK,sw:3.5});
    ctx.restore();
  }else txt(T(diffCfg.labelKey)+' '+diffCfg.starsText,LW-74,t+22,12,'#fff',{stroke:INK,sw:3});
  if(rhythm.fire)txt(T('fireX2'),16,viewMode==='ipad'?t+62:t+92,13.5,'#ff8a00',{align:'left',stroke:INK,sw:3.5});

  drawViewToggle();

  // 6. 右侧漫画 Cut-in 特写
  if(rhythm.cutIn.dur>0){
    const c=rhythm.cutIn,u=clamp(c.t/0.18)*(c.t>c.dur-0.2?clamp((c.dur-c.t)/0.2):1);
    if(u>0){
      const cw=84,ch=84,cx=lerp(LW+60,LW-cw/2-12,ease(u)),cy=L.keys[0].y-82;
      if(c.who==='cat')drawGenderPortrait('cat','portrait',cx,cy,cw,ch,-10);
      else drawGenderPortrait(playerGender,c.key,cx,cy,cw,ch,-10);
      txt(c.text,cx-4,cy+ch/2-12,12.5,'#ffd23f',{stroke:INK,sw:4});
    }
  }

  // 7. 统一左下三色三键 + 右下圆形投篮键（沿用 L.keys / L.shoot 安全区）
  const k0=L.keys[0],k2=L.keys[2],bw=k2.x+k2.w-k0.x+16;
  rr(k0.x-8,k0.y-6,bw,k0.h+14,16);ctx.fillStyle='#1f2d4f';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();
  const keyColors=[['#5eeeff','#1d9cd6'],['#fde047','#d97706'],['#6ee7b7','#16a34a']];
  L.keys.forEach((k,i)=>{
    const flash=rhythm.keyFlash[i]>0,cue=readyLane[i],oy=flash?-3:(cue?-2:0);
    if(cue){
      rr(k.x-3,k.y+oy-3,k.w+6,k.h+6,13);ctx.fillStyle='rgba(255,230,90,0.55)';ctx.fill();
    }
    rr(k.x,k.y+4,k.w,k.h,11);ctx.fillStyle='#14203b';ctx.fill();
    rr(k.x,k.y+oy,k.w,k.h,11);
    const kg=ctx.createLinearGradient(0,k.y+oy,0,k.y+oy+k.h);
    kg.addColorStop(0,flash?'#fff':keyColors[i][0]);kg.addColorStop(1,flash?'#ffe484':keyColors[i][1]);
    ctx.fillStyle=kg;ctx.fill();ctx.lineWidth=cue?3.5:2.8;ctx.strokeStyle=cue?'#ffd23f':'#fff';ctx.stroke();
    txt(['◀','▲','▶'][i],k.x+k.w/2,k.y+oy+k.h*.36,22,flash?INK:'#fff',{stroke:flash?null:INK,sw:3.5});
    txt([T('laneL'),T('laneM'),T('laneR')][i],k.x+k.w/2,k.y+oy+k.h*.74,16,flash?INK:'#fff',{stroke:flash?null:INK,sw:3.5});
  });

  const s=L.shoot;
  if(viewMode==='ipad'){
    txt(T('rhythmLeftHint'),(k0.x+k2.x+k2.w)/2,k0.y-17,11.5,'#e2f1ff',{stroke:INK,sw:3});
    txt(T('rhythmRightHint'),s.x,s.y-s.r-17,11.5,'#ffe484',{stroke:INK,sw:3});
  }
  if(readyShoot){
    circle(s.x,s.y,s.r+14+Math.sin(time*22)*2.5);ctx.fillStyle='rgba(255,210,63,0.48)';ctx.fill();
  }
  circle(s.x,s.y+4,s.r+8);ctx.fillStyle=INK;ctx.fill();
  circle(s.x,s.y,s.r+7);ctx.fillStyle=(rhythm.shootFlash>0||readyShoot)?'#ff9f1c':'#2a3352';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();
  drawBall(s.x,s.y,s.r,.15,rhythm.fire||readyShoot);
  circle(s.x,s.y,s.r+4);ctx.lineWidth=readyShoot?4.5:3.5;ctx.strokeStyle=rhythm.shootFlash>0?'#fff':'#ffd23f';ctx.stroke();
  txt(T('btnShoot'),s.x,s.y,I18N.isEn()?16:19,'#fff',{stroke:INK,sw:5});

  // 8. 飘字判定反馈
  for(let p=0;p<rhythm.popups.length;p++){
    const popItem=rhythm.popups[p];
    ctx.save();
    ctx.globalAlpha=clamp(popItem.timer*2);
    txt(popItem.text,L.cx,trackTopY-14-popItem.yOffset,22,popItem.color,{stroke:INK,sw:5});
    ctx.restore();
  }
}

function drawRhythmLobby(){
  ctx.fillStyle='rgba(10,12,38,.58)';ctx.fillRect(0,0,LW,LH);
  const topY=L.safeT+14;
  drawViewToggle(topY);
  button(14,topY,78,30,T('btnBack'),'','#3b4899',()=>startTransition(T('transMenu'),()=>{scene='menu';time=0;}),{size:13,r:10,dark:'#252f6b'});

  const compact=(LH<660);
  const cy0=topY+(compact?36:54);
  txt(T('rhyLobbyTitle'),L.cx,cy0,compact?24:27,'#ffd23f',{stroke:INK,sw:7});
  txt(T('rhyLobbySub'),L.cx,cy0+24,11.5,'#7fdcff',{stroke:INK,sw:3});

  // 阿狸小猫守关展示（留足与副标题间距）
  const stageY=cy0+(compact?118:142);
  drawSprite(pSprite('cheer')||pSprite('hold'),L.cx-72,stageY,compact?82:92,false);
  drawSprite(SPRITES.cat_defend,L.cx+72,stageY,compact?82:90,false);
  txt('VS',L.cx,stageY-42,28,'#ff6b2b',{stroke:'#ffd23f',sw:5});
  txt(T('rhyBossSub'),L.cx,stageY+14,11.5,'#ffd23f',{stroke:INK,sw:3});

  // 三首曲目选曲卡片
  const cw=Math.min(350,LW-26),cx0=L.cx-cw/2;
  const cardH=compact?52:58,cardGap=compact?7:9,listY=stageY+28;
  RHYTHM_SONG_ORDER.forEach((sid,idx)=>{
    const song=RHYTHM_BEATMAPS[sid],dCfg=RHYTHM_DIFFICULTIES[song.difficulty];
    const best=getRhythmBest(sid),on=(rhythm.selectedSongId===sid);
    const y=listY+idx*(cardH+cardGap);
    rr(cx0,y+3,cw,cardH,14);ctx.fillStyle=INK;ctx.fill();
    rr(cx0,y,cw,cardH,14);
    ctx.fillStyle=on?'#243d7a':'#182048';ctx.fill();
    ctx.lineWidth=on?3:2;ctx.strokeStyle=on?'#ffd23f':'#5b6da3';ctx.stroke();

    txt(`${dCfg.starsText}  ${T(song.titleKey)}`,cx0+14,y+cardH*0.34,14,on?'#ffd23f':'#fff',{align:'left',stroke:INK,sw:3});
    txt(`${T(song.composerKey)} · ${song.bpm} BPM · ${T(song.descKey)}`,cx0+14,y+cardH*0.72,10.5,'#9ed8ff',{align:'left'});

    const starStr=best.stars>0?('★'.repeat(best.stars)+'☆'.repeat(3-best.stars)):T('rhyNotCleared');
    txt(best.score>0?T('scoreUnit',{score:best.score}):T('rhyNewSong'),cx0+cw-14,y+cardH*0.34,13,best.score>0?'#7dff6b':'#ffd23f',{align:'right',stroke:INK,sw:2.5});
    txt(starStr,cx0+cw-14,y+cardH*0.72,11,'#ffd23f',{align:'right'});

    uiBtns.push({x:cx0,y,w:cw,h:cardH,act:()=>{
      SFX.tap();rhythm.selectedSongId=sid;rhythm.selectedDiff=song.difficulty;
      if(SFX&&SFX.playPianoNote)SFX.playPianoNote(song.notes[0].pitch,0.3,0.4);
    }});
  });

  const botPad=viewMode==='ipad'?20:Math.max(76,56+L.safeB);
  const btnY=LH-botPad-52;
  const selSong=RHYTHM_BEATMAPS[rhythm.selectedSongId]||RHYTHM_BEATMAPS.twinkle_easy;
  button(cx0,btnY,cw,50,T('rhyPlayBtn',{title:T(selSong.titleKey)}),'','#ff6b2b',()=>startTransition(T('rhyTransGo'),()=>startRhythmGame(selSong.id)),{size:15.5,r:14,dark:'#c93c0e',border:'#ffd23f'});
}
