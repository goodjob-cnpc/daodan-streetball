'use strict';

// ================== 第二阶段：联机对战（1v1 斗牛 & 15秒竞速罚点） ==================
const ROOM_API_URL=(typeof location!=='undefined'&&location.hostname&&location.hostname.endsWith('netlify.app'))
  ?'/api/room'
  :'https://daodan-streetball-2026.netlify.app/api/room';

const SPEED_DURATION=15;
const SPEED_MAX_SHOTS=10;
const SPEED_COOLDOWN=0.35;
const DUEL_PICK_TIME=5.5;
const DUEL_SUDDEN_DEATH=9;

function pkDuelPressure(round){
  const r=Math.max(0,Number(round)||0);
  if(r<=5){
    return {sweepDur:1.20,goodHalf:0.22,perfHalf:0.095,pickTime:5.5,revealDur:2.15,rim50Dur:2.85,fatigueMissGood:0,fatigueMissPerf:0,overtime:false};
  }
  if(r<=9){
    const k=(r-5)/4;
    return {
      sweepDur:lerp(1.12,0.86,k),
      goodHalf:lerp(0.20,0.145,k),
      perfHalf:lerp(0.088,0.062,k),
      pickTime:5.0,
      revealDur:1.95,
      rim50Dur:2.55,
      fatigueMissGood:r>=8?0.15:0,
      fatigueMissPerf:0,
      overtime:false
    };
  }
  const k=clamp((r-10)/8,0,1);
  return {
    sweepDur:lerp(0.78,0.48,k),
    goodHalf:lerp(0.135,0.075,k),
    perfHalf:lerp(0.058,0.034,k),
    pickTime:4.2,
    revealDur:1.65,
    rim50Dur:2.15,
    fatigueMissGood:lerp(0.32,0.65,k),
    fatigueMissPerf:r>=12?lerp(0.12,0.35,clamp((r-12)/6,0,1)):0,
    overtime:true
  };
}
function pkDuelMeterZone(){return pkDuelPressure(pk.duel.round);}

let pkPid='';
try{
  pkPid=localStorage.getItem('ddb_pk_pid')||'';
  if(!pkPid){
    pkPid='p_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,8);
    localStorage.setItem('ddb_pk_pid',pkPid);
  }
}catch(e){pkPid='p_'+Date.now().toString(36);}

function mulberry32(a){
  let t=a>>>0;
  return function(){
    t=(t+0x6D2B79F5)>>>0;
    let r=Math.imul(t^(t>>>15),1|t);
    r=(r+Math.imul(r^(r>>>7),61|r))^r;
    return ((r^(r>>>14))>>>0)/4294967296;
  };
}

function hashCoin(seed,matchId,round){
  const str=`${Number(seed)||1}:${Number(matchId)||1}:${Number(round)||0}`;
  let h=2166136261>>>0;
  for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}
  h^=h>>>16;h=Math.imul(h,0x85ebca6b);
  h^=h>>>13;h=Math.imul(h,0xc2b2ae35);
  h^=h>>>16;
  return (h>>>0)/4294967296;
}

function resolveDuelRound(attLane,attTier,defLane,defTier,coinRoll=0.5){
  if(attLane!==defLane){
    if(attTier==='perfect')return {scored:true,type:'open_perfect'};
    if(attTier==='good')return {scored:true,type:'open_good'};
    return {scored:false,type:'self_miss'};
  }
  if(attTier==='miss'&&defTier==='miss')return {scored:false,type:'double_miss'};
  if(attTier==='miss')return {scored:false,type:'block'};
  if(attTier==='perfect'&&defTier!=='perfect')return {scored:true,type:'tough_shot'};
  if(attTier==='good'&&defTier==='miss')return {scored:true,type:'bank_in'};
  if(attTier==='good'&&defTier==='perfect')return {scored:false,type:'block'};
  return coinRoll<0.5?{scored:true,type:'rim50_in'}:{scored:false,type:'rim50_out'};
}

function checkDuelWinner(s0,s1){
  if((s0>=5&&s0-s1>=2)||(s0>=DUEL_SUDDEN_DEATH&&s0>s1))return 0;
  if((s1>=5&&s1-s0>=2)||(s1>=DUEL_SUDDEN_DEATH&&s1>s0))return 1;
  return -1;
}

function resolveSpeedWinner(me,opp){
  const mg=me.goals||0,og=opp.goals||0,mp=me.perfects||0,op=opp.perfects||0;
  if(mg!==og){
    return mg>og
      ?{result:'win',reason:T('pkSpeedWinGoals',{mg,og})}
      :{result:'lose',reason:T('pkSpeedLoseGoals',{mg,og})};
  }
  if(mp!==op){
    return mp>op
      ?{result:'win',reason:T('pkSpeedWinPerf',{mg,mp,op})}
      :{result:'lose',reason:T('pkSpeedLosePerf',{mg,op,mp})};
  }
  return {result:'draw',reason:T('pkSpeedDrawReason',{mg,mp})};
}

function buildSpeedTimeline(seed){
  const rng=mulberry32(Number(seed)||123456);
  const events=[];
  let lane=1,t=2.0;
  while(t<SPEED_DURATION-1.5){
    const opts=[0,1,2].filter(i=>i!==lane);
    const toLane=opts[Math.floor(rng()*opts.length)];
    const teleDur=0.82;
    const moveDur=(Math.abs(toLane-lane)===2)?0.56:0.42;
    const teleStart=t;
    const moveStart=teleStart+teleDur;
    const moveEnd=moveStart+moveDur;
    if(moveEnd>SPEED_DURATION-0.3)break;
    events.push({teleStart,moveStart,moveEnd,fromLane:lane,toLane,moveDur});
    lane=toLane;
    t=moveEnd+1.15+rng()*0.35;
  }
  return events;
}

