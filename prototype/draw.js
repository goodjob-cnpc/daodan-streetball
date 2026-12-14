'use strict';

const INK='#1a1625';

// ================== 基础绘图原语 ==================
function rr(x,y,w,h,r){
  r=Math.min(r,w/2,h/2);
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
}
function skewPanel(x,y,w,h,sk=-10){
  ctx.beginPath();
  ctx.moveTo(x+sk,y);ctx.lineTo(x+w+sk,y);ctx.lineTo(x+w-sk,y+h);ctx.lineTo(x-sk,y+h);
  ctx.closePath();
}
function circle(x,y,r){ctx.beginPath();ctx.arc(x,y,Math.max(0,r),0,Math.PI*2);}
function ell(x,y,rx,ry,rot=0){ctx.beginPath();ctx.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),rot,0,Math.PI*2);}
function line(x1,y1,x2,y2){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();}
function txt(s,x,y,size,color,o={}){
  ctx.font=`${o.weight||'900'} ${size}px "PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif`;
  ctx.textAlign=o.align||'center';ctx.textBaseline='middle';
  if(o.stroke){ctx.lineWidth=o.sw||Math.max(3,size/6);ctx.strokeStyle=o.stroke;ctx.lineJoin='round';ctx.strokeText(s,x,y);}
  ctx.fillStyle=color;ctx.fillText(s,x,y);
}
function star(x,y,r,fill){
  ctx.beginPath();
  for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.44:r;ctx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}
  ctx.closePath();ctx.fillStyle=fill?'#ffd23f':'rgba(255,255,255,.16)';ctx.fill();
  ctx.lineWidth=2.5;ctx.strokeStyle=fill?INK:'rgba(255,255,255,.32)';ctx.stroke();
}
function drawBall(x,y,r,rot,fire=false){
  ctx.save();ctx.translate(x,y);
  if(fire){
    const fg=ctx.createRadialGradient(0,0,r*.3,0,0,r*2.1);
    fg.addColorStop(0,'rgba(255,230,90,.85)');fg.addColorStop(.5,'rgba(255,100,0,.45)');fg.addColorStop(1,'rgba(255,40,0,0)');
    ctx.fillStyle=fg;circle(0,0,r*2.1);ctx.fill();
    // 日漫火焰拖尾小尖角
    ctx.fillStyle='#ff7b1c';
    ctx.beginPath();ctx.moveTo(-r*.7,r*.3);ctx.quadraticCurveTo(0,r*2.3+Math.sin(time*35)*4,r*.7,r*.3);ctx.closePath();ctx.fill();
  }
  ctx.rotate(rot);
  const g=ctx.createRadialGradient(-r*.35,-r*.35,r*.1,0,0,r);
  g.addColorStop(0,fire?'#ffe46b':'#ff9d3b');g.addColorStop(1,fire?'#ef4d00':'#d14b12');
  ctx.fillStyle=g;circle(0,0,r);ctx.fill();
  ctx.strokeStyle=INK;ctx.lineWidth=Math.max(1.5,r*.11);
  circle(0,0,r);ctx.stroke();
  line(-r,0,r,0);line(0,-r,0,r);
  ctx.beginPath();ctx.arc(-r*1.25,0,r*.85,-.75,.75);ctx.stroke();
  ctx.beginPath();ctx.arc(r*1.25,0,r*.85,Math.PI-.75,Math.PI+.75);ctx.stroke();
  ctx.restore();
}
function button(x,y,w,h,label,sub,color,act,o={}){
  const br=o.r||16;
  rr(x,y+5,w,h,br);ctx.fillStyle=INK;ctx.fill();
  rr(x,y,w,h,br);
  const g=ctx.createLinearGradient(x,y,x,y+h);
  g.addColorStop(0,color);g.addColorStop(1,o.dark||color);
  ctx.fillStyle=g;ctx.fill();
  ctx.save();ctx.clip();
  ctx.fillStyle='rgba(255,255,255,.22)';ctx.fillRect(x,y,w,h*.38);
  ctx.restore();
  rr(x,y,w,h,br);ctx.lineWidth=3;ctx.strokeStyle=o.border||'#fff';ctx.stroke();
  txt(label,x+w/2,y+(sub?h*.36:h/2),o.size||21,'#fff',{stroke:INK,sw:4.5});
  if(sub)txt(sub,x+w/2,y+h*.73,12.5,'rgba(255,255,255,.95)',{weight:'700',stroke:INK,sw:2.5});
  uiBtns.push({x,y,w,h,act});
}

// 绘制漫画切入/奖牌特写图（优先使用生成的日漫图，未加载时降级为 Canvas 赛璐璐头像）
function drawPortraitBox(key,cx,cy,w,h,sk=-10){
  ctx.save();
  skewPanel(cx-w/2,cy-h/2,w,h,sk);
  ctx.fillStyle=key==='fire'?'#ff6b2b':(key==='cry'?'#425b84':'#ffb830');
  ctx.fill();
  ctx.save();ctx.clip();
  // 漫画放射速度线底纹
  ctx.translate(cx,cy);
  for(let i=0;i<16;i++){
    ctx.rotate(Math.PI/8);
    ctx.fillStyle='rgba(255,255,255,.18)';
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-4,-w);ctx.lineTo(4,-w);ctx.closePath();ctx.fill();
  }
  ctx.translate(-cx,-cy);
  const img=PORTRAITS[key];
  if(img&&img._ready){
    const sz=Math.max(w,h)*1.04;
    ctx.drawImage(img,cx-sz/2,cy-sz/2,sz,sz);
  }else{
    drawPlayerFront(cx,cy+h*.78,w/92,key==='cry'?'cry':(key==='fire'?'cheer':'happy'),{noBall:true});
  }
  ctx.restore();
  skewPanel(cx-w/2,cy-h/2,w,h,sk);
  ctx.lineWidth=3.5;ctx.strokeStyle=INK;ctx.stroke();
  ctx.restore();
}

// ================== 方案 A：黄昏日漫涂鸦街头球场 ==================
const STARS_BG=Array.from({length:24},(_,i)=>({x:((i*73)%100)/100,y:((i*41)%100)/100,s:1+(i%3)*.7,p:i*1.3}));
const SKYLINE=[[.0,.28,.09,.44],[.09,.36,.08,.34],[.17,.22,.10,.52],[.27,.38,.09,.28],[.36,.28,.08,.42],[.58,.30,.09,.40],[.67,.20,.10,.54],[.77,.35,.08,.32],[.85,.25,.09,.48],[.93,.32,.08,.38]];

