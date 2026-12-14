'use strict';

// ================== 基础与调参 ==================
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const probe=document.createElement('div');
probe.style.cssText='position:fixed;top:0;left:0;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom);visibility:hidden;pointer-events:none';
document.body.appendChild(probe);

let DPR=1,CW=0,CH=0,S=1,LW=390,LH=760;
const L={};
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const rand=(a,b)=>a+Math.random()*(b-a);
const pick=arr=>arr[Math.random()*arr.length|0];

const DURATION=60;
const STARS={easy:[40,85,130],challenge:[35,75,115]};
const goodHalf=()=>mode==='easy'?0.21:0.18;
const perfHalf=()=>mode==='easy'?0.09:0.07;

function resize(){
  DPR=Math.min(window.devicePixelRatio||1,2.5);
  CW=window.innerWidth;CH=window.innerHeight;
  cv.width=Math.round(CW*DPR);cv.height=Math.round(CH*DPR);
  cv.style.width=CW+'px';cv.style.height=CH+'px';
  S=Math.min(CW/390,CH/760);LW=CW/S;LH=CH/S;
  layout();
}

function layout(){
  const cs=getComputedStyle(probe);
  L.safeT=(parseFloat(cs.paddingTop)||0)/S;
  L.safeB=(parseFloat(cs.paddingBottom)||0)/S;
  L.cx=LW/2;
  L.hoopY=Math.max(152,LH*0.22)+L.safeT*0.4;
  L.rimY=L.hoopY+18;
  L.wallY=L.hoopY+70;
  L.base=L.hoopY+118;
  L.laneGap=Math.min(118,LW*0.28);
  L.lanes=[L.cx-L.laneGap,L.cx,L.cx+L.laneGap];
  const wide=LW>=520;
  const ctrlTop=wide?LH-122-L.safeB:LH-160-L.safeB;
  L.playerY=Math.min(ctrlTop-30,Math.max(L.base+165,LH*0.62));
  const kw=62,kh=84,gap=8,x0=14;
  L.keys=[0,1,2].map(i=>({x:x0+i*(kw+gap),y:LH-kh-20-L.safeB,w:kw,h:kh}));
  L.shoot={x:LW-74,y:LH-66-L.safeB,r:36};
  if(wide){
    const leftEnd=x0+3*kw+2*gap+14;
    const rightStart=L.shoot.x-L.shoot.r-16;
    const mw=Math.min(340,rightStart-leftEnd);
    L.meter={x:(leftEnd+rightStart-mw)/2,y:LH-78-L.safeB,w:mw,h:28};
  }else{
    const mw=Math.min(300,LW-36);
    L.meter={x:L.cx-mw/2,y:LH-146-L.safeB,w:mw,h:26};
  }
  if(typeof hoopMoveT!=='undefined'&&hoopMoveT<0)hoopX=L.lanes[hoopLane];
}