function evalSpeedHoop(timeline,elapsed){
  let lastLane=1;
  for(const ev of timeline){
    if(elapsed<ev.teleStart){
      return {lane:lastLane,fromLane:lastLane,targetLane:lastLane,state:'idle',moveT:-1,moveDur:0,xRatio:lastLane};
    }
    if(elapsed<ev.moveStart){
      return {lane:ev.fromLane,fromLane:ev.fromLane,targetLane:ev.toLane,state:'tele',moveT:-1,moveDur:ev.moveDur,xRatio:ev.fromLane};
    }
    if(elapsed<ev.moveEnd){
      const u=clamp((elapsed-ev.moveStart)/ev.moveDur,0,1);
      return {lane:ev.fromLane,fromLane:ev.fromLane,targetLane:ev.toLane,state:'move',moveT:u,moveDur:ev.moveDur,xRatio:lerp(ev.fromLane,ev.toLane,ease(u))};
    }
    lastLane=ev.toLane;
  }
  return {lane:lastLane,fromLane:lastLane,targetLane:lastLane,state:'idle',moveT:-1,moveDur:0,xRatio:lastLane};
}

function speedMeterDur(elapsed,shotsTaken){
  const prog=clamp(Math.max(elapsed/SPEED_DURATION,shotsTaken/SPEED_MAX_SHOTS),0,1);
  return lerp(1.55,0.62,prog);
}

function buildAISpeedSchedule(seed){
  const rng=mulberry32((Number(seed)||999)+77);
  const items=[];
  let t=1.25;
  for(let i=0;i<SPEED_MAX_SHOTS;i++){
    t+=1.05+rng()*0.38;
    const r=rng();
    const tier=r<0.28?'perfect':(r<0.76?'good':'miss');
    items.push({at:Math.min(14.7,t),tier,done:false});
  }
  return items;
}

function pkPickTierLabel(t){return t==='perfect'?'PERFECT':(t==='good'?'GOOD':'MISS');}
function pkLaneLabel(i){return i===0?T('laneNameL'):(i===1?T('laneNameM'):T('laneNameR'));}

const pk={
  mode:'duel',
  isAI:true,
  roomCode:'',
  mySlot:0,
  matchId:0,
  seed:1,
  meta:null,
  pollAcc:0,
  polling:false,
  pollStartedAt:0,
  busy:false,
  toast:'',
  toastT:0,
  oppInfo:{name:typeof T==='function'?T('pkAiGirl'):'Hoop Star AI',gender:'girl'},
  balls:[],
  duel:{
    phase:'intro',
    t:0,
    round:0,
    scores:[0,0],
    pickTimer:DUEL_PICK_TIME,
    waitTimer:5.0,
    myLocked:false,
    myChoice:null,
    oppLocked:false,
    oppChoice:null,
    outcome:null,
    revealDur:2.2,
    resolvedFired:false,
    defJumpT:0,
    history:[],
    aiPick:null,
    pickSynced:false,
    pickSending:false,
    pickRetryAcc:0,
    waitStallT:0
  },
  speed:{
    phase:'intro',
    t:0,
    elapsed:0,
    waitT:0,
    timeline:[],
    hoopInfo:{lane:1,fromLane:1,targetLane:1,state:'idle',moveT:-1,moveDur:0,xRatio:1},
    myShots:[],
    myGoals:0,
    myPerfects:0,
    myFinished:false,
    oppShots:[],
    oppGoals:0,
    oppPerfects:0,
    oppFinished:false,
    oppToast:'',
    oppToastT:0,
    aiSchedule:[],
    lastCount:-1
  },
  end:{
    result:'win',
    reason:'',
    myScore:0,
    oppScore:0
  }
};

function pkShowToast(msg,dur=2.6){pk.toast=msg;pk.toastT=dur;}
function pkGetMyInfo(){return {name:getDisplayName(),gender:playerGender};}
function pkSyncOppFromMeta(){
  if(pk.isAI||!pk.meta||!Array.isArray(pk.meta.players))return;
  const opp=pk.meta.players.find(p=>p.slot!==pk.mySlot);
  if(opp)pk.oppInfo={name:opp.name||T('pkFriendDefault'),gender:opp.gender==='girl'?'girl':'boy'};
}

function openPkLobby(preferredMode){
  if(preferredMode==='duel'||preferredMode==='speed')pk.mode=preferredMode;
  pk.busy=false;
  pk.balls=[];
  scene='pk_lobby';time=0;
  if(pk.roomCode&&!pk.isAI)pkPollRoom();
}

async function pkApi(method,body,query=''){
  if(typeof GamePlatform!=='undefined'&&GamePlatform.isOfflineOnly())throw new Error('offline_platform');
  if(typeof fetch!=='function')throw new Error('no_fetch');
  const url=method==='GET'?`${ROOM_API_URL}${query}`:ROOM_API_URL;
  const opts=method==='GET'
    ?{method:'GET',cache:'no-store'}
    :{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)};
  let ctrl=null,tid=null;
  if(typeof AbortController==='function'&&typeof setTimeout==='function'){
    ctrl=new AbortController();
    opts.signal=ctrl.signal;
    tid=setTimeout(()=>{try{ctrl.abort();}catch(e){}},8000);
  }
  try{
    const res=await fetch(url,opts);
    const data=await res.json();
    if(!res.ok||!data.ok)throw new Error(data.error||('http_'+res.status));
    return data;
  }finally{
    if(tid!==null)clearTimeout(tid);
  }
}

async function pkCreateRoom(){
  if(pk.busy)return;
  pk.busy=true;pkShowToast(T('pkToastCreating'),2);
  try{
    const me=pkGetMyInfo();
    const data=await pkApi('POST',{action:'create',mode:pk.mode,name:me.name,gender:me.gender,pid:pkPid});
    pk.isAI=false;pk.roomCode=data.code;pk.mySlot=data.slot;pk.meta=data.meta;
    pk.matchId=data.meta.matchId||0;pk.seed=data.meta.seed||1;pk.pollAcc=0;
    pkShowToast(T('pkToastCreated',{code:data.code}),3.2);
  }catch(e){
    pkShowToast(T('pkToastCreateFail'),3.2);
  }finally{pk.busy=false;}
}