function drawCourt(){
  const wy=L.wallY,skyH=wy-44;
  // 黄昏日漫晚霞天空
  let g=ctx.createLinearGradient(0,0,0,skyH);
  g.addColorStop(0,'#2e2256');g.addColorStop(.45,'#7e447d');g.addColorStop(.78,'#e57b65');g.addColorStop(1,'#ffc273');
  ctx.fillStyle=g;ctx.fillRect(0,0,LW,skyH);
  // 星点与落日柔光
  for(const s of STARS_BG){
    const a=.22+.5*Math.abs(Math.sin(time*1.5+s.p));
    ctx.fillStyle=`rgba(255,248,225,${a})`;circle(s.x*LW,s.y*skyH*.55,s.s);ctx.fill();
  }
  const sun=ctx.createRadialGradient(L.cx,skyH*.88,8,L.cx,skyH*.88,LW*.48);
  sun.addColorStop(0,'rgba(255,228,135,.48)');sun.addColorStop(1,'rgba(255,140,60,0)');
  ctx.fillStyle=sun;ctx.fillRect(0,0,LW,skyH);
  // 城市剪影
  for(const b of SKYLINE){
    const bx=b[0]*LW,bw=b[2]*LW,bh=b[3]*skyH*.62,by=skyH-bh;
    ctx.fillStyle='rgba(49,33,74,.78)';ctx.fillRect(bx,by,bw+1,bh);
    ctx.fillStyle='rgba(255,220,145,.3)';
    for(let wy2=by+8;wy2<skyH-12;wy2+=11)for(let wx=bx+5;wx<bx+bw-6;wx+=9)
      if(((wx+wy2)|0)%3!==0)ctx.fillRect(wx,wy2,4,5);
  }
  // 探照灯
  for(const sx of [LW*.12,LW*.88]){
    ctx.fillStyle='#2a244c';ctx.fillRect(sx-3,skyH-92,6,92);
    const lg=ctx.createRadialGradient(sx,skyH-88,0,sx,skyH-88,LW*.5);
    lg.addColorStop(0,`rgba(255,240,180,${.15+.16*beatPulse})`);lg.addColorStop(1,'rgba(255,240,180,0)');
    ctx.fillStyle=lg;ctx.fillRect(0,0,LW,wy);
  }
  // 铁丝网围栏（带钢柱）
  const fy=skyH-26;
  ctx.strokeStyle='rgba(40,34,64,.42)';ctx.lineWidth=1.4;
  for(let x=-40;x<LW+40;x+=16){line(x,fy,x+28,wy-40);line(x+28,fy,x,wy-40);}
  ctx.fillStyle='#4a4c6e';ctx.fillRect(0,fy,LW,4);
  for(let px=24;px<LW;px+=LW*.31){ctx.fillStyle='#3b3d5c';ctx.fillRect(px-3,fy-2,6,30);}
  // 混凝土涂鸦矮墙
  const wg=ctx.createLinearGradient(0,wy-44,0,wy);
  wg.addColorStop(0,'#787085');wg.addColorStop(1,'#534c61');
  ctx.fillStyle=wg;ctx.fillRect(0,wy-44,LW,44);
  ctx.fillStyle='#3b354a';ctx.fillRect(0,wy-45,LW,3);
  // 彩色气泡涂鸦字母
  ctx.save();ctx.translate(LW*.24,wy-21);ctx.rotate(-.06);
  txt('STREET',0,0,22,'#ffd23f',{stroke:'#ff3b6b',sw:6});ctx.restore();
  ctx.save();ctx.translate(LW*.76,wy-21);ctx.rotate(.05);
  txt('HOOP!',0,0,22,'#5ff2ff',{stroke:'#2b2256',sw:6});ctx.restore();
  // 左右街头音箱（随 Funk 鼓点弹跳）
  for(const dir of [-1,1]){
    const bx=dir<0?26:LW-26,by=wy-4,sc=1+beatPulse*.09;
    ctx.save();ctx.translate(bx,by);ctx.scale(sc,sc);
    rr(-16,-36,32,36,5);ctx.fillStyle='#24273e';ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.stroke();
    circle(0,-24,7.5);ctx.fillStyle='#3b4269';ctx.fill();circle(0,-24,3.5);ctx.fillStyle='#ff8a00';ctx.fill();
    circle(0,-10,5);ctx.fillStyle='#3b4269';ctx.fill();
    ctx.restore();
  }
  // 街头水泥/沥青球场 + 暖橙色三秒区
  g=ctx.createLinearGradient(0,wy,0,LH);
  g.addColorStop(0,'#3e4659');g.addColorStop(.55,'#4b546b');g.addColorStop(1,'#363e50');
  ctx.fillStyle=g;ctx.fillRect(0,wy,LW,LH-wy);
  ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(0,wy,LW,6);
  ctx.strokeStyle='rgba(255,255,255,.06)';ctx.lineWidth=1;
  for(let i=1;i<14;i++){const y=wy+(LH-wy)*Math.pow(i/14,1.55);line(0,y,LW,y);}
  const bl=L.base+10,ft=bl+(L.playerY-bl)*.46;
  ctx.strokeStyle='rgba(255,255,255,.9)';ctx.lineWidth=3.5;
  line(0,bl,LW,bl);
  ctx.beginPath();ctx.moveTo(L.cx-64,bl);ctx.lineTo(L.cx+64,bl);ctx.lineTo(L.cx+84,ft);ctx.lineTo(L.cx-84,ft);ctx.closePath();
  const pg=ctx.createLinearGradient(0,bl,0,ft);
  pg.addColorStop(0,'#e86228');pg.addColorStop(1,'#f28938');
  ctx.fillStyle=pg;ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.ellipse(L.cx,ft,84,22,0,0,Math.PI);ctx.stroke();
  ctx.beginPath();ctx.ellipse(L.cx,bl,Math.min(LW*.46,190),L.playerY-bl,0,0,Math.PI);ctx.stroke();
}

function drawLaneMarkers(){
  if(mode!=='challenge')return;
  for(let i=0;i<3;i++){
    const x=L.lanes[i],y=L.base+4;
    if(prank.state==='tele'&&i===prank.target){
      const a=.45+.35*Math.sin(time*24);
      ctx.fillStyle=`rgba(255,55,75,${a})`;ell(x,y,38,11);ctx.fill();
      ctx.strokeStyle='#ffd23f';ctx.lineWidth=2.5;ell(x,y,38,11);ctx.stroke();
    }
    ctx.setLineDash([6,5]);ctx.strokeStyle='rgba(255,255,255,.45)';ctx.lineWidth=2;ell(x,y,32,8);ctx.stroke();ctx.setLineDash([]);
  }
}

function drawHoopBack(x){
  const by=L.hoopY,base=L.base;
  ctx.fillStyle='rgba(0,0,0,.3)';ell(x,base+4,36,8);ctx.fill();
  ctx.fillStyle='#5c6784';ctx.fillRect(x-5,by+20,10,base-by-22);
  ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.strokeRect(x-5,by+20,10,base-by-22);
  ctx.fillStyle='#2a3047';rr(x-28,base-13,56,15,5);ctx.fill();ctx.stroke();
  ctx.fillStyle='#191c2b';circle(x-20,base+2,5.5);ctx.fill();circle(x+20,base+2,5.5);ctx.fill();
  // 青色发光亚克力漫画篮板
  rr(x-46,by-34,92,58,7);
  ctx.fillStyle='rgba(225,250,255,.85)';ctx.fill();
  ctx.lineWidth=3.5;ctx.strokeStyle='#38e8ff';ctx.stroke();
  rr(x-48,by-36,96,62,8);ctx.lineWidth=2;ctx.strokeStyle=INK;ctx.stroke();
  ctx.strokeStyle='#38e8ff';ctx.lineWidth=2.5;ctx.strokeRect(x-16,by-7,32,23);
  ctx.strokeStyle='#d64015';ctx.lineWidth=4.5;
  ctx.beginPath();ctx.ellipse(x,L.rimY,23,6.5,0,Math.PI,Math.PI*2);ctx.stroke();
}

function drawHoopFront(x){
  const ry=L.rimY,st2=netT*11,sw=Math.sin(time*30)*netT*3.5;
  ctx.strokeStyle='rgba(240,250,255,.95)';ctx.lineWidth=1.8;
  for(let i=0;i<7;i++){const a=-1+i*(2/6);line(x+a*22,ry+2,x+a*12+sw,ry+25+st2);}
  for(const k of [.34,.68]){
    ctx.beginPath();ctx.ellipse(x+sw*k,ry+2+(23+st2)*k,lerp(22,12,k),3.2,0,0,Math.PI);ctx.stroke();
  }
  ctx.strokeStyle='#ff5a1f';ctx.lineWidth=4.5;
  ctx.beginPath();ctx.ellipse(x,ry,23,6.5,0,0,Math.PI);ctx.stroke();
}