// ================== WebAudio 合成音效 ==================
let AC=null,muted=false;
function ac(){
  if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){}}
  if(AC&&AC.state==='suspended')AC.resume();
  return AC;
}
function tone(f,dur,type='sine',vol=.2,when=0,slide=0){
  if(!AC||muted)return;
  const t=AC.currentTime+when,o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);
  if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(g).connect(AC.destination);o.start(t);o.stop(t+dur+.03);
}
let noiseBuf=null;
function noise(dur,vol=.2,freq=3000,when=0){
  if(!AC||muted)return;
  if(!noiseBuf){noiseBuf=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
  const t=AC.currentTime+when,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=noiseBuf;f.type='bandpass';f.frequency.value=freq;f.Q.value=.8;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  s.connect(f).connect(g).connect(AC.destination);s.start(t);s.stop(t+dur+.03);
}
const SFX={
  tap(){tone(880,.05,'square',.05)},
  key(i){tone([523,659,784][i],.18,'triangle',.16)},
  shoot(){noise(.12,.12,1200)},
  perfect(){noise(.28,.3,5000);[1047,1319,1568,2093].forEach((f,i)=>tone(f,.2,'triangle',.13,.04+i*.06))},
  swish(){noise(.22,.22,4500);tone(784,.16,'triangle',.12,.05)},
  rim(){tone(330,.09,'square',.12);tone(250,.14,'square',.08,.07)},
  miss(){tone(330,.35,'sawtooth',.09,0,-200)},
  bounce(){tone(140,.08,'sine',.18)},
  tele(){tone(420,.14,'sine',.15,0,380);tone(560,.16,'sine',.12,.15,-260)},
  count(){tone(660,.14,'sine',.22)},
  go(){tone(1320,.45,'sine',.25);tone(990,.45,'sine',.12)},
  buzzer(){tone(160,.9,'sawtooth',.2);tone(163,.9,'square',.08)},
  fire(){noise(.6,.3,700);tone(200,.6,'sawtooth',.1,0,700)},
  fever(){[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,.22,'square',.07,i*.07))},
  kick(){tone(120,.14,'sine',.26,0,-70)},
  hat(w){noise(.04,.04,9000,w)},
  curtainClose(){noise(.35,.16,800);tone(240,.22,'triangle',.12,.18,-90)},
  curtainOpen(){noise(.4,.18,1600);tone(360,.24,'triangle',.12,.05,220)},
  sadEnd(){[392,370,349,330].forEach((f,i)=>tone(f,.32,'sawtooth',.1,i*.28,i===3?-120:0))},
  winEnd(){[523,659,784,1047].forEach((f,i)=>tone(f,.26,'triangle',.15,i*.11));noise(.5,.14,4200,.25)},
  champStart(){[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,.22,'triangle',.16,i*.08));noise(.7,.18,4500,.2)},
  rocketLaunch(){noise(1.8,.35,220);tone(110,1.6,'sawtooth',.16,0,280);tone(75,1.6,'sine',.24,0,60)},
  firework(){noise(.22,.22,3800);tone(rand(750,1300),.14,'sine',.1,.03,-400)}
};
function vib(ms){try{navigator.vibrate&&navigator.vibrate(ms)}catch(e){}}

// ================== 本地排行榜 ==================
const LB_DEFAULTS={
  easy:[
    {name:'街球王阿酷',score:115},{name:'灌篮大胖',score:85},
    {name:'闪电小美',score:60},{name:'捣蛋小浣熊',score:38},{name:'公园老爷爷',score:20}
  ],
  challenge:[
    {name:'街球王阿酷',score:95},{name:'灌篮大胖',score:70},
    {name:'闪电小美',score:50},{name:'捣蛋小浣熊',score:30},{name:'公园老爷爷',score:15}
  ]
};
function lbKey(m){return 'ddb_lb_'+m+'_v2';}
function getLeaderboard(m){
  try{
    const raw=localStorage.getItem(lbKey(m));
    if(raw){const arr=JSON.parse(raw);if(Array.isArray(arr)&&arr.length)return arr;}
  }catch(e){}
  return LB_DEFAULTS[m].map(x=>({...x}));
}
function saveLeaderboard(m,arr){try{localStorage.setItem(lbKey(m),JSON.stringify(arr));}catch(e){}}
function resetLeaderboard(m){
  const fresh=LB_DEFAULTS[m].map(x=>({...x}));
  saveLeaderboard(m,fresh);
  return fresh;
}
function recordScore(m,sc){
  const list=getLeaderboard(m).map(x=>({...x}));
  const entry={name:'绿鞋少年(你)',score:sc,isPlayer:true,ts:Date.now()+Math.random()};
  list.push(entry);
  list.sort((a,b)=>(b.score-a.score)||(a.ts===entry.ts?-1:(b.ts===entry.ts?1:0)));
  const top5=list.slice(0,5);
  saveLeaderboard(m,top5);
  const idx=top5.findIndex(x=>x.ts===entry.ts);
  return {rank:idx>=0?idx+1:0,ts:entry.ts};
}