async function pkJoinRoom(rawCode){
  const code=String(rawCode||'').replace(/\D/g,'').slice(0,4);
  if(code.length!==4){pkShowToast(T('pkToastNeedCode'),2.5);return false;}
  if(pk.busy)return false;
  pk.busy=true;pkShowToast(T('pkToastJoining',{code}),2);
  try{
    const me=pkGetMyInfo();
    const data=await pkApi('POST',{action:'join',code,name:me.name,gender:me.gender,pid:pkPid});
    pk.isAI=false;pk.roomCode=data.code;pk.mySlot=data.slot;pk.meta=data.meta;
    pk.mode=data.meta.mode==='speed'?'speed':'duel';
    pk.matchId=data.meta.matchId||0;pk.seed=data.meta.seed||1;pk.pollAcc=0;
    pkSyncOppFromMeta();
    closeJoinModal();
    if(data.meta.status==='playing'&&data.meta.players.length>=2){
      pkBeginOnlineMatch(data.meta,data.state);
    }else{
      scene='pk_lobby';
      pkShowToast(T('pkToastJoined',{code}),2.8);
    }
    return true;
  }catch(e){
    const msg=e.message==='room_full'?T('pkToastFull'):(e.message==='room_not_found'?T('pkToastNotFound'):T('pkToastJoinFail'));
    pkShowToast('❌ '+msg,3);
    return false;
  }finally{pk.busy=false;}
}

async function pkSetMode(m){
  if(m!=='duel'&&m!=='speed')return;
  pk.mode=m;
  if(!pk.roomCode||pk.isAI)return;
  if(pk.mySlot!==0){pkShowToast(T('pkToastHostOnly'),2);return;}
  try{
    const data=await pkApi('POST',{action:'set_mode',code:pk.roomCode,pid:pkPid,mode:m});
    pk.meta=data.meta;
  }catch(e){}
}

function pkCopyWeChatInvite(){
  if(!pk.roomCode){pkShowToast(T('pkToastNeedRoom'),2);return;}
  const base=(typeof location!=='undefined'&&location.origin&&location.origin.startsWith('http'))
    ?`${location.origin}${location.pathname}`
    :'https://daodan-streetball-2026.netlify.app/';
  const url=`${base}?room=${pk.roomCode}`;
  const text=T('pkInviteText',{code:pk.roomCode,url});
  const fallbackCopy=()=>{
    try{
      const ta=document.createElement('textarea');
      ta.value=text;ta.setAttribute('readonly','');
      ta.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';
      document.body.appendChild(ta);ta.select();ta.setSelectionRange(0,text.length);
      document.execCommand('copy');document.body.removeChild(ta);
      pkShowToast(T('pkToastCopied',{code:pk.roomCode}),3.2);
    }catch(err){pkShowToast(T('pkToastCopyFallback',{code:pk.roomCode}),3.2);}
  };
  if(typeof navigator!=='undefined'&&navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(()=>pkShowToast(T('pkToastCopied',{code:pk.roomCode}),3.2)).catch(fallbackCopy);
  }else fallbackCopy();
}

function pkLeaveRoom(){
  pk.roomCode='';pk.meta=null;pk.isAI=true;pk.matchId=0;pk.balls=[];pk.polling=false;pk.pollStartedAt=0;
}

async function pkStartOnlineMatch(overrideMode){
  if(pk.busy||!pk.roomCode||pk.isAI)return;
  if(!pk.meta||pk.meta.players.length<2){pkShowToast(T('pkToastWaitFriend'),2.4);return;}
  pk.busy=true;
  try{
    const action=pk.matchId>0?'rematch':'start';
    const data=await pkApi('POST',{action,code:pk.roomCode,pid:pkPid,mode:overrideMode||pk.mode});
    pk.meta=data.meta;
    pkBeginOnlineMatch(data.meta,data.state);
  }catch(e){
    pkShowToast(T('pkToastSyncFail'),2.4);
  }finally{pk.busy=false;}
}

function pkStartAIMatch(m){
  pkLeaveRoom();
  pk.isAI=true;
  pk.mode=m||pk.mode;
  pk.mySlot=0;
  pk.matchId=1;
  pk.seed=Math.floor(100000+Math.random()*900000);
  pk.oppInfo=playerGender==='boy'?{name:T('pkAiGirl'),gender:'girl'}:{name:T('pkAiBoy'),gender:'boy'};
  const label=pk.mode==='duel'?T('pkTransDuel'):T('pkTransSpeed');
  startTransition(label,()=>pkEnterMatch());
}

function pkBeginOnlineMatch(meta,state){
  pk.meta=meta;
  pk.mode=meta.mode==='speed'?'speed':'duel';
  pk.matchId=meta.matchId||1;
  pk.seed=meta.seed||1;
  pkSyncOppFromMeta();
  const label=pk.mode==='duel'?T('pkTransDuelLive'):T('pkTransSpeedLive');
  startTransition(label,()=>pkEnterMatch(state));
}

function pkEnterMatch(initialState){
  paused=false;balls=[];parts=[];pops=[];pk.balls=[];
  facing=1;hoopLane=1;hoopFromLane=1;hoopMoveT=-1;hoopX=L.lanes[1];
  shootCool=0;shootBlockedT=0;shootReadyFlash=0;
  Object.assign(meter,{pos:.12,dir:1,target:.5,pause:0,flashT:0,flashPos:.5,flashType:''});
  player.enter=1;player.shotT=player.cheerT=player.sadT=0;
  cutIn={imgKey:'happy',t:0,dur:0,text:''};
  BGM.reset();

  if(pk.mode==='duel'){
    mode='challenge';
    scene='pk_duel';time=0;
    Object.assign(pk.duel,{
      phase:'intro',t:0,round:0,scores:[0,0],pickTimer:DUEL_PICK_TIME,waitTimer:5.0,
      myLocked:false,myChoice:null,oppLocked:false,oppChoice:null,
      outcome:null,revealDur:2.15,resolvedFired:false,defJumpT:0,history:[],aiPick:null,
      pickSynced:false,pickSending:false,pickRetryAcc:0,waitStallT:0
    });
    if(initialState&&initialState.duel)pkApplyDuelState(initialState.duel);
    SFX.go();
  }else{
    mode='challenge';
    scene='pk_speed';time=0;
    const timeline=buildSpeedTimeline(pk.seed);
    Object.assign(pk.speed,{
      phase:'intro',t:0,elapsed:0,waitT:0,timeline,
      hoopInfo:evalSpeedHoop(timeline,0),
      myShots:[],myGoals:0,myPerfects:0,myFinished:false,
      oppShots:[],oppGoals:0,oppPerfects:0,oppFinished:false,
      oppToast:'',oppToastT:0,
      aiSchedule:pk.isAI?buildAISpeedSchedule(pk.seed):[],
      lastCount:-1
    });
    Object.assign(prank,{state:'idle',mood:'smirk',moodT:0,say:T('pkSpeedRaccoon'),sayT:1.8,target:1,moveDur:.45});
  }
}