// ================== 方案 A：反戴红帽漫画浣熊 + 3.5 头身日漫主角 ==================
function drawRaccoon(x,y,mood,t,run,look){
  ctx.save();ctx.translate(x,y+(run?-Math.abs(Math.sin(t*18))*5:Math.sin(t*3)*1.2));
  const angry=mood==='angry',dizzy=mood==='dizzy';
  if(angry)ctx.translate(Math.sin(t*60)*1.8,0);
  ctx.fillStyle='rgba(0,0,0,.28)';ell(0,0,21,5.5);ctx.fill();
  // 条纹大尾巴（带粗墨线）
  ctx.save();ctx.translate(14,-16);ctx.rotate(-.55+Math.sin(t*4)*.2);
  for(let i=0;i<4;i++){
    ctx.fillStyle=i%2?'#363645':'#b5bac4';ell(8+i*7,0,6.5,7.5-i*.5);ctx.fill();
    ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.stroke();
  }
  ctx.restore();
  // 双脚与身体
  ctx.strokeStyle=INK;ctx.lineWidth=2.5;
  ctx.fillStyle='#363645';ell(-8,-2,6.5,4.5);ctx.fill();ctx.stroke();ell(8,-2,6.5,4.5);ctx.fill();ctx.stroke();
  ctx.fillStyle=angry?'#b88f96':'#959ba8';ell(0,-20,17,19);ctx.fill();ctx.stroke();
  ctx.fillStyle='#ede6d8';ell(0,-17,10,12);ctx.fill();
  // 手臂
  ctx.lineCap='round';ctx.strokeStyle=INK;ctx.lineWidth=8;
  const arm=(x1,y1,x2,y2)=>{ctx.strokeStyle=INK;ctx.lineWidth=8;line(x1,y1,x2,y2);ctx.strokeStyle='#363645';ctx.lineWidth=4.5;line(x1,y1,x2,y2);};
  if(run||dizzy){arm(-12,-28,-24,-34);arm(12,-28,22,-34);}
  else if(mood==='laugh'){arm(-14,-26,-8,-14);arm(14,-26,8,-14);}
  else if(angry){arm(-14,-28,-24,-40);arm(14,-28,24,-40);}
  else{arm(-15,-26,-20,-12);arm(15,-26,20,-12);}
  // 耳朵与头
  const hc=angry?'#cf9ea6':'#adb3bf';
  ctx.strokeStyle=INK;ctx.lineWidth=2.5;
  ctx.fillStyle=hc;circle(-16,-65,7.5);ctx.fill();ctx.stroke();circle(16,-65,7.5);ctx.fill();ctx.stroke();
  ctx.fillStyle='#363645';circle(-16,-65,3.5);ctx.fill();circle(16,-65,3.5);ctx.fill();
  ctx.fillStyle=hc;circle(0,-50,21);ctx.fill();ctx.stroke();
  // 标志性反戴红棒球帽
  ctx.fillStyle='#e82e45';
  ctx.beginPath();ctx.arc(0,-56,18,Math.PI,0);ctx.closePath();ctx.fill();ctx.stroke();
  rr(8,-59,18,6,3);ctx.fillStyle='#b81d30';ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff';circle(-4,-64,3);ctx.fill();
  // 脸罩与表情
  ctx.fillStyle='#f4f0e8';ell(0,-42,14,10);ctx.fill();
  ctx.fillStyle='#323240';ell(-8,-51,9,6,-.28);ctx.fill();ell(8,-51,9,6,.28);ctx.fill();
  if(mood==='laugh'){
    ctx.strokeStyle='#fff';ctx.lineWidth=2.2;
    ctx.beginPath();ctx.arc(-8,-50,3.5,Math.PI,0);ctx.stroke();ctx.beginPath();ctx.arc(8,-50,3.5,Math.PI,0);ctx.stroke();
  }else if(dizzy){
    ctx.strokeStyle='#fff';ctx.lineWidth=2;
    line(-11,-54,-5,-48);line(-5,-54,-11,-48);line(5,-54,11,-48);line(11,-54,5,-48);
  }else{
    ctx.fillStyle='#fff';circle(-8,-51,4);ctx.fill();circle(8,-51,4);ctx.fill();
    ctx.fillStyle='#111';circle(-8+look*1.8,-51,2.2);ctx.fill();circle(8+look*1.8,-51,2.2);ctx.fill();
    if(mood==='sneaky'){ctx.fillStyle='#323240';ctx.fillRect(-13,-56,10,3.5);ctx.fillRect(3,-56,10,3.5);}
  }
  if(angry){
    ctx.strokeStyle=INK;ctx.lineWidth=2.5;line(-13,-59,-4,-55);line(13,-59,4,-55);
    for(let i=0;i<2;i++){const sy=-78-((t*28+i*14)%24);ctx.fillStyle=`rgba(255,255,255,${.75-((t*2+i)%1)*.6})`;circle((i-.5)*14,sy,5);ctx.fill();}
  }
  ctx.fillStyle=INK;circle(0,-44,3);ctx.fill();
  ctx.strokeStyle=INK;ctx.lineWidth=2;
  if(mood==='laugh'){ctx.fillStyle='#d43844';ctx.beginPath();ctx.arc(0,-39,6,0,Math.PI);ctx.closePath();ctx.fill();ctx.stroke();}
  else if(dizzy){ctx.beginPath();circle(0,-38,4);ctx.stroke();}
  else if(angry){ctx.beginPath();ctx.arc(0,-34,5,Math.PI*1.15,Math.PI*1.85);ctx.stroke();}
  else{ctx.beginPath();ctx.moveTo(-5,-39);ctx.quadraticCurveTo(1,-35,7,-41);ctx.stroke();}
  ctx.restore();
}

function bubble(x,y,text,color){
  ctx.font='900 14.5px "PingFang SC",sans-serif';
  const w=ctx.measureText(text).width+24,h=32;
  const bx=clamp(x,w/2+8,LW-w/2-8);
  rr(bx-w/2,y-h/2,w,h,12);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle=INK;ctx.lineWidth=2.5;ctx.stroke();
  ctx.beginPath();ctx.moveTo(clamp(x,bx-w/2+10,bx+w/2-10)-6,y+h/2-1);ctx.lineTo(clamp(x,bx-w/2+10,bx+w/2-10),y+h/2+9);ctx.lineTo(clamp(x,bx-w/2+10,bx+w/2-10)+6,y+h/2-1);ctx.closePath();ctx.fillStyle='#fff';ctx.fill();
  txt(text,bx,y,14.5,color);
}

function drawPrankster(){
  const py=L.base+2;
  const px=mode==='easy'?L.cx-L.laneGap*.95:hoopX+52;
  const tele=prank.state==='tele';
  const look=tele?Math.sign(prank.target-hoopLane):0;
  drawRaccoon(px,py,tele?'sneaky':prank.mood,time,prank.state==='move',look);
  if(tele)bubble(px,py-94,prank.target<hoopLane?'◀ 嘿嘿要搬走啦~':'嘿嘿要搬走啦~ ▶','#e03131');
  else if(prank.sayT>0)bubble(px,py-94,prank.say,'#222');
}

// 3.5 头身热血日漫主角（背影投篮带腾空跳投姿态）
function drawPlayerBack(x,y,face,pose){
  const skin='#f2c197';
  let jy=0;
  if(pose==='cheer')jy=-Math.sin((1-player.cheerT/.6)*Math.PI)*26;
  else if(pose==='shoot')jy=-Math.sin((1-player.shotT/.35)*Math.PI)*18;
  else if(pose==='walk')jy=-Math.abs(Math.sin(time*12))*5;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='rgba(0,0,0,.3)';ell(0,0,30,8);ctx.fill();
  if(st.fire&&scene!=='menu'){
    const g=ctx.createRadialGradient(0,-78,10,0,-78,102);
    g.addColorStop(0,`rgba(255,140,0,${.5+.18*Math.sin(time*22)})`);g.addColorStop(1,'rgba(255,80,0,0)');
    ctx.fillStyle=g;circle(0,-78,102);ctx.fill();
  }
  ctx.translate(0,jy);ctx.rotate((face-1)*.13);
  ctx.strokeStyle=INK;ctx.lineWidth=2.5;
  // 高帮亮绿球鞋 + 白底
  for(const s of [-1,1]){
    const lift=(pose==='walk'&&Math.sin(time*12)*s>0)?-5:(pose==='shoot'?s*3-4:0);
    ctx.fillStyle='#2bd157';rr(s*11-9,-14+lift,18,14,5);ctx.fill();ctx.stroke();
    ctx.fillStyle='#fff';ctx.fillRect(s*11-8,-4+lift,16,3.5);
  }
  // 修身深蓝运动裤 + 小白标
  ctx.fillStyle='#1f2b52';rr(-17,-48,34,36,8);ctx.fill();ctx.stroke();
  ctx.fillStyle='#141c38';ctx.fillRect(-16,-48,9,35); // 赛璐璐侧影
  ctx.strokeStyle=INK;line(0,-34,0,-13);
  ctx.fillStyle='#fff';ctx.fillRect(-13,-42,6,4);
  // 白T恤（带赛璐璐皱褶阴影与粗墨线）
  ctx.fillStyle='#f8f7f2';rr(-22,-84,44,42,11);ctx.fill();ctx.strokeStyle=INK;ctx.stroke();
  ctx.fillStyle='#dde2ee';ctx.beginPath();ctx.moveTo(-20,-52);ctx.quadraticCurveTo(0,-45,20,-52);ctx.lineTo(20,-44);ctx.lineTo(-20,-44);ctx.closePath();ctx.fill();
  // 手臂
  const up=pose==='hold'||pose==='shoot'||pose==='cheer';
  const arm=(x1,y1,x2,y2)=>{ctx.lineCap='round';ctx.strokeStyle=INK;ctx.lineWidth=11;line(x1,y1,x2,y2);ctx.strokeStyle=skin;ctx.lineWidth=6.5;line(x1,y1,x2,y2);};
  if(up){
    const hy=pose==='shoot'?-156:pose==='cheer'?-148:-136,hx=pose==='shoot'?6:pose==='cheer'?24:13;
    arm(-18,-78,-hx,hy);arm(18,-78,hx,hy);
  }else if(pose==='sad'){arm(-20,-78,-22,-46);arm(20,-78,22,-46);}
  else if(pose==='walk'){const sw=Math.sin(time*12)*8;arm(-20,-78,-24,-50+sw);arm(20,-78,24,-50-sw);}
  else{arm(-20,-78,-26,-50);arm(20,-78,26,-50);}
  ctx.fillStyle='#f8f7f2';ctx.strokeStyle=INK;ctx.lineWidth=2.5;
  circle(-19,-77,8);ctx.fill();ctx.stroke();circle(19,-77,8);ctx.fill();ctx.stroke();
  if(pose==='hold')drawBall(0,-148,15,0,st.fire);
  // 头部与日漫层次黑发（带天使光环高光）
  ctx.fillStyle=skin;circle(0,-112,28);ctx.fill();ctx.stroke();
  circle(-27,-110,5.5);ctx.fill();ctx.stroke();circle(27,-110,5.5);ctx.fill();ctx.stroke();
  ctx.fillStyle='#1d1d26';ctx.beginPath();
  ctx.moveTo(-29,-106);ctx.quadraticCurveTo(-33,-138,-12,-146);
  ctx.lineTo(-9,-155);ctx.lineTo(-2,-147);ctx.lineTo(4,-157);ctx.lineTo(9,-146);ctx.lineTo(19,-151);ctx.lineTo(18,-142);
  ctx.quadraticCurveTo(33,-136,29,-106);ctx.quadraticCurveTo(0,-91,-29,-106);ctx.fill();ctx.stroke();
  ctx.strokeStyle='rgba(255,255,255,.32)';ctx.lineWidth=2.5;
  ctx.beginPath();ctx.arc(0,-124,18,Math.PI*1.18,Math.PI*1.82);ctx.stroke();
  if(pose==='sad')txt('💧',25,-136,16,'#fff');
  ctx.restore();
}