// ================== 游戏状态 ==================
let scene='menu',mode='challenge',time=0,playTime=0;
let facing=1,hoopLane=1,hoopFromLane=1,hoopX=0,hoopFrom=0,hoopTo=0,hoopMoveT=-1;
const prank={state:'idle',timer:0,next:6,target:1,mood:'smirk',moodT:0,say:'',sayT:0,moveDur:.5};
const meter={pos:.5,dir:1,target:.5,cool:0,flashT:0,flashPos:.5,flashType:''};
const curtain={phase:'none',t:0,label:'',cb:null};
let balls=[],parts=[],pops=[],uiBtns=[];
let st={score:0,combo:0,maxCombo:0,perfect:0,good:0,miss:0,shots:0,pStreak:0,fire:false};
let shake=0,feverT=0,beatAcc=0,beatN=0,beatPulse=0,lastCount=-1,netT=0;
let showLB=false,lbTab='challenge';
let endInfo={rank:0,ts:0,outcome:'fail',rocketLaunched:false,fwTimer:0};
const player={enter:0,shotT:0,cheerT:0,sadT:0};

const diff=()=>clamp(playTime/DURATION);

function startTransition(label,cb){
  if(curtain.phase!=='none')return;
  showLB=false;
  curtain.phase='closing';curtain.t=0;curtain.label=label;curtain.cb=cb;
  SFX.curtainClose();
}

function startGame(m){
  mode=m;scene='intro';time=0;playTime=0;
  facing=1;hoopLane=1;hoopFromLane=1;hoopMoveT=-1;hoopX=L.lanes[1];
  Object.assign(prank,{state:'idle',next:6,mood:'smirk',moodT:0,say:'嘿嘿，准备接招吧！',sayT:2.8});
  Object.assign(meter,{pos:.1,dir:1,target:.5,cool:0,flashT:0,flashPos:.5,flashType:''});
  balls=[];parts=[];pops=[];
  st={score:0,combo:0,maxCombo:0,perfect:0,good:0,miss:0,shots:0,pStreak:0,fire:false};
  player.enter=0;player.shotT=player.cheerT=player.sadT=0;
  lastCount=-1;feverT=0;beatAcc=0;beatN=0;netT=0;
}

function finish(){
  scene='end';time=0;
  const res=recordScore(mode,st.score);
  const outcome=res.rank===1?'champ':(res.rank>=2?'win':'fail');
  endInfo={rank:res.rank,ts:res.ts,outcome,rocketLaunched:false,fwTimer:0};
  if(outcome==='fail'){SFX.sadEnd();}
  else if(outcome==='win'){SFX.winEnd();confetti();}
  else{SFX.champStart();confetti();}
}

// ================== 特效 ==================
function pop(text,x,y,o={}){pops.push({text,x,y,t:0,life:o.life||.8,color:o.color||'#fff',size:o.size||22,stroke:o.stroke,vy:o.vy??-40});}
function bigPop(text,color){pop(text,L.cx,(L.base+L.playerY)/2-30,{size:30,life:1.35,color,stroke:'#1a0a00',vy:-12});}
function say(text,dur=1.2){prank.say=text;prank.sayT=dur;}
function burst(x,y,n,colors){
  for(let i=0;i<n;i++){const a=rand(0,Math.PI*2),sp=rand(80,270);
    parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-95,g:500,life:rand(.45,.95),t:0,c:pick(colors),s:rand(2.5,5.5)});}
}
function confetti(){
  for(let i=0;i<75;i++)parts.push({x:rand(0,LW),y:rand(-60,0),vx:rand(-45,45),vy:rand(65,210),g:115,life:rand(1.5,2.4),t:0,c:pick(['#ff4fd8','#ffd23f','#5ff2ff','#7dff6b','#ff6b6b']),s:rand(4,8),rect:true,rot:rand(0,6),vr:rand(-8,8)});
}
function flame(b){
  parts.push({x:b.x+rand(-4,4),y:b.y+rand(-4,4),vx:rand(-25,25),vy:rand(-50,-10),g:-60,life:.35,t:0,c:pick(['#ff8a00','#ffd23f','#ff3d00']),s:rand(4,8)*(b.r/15),shrink:true});
}