// ================== 1v1 斗牛核心逻辑 ==================
function pkDuelIsMyOffense(){return (pk.duel.round%2)===pk.mySlot;}

function pkGenAIDuelPick(){
  const lane=Math.random()*3|0;
  const r=Math.random();
  const rnd=pk.duel.round||0;
  let tier='miss';
  if(rnd<6)tier=r<0.26?'perfect':(r<0.82?'good':'miss');
  else if(rnd<10)tier=r<0.20?'perfect':(r<0.68?'good':'miss');
  else if(rnd<14)tier=r<0.14?'perfect':(r<0.50?'good':'miss');
  else tier=r<0.10?'perfect':(r<0.35?'good':'miss');
  return {lane,tier};
}

function pkStartDuelPick(){
  const d=pk.duel;
  const pr=pkDuelPressure(d.round);
  d.phase='pick';d.t=0;d.pickTimer=pr.pickTime;d.waitTimer=5.0;
  d.myLocked=false;d.myChoice=null;d.oppLocked=false;d.oppChoice=null;
  d.outcome=null;d.resolvedFired=false;d.defJumpT=0;
  d.pickSynced=false;d.pickSending=false;d.pickRetryAcc=0;d.waitStallT=0;
  d.aiPick=pk.isAI?pkGenAIDuelPick():null;
  facing=1;hoopLane=1;hoopX=L.lanes[1];
  Object.assign(meter,{pos:0.08,dir:1,target:.5,pause:0,flashT:0,flashPos:.5,flashType:''});
}

function pkForceEndStalledDuel(){
  const d=pk.duel;
  const myScore=d.scores[pk.mySlot],oppScore=d.scores[1-pk.mySlot];
  const res=myScore>oppScore?'win':(myScore<oppScore?'lose':'draw');
  const reason=res==='win'?T('pkDuelWinReason',{my:myScore,opp:oppScore}):(res==='lose'?T('pkDuelLoseReason',{my:myScore,opp:oppScore}):T('pkEndDraw'));
  pkEnterEnd(res,reason,myScore,oppScore);
}

function pkSendDuelPick(){
  const d=pk.duel;
  if(pk.isAI||!pk.roomCode||!d.myChoice||d.pickSynced||d.pickSending)return;
  const reqRound=d.round,reqMatch=pk.matchId,c=d.myChoice;
  d.pickSending=true;d.pickRetryAcc=0;
  pkApi('POST',{
    action:'duel_pick',code:pk.roomCode,pid:pkPid,matchId:reqMatch,
    round:reqRound,lane:c.lane,tier:c.tier
  }).then(data=>{
    if(pk.matchId!==reqMatch||d.round!==reqRound)return;
    d.pickSynced=true;
    if(data&&data.state&&data.state.duel)pkApplyDuelState(data.state.duel);
  }).catch(e=>{
    if(pk.matchId!==reqMatch||d.round!==reqRound)return;
    if(e&&e.message==='invalid_pick'&&d.round>=50){
      d.pickSynced=true;
      pkForceEndStalledDuel();
    }
  }).finally(()=>{
    if(pk.matchId===reqMatch&&d.round===reqRound)d.pickSending=false;
  });
}

function pkLockDuelChoice(autoTimeout=false){
  const d=pk.duel;
  if(d.phase!=='pick'||d.myLocked)return;
  const pr=pkDuelPressure(d.round);
  let tier='miss',fatigued=false;
  if(!autoTimeout){
    const dist=Math.abs(meter.pos-meter.target);
    tier=dist<=pr.perfHalf?'perfect':(dist<=pr.goodHalf?'good':'miss');
    if(pkDuelIsMyOffense()){
      if(tier==='good'&&pr.fatigueMissGood>0&&Math.random()<pr.fatigueMissGood){tier='miss';fatigued=true;}
      else if(tier==='perfect'&&pr.fatigueMissPerf>0&&Math.random()<pr.fatigueMissPerf){tier='miss';fatigued=true;}
    }
    meter.pause=0.28;meter.flashT=0.32;meter.flashPos=meter.pos;meter.flashType=tier;
    if(fatigued){SFX.rim();vib(14);}else{SFX.lockIn();vib(10);}
  }else{
    SFX.coolBlocked();
  }
  const choice={lane:facing,tier};
  d.myLocked=true;d.myChoice=choice;d.phase='wait';d.t=0;d.waitTimer=5.0;
  d.pickSynced=false;d.pickSending=false;d.pickRetryAcc=0;d.waitStallT=0;
  if(fatigued){
    pop(T('pkFatigueMiss'),L.cx,L.base-48,{color:'#ff8a00',size:20,life:.95,stroke:'#000'});
  }else{
    const jt={perfect:[T('pkLockTier',{tier:'PERFECT'}),'#ffd23f'],good:[T('pkLockTier',{tier:'GOOD'}),'#5ff2ff'],miss:[T('pkLockTier',{tier:'MISS'}),'#ff6b6b']}[tier];
    pop(jt[0],L.cx,L.base-48,{color:jt[1],size:20,life:.85,stroke:'#000'});
  }

  if(pk.isAI){
    d.oppLocked=true;d.pickSynced=true;
    return;
  }
  pkSendDuelPick();
}