function drawPlayerFront(x,y,sc,mood='happy',o={}){
  const skin='#f2c197';
  ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);
  ctx.fillStyle='rgba(0,0,0,.28)';ell(0,0,30,8);ctx.fill();
  if(mood==='cry')ctx.translate(Math.sin(time*28)*1.6,0);
  const jy=mood==='cheer'?-Math.abs(Math.sin(time*7))*16:0;
  ctx.translate(0,jy);
  if(o.cape){
    ctx.fillStyle='#e0243c';ctx.strokeStyle=INK;ctx.lineWidth=2.5;
    ctx.beginPath();ctx.moveTo(-18,-76);ctx.quadraticCurveTo(-44,-36,-38+Math.sin(time*10)*6,-8);
    ctx.lineTo(38+Math.sin(time*10)*6,-8);ctx.quadraticCurveTo(44,-36,18,-76);ctx.closePath();ctx.fill();ctx.stroke();
  }
  ctx.strokeStyle=INK;ctx.lineWidth=2.5;
  for(const s of [-1,1]){
    ctx.fillStyle='#2bd157';rr(s*11-9,-14,18,14,5);ctx.fill();ctx.stroke();
    ctx.fillStyle='#fff';ctx.fillRect(s*11-8,-4,16,3.5);
  }
  ctx.fillStyle='#1f2b52';rr(-17,-48,34,36,8);ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff';ctx.fillRect(7,-42,6,4);
  ctx.fillStyle='#f8f7f2';rr(-22,-84,44,42,11);ctx.fill();ctx.stroke();
  ctx.fillStyle='#38c95a';ctx.fillRect(-7,-70,14,4);
  const arm=(x1,y1,x2,y2)=>{ctx.lineCap='round';ctx.strokeStyle=INK;ctx.lineWidth=11;line(x1,y1,x2,y2);ctx.strokeStyle=skin;ctx.lineWidth=6.5;line(x1,y1,x2,y2);};
  if(mood==='cheer'){arm(-19,-78,-34,-122+Math.sin(time*9)*5);arm(19,-78,34,-122-Math.sin(time*9)*5);}
  else if(mood==='cry'){arm(-19,-78,-15,-100);arm(19,-78,15,-100);}
  else{arm(-19,-78,-26,-50);arm(19,-78,29,-54);}
  ctx.fillStyle='#f8f7f2';ctx.strokeStyle=INK;ctx.lineWidth=2.5;
  circle(-19,-77,8);ctx.fill();ctx.stroke();circle(19,-77,8);ctx.fill();ctx.stroke();
  if(mood==='happy'&&!o.noBall)drawBall(34,-48,14,.4);
  if(o.trophy){
    ctx.save();ctx.translate(36,-126-Math.sin(time*9)*3);
    ctx.fillStyle='#ffd23f';ctx.strokeStyle=INK;ctx.lineWidth=2.5;
    ctx.beginPath();ctx.moveTo(-10,-12);ctx.lineTo(10,-12);ctx.lineTo(6,2);ctx.lineTo(-6,2);ctx.closePath();ctx.fill();ctx.stroke();
    ctx.fillRect(-3,2,6,8);ctx.fillRect(-8,10,16,4);
    ctx.restore();
  }
  ctx.fillStyle=skin;circle(0,-112,28);ctx.fill();ctx.stroke();
  circle(-27,-110,5.5);ctx.fill();ctx.stroke();circle(27,-110,5.5);ctx.fill();ctx.stroke();
  ctx.fillStyle='#1d1d26';ctx.beginPath();
  ctx.moveTo(-29,-108);ctx.quadraticCurveTo(-33,-140,-10,-147);
  ctx.lineTo(-7,-156);ctx.lineTo(0,-148);ctx.lineTo(6,-158);ctx.lineTo(10,-147);ctx.lineTo(20,-152);ctx.lineTo(19,-143);
  ctx.quadraticCurveTo(33,-138,29,-108);
  ctx.lineTo(24,-120);ctx.lineTo(16,-113);ctx.lineTo(9,-123);ctx.lineTo(1,-115);ctx.lineTo(-8,-124);ctx.lineTo(-15,-114);ctx.lineTo(-23,-121);ctx.closePath();ctx.fill();ctx.stroke();
  if(o.shades){
    ctx.fillStyle='#111';rr(-22,-112,19,12,3);ctx.fill();rr(3,-112,19,12,3);ctx.fill();
    ctx.fillRect(-4,-108,8,3);ctx.fillStyle='rgba(255,255,255,.65)';ctx.fillRect(-18,-109,7,2.5);ctx.fillRect(7,-109,7,2.5);
  }else if(mood==='cry'){
    ctx.strokeStyle=INK;ctx.lineWidth=3;
    line(-15,-106,-8,-102);line(-15,-99,-8,-102);line(15,-106,8,-102);line(15,-99,8,-102);
    ctx.fillStyle='#59c8ff';
    for(const s of [-1,1]){
      ctx.beginPath();ctx.moveTo(s*10,-100);ctx.quadraticCurveTo(s*23,-76,s*19,-10);ctx.lineTo(s*11,-10);ctx.quadraticCurveTo(s*13,-72,s*8,-100);ctx.closePath();ctx.fill();
      const sp=(time*3)%1;ell(s*16,-6,8+sp*12,3,0);ctx.fillStyle=`rgba(110,215,255,${1-sp})`;ctx.fill();ctx.fillStyle='#59c8ff';
    }
  }else{
    ctx.fillStyle=INK;ell(-10,-104,4,5.5);ctx.fill();ell(10,-104,4,5.5);ctx.fill();
    ctx.fillStyle='#fff';circle(-9,-106,1.6);ctx.fill();circle(11,-106,1.6);ctx.fill();
  }
  if(mood!=='cry'){
    ctx.fillStyle='rgba(255,110,120,.45)';ell(-18,-94,5,3);ctx.fill();ell(18,-94,5,3);ctx.fill();
    ctx.fillStyle='#8a3b2a';ctx.beginPath();ctx.arc(0,-95,8,.1,Math.PI-.1);ctx.closePath();ctx.fill();
    ctx.fillStyle='#fff';ctx.fillRect(-5,-95,10,2.5);
  }else{
    ctx.strokeStyle='#8a3b2a';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,-87,7,Math.PI*1.15,Math.PI*1.85);ctx.stroke();
  }
  if(o.crown){
    ctx.save();ctx.translate(0,-156);
    ctx.fillStyle='#ffd23f';ctx.strokeStyle=INK;ctx.lineWidth=2.5;
    ctx.beginPath();ctx.moveTo(-16,6);ctx.lineTo(-19,-10);ctx.lineTo(-7,-2);ctx.lineTo(0,-16);ctx.lineTo(7,-2);ctx.lineTo(19,-10);ctx.lineTo(16,6);ctx.closePath();ctx.fill();ctx.stroke();
    circle(0,-17,3);ctx.fillStyle='#ff3b6b';ctx.fill();ctx.restore();
  }
  if(mood==='cry'){
    ctx.save();ctx.translate(0,-182+Math.sin(time*3)*3);
    ctx.fillStyle='#5c6b8a';circle(-16,0,12);ctx.fill();circle(16,0,12);ctx.fill();circle(0,-7,16);ctx.fill();
    ctx.fillStyle='#7cd6ff';for(let i=0;i<5;i++)ctx.fillRect(-16+i*8,10+((time*70+i*11)%26),2.5,6);
    ctx.restore();
  }
  ctx.restore();
}