// ================== 方向与力度条判定 ==================
function isDirMatch(){
  if(mode==='easy')return true;
  if(hoopMoveT<0)return facing===hoopLane;
  const elapsed=hoopMoveT*prank.moveDur,remain=(1-hoopMoveT)*prank.moveDur;
  if(elapsed<=0.15&&facing===hoopFromLane)return true;
  if(remain<=0.20&&facing===prank.target)return true;
  return false;
}

function setFacing(i){
  if(mode!=='challenge')return;
  if(scene!=='play'&&scene!=='intro')return;
  facing=i;SFX.key(i);
}

function shoot(){
  if(scene!=='play'||meter.cool>0)return;
  const d=Math.abs(meter.pos-meter.target);
  const j=d<=perfHalf()?'perfect':(d<=goodHalf()?'good':'miss');
  meter.flashT=0.28;meter.flashPos=meter.pos;meter.flashType=j;meter.cool=0.28;

  const lane=mode==='easy'?1:facing;
  const dirOK=isDirMatch();
  let kind,result;
  if(j==='miss'){result='miss';kind=dirOK?'rimOut':'air';}
  else if(!dirOK){result='miss';kind='air';}
  else{result=j;kind=j==='perfect'?'swish':'rimIn';}

  const jt={perfect:['完美!','#ffd23f'],good:['进球','#5ff2ff'],miss:['MISS','#ff6b6b']}[j];
  pop(jt[0],L.meter.x+meter.pos*L.meter.w,L.meter.y-28,{color:jt[1],size:20,life:.55,stroke:'#000'});

  player.shotT=.32;
  const side=Math.random()<.5?-1:1,tx=L.lanes[lane];
  let x1=tx;const y1=L.rimY-6;
  if(kind==='rimIn')x1=tx+side*11;
  if(kind==='rimOut')x1=tx+side*19;
  const hx=L.cx+(facing-1)*8,hy=L.playerY-140;
  balls.push({x0:hx,y0:hy,x1,y1,x:hx,y:hy,r:15,t:0,dur:.58,arc:130,phase:'fly',kind,result,
    why:j==='miss'?'timing':(!dirOK?'dir':''),side,lane,rot:0,alpha:1,resolved:false,fire:st.fire,bounces:0,pt:0,vx:0,vy:0,floor:0});
  st.shots++;SFX.shoot();vib(8);
}

function arrive(b){
  b.x=b.x1;b.y=b.y1;b.pt=0;
  if(b.kind==='swish'){b.phase='drop';netT=1;SFX.perfect();}
  else if(b.kind==='rimIn'){b.phase='rim';SFX.rim();}
  else if(b.kind==='rimOut'){b.phase='phys';b.vx=b.side*150;b.vy=-230;b.floor=L.base+14;SFX.rim();}
  else{b.phase='phys';b.vx=(b.x1-b.x0)*.3+rand(-20,20);b.vy=-20;b.floor=L.base+14;SFX.miss();}
  resolve(b);
}