function pkApplyDuelState(ds){
  const d=pk.duel;
  if(!ds||!Array.isArray(ds.rounds))return;
  const rObj=ds.rounds.find(x=>x.round===d.round);
  if(!rObj){
    if(typeof ds.winnerSlot==='number'&&ds.winnerSlot!==-1){
      if(Array.isArray(ds.scores))d.scores=[...ds.scores];
      const myScore=d.scores[pk.mySlot],oppScore=d.scores[1-pk.mySlot];
      const win=ds.winnerSlot===pk.mySlot;
      pkEnterEnd(win?'win':'lose',win?T('pkDuelWinReason',{my:myScore,opp:oppScore}):T('pkDuelLoseReason',{my:myScore,opp:oppScore}),myScore,oppScore);
      return;
    }
    if(typeof ds.currentRound==='number'&&ds.currentRound>d.round){
      d.round=ds.currentRound;
      if(Array.isArray(ds.scores))d.scores=[...ds.scores];
      pkStartDuelPick();
    }
    return;
  }
  if(rObj.myLocked)d.pickSynced=true;
  if(rObj.resolved){
    const oppSlot=1-pk.mySlot;
    d.myChoice=rObj.picks[pk.mySlot];
    d.oppChoice=rObj.picks[oppSlot];
    d.oppLocked=true;d.myLocked=true;d.pickSynced=true;
    if(rObj.autoTimeoutSlot>=0&&rObj.autoTimeoutSlot!==pk.mySlot){
      pop(T('pkOppTimeoutPop'),L.cx,L.base-68,{color:'#ff8a00',size:18,life:1.1,stroke:'#000'});
    }
    if(d.phase!=='reveal')pkTriggerDuelReveal(rObj.outcome,rObj.scoresAfter);
  }else{
    d.oppLocked=Boolean(rObj.oppLocked);
    if(typeof rObj.waitRemainMs==='number'){
      d.waitTimer=Math.min(d.waitTimer,Math.max(0,rObj.waitRemainMs/1000));
    }
  }
}

function pkTriggerDuelReveal(outcome,nextScores){
  const d=pk.duel;
  const pr=pkDuelPressure(d.round);
  d.phase='reveal';d.t=0;d.outcome=outcome;d.resolvedFired=false;d.defJumpT=0;d.waitStallT=0;
  d.nextScores=nextScores;
  const is50=(outcome.type==='rim50_in'||outcome.type==='rim50_out');
  d.revealDur=is50?pr.rim50Dur:pr.revealDur;
  SFX.clash();
  const isOff=pkDuelIsMyOffense();
  const attLane=isOff?d.myChoice.lane:d.oppChoice.lane;
  const defLane=isOff?d.oppChoice.lane:d.myChoice.lane;
  const attTier=isOff?d.myChoice.tier:d.oppChoice.tier;
  hoopLane=1;hoopX=L.lanes[1];
  const sx=L.cx+(attLane-1)*L.laneGap*0.72,sy=L.playerY-135;
  const side=attLane===0?-1:(attLane===2?1:(Math.random()<0.5?-1:1));
  let tx=L.lanes[1],ty=L.rimY-6;
  if(outcome.type==='block'){tx=L.cx+(defLane-1)*44;ty=L.rimY+8;}
  else if(outcome.type==='bank_in'||outcome.type==='open_good')tx=L.lanes[1]+side*10;
  else if(outcome.type==='self_miss'||outcome.type==='double_miss')tx=L.lanes[1]+side*20;
  player.shotT=0.45;
  pk.balls=[{
    x0:sx,y0:sy,x1:tx,y1:ty,x:sx,y:sy,r:15,t:0,dur:outcome.type==='block'?0.42:0.54,
    arc:135,phase:'fly',kind:outcome.type,lane:attLane,defLane,hoopTargetX:L.lanes[1],
    rot:0,alpha:1,fire:attTier==='perfect',pt:0,vx:0,vy:0,bounces:0,floor:L.base+14,resolved:false,side
  }];
}

function pkResolveDuelAI(){
  const d=pk.duel;
  const isOff=pkDuelIsMyOffense();
  d.oppChoice=d.aiPick||pkGenAIDuelPick();
  const att=isOff?d.myChoice:d.oppChoice;
  const def=isOff?d.oppChoice:d.myChoice;
  const coin=hashCoin(pk.seed,pk.matchId,d.round);
  const outcome=resolveDuelRound(att.lane,att.tier,def.lane,def.tier,coin);
  const next=[...d.scores];
  if(outcome.scored)next[isOff?pk.mySlot:(1-pk.mySlot)]+=1;
  pkTriggerDuelReveal(outcome,next);
}

function pkFinishDuelReveal(){
  const d=pk.duel;
  d.scores=d.nextScores||d.scores;
  const myScore=d.scores[pk.mySlot],oppScore=d.scores[1-pk.mySlot];
  d.history.push({offense:pkDuelIsMyOffense(),scored:d.outcome.scored,type:d.outcome.type});
  const winSlot=checkDuelWinner(d.scores[0],d.scores[1]);
  if(winSlot!==-1){
    const win=winSlot===pk.mySlot;
    pkEnterEnd(win?'win':'lose',win?T('pkDuelWinReason',{my:myScore,opp:oppScore}):T('pkDuelLoseReason',{my:myScore,opp:oppScore}),myScore,oppScore);
    return;
  }
  d.round++;
  pkStartDuelPick();
}