// ================== 方案 A：瞄准、铆钉金属力度条、日漫 HUD 与按键 ==================
function drawAim(){
  if(mode!=='challenge'||scene!=='play')return;
  const ok=isDirMatch();
  ctx.setLineDash([7,8]);ctx.lineDashOffset=-time*45;
  ctx.strokeStyle=ok?'rgba(105,255,140,.72)':'rgba(255,95,110,.55)';ctx.lineWidth=3.5;
  const sx=L.cx+(facing-1)*8,sy=L.playerY-155,tx=L.lanes[facing],ty=L.rimY+8;
  ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo((sx+tx)/2,ty-65,tx,ty);ctx.stroke();
  ctx.setLineDash([]);
}

function drawMeter(){
  const m=L.meter,gh=goodHalf(),ph=perfHalf();
  const inPerf=Math.abs(meter.pos-meter.target)<=ph;
  const inGood=Math.abs(meter.pos-meter.target)<=gh;
  // 银灰铆钉金属漫画外框
  ctx.save();
  if(inPerf&&scene==='play'){ctx.shadowColor='#ffe600';ctx.shadowBlur=18;}
  rr(m.x-7,m.y-5,m.w+14,m.h+10,10);
  const fg=ctx.createLinearGradient(0,m.y-5,0,m.y+m.h+5);
  fg.addColorStop(0,'#b5c2d4');fg.addColorStop(.5,'#7e8ea6');fg.addColorStop(1,'#536178');
  ctx.fillStyle=fg;ctx.fill();
  ctx.lineWidth=3;ctx.strokeStyle=inPerf?'#ffe600':INK;ctx.stroke();
  ctx.restore();
  // 金属小铆钉
  ctx.fillStyle='#dce6f2';
  for(const rx of [m.x-2,m.x+m.w+2])for(const ry of [m.y+2,m.y+m.h-2]){circle(rx,ry,2);ctx.fill();}
  // 内槽底 + GOOD/PERFECT 发光带
  rr(m.x+2,m.y+1,m.w-4,m.h-2,6);
  ctx.fillStyle='#192038';ctx.fill();
  ctx.save();ctx.clip();
  ctx.fillStyle='rgba(255,70,95,.14)';ctx.fillRect(m.x,m.y,m.w,m.h);
  const gx=m.x+(meter.target-gh)*m.w,gw=gh*2*m.w;
  ctx.fillStyle='#00d9ff';ctx.fillRect(gx,m.y,gw,m.h);
  ctx.fillStyle='rgba(255,255,255,.26)';ctx.fillRect(gx,m.y,gw,m.h*.3);
  ctx.fillStyle='#fff';ctx.fillRect(gx,m.y,2,m.h);ctx.fillRect(gx+gw-2,m.y,2,m.h);
  const px=m.x+(meter.target-ph)*m.w,pw=ph*2*m.w;
  ctx.fillStyle='#ffcf24';ctx.fillRect(px,m.y,pw,m.h);
  ctx.fillStyle='rgba(255,255,255,.45)';ctx.fillRect(px,m.y,pw,m.h*.32);
  ctx.fillStyle='#fff';ctx.fillRect(px,m.y,2,m.h);ctx.fillRect(px+pw-2,m.y,2,m.h);
  ctx.restore();
  // GOOD / PERFECT 清晰标签
  txt('GOOD',gx+(px-gx)/2,m.y+m.h/2+1,10,'#fff',{stroke:INK,sw:2.5});
  txt('GOOD',px+pw+(gx+gw-(px+pw))/2,m.y+m.h/2+1,10,'#fff',{stroke:INK,sw:2.5});
  txt('PERFECT',m.x+meter.target*m.w,m.y+m.h/2+1,11,'#fff',{stroke:'#8a3600',sw:3});
  // 命中定格闪光印记
  if(meter.flashT>0){
    const fx=m.x+meter.flashPos*m.w,a=clamp(meter.flashT/.28);
    const fc=meter.flashType==='perfect'?'#ffe600':(meter.flashType==='good'?'#00e5ff':'#ff4d6d');
    ctx.fillStyle=fc;ctx.globalAlpha=a;rr(fx-5,m.y-6,10,m.h+12,5);ctx.fill();ctx.globalAlpha=1;
  }
  // 火焰漫画指针
  const ptrX=m.x+meter.pos*m.w;
  const pc=inPerf?'#ffe600':(inGood?'#00e5ff':'#ffffff');
  ctx.save();
  ctx.shadowColor=pc;ctx.shadowBlur=inGood?16:8;
  // 指针顶部漫画小火焰
  const fl=12+Math.sin(time*34)*3;
  ctx.fillStyle='#ff5e14';ctx.beginPath();ctx.moveTo(ptrX-6,m.y-2);ctx.quadraticCurveTo(ptrX,m.y-fl-4,ptrX+6,m.y-2);ctx.closePath();ctx.fill();
  ctx.fillStyle='#ffe600';ctx.beginPath();ctx.moveTo(ptrX-3,m.y-2);ctx.quadraticCurveTo(ptrX,m.y-fl*.7,ptrX+3,m.y-2);ctx.closePath();ctx.fill();
  rr(ptrX-4.5,m.y-4,9,m.h+8,4);ctx.fillStyle='#fff';ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle=INK;ctx.stroke();
  rr(ptrX-2,m.y-1,4,m.h+2,2);ctx.fillStyle=pc;ctx.fill();
  ctx.restore();
}

function drawControls(){
  if(mode==='challenge'){
    // 金属蓝底座 + 冰蓝立体琴键
    const k0=L.keys[0],k2=L.keys[2],bw=k2.x+k2.w-k0.x+16;
    rr(k0.x-8,k0.y-6,bw,k0.h+14,16);ctx.fillStyle='#2a3f66';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();
    L.keys.forEach((k,i)=>{
      const sel=facing===i,oy=sel?-3:0;
      rr(k.x,k.y+4,k.w,k.h,11);ctx.fillStyle='#14203b';ctx.fill();
      rr(k.x,k.y+oy,k.w,k.h,11);
      const kg=ctx.createLinearGradient(0,k.y+oy,0,k.y+oy+k.h);
      kg.addColorStop(0,sel?'#5eeeff':'#52a4e8');kg.addColorStop(1,sel?'#1d9cd6':'#2c68ad');
      ctx.fillStyle=kg;ctx.fill();
      ctx.lineWidth=2.8;ctx.strokeStyle=sel?'#ffd23f':'#c8e7ff';ctx.stroke();
      txt(['◀','▲','▶'][i],k.x+k.w/2,k.y+oy+k.h*.36,23,'#fff',{stroke:INK,sw:3.5});
      txt(['左','中','右'][i],k.x+k.w/2,k.y+oy+k.h*.74,17,'#fff',{stroke:INK,sw:3.5});
    });
  }else{
    txt('单指点击屏幕任意空处也可投篮',16,L.shoot.y,13,'rgba(255,255,255,.88)',{align:'left',stroke:INK,sw:3.5});
  }

  // 右下投篮键 + 独立冷却扇形遮罩与外圈回充环
  const s=L.shoot;
  const shk=shootBlockedT>0?Math.sin(shootBlockedT*95)*4:0;
  const cx=s.x+shk,cy=s.y;
  const onCool=shootCool>0;
  const ratio=onCool?clamp(shootCool/SHOOT_COOLDOWN):0;
  const inGood=!onCool&&Math.abs(meter.pos-meter.target)<=goodHalf();

  // 金属底座圆环
  circle(cx,cy+4,s.r+8);ctx.fillStyle=INK;ctx.fill();
  circle(cx,cy,s.r+7);ctx.fillStyle='#2a3352';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();

  if(inGood&&scene==='play'){
    circle(cx,cy,s.r+12+Math.sin(time*18)*2);ctx.fillStyle='rgba(255,220,60,.36)';ctx.fill();
  }
  if(shootReadyFlash>0){
    circle(cx,cy,s.r+14*(1-shootReadyFlash/.35)+4);
    ctx.strokeStyle=`rgba(255,230,80,${shootReadyFlash/.35})`;ctx.lineWidth=4;ctx.stroke();
  }

  drawBall(cx,cy,s.r,.15,st.fire&&!onCool);
  // 冷却扇形时钟遮罩（防连点状态清晰可见）
  if(onCool){
    ctx.save();
    circle(cx,cy,s.r);ctx.clip();
    ctx.fillStyle='rgba(12,14,34,.62)';
    ctx.beginPath();ctx.moveTo(cx,cy);
    ctx.arc(cx,cy,s.r+2,-Math.PI/2,-Math.PI/2+Math.PI*2*ratio,false);
    ctx.closePath();ctx.fill();
    ctx.restore();
    // 外圈回充进度条
    ctx.beginPath();ctx.arc(cx,cy,s.r+4,-Math.PI/2,-Math.PI/2+Math.PI*2*(1-ratio));
    ctx.lineWidth=5;ctx.strokeStyle='#38e8ff';ctx.stroke();
    txt(shootCool.toFixed(1)+'s',cx,cy+1,18,'#7fdcff',{stroke:INK,sw:4.5});
  }else{
    circle(cx,cy,s.r+4);ctx.lineWidth=3.5;ctx.strokeStyle='#ffd23f';ctx.stroke();
    txt('投篮',cx,cy,20,'#fff',{stroke:INK,sw:5});
  }
}