function resolve(b){
  b.resolved=true;
  const rx=L.lanes[b.lane],ry=L.rimY;
  if(b.result!=='miss'){
    st.combo++;st.maxCombo=Math.max(st.maxCombo,st.combo);
    if(b.result==='perfect'){st.perfect++;st.pStreak++;}else{st.good++;st.pStreak=0;}
    if(st.pStreak>=2&&!st.fire){st.fire=true;SFX.fire();bigPop('🔥 着火了！得分×2','#ff8a00');}
    let pts=(b.result==='perfect'?4:2)+Math.min(4,Math.floor(st.combo/3));
    if(st.fire)pts*=2;
    st.score+=pts;
    const pf=b.result==='perfect';
    pop(pf?'PERFECT!':'NICE!',rx,ry-52,{color:pf?'#ffd23f':'#5ff2ff',size:pf?30:24,life:.9,stroke:'#2a1400'});
    pop('+'+pts,rx,ry-22,{color:'#fff',size:20,life:.8,stroke:'#000'});
    burst(rx,ry+12,pf?28:14,pf?['#ffd23f','#fff','#ff8a00']:['#5ff2ff','#fff']);
    if(pf)shake=7;
    prank.mood='angry';prank.moodT=.9;
    if(Math.random()<.35)say(pick(['哼！','不可能！','手气这么好！','可恶~']));
    player.cheerT=.6;
    if(st.combo%10===0){feverT=1.8;SFX.fever();bigPop(`${st.combo} 连进！狂热时刻！`,'#ff4fd8');confetti();}
    vib(pf?25:12);
  }else{
    st.miss++;st.combo=0;st.pStreak=0;
    if(st.fire){st.fire=false;pop('火灭了…',L.cx,L.playerY-180,{color:'#ccc',size:18,life:1});}
    pop(b.why==='dir'?'方向不对！':'MISS',clamp(b.x1,70,LW-70),ry-44,{color:'#ff6b6b',size:24,life:.8,stroke:'#300'});
    prank.mood='laugh';prank.moodT=1;
    if(Math.random()<.5)say(pick(['哈哈哈！','投歪啦~','略略略~']));
    player.sadT=.5;
  }
}

// ================== 主更新循环 ==================
function updateMeter(dt){
  if(meter.flashT>0)meter.flashT=Math.max(0,meter.flashT-dt);
  if(meter.cool>0){meter.cool=Math.max(0,meter.cool-dt);return;}
  const d=diff();
  const dur=mode==='easy'?lerp(1.45,1.15,d):lerp(1.30,0.92,d);
  meter.pos+=meter.dir*(dt/dur);
  if(meter.pos>=1){meter.pos=2-meter.pos;meter.dir=-1;}
  else if(meter.pos<=0){meter.pos=-meter.pos;meter.dir=1;}
}

function updatePrank(dt){
  if(prank.moodT>0){prank.moodT-=dt;if(prank.moodT<=0)prank.mood='smirk';}
  if(prank.sayT>0)prank.sayT-=dt;
  if(scene!=='play'||mode!=='challenge')return;
  const d=diff(),pending=balls.some(b=>!b.resolved);
  if(prank.state==='idle'){
    prank.next-=dt;
    if(prank.next<=0&&!pending){
      prank.state='tele';prank.timer=lerp(1.35,0.90,d);
      const opts=[0,1,2].filter(i=>i!==hoopLane);prank.target=pick(opts);
      SFX.tele();prank.sayT=0;
    }
  }else if(prank.state==='tele'){
    prank.timer-=dt;
    if(prank.timer<=0&&!pending){
      prank.state='move';hoopFromLane=hoopLane;hoopFrom=hoopX;hoopTo=L.lanes[prank.target];hoopMoveT=0;
      prank.moveDur=lerp(.55,.35,d)*(Math.abs(prank.target-hoopLane)===2?1.35:1);
    }
  }else if(prank.state==='move'){
    hoopMoveT+=dt/prank.moveDur;
    hoopX=lerp(hoopFrom,hoopTo,ease(Math.min(1,hoopMoveT)));
    if(hoopMoveT>=1){
      hoopLane=prank.target;hoopX=L.lanes[hoopLane];hoopMoveT=-1;
      prank.state='idle';prank.next=lerp(5.5,2.8,d)+rand(0,0.8);
    }
  }
}