// ================== 15秒/10球 竞速罚点核心逻辑 ==================
function pkSpeedShoot(){
  const sp=pk.speed;
  if(sp.phase!=='play'||sp.myFinished)return;
  if(sp.myShots.length>=SPEED_MAX_SHOTS){sp.myFinished=true;return;}
  if(shootCool>0){SFX.coolBlocked();shootBlockedT=0.14;vib(4);return;}

  const dist=Math.abs(meter.pos-meter.target);
  const j=dist<=perfHalf()?'perfect':(dist<=goodHalf()?'good':'miss');
  shootCool=SPEED_COOLDOWN;
  meter.pause=0.14;meter.flashT=0.22;meter.flashPos=meter.pos;meter.flashType=j;

  // 竞速模式允许预判微滑窗口（对齐单人挑战模式）
  const hi=sp.hoopInfo;
  let dirOK=false;
  if(hi.state!=='move')dirOK=(facing===hi.lane);
  else{
    const elapsedMv=hi.moveT*hi.moveDur,remMv=(1-hi.moveT)*hi.moveDur;
    dirOK=(elapsedMv<=0.16&&facing===hi.fromLane)||(remMv<=0.22&&facing===hi.targetLane);
  }

  let shotRes='miss',kind='air';
  if(j==='miss'){shotRes='miss';kind=dirOK?'rimOut':'air';}
  else if(!dirOK){shotRes='miss';kind='air';}
  else{shotRes=j;kind=j==='perfect'?'swish':'rimIn';}

  sp.myShots.push(shotRes);
  if(shotRes==='perfect'){sp.myGoals++;sp.myPerfects++;}
  else if(shotRes==='good'){sp.myGoals++;}

  if(shotRes==='perfect'){
    pop('PERFECT! ★',L.lanes[facing],L.rimY-48,{color:'#ffd23f',size:26,life:.85,stroke:'#2a1400'});
    triggerCutIn('fire','PERFECT!',0.95);
    player.cheerT=0.45;
  }else if(shotRes==='good'){
    pop(T('pkGoalPlus1'),L.lanes[facing],L.rimY-44,{color:'#5ff2ff',size:22,life:.75,stroke:'#000'});
    player.cheerT=0.35;
  }else{
    pop(dirOK?T('judgeMiss'):T('pkWrongDir'),L.lanes[facing],L.rimY-40,{color:'#ff6b6b',size:21,life:.7,stroke:'#300'});
    player.sadT=0.3;
  }

  const side=Math.random()<0.5?-1:1,tx=L.lanes[facing];
  let x1=tx;if(kind==='rimIn')x1=tx+side*10;if(kind==='rimOut')x1=tx+side*18;
  const sx=L.cx+(facing-1)*10,sy=L.playerY-135;
  pk.balls.push({
    x0:sx,y0:sy,x1,y1:L.rimY-6,x:sx,y:sy,r:15,t:0,dur:0.46,arc:128,
    phase:'fly',kind,lane:facing,hoopTargetX:tx,rot:0,alpha:1,fire:shotRes==='perfect',
    pt:0,vx:0,vy:0,bounces:0,floor:L.base+14,resolved:false,side
  });
  player.shotT=0.32;SFX.shoot();vib(8);

  if(sp.myShots.length>=SPEED_MAX_SHOTS)sp.myFinished=true;
  if(!pk.isAI)pkPushSpeedUpdate(shotRes==='perfect'?'PERFECT! 🔥':'');
}

function pkPushSpeedUpdate(lastEvent=''){
  if(pk.isAI||!pk.roomCode)return;
  const sp=pk.speed;
  pkApi('POST',{
    action:'speed_update',code:pk.roomCode,pid:pkPid,matchId:pk.matchId,
    shots:sp.myShots,goals:sp.myGoals,perfects:sp.myPerfects,
    finished:sp.myFinished,elapsedMs:Math.round(sp.elapsed*1000),lastEvent
  }).then(data=>{
    if(data&&data.state&&data.state.speed)pkApplySpeedState(data.state.speed);
  }).catch(()=>{});
}

function pkApplySpeedState(ss){
  if(!ss||!Array.isArray(ss.players))return;
  const opp=ss.players[1-pk.mySlot];
  if(!opp)return;
  const sp=pk.speed;
  const prevPerf=sp.oppPerfects;
  sp.oppShots=Array.isArray(opp.shots)?opp.shots.slice(0,SPEED_MAX_SHOTS):[];
  sp.oppGoals=opp.goals||0;
  sp.oppPerfects=opp.perfects||0;
  sp.oppFinished=Boolean(opp.finished);
  if(sp.oppPerfects>prevPerf){
    sp.oppToast=T('pkOppPerfToast');sp.oppToastT=1.5;SFX.oppAlert();
  }
}

function pkFinishSpeedMatch(){
  const sp=pk.speed;
  const res=resolveSpeedWinner(
    {goals:sp.myGoals,perfects:sp.myPerfects},
    {goals:sp.oppGoals,perfects:sp.oppPerfects}
  );
  pkEnterEnd(res.result,res.reason,sp.myGoals,sp.oppGoals);
}

// ================== 结算、轮询与按键入口 ==================
function pkEnterEnd(result,reason,myScore,oppScore){
  scene='pk_end';time=0;shootCool=0;paused=false;
  pk.end={result,reason,myScore,oppScore};
  if(result==='win'){SFX.winEnd();confetti();}
  else if(result==='draw'){SFX.tap();}
  else{SFX.sadEnd();}
}

function pkRematch(switchMode){
  const target=switchMode||(pk.mode==='duel'?'speed':'duel');
  if(pk.isAI){
    pkStartAIMatch(switchMode?target:pk.mode);
  }else{
    pkStartOnlineMatch(switchMode?target:pk.mode);
  }
}

function pkSetFacing(i){
  if(paused)return;
  if(scene==='pk_duel'){
    if(pk.duel.phase==='pick'&&!pk.duel.myLocked){facing=i;SFX.key(i);}
  }else if(scene==='pk_speed'){
    if(pk.speed.phase==='play'||pk.speed.phase==='intro'){facing=i;SFX.key(i);}
  }
}

function pkAction(){
  if(paused)return;
  if(scene==='pk_duel'){
    if(pk.duel.phase==='pick'&&!pk.duel.myLocked)pkLockDuelChoice(false);
  }else if(scene==='pk_speed'){
    pkSpeedShoot();
  }
}

function pkPollRoom(){
  if(pk.isAI||!pk.roomCode)return;
  if(pk.polling){
    if(Date.now()-(pk.pollStartedAt||0)>9500)pk.polling=false;
    else return;
  }
  pk.polling=true;pk.pollStartedAt=Date.now();
  pkApi('GET',null,`?code=${pk.roomCode}&pid=${pkPid}`).then(data=>{
    if(!data||!data.meta)return;
    pk.meta=data.meta;
    pkSyncOppFromMeta();
    if(scene==='pk_lobby'&&data.meta.status==='playing'&&data.meta.matchId!==pk.matchId&&data.meta.players.length>=2){
      pkBeginOnlineMatch(data.meta,data.state);
      return;
    }
    if(scene==='pk_end'&&data.meta.status==='playing'&&data.meta.matchId!==pk.matchId){
      pkBeginOnlineMatch(data.meta,data.state);
      return;
    }
    if(scene==='pk_duel'&&data.state&&data.state.duel)pkApplyDuelState(data.state.duel);
    if(scene==='pk_speed'&&data.state&&data.state.speed)pkApplySpeedState(data.state.speed);
  }).catch(()=>{}).finally(()=>{pk.polling=false;pk.pollStartedAt=0;});
}