function drawHUD(){
  const t=L.hudTop;
  // 左上：日漫斜切深蓝金属计分牌
  skewPanel(12,t,138,48,-10);
  ctx.fillStyle='#1f3563';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#5fc8ff';ctx.stroke();
  txt('SCORE',26,t+14,11,'#5ff2ff',{align:'left',stroke:INK,sw:2.5});
  txt(String(st.score),26,t+35,24,'#ffd23f',{align:'left',stroke:INK,sw:3.5});
  const lb=getLeaderboard(mode),top1=lb[0].score,top5=lb[4].score;
  let hint=st.score>top1?'👑 已登顶第1名！':(st.score>=top5?`距第1名差 ${top1-st.score+1} 分`:`再拿 ${top5-st.score} 分上榜!`);
  txt(hint,14,t+62,12,st.score>top1?'#ffd23f':'#fff',{align:'left',stroke:INK,sw:3});

  // 中央：金环漫画倒计时
  const remain=scene==='intro'?DURATION:Math.max(0,DURATION-playTime);
  const cx=L.cx,cy=t+28;
  circle(cx,cy,30);ctx.fillStyle='#1e2447';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=INK;ctx.stroke();
  ctx.beginPath();ctx.arc(cx,cy,27,-Math.PI/2,-Math.PI/2+Math.PI*2*(remain/DURATION));
  ctx.lineWidth=5;ctx.strokeStyle=remain<=10?'#ff4d6d':'#ffd23f';ctx.stroke();
  const pulse=remain<=10&&scene==='play'?1+.12*Math.max(0,Math.sin(time*Math.PI*2)):1;
  ctx.save();ctx.translate(cx,cy);ctx.scale(pulse,pulse);
  txt(String(Math.ceil(remain)),0,1,24,remain<=10?'#ff6b81':'#ffd23f',{stroke:INK,sw:3.5});ctx.restore();

  // 右侧：火焰斜切 COMBO 牌
  skewPanel(LW-136,t,124,44,-10);
  ctx.fillStyle=st.combo>=2?'#a82028':'#222c52';ctx.fill();
  ctx.lineWidth=3;ctx.strokeStyle=st.combo>=2?'#ffae34':'#5fc8ff';ctx.stroke();
  if(st.combo>=2){
    txt('COMBO ×'+st.combo,LW-74,t+22,16,'#ffd23f',{stroke:INK,sw:3.5});
  }else{
    txt(mode==='easy'?'入门 · 单指':'挑战 · 双手',LW-74,t+22,13,'#fff',{stroke:INK,sw:3});
  }
  if(st.fire)txt('🔥 着火 ×2',LW-16,t+60,15,'#ff8a00',{align:'right',stroke:INK,sw:4});
}

// 侧边漫画切入特写窗（连击/着火/PERFECT）
function drawCutIn(){
  if(cutIn.dur<=0||scene!=='play')return;
  const u=clamp(cutIn.t/.18)*(cutIn.t>cutIn.dur-.22?clamp((cutIn.dur-cutIn.t)/.22):1);
  if(u<=0)return;
  const w=96,h=96;
  const cx=lerp(LW+70,LW-w/2-12,ease(u)),cy=L.playerY-70;
  drawPortraitBox(cutIn.imgKey,cx,cy,w,h,-10);
  txt(cutIn.text,cx-6,cy+h/2-14,13.5,'#ffd23f',{stroke:INK,sw:4});
}

// ================== 幕布转场 ==================
function drawCurtain(){
  if(curtain.phase==='none')return;
  let k=0;
  if(curtain.phase==='closing')k=ease(clamp(curtain.t/.40));
  else if(curtain.phase==='hold')k=1;
  else k=1-ease(clamp(curtain.t/.48));
  const hw=LW/2*k;
  for(const side of [-1,1]){
    const x=side<0?0:LW-hw;
    const g=ctx.createLinearGradient(x,0,x+hw,0);
    g.addColorStop(0,side<0?'#470614':'#9a142d');g.addColorStop(.5,'#7c0e23');g.addColorStop(1,side<0?'#9a142d':'#470614');
    ctx.fillStyle=g;ctx.fillRect(x,0,hw+2,LH);
    ctx.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<5;i++)ctx.fillRect(x+(i+.5)*(hw/5)-3,0,6,LH);
    ctx.fillStyle='#ffd23f';ctx.fillRect(side<0?hw-6:LW-hw,0,6,LH);
  }
  if(k>.82){
    const a=clamp((k-.82)/.18);
    ctx.save();ctx.globalAlpha=a;ctx.translate(L.cx,LH*.46);
    const sc=curtain.phase==='hold'?1+.08*Math.sin(curtain.t*25):1;
    ctx.scale(sc,sc);
    drawBall(0,-34,26,time*4,true);
    txt(curtain.label||'GAME START!',0,20,30,'#ffd23f',{stroke:INK,sw:7});
    ctx.restore();
  }
}

// ================== 粒子、弹窗与首页 ==================
function drawParts(){
  for(const p of parts){
    const a=1-p.t/p.life;ctx.globalAlpha=clamp(a);ctx.fillStyle=p.c;
    if(p.ring){ctx.strokeStyle=p.c;ctx.lineWidth=4*a;circle(p.x,p.y,p.s*(1+p.t*8));ctx.stroke();}
    else if(p.rect){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);ctx.restore();}
    else{circle(p.x,p.y,p.shrink?p.s*a:p.s);ctx.fill();}
  }
  ctx.globalAlpha=1;
}
function drawPops(){
  for(const p of pops){
    const a=1-Math.max(0,(p.t-p.life*.6)/(p.life*.4));
    const sc=p.t<.12?lerp(.4,1.15,p.t/.12):p.t<.2?lerp(1.15,1,(p.t-.12)/.08):1;
    ctx.save();ctx.globalAlpha=clamp(a);ctx.translate(p.x,p.y);ctx.scale(sc,sc);
    txt(p.text,0,0,p.size,p.color,{stroke:p.stroke||INK,sw:Math.max(3,p.size/6)});
    ctx.restore();
  }
}