function updateBalls(dt){
  for(const b of balls){
    b.t+=dt;b.rot+=dt*9;
    if(b.phase==='fly'){
      const u=Math.min(1,b.t/b.dur);
      b.x=lerp(b.x0,b.x1,u);b.y=lerp(b.y0,b.y1,u)-b.arc*4*u*(1-u);b.r=lerp(15,9,u);
      if(b.fire){flame(b);flame(b);}
      if(u>=1)arrive(b);
    }else if(b.phase==='drop'){
      b.pt+=dt;b.x=b.x1;b.y=b.y1+b.pt*170;
      if(b.pt>.3)b.alpha-=dt*4;
    }else if(b.phase==='rim'){
      b.pt+=dt;const u=b.pt/.32;
      if(u<1){b.x=b.x1-(b.x1-L.lanes[b.lane])*u;b.y=b.y1-Math.sin(u*Math.PI)*16;}
      else{b.phase='drop';b.pt=0;b.x1=L.lanes[b.lane];netT=1;SFX.swish();}
    }else if(b.phase==='phys'){
      b.vy+=900*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.y>b.floor){b.y=b.floor;b.vy*=-.45;b.vx*=.7;b.bounces++;if(b.bounces<3)SFX.bounce();}
      if(b.bounces>=2)b.alpha-=dt*1.5;
    }
  }
  balls=balls.filter(b=>b.alpha>0&&b.y<LH+60);
}

function updateCurtain(dt){
  if(curtain.phase==='none')return;
  curtain.t+=dt;
  if(curtain.phase==='closing'&&curtain.t>=.40){
    curtain.phase='hold';curtain.t=0;
    if(curtain.cb){const fn=curtain.cb;curtain.cb=null;fn();}
  }else if(curtain.phase==='hold'&&curtain.t>=.22){
    curtain.phase='opening';curtain.t=0;SFX.curtainOpen();
  }else if(curtain.phase==='opening'&&curtain.t>=.48){
    curtain.phase='none';curtain.t=0;
  }
}

function updateEndFX(dt){
  if(endInfo.outcome==='champ'){
    if(time>=1.35&&!endInfo.rocketLaunched){
      endInfo.rocketLaunched=true;shake=18;SFX.rocketLaunch();
      parts.push({x:L.cx,y:L.playerY,vx:0,vy:0,g:0,life:.6,t:0,c:'#ff8a00',s:14,ring:true});
      parts.push({x:L.cx,y:L.playerY,vx:0,vy:0,g:0,life:.75,t:0,c:'#5ff2ff',s:10,ring:true});
      for(let i=0;i<24;i++)parts.push({x:L.cx+rand(-45,45),y:L.playerY+rand(-10,15),vx:rand(-180,180),vy:rand(-50,30),g:-20,life:rand(.6,1.1),t:0,c:'#eef2ff',s:rand(12,24)});
    }
    if(time>=1.25&&time<3.5){
      const ry=time<1.4?L.playerY-40:lerp(L.playerY-40,-240,ease(clamp((time-1.4)/2.1)));
      for(let i=0;i<3;i++)parts.push({x:L.cx+rand(-14,14),y:ry+55,vx:rand(-55,55),vy:rand(80,220),g:60,life:rand(.25,.5),t:0,c:pick(['#fff','#ffd23f','#ff5500','#5ff2ff']),s:rand(6,13),shrink:true});
    }
    if(time>=1.9){
      endInfo.fwTimer-=dt;
      if(endInfo.fwTimer<=0){
        endInfo.fwTimer=rand(.38,.65);
        burst(rand(60,LW-60),rand(L.safeT+70,LH*.48),26,pick([['#ffd23f','#fff','#ff8a00'],['#ff4fd8','#5ff2ff','#fff'],['#7dff6b','#ffd23f','#fff']]));
        SFX.firework();
      }
    }
  }else if(endInfo.outcome==='win'){
    endInfo.fwTimer-=dt;
    if(endInfo.fwTimer<=0){endInfo.fwTimer=1.8;confetti();}
  }
}