function updatePkBalls(dt){
  for(const b of pk.balls){
    b.t+=dt;b.rot+=dt*9;
    if(b.phase==='fly'){
      const u=Math.min(1,b.t/b.dur);
      b.x=lerp(b.x0,b.x1,u);
      b.y=lerp(b.y0,b.y1,u)-b.arc*4*u*(1-u);
      b.r=lerp(15,9.5,u);
      if(b.fire)flame(b);
      if(u>=1){
        b.x=b.x1;b.y=b.y1;b.pt=0;
        if(b.kind==='block'){
          b.phase='phys';b.vx=(b.lane-1)*35+(Math.random()<0.5?-140:140);b.vy=-180;
          SFX.block();shake=11;
          burst(b.x,b.y+10,24,['#38e8ff','#fff','#7fdcff']);
          bigPop(T('pkBigBlock'),'#38e8ff');
        }else if(b.kind==='rim50_in'||b.kind==='rim50_out'){
          b.phase='rim50';b.pt=0;SFX.rimSuspense();
          bigPop(T('pkBigRim50'),'#ffd23f');
        }else if(b.kind==='swish'||b.kind==='open_perfect'||b.kind==='tough_shot'){
          b.phase='drop';netT=1;SFX.perfect();
          burst(b.x,b.y+10,22,['#ffd23f','#fff','#ff8a00']);
          if(b.kind==='tough_shot')bigPop(T('pkBigTough'),'#ffd23f');
          else if(b.kind==='open_perfect')bigPop(T('pkBigOpenPerf'),'#ffd23f');
        }else if(b.kind==='rimIn'||b.kind==='open_good'||b.kind==='bank_in'){
          b.phase='rim';SFX.rim();
          if(b.kind==='bank_in')bigPop(T('pkBigBank'),'#5ff2ff');
          else if(b.kind==='open_good')bigPop(T('pkBigOpenGood'),'#5ff2ff');
        }else{
          b.phase='phys';b.vx=(b.side||1)*145;b.vy=-210;SFX.miss();
          if(b.kind==='double_miss')bigPop(T('pkBigDblMiss'),'#ff6b6b');
          else if(b.kind==='self_miss')bigPop(T('pkBigBrick'),'#ff6b6b');
        }
      }
    }else if(b.phase==='rim50'){
      b.pt+=dt;
      const u=b.pt/1.35;
      if(u<1){
        const bounceH=Math.abs(Math.sin(u*Math.PI*2.5))*22*(1-u*0.25);
        b.x=b.x1+Math.sin(u*Math.PI*4)*8;
        b.y=b.y1-bounceH-4;
      }else{
        if(b.kind==='rim50_in'){
          b.phase='drop';b.pt=0;netT=1;SFX.swish();
          burst(b.x1,b.y1+10,24,['#ffd23f','#7dff6b','#fff']);
          bigPop(T('pkBigBounceIn'),'#7dff6b');
        }else{
          b.phase='phys';b.vx=(Math.random()<0.5?-130:130);b.vy=-160;SFX.miss();
          bigPop(T('pkBigBounceOut'),'#ff6b6b');
        }
      }
    }else if(b.phase==='drop'){
      b.pt+=dt;b.x=b.x1;b.y=b.y1+b.pt*170;
      if(b.pt>.28)b.alpha-=dt*4;
    }else if(b.phase==='rim'){
      b.pt+=dt;const u=b.pt/.28;const rx=b.hoopTargetX??L.lanes[b.lane];
      if(u<1){b.x=b.x1-(b.x1-rx)*u;b.y=b.y1-Math.sin(u*Math.PI)*14;}
      else{b.phase='drop';b.pt=0;b.x1=rx;netT=1;SFX.swish();}
    }else if(b.phase==='phys'){
      b.vy+=900*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.y>b.floor){b.y=b.floor;b.vy*=-.45;b.vx*=.7;b.bounces++;if(b.bounces<3)SFX.bounce();}
      if(b.bounces>=2)b.alpha-=dt*1.5;
    }
  }
  pk.balls=pk.balls.filter(b=>b.alpha>0&&b.y<LH+60);
}