function drawLeaderboardModal(){
  ctx.fillStyle='rgba(8,8,28,.72)';ctx.fillRect(0,0,LW,LH);
  const w=Math.min(340,LW-28),h=465,x=L.cx-w/2,y=Math.max(L.safeT+20,(LH-h)/2);
  rr(x,y,w,h,22);ctx.fillStyle='#1f2654';ctx.fill();ctx.lineWidth=3.5;ctx.strokeStyle='#ffd23f';ctx.stroke();
  txt('🏆 街头篮球榜单',L.cx,y+32,23,'#ffd23f',{stroke:INK,sw:5});
  const tw=(w-48)/2;
  [['easy','入门模式'],['challenge','挑战模式']].forEach(([k,lb],i)=>{
    const bx=x+20+i*(tw+8),by=y+60,on=lbTab===k;
    rr(bx,by,tw,36,10);ctx.fillStyle=on?'#38e8ff':'rgba(255,255,255,.12)';ctx.fill();
    txt(lb,bx+tw/2,by+18,14,on?'#11173b':'#fff');
    uiBtns.push({x:bx,y:by,w:tw,h:36,act:()=>{lbTab=k;}});
  });
  const list=getLeaderboard(lbTab);
  list.forEach((r,i)=>{
    const ry=y+114+i*50;
    rr(x+20,ry,w-40,42,10);
    ctx.fillStyle=r.isPlayer?'rgba(255,210,63,.22)':'rgba(255,255,255,.08)';ctx.fill();
    if(r.isPlayer){ctx.lineWidth=2;ctx.strokeStyle='#ffd23f';ctx.stroke();}
    const medal=['🥇','🥈','🥉','4','5'][i];
    txt(medal,x+44,ry+21,i<3?20:15,i<3?'#fff':'#aab');
    txt(r.name,x+70,ry+21,15,r.isPlayer?'#ffd23f':'#fff',{align:'left'});
    txt(r.score+' 分',x+w-34,ry+21,16,r.isPlayer?'#ffd23f':'#7fdcff',{align:'right'});
  });
  button(x+24,y+h-98,w-48,44,'关闭','','#3b4899',()=>{showLB=false;},{size:17,r:12});
  const rw=110,rx=L.cx-rw/2,ry2=y+h-44;
  rr(rx,ry2,rw,30,15);ctx.fillStyle='rgba(255,255,255,.1)';ctx.fill();
  txt('重置榜单',L.cx,ry2+15,12,'rgba(255,255,255,.72)',{weight:'normal'});
  uiBtns.push({x:rx,y:ry2,w:rw,h:30,act:()=>{resetLeaderboard(lbTab);}});
}

function drawMenu(){
  ctx.fillStyle='rgba(10,12,38,.45)';ctx.fillRect(0,0,LW,LH);
  ctx.save();ctx.translate(L.cx,LH*.26);ctx.rotate(time*.12);
  for(let i=0;i<12;i++){
    ctx.rotate(Math.PI/6);ctx.fillStyle='rgba(255,210,80,.05)';
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-28,-LH);ctx.lineTo(28,-LH);ctx.closePath();ctx.fill();
  }
  ctx.restore();
  const oy=Math.max(0,(LH-760)/2)+L.safeT*.4;
  const bob=Math.sin(time*3)*4;
  ctx.save();ctx.translate(L.cx,oy+76+bob);ctx.rotate(-.03);
  txt('捣蛋街头篮球',0,0,40,'#ffd23f',{stroke:INK,sw:9});
  ctx.restore();
  txt('左手钢琴方向 · 右手力度条节奏',L.cx,oy+124,15,'#7fdcff',{stroke:INK,sw:3.5});
  // 日漫特写徽章 + 小浣熊同框
  drawPortraitBox('happy',L.cx-60,oy+238,118,118,-10);
  ctx.save();ctx.translate(L.cx+82,oy+300);ctx.scale(1.25,1.25);drawRaccoon(0,0,'smirk',time,false,-1);ctx.restore();
  const bw=Math.min(308,LW-38),bx=L.cx-bw/2;
  const lbE=getLeaderboard('easy'),lbC=getLeaderboard('challenge');
  const myE=Math.max(0,...lbE.filter(r=>r.isPlayer).map(r=>r.score));
  const myC=Math.max(0,...lbC.filter(r=>r.isPlayer).map(r=>r.score));
  button(bx,oy+344,bw,62,'入门模式',`单指踩条 · 固定篮筐　我的最高 ${myE}分`,'#28c77b',()=>startTransition('入门热身!',()=>startGame('easy')),{dark:'#188d55'});
  button(bx,oy+418,bw,62,'挑战模式',`双手配合 · 捣蛋鬼来捣乱　我的最高 ${myC}分`,'#ff6b2b',()=>startTransition('街头决战!',()=>startGame('challenge')),{dark:'#c93c0e'});
  const half=(bw-12)/2;
  button(bx,oy+492,half,44,'🏆 街头榜单','','#3a4ab0',()=>{lbTab=mode;showLB=true;},{size:15,r:14,dark:'#25317d'});
  button(bx+half+12,oy+492,half,44,muted?'🔇 音效关':'🔊 音效开','','#4b4f78',()=>{muted=!muted;},{size:15,r:14,dark:'#313456'});
  const tips=['盯紧顶部力度条：指针进入金区点击「投篮」','左手按 左/中/右 对准篮筐再出手','投篮键带冷却环防连点，瞄准再点！','登上第 1 名触发隐藏火箭彩蛋！'];
  tips.forEach((s,i)=>txt(s,L.cx,oy+565+i*24,13,i===3?'#ffd23f':'rgba(255,255,255,.88)',{weight:'600',stroke:INK,sw:3}));
  if(showLB)drawLeaderboardModal();
}

// ================== 结算三大动效 ==================
function drawRocket(x,y,sc,flameOn,shakeOn){
  ctx.save();ctx.translate(x+(shakeOn?Math.sin(time*90)*3:0),y);ctx.scale(sc,sc);
  if(flameOn){
    const fh=95+Math.sin(time*45)*25;
    const fg=ctx.createLinearGradient(0,48,0,48+fh);
    fg.addColorStop(0,'#fff');fg.addColorStop(.3,'#ffd23f');fg.addColorStop(.7,'#ff5500');fg.addColorStop(1,'rgba(255,40,0,0)');
    ctx.fillStyle=fg;
    ctx.beginPath();ctx.moveTo(-22,48);ctx.quadraticCurveTo(0,48+fh*1.2,22,48);ctx.closePath();ctx.fill();
  }
  ctx.strokeStyle=INK;ctx.lineWidth=3;
  ctx.fillStyle='#ff3b5c';
  ctx.beginPath();ctx.moveTo(-28,15);ctx.lineTo(-50,48);ctx.lineTo(-22,42);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.moveTo(28,15);ctx.lineTo(50,48);ctx.lineTo(22,42);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.fillStyle='#c91c3a';ctx.fillRect(-18,40,36,10);
  rr(-30,-70,60,112,26);
  const bg=ctx.createLinearGradient(-30,0,30,0);
  bg.addColorStop(0,'#e8ecf5');bg.addColorStop(.5,'#ffffff');bg.addColorStop(1,'#c4cde0');
  ctx.fillStyle=bg;ctx.fill();ctx.stroke();
  ctx.fillStyle='#ff3b5c';
  ctx.beginPath();ctx.moveTo(-26,-48);ctx.quadraticCurveTo(0,-106,26,-48);ctx.closePath();ctx.fill();ctx.stroke();
  drawBall(0,18,15,0,true);
  circle(0,-20,22);ctx.fillStyle='#20284e';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#ffd23f';ctx.stroke();
  ctx.save();ctx.beginPath();circle(0,-20,19);ctx.clip();
  drawPlayerFront(0,32,.45,'happy',{shades:true,crown:true,cape:true,noBall:true});
  ctx.restore();
  ctx.restore();
}

function drawCrowd(){
  ctx.save();
  for(let i=0;i<14;i++){
    const cx=LW*(i+.5)/14,jump=Math.abs(Math.sin(time*9+i*1.1))*16;
    const cy=LH-18-jump;
    ctx.fillStyle=i%2?'#14122e':'#1d1a45';
    circle(cx,cy-18,11);ctx.fill();rr(cx-12,cy-8,24,30,8);ctx.fill();
    ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=5;ctx.lineCap='round';
    line(cx-8,cy-4,cx-18,cy-22-Math.sin(time*12+i)*6);
    line(cx+8,cy-4,cx+18,cy-22+Math.sin(time*12+i)*6);
  }
  ctx.restore();
}

const CHEER_MSGS=['666!!','起飞啦!!','MVP!!','宇宙第一!!','太强了!!','新街球王!!'];