function update(dt){
  time+=dt;
  updateCurtain(dt);
  for(const p of parts){p.t+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.rot!==undefined)p.rot+=p.vr*dt;}
  parts=parts.filter(p=>p.t<p.life);
  for(const p of pops){p.t+=dt;p.y+=p.vy*dt;}
  pops=pops.filter(p=>p.t<p.life);
  shake*=Math.pow(.02,dt);if(shake<.3)shake=0;
  netT=Math.max(0,netT-dt*3);feverT=Math.max(0,feverT-dt);beatPulse=Math.max(0,beatPulse-dt*4);
  player.shotT=Math.max(0,player.shotT-dt);player.cheerT=Math.max(0,player.cheerT-dt);player.sadT=Math.max(0,player.sadT-dt);

  if(scene==='intro'){
    player.enter=clamp(time/1.15);
    const ci=Math.floor((time-1.25)/.58);
    if(ci!==lastCount&&ci>=0&&ci<3){lastCount=ci;SFX.count();pop(String(3-ci),L.cx,(L.base+L.playerY)/2-30,{size:76,life:.52,vy:0,color:'#fff',stroke:'#1a0a00'});}
    if(time>=3.0){scene='play';time=0;SFX.go();bigPop('开始！','#7dff6b');}
  }else if(scene==='play'){
    playTime+=dt;
    const bpm=st.fire?140:120,iv=60/bpm;
    beatAcc+=dt;
    if(beatAcc>=iv){beatAcc-=iv;beatN++;beatPulse=1;SFX.kick();SFX.hat(iv/2);}
    updateMeter(dt);
    if(playTime>=DURATION){scene='over';time=0;SFX.buzzer();bigPop('时间到！','#ffd23f');}
  }else if(scene==='over'){
    if(time>1.6)finish();
  }else if(scene==='end'){
    updateEndFX(dt);
  }
  updatePrank(dt);
  updateBalls(dt);
}

// ================== 输入 ==================
function onDown(e){
  e.preventDefault();ac();
  if(curtain.phase!=='none')return;
  const x=e.clientX/S,y=e.clientY/S;
  if(scene==='menu'||scene==='end'){
    for(const b of uiBtns){if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){SFX.tap();b.act();return;}}
    return;
  }
  if(scene!=='play'&&scene!=='intro')return;
  if(mode==='challenge'){
    for(let i=0;i<3;i++){const k=L.keys[i];
      if(x>=k.x-10&&x<=k.x+k.w+6&&y>=k.y-20&&y<=k.y+k.h+14){setFacing(i);return;}}
    if(x>LW*.45)shoot();
  }else shoot();
}

cv.addEventListener('pointerdown',onDown,{passive:false});
document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
document.addEventListener('gesturestart',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
  if(e.repeat||curtain.phase!=='none')return;ac();
  const k=e.key.toLowerCase();
  if(scene==='menu'){
    if(showLB){if(k==='escape')showLB=false;return;}
    if(k==='1')startTransition('入门热身!',()=>startGame('easy'));
    if(k==='2')startTransition('街头决战!',()=>startGame('challenge'));
    return;
  }
  if(scene==='end'){if(k===' '||k==='enter'){e.preventDefault();startTransition('冲榜时间!',()=>startGame(mode));}return;}
  if(k==='a'||k==='arrowleft')setFacing(0);
  else if(k==='s'||k==='w'||k==='arrowup'||k==='arrowdown')setFacing(1);
  else if(k==='d'||k==='arrowright')setFacing(2);
  else if(k===' '||k==='j'||k==='k'||k==='enter'){e.preventDefault();shoot();}
});
window.addEventListener('resize',resize);

// ================== 启动主循环 ==================
resize();hoopX=L.lanes[1];
let last=performance.now();
function loop(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  update(dt);draw();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