function updatePk(dt){
  if(pk.toastT>0)pk.toastT=Math.max(0,pk.toastT-dt);
  if(pk.speed.oppToastT>0)pk.speed.oppToastT=Math.max(0,pk.speed.oppToastT-dt);
  updatePkBalls(dt);

  if(!pk.isAI&&pk.roomCode){
    if(pk.polling&&Date.now()-(pk.pollStartedAt||0)>9500)pk.polling=false;
    const interval=scene==='pk_lobby'?1.1:(scene==='pk_duel'&&pk.duel.phase==='wait'?0.65:0.90);
    pk.pollAcc+=dt;
    if(pk.pollAcc>=interval){pk.pollAcc=0;pkPollRoom();}
  }

  if(scene==='pk_duel'){
    const d=pk.duel;
    d.t+=dt;
    if(d.phase==='intro'){
      if(d.t>=0.9)pkStartDuelPick();
    }else if(d.phase==='pick'){
      if(meter.flashT>0)meter.flashT=Math.max(0,meter.flashT-dt);
      if(meter.pause>0)meter.pause=Math.max(0,meter.pause-dt);
      else{
        const sweepDur=pkDuelPressure(d.round).sweepDur;
        meter.pos+=meter.dir*(dt/sweepDur);
        if(meter.pos>=1){meter.pos=2-meter.pos;meter.dir=-1;}
        else if(meter.pos<=0){meter.pos=-meter.pos;meter.dir=1;}
      }
      d.pickTimer=Math.max(0,d.pickTimer-dt);
      if(d.pickTimer<=0)pkLockDuelChoice(true);
    }else if(d.phase==='wait'){
      d.waitTimer=Math.max(0,d.waitTimer-dt);
      if(pk.isAI&&d.t>=0.35)pkResolveDuelAI();
      else if(!pk.isAI){
        if(!d.pickSynced&&!d.pickSending){
          d.pickRetryAcc=(d.pickRetryAcc||0)+dt;
          if(d.pickRetryAcc>=1.0)pkSendDuelPick();
        }
        if(d.waitTimer<=0){
          d.waitStallT=(d.waitStallT||0)+dt;
          if(d.waitStallT>=11.0){
            d.waitStallT=0;
            const isOff=pkDuelIsMyOffense();
            d.oppChoice={lane:1,tier:'miss'};d.oppLocked=true;
            const att=isOff?d.myChoice:d.oppChoice;
            const def=isOff?d.oppChoice:d.myChoice;
            const coin=hashCoin(pk.seed,pk.matchId,d.round);
            const outcome=resolveDuelRound(att.lane,att.tier,def.lane,def.tier,coin);
            const next=[...d.scores];
            if(outcome.scored)next[isOff?pk.mySlot:(1-pk.mySlot)]+=1;
            pop(T('pkOppTimeoutPop'),L.cx,L.base-68,{color:'#ff8a00',size:18,life:1.1,stroke:'#000'});
            pkTriggerDuelReveal(outcome,next);
          }else if(!pk.polling&&pk.pollAcc>=0.5){
            pk.pollAcc=0;pkPollRoom();
          }
        }
      }
    }else if(d.phase==='reveal'){
      if(d.t>=0.15&&d.t<0.75)d.defJumpT=clamp((d.t-0.15)/0.38,0,1);
      else if(d.t>=0.75)d.defJumpT=Math.max(0,1-(d.t-0.75)/0.35);
      if(d.t>=d.revealDur)pkFinishDuelReveal();
    }
  }else if(scene==='pk_speed'){
    const sp=pk.speed;
    sp.t+=dt;
    if(sp.phase==='intro'){
      const ci=Math.floor(sp.t/0.65);
      if(ci!==sp.lastCount&&ci>=0&&ci<3){
        sp.lastCount=ci;SFX.count();
        pop(String(3-ci),L.cx,(L.base+L.playerY)/2-30,{size:72,life:.52,vy:0,color:'#fff',stroke:'#1a0a00'});
      }
      if(sp.t>=2.05){sp.phase='play';sp.t=0;SFX.go();bigPop(T('pkSpeedGo'),'#7dff6b');}
    }else if(sp.phase==='play'||sp.phase==='wait'){
      if(sp.phase==='play'){
        sp.elapsed=Math.min(SPEED_DURATION,sp.elapsed+dt);
        if(meter.flashT>0)meter.flashT=Math.max(0,meter.flashT-dt);
        if(meter.pause>0)meter.pause=Math.max(0,meter.pause-dt);
        else{
          const dur=speedMeterDur(sp.elapsed,sp.myShots.length);
          meter.pos+=meter.dir*(dt/dur);
          if(meter.pos>=1){meter.pos=2-meter.pos;meter.dir=-1;}
          else if(meter.pos<=0){meter.pos=-meter.pos;meter.dir=1;}
        }
        sp.hoopInfo=evalSpeedHoop(sp.timeline,sp.elapsed);
        hoopLane=sp.hoopInfo.lane;hoopFromLane=sp.hoopInfo.fromLane;
        hoopMoveT=sp.hoopInfo.moveT;
        hoopX=lerp(L.lanes[0],L.lanes[2],sp.hoopInfo.xRatio/2);
        prank.state=sp.hoopInfo.state;prank.target=sp.hoopInfo.targetLane;prank.moveDur=sp.hoopInfo.moveDur;

        if(pk.isAI){
          for(const item of sp.aiSchedule){
            if(!item.done&&sp.elapsed>=item.at){
              item.done=true;
              sp.oppShots.push(item.tier);
              if(item.tier==='perfect'){
                sp.oppGoals++;sp.oppPerfects++;
                sp.oppToast=T('pkOppPerfToast');sp.oppToastT=1.4;SFX.oppAlert();
              }else if(item.tier==='good'){
                sp.oppGoals++;
              }
              if(sp.oppShots.length>=SPEED_MAX_SHOTS)sp.oppFinished=true;
            }
          }
        }
        if(sp.myFinished||sp.elapsed>=SPEED_DURATION){
          sp.myFinished=true;
          if(!pk.isAI)pkPushSpeedUpdate('');
          if((pk.isAI&&sp.elapsed>=SPEED_DURATION)||(sp.oppFinished&&sp.myFinished)){
            pkFinishSpeedMatch();
          }else{
            sp.phase='wait';sp.waitT=0;
          }
        }
      }else{
        sp.waitT+=dt;
        sp.elapsed=Math.min(SPEED_DURATION,sp.elapsed+dt);
        if(pk.isAI){
          for(const item of sp.aiSchedule){
            if(!item.done&&sp.elapsed>=item.at){
              item.done=true;
              sp.oppShots.push(item.tier);
              if(item.tier==='perfect'){sp.oppGoals++;sp.oppPerfects++;sp.oppToast=T('pkOppPerfToast');sp.oppToastT=1.2;}
              else if(item.tier==='good'){sp.oppGoals++;}
              if(sp.oppShots.length>=SPEED_MAX_SHOTS)sp.oppFinished=true;
            }
          }
          if(sp.oppFinished||sp.elapsed>=SPEED_DURATION||sp.waitT>=2.2)pkFinishSpeedMatch();
        }else{
          if(sp.oppFinished||sp.waitT>=4.0)pkFinishSpeedMatch();
        }
      }
    }
  }
}

// ================== 加入房间原生输入弹窗 ==================
const joinDom=typeof document!=='undefined'?{
  overlay:document.getElementById('joinRoomOverlay'),
  input:document.getElementById('roomCodeInput'),
  confirmBtn:document.getElementById('btnJoinConfirm'),
  cancelBtn:document.getElementById('btnJoinCancel')
}:{};

function openJoinModal(){
  if(!joinDom.overlay)return;
  if(joinDom.input)joinDom.input.value='';
  joinDom.overlay.classList.add('show');
  setTimeout(()=>{try{joinDom.input&&joinDom.input.focus();}catch(e){}},60);
}
function closeJoinModal(){
  if(joinDom.overlay)joinDom.overlay.classList.remove('show');
}
if(joinDom.overlay){
  joinDom.confirmBtn.addEventListener('click',()=>{SFX.tap();pkJoinRoom(joinDom.input.value);});
  joinDom.cancelBtn.addEventListener('click',()=>{SFX.tap();closeJoinModal();});
  joinDom.input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();pkJoinRoom(joinDom.input.value);}});
}