function drawEndStage(){
  const out=endInfo.outcome;
  if(out==='fail'){
    ctx.fillStyle='rgba(20,35,70,.42)';ctx.fillRect(0,0,LW,LH);
    drawPlayerFront(L.cx-55,L.playerY-10,1.08,'cry');
    drawRaccoon(L.cx+74,L.playerY-15,'laugh',time,false,-1);
    bubble(L.cx+74,L.playerY-110,'嘿嘿，下次再战呀~','#385280');
  }else if(out==='win'){
    ctx.fillStyle='rgba(12,10,36,.35)';ctx.fillRect(0,0,LW,LH);
    for(let i=0;i<2;i++){
      ctx.save();ctx.translate(i?LW*.85:LW*.15,0);ctx.rotate((i?-.4:.4)+Math.sin(time*3+i)*.25);
      ctx.fillStyle=i?'rgba(56,232,255,.16)':'rgba(255,210,63,.16)';
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-90,LH);ctx.lineTo(90,LH);ctx.closePath();ctx.fill();ctx.restore();
    }
    drawPlayerFront(L.cx-48,L.playerY-10,1.12,'cheer',{trophy:true});
    drawRaccoon(L.cx+76,L.playerY-15,'angry',time,false,-1);
    bubble(L.cx+76,L.playerY-110,'可恶！下次守住！','#d63031');
  }else{
    const t=time,skyMix=clamp((t-1.4)/1.6);
    if(skyMix>0){
      ctx.fillStyle=`rgba(8,6,34,${.78*skyMix})`;ctx.fillRect(0,0,LW,LH);
      ctx.save();ctx.globalAlpha=skyMix;
      const mx=LW*.82,my=L.safeT+110;
      circle(mx,my,26);ctx.fillStyle='#ffe885';ctx.fill();
      circle(mx+9,my-6,22);ctx.fillStyle='#0c0a2a';ctx.fill();
      const ang=t*1.6;
      drawRocket(mx+Math.cos(ang)*44,my+Math.sin(ang)*22,.18,true,false);
      ctx.restore();
    }else{
      ctx.fillStyle='rgba(18,10,45,.42)';ctx.fillRect(0,0,LW,LH);
    }
    const ry=t<1.4?L.playerY-40:lerp(L.playerY-40,-240,ease(clamp((t-1.4)/2.1)));
    if(t<3.9)drawRocket(L.cx,ry,1.15,t>=1.25,t>=1.1&&t<2.4);
    if(t>=1.4&&t<4.2){
      const u=clamp((t-1.4)/2.4);
      ctx.save();ctx.translate(lerp(L.cx+65,LW+60,u),lerp(L.base,90,u));ctx.rotate(t*14);
      drawRaccoon(0,0,'dizzy',t,true,0);ctx.restore();
      if(t<2.6)bubble(clamp(lerp(L.cx+65,LW-60,u),60,LW-60),lerp(L.base-80,100,u),'哇啊啊啊~','#ff4d6d');
    }else if(t<1.4){
      drawRaccoon(L.cx+78,L.base,'dizzy',t,false,-1);
    }
    if(t<4.2)drawCrowd();
    if(t<.2||t<3.6){
      const ba=clamp(t/.25)*(t>3.0?clamp(1-(t-3.0)/.6):1);
      if(ba>0){
        ctx.save();ctx.globalAlpha=ba;
        rr(16,L.safeT+18,LW-32,46,14);ctx.fillStyle='#ff2e63';ctx.fill();ctx.strokeStyle='#ffd23f';ctx.lineWidth=3;ctx.stroke();
        txt('✨ 隐藏彩蛋！新·街球王诞生！✨',L.cx,L.safeT+41,17.5,'#ffd23f',{stroke:INK,sw:4});
        ctx.restore();
      }
      for(let i=0;i<6;i++){
        const dx=(LW+140-((t*150+i*110)%(LW+220)));
        const dy=L.safeT+90+(i%3)*55;
        txt(CHEER_MSGS[i],dx,dy,22,'#fff',{stroke:'#ff3b6b',sw:5});
      }
    }
  }
}

function drawEnd(){
  drawEndStage();
  drawParts();
  const delay=endInfo.outcome==='champ'?3.3:1.45;
  const showT=clamp((time-delay)/.45);
  if(showT<=0)return;
  const w=Math.min(336,LW-26),h=490,x=L.cx-w/2;
  const targetY=Math.max(L.safeT+16,(LH-h)/2);
  const y=lerp(LH+40,targetY,ease(showT));
  ctx.save();
  rr(x,y,w,h,24);ctx.fillStyle='rgba(24,26,68,.93)';ctx.fill();
  ctx.lineWidth=3.5;ctx.strokeStyle=endInfo.outcome==='fail'?'#6b82b8':'#ffd23f';ctx.stroke();
  const pKey=endInfo.outcome==='champ'?'fire':(endInfo.outcome==='win'?'happy':'cry');
  drawPortraitBox(pKey,L.cx,y+44,74,74,-8);
  const title=endInfo.outcome==='champ'?'👑 第 1 名 · 宇宙街球王!':(endInfo.outcome==='win'?`🎉 恭喜上榜 第 ${endInfo.rank} 名!`:'😭 差一点上榜，再来！');
  txt(title,L.cx,y+98,19,endInfo.outcome==='fail'?'#a8c4ff':'#ffd23f',{stroke:INK,sw:5});
  const thr=STARS[mode],nStar=thr.filter(v=>st.score>=v).length;
  for(let i=0;i<3;i++)star(L.cx+(i-1)*42,y+128,15,i<nStar);
  txt(String(st.score)+' 分',L.cx,y+166,38,'#fff',{stroke:INK,sw:6});
  const acc=st.shots?Math.round((st.perfect+st.good)/st.shots*100):0;
  txt(`完美 ${st.perfect}  ·  进球 ${st.good}  ·  命中率 ${acc}%  ·  最高连击 ${st.maxCombo}`,L.cx,y+196,12,'#cde6ff',{weight:'600'});
  const lb=getLeaderboard(mode);
  lb.forEach((r,i)=>{
    const ry=y+214+i*30;
    const isCur=r.isPlayer&&r.ts===endInfo.ts;
    rr(x+18,ry,w-36,26,7);
    ctx.fillStyle=isCur?'rgba(255,210,63,.26)':'rgba(255,255,255,.07)';ctx.fill();
    if(isCur){ctx.lineWidth=1.5;ctx.strokeStyle='#ffd23f';ctx.stroke();}
    txt(['🥇','🥈','🥉','4','5'][i],x+36,ry+13,13,'#fff');
    txt(r.name,x+56,ry+13,13,isCur?'#ffd23f':'#eef',{align:'left'});
    txt(r.score+' 分',x+w-28,ry+13,13,isCur?'#ffd23f':'#7fdcff',{align:'right'});
  });
  button(x+22,y+h-104,w-44,44,'再来一局','','#ff6b2b',()=>startTransition('冲榜时间!',()=>startGame(mode)),{size:18,r:14,dark:'#c93c0e'});
  button(x+22,y+h-52,w-44,40,'返回首页','','#3f4a96',()=>startTransition('回到街头',()=>{scene='menu';time=0;}),{size:16,r:14,dark:'#2a326e'});
  ctx.restore();
}

function draw(){
  uiBtns=[];
  const sx=shake?(Math.random()-.5)*shake:0,sy=shake?(Math.random()-.5)*shake:0;
  ctx.setTransform(DPR*S,0,0,DPR*S,sx*DPR*S,sy*DPR*S);
  drawCourt();
  if(scene==='menu'){drawParts();drawMenu();drawCurtain();return;}
  drawLaneMarkers();
  drawHoopBack(hoopX);
  if(scene!=='end')drawPrankster();
  balls.filter(b=>b.phase==='drop'||b.phase==='rim').forEach(b=>{ctx.globalAlpha=clamp(b.alpha);drawBall(b.x,b.y,b.r,b.rot,b.fire);ctx.globalAlpha=1;});
  drawHoopFront(hoopX);
  balls.filter(b=>b.phase==='phys').forEach(b=>{ctx.globalAlpha=clamp(b.alpha);drawBall(b.x,b.y,b.r,b.rot,b.fire);ctx.globalAlpha=1;});
  drawAim();
  if(scene!=='end'){
    let pose='idle';
    if(scene==='intro'&&player.enter<1)pose='walk';
    else if(player.cheerT>0)pose='cheer';
    else if(player.shotT>0)pose='shoot';
    else if(player.sadT>0)pose='sad';
    else if(scene==='intro'||scene==='play')pose='hold';
    const py=lerp(LH+80,L.playerY,ease(player.enter));
    drawPlayerBack(L.cx,py,mode==='easy'?1:facing,pose);
  }
  balls.filter(b=>b.phase==='fly').forEach(b=>drawBall(b.x,b.y,b.r,b.rot,b.fire));
  if(scene!=='end')drawParts();
  if(scene!=='end'){drawCutIn();drawControls();drawHUD();}
  if(feverT>0){ctx.fillStyle=`hsla(${(time*400)%360},90%,60%,${.2*feverT/1.8})`;ctx.fillRect(0,0,LW,LH);}
  drawPops();
  if(scene==='end')drawEnd();
  drawCurtain();
}
