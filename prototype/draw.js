'use strict';

// ================== 基础绘图原语 ==================
function rr(x,y,w,h,r){
  r=Math.min(r,w/2,h/2);
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);
  ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
}
function skewPanel(x,y,w,h,sk=-8){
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
  if(o.stroke){ctx.lineWidth=o.sw||Math.max(3,size/6.5);ctx.strokeStyle=o.stroke;ctx.lineJoin='round';ctx.strokeText(s,x,y);}
  ctx.fillStyle=color;ctx.fillText(s,x,y);
}
function star(x,y,r,fill){
  ctx.beginPath();
  for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.44:r;ctx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}
  ctx.closePath();ctx.fillStyle=fill?'#ffd23f':'rgba(255,255,255,.16)';ctx.fill();
  ctx.lineWidth=2.5;ctx.strokeStyle=fill?'#a86400':'rgba(255,255,255,.32)';ctx.stroke();
}
function drawBall(x,y,r,rot,fire=false){
  ctx.save();ctx.translate(x,y);
  if(fire){
    const fg=ctx.createRadialGradient(0,0,r*.3,0,0,r*1.9);
    fg.addColorStop(0,'rgba(255,220,80,.75)');fg.addColorStop(.5,'rgba(255,100,0,.4)');fg.addColorStop(1,'rgba(255,40,0,0)');
    ctx.fillStyle=fg;circle(0,0,r*1.9);ctx.fill();
  }
  ctx.rotate(rot);
  const g=ctx.createRadialGradient(-r*.35,-r*.35,r*.1,0,0,r);
  g.addColorStop(0,fire?'#ffe066':'#ffb85c');g.addColorStop(1,fire?'#ff5500':'#e25d15');
  ctx.fillStyle=g;circle(0,0,r);ctx.fill();
  ctx.strokeStyle='#4d2207';ctx.lineWidth=Math.max(1.2,r*.1);
  circle(0,0,r);ctx.stroke();
  line(-r,0,r,0);line(0,-r,0,r);
  ctx.beginPath();ctx.arc(-r*1.25,0,r*.85,-.75,.75);ctx.stroke();
  ctx.beginPath();ctx.arc(r*1.25,0,r*.85,Math.PI-.75,Math.PI+.75);ctx.stroke();
  ctx.restore();
}
function button(x,y,w,h,label,sub,color,act,o={}){
  const br=o.r||18;
  rr(x,y+5,w,h,br);ctx.fillStyle='rgba(0,0,0,.4)';ctx.fill();
  rr(x,y,w,h,br);
  const g=ctx.createLinearGradient(x,y,x,y+h);
  g.addColorStop(0,color);g.addColorStop(1,o.dark||color);
  ctx.fillStyle=g;ctx.fill();
  ctx.save();ctx.clip();
  ctx.fillStyle='rgba(255,255,255,.16)';ctx.fillRect(x,y,w,h*.42);
  ctx.restore();
  rr(x,y,w,h,br);ctx.lineWidth=3;ctx.strokeStyle=o.border||'rgba(255,255,255,.72)';ctx.stroke();
  txt(label,x+w/2,y+(sub?h*.36:h/2),o.size||21,'#fff',{stroke:'rgba(0,0,0,.4)',sw:4});
  if(sub)txt(sub,x+w/2,y+h*.72,12.5,'rgba(255,255,255,.94)',{weight:'600'});
  uiBtns.push({x,y,w,h,act});
}

// ================== 黄昏街头球场 ==================
const STARS_BG=Array.from({length:26},(_,i)=>({x:((i*73)%100)/100,y:((i*41)%100)/100,s:1+(i%3)*.7,p:i*1.3}));
const SKYLINE=[[.0,.26,.09,.48],[.08,.34,.08,.36],[.15,.22,.1,.54],[.24,.38,.09,.3],[.33,.28,.08,.44],[.59,.30,.09,.42],[.67,.20,.1,.58],[.76,.35,.08,.34],[.83,.25,.1,.5],[.92,.32,.09,.4]];

function drawCourt(){
  const wy=L.wallY,skyH=wy-38;
  // 晚霞天空
  let g=ctx.createLinearGradient(0,0,0,skyH);
  g.addColorStop(0,'#17153b');g.addColorStop(.48,'#4b2b6e');g.addColorStop(.82,'#c85258');g.addColorStop(1,'#f4974b');
  ctx.fillStyle=g;ctx.fillRect(0,0,LW,skyH);
  // 闪烁星点
  for(const s of STARS_BG){
    const a=.25+.55*Math.abs(Math.sin(time*1.6+s.p));
    ctx.fillStyle=`rgba(255,248,220,${a})`;circle(s.x*LW,s.y*skyH*.65,s.s);ctx.fill();
  }
  // 太阳落日余晖
  const sun=ctx.createRadialGradient(L.cx,skyH*.85,8,L.cx,skyH*.85,LW*.45);
  sun.addColorStop(0,'rgba(255,215,110,.36)');sun.addColorStop(1,'rgba(255,140,60,0)');
  ctx.fillStyle=sun;ctx.fillRect(0,0,LW,skyH);
  // 城市天际线剪影
  for(const b of SKYLINE){
    const bx=b[0]*LW,bw=b[2]*LW,bh=b[3]*skyH*.65,by=skyH-bh;
    ctx.fillStyle='#1d183c';ctx.fillRect(bx,by,bw+1,bh);
    ctx.fillStyle='rgba(255,215,120,.32)';
    for(let wy2=by+8;wy2<skyH-12;wy2+=11)for(let wx=bx+5;wx<bx+bw-6;wx+=9)
      if(((wx+wy2)|0)%3!==0)ctx.fillRect(wx,wy2,4,5);
  }
  // 球场探照灯柱
  for(const sx of [LW*.12,LW*.88]){
    ctx.fillStyle='#24214a';ctx.fillRect(sx-3,skyH-95,6,95);
    ctx.fillStyle='#3d3a6d';ctx.fillRect(sx-12,skyH-98,24,7);
    const lg=ctx.createRadialGradient(sx,skyH-92,0,sx,skyH-92,LW*.55);
    lg.addColorStop(0,`rgba(255,235,170,${.18+.16*beatPulse})`);lg.addColorStop(1,'rgba(255,235,170,0)');
    ctx.fillStyle=lg;ctx.fillRect(0,0,LW,wy);
  }
  // 铁丝网围栏
  const fy=skyH-24;
  ctx.strokeStyle='rgba(200,220,255,.18)';ctx.lineWidth=1.2;
  for(let x=-40;x<LW+40;x+=16){
    line(x,fy,x+28,wy);line(x+28,fy,x,wy);
  }
  ctx.fillStyle='#383b5c';ctx.fillRect(0,fy,LW,3);
  // 涂鸦矮墙
  const wg=ctx.createLinearGradient(0,wy-38,0,wy);
  wg.addColorStop(0,'#453463');wg.addColorStop(1,'#2c2448');
  ctx.fillStyle=wg;ctx.fillRect(0,wy-38,LW,38);
  ctx.fillStyle='#ff7b3b';ctx.fillRect(0,wy-40,LW,3);
  // 涂鸦字样
  ctx.save();ctx.translate(L.cx,wy-19);ctx.rotate(-.025);
  txt('STREET HOOP · 捣蛋街球',0,0,20,'rgba(255,220,85,.38)',{stroke:'rgba(255,60,150,.28)',sw:5});
  ctx.restore();
  // 左右街头音箱（随节拍跳动）
  for(const dir of [-1,1]){
    const bx=dir<0?28:LW-28,by=wy-6,sc=1+beatPulse*.08;
    ctx.save();ctx.translate(bx,by);ctx.scale(sc,sc);
    rr(-16,-34,32,34,5);ctx.fillStyle='#1f2238';ctx.fill();ctx.strokeStyle='#5c6396';ctx.lineWidth=2;ctx.stroke();
    circle(0,-22,7);ctx.fillStyle='#33395e';ctx.fill();circle(0,-22,3);ctx.fillStyle='#ff8a00';ctx.fill();
    circle(0,-9,5);ctx.fillStyle='#33395e';ctx.fill();
    ctx.restore();
  }
  // 撞色街头球场地面（深青蓝 + 暖橙油漆区）
  g=ctx.createLinearGradient(0,wy,0,LH);
  g.addColorStop(0,'#185168');g.addColorStop(.55,'#1d637d');g.addColorStop(1,'#144254');
  ctx.fillStyle=g;ctx.fillRect(0,wy,LW,LH-wy);
  ctx.fillStyle='rgba(0,0,0,.28)';ctx.fillRect(0,wy,LW,6);
  // 地面透视接缝
  ctx.strokeStyle='rgba(255,255,255,.06)';ctx.lineWidth=1;
  for(let i=1;i<14;i++){const y=wy+(LH-wy)*Math.pow(i/14,1.55);line(0,y,LW,y);}
  // 球场线与暖橙三秒区
  const bl=L.base+10,ft=bl+(L.playerY-bl)*.46;
  ctx.strokeStyle='rgba(255,255,255,.88)';ctx.lineWidth=3.5;
  line(0,bl,LW,bl);
  ctx.beginPath();ctx.moveTo(L.cx-64,bl);ctx.lineTo(L.cx+64,bl);ctx.lineTo(L.cx+84,ft);ctx.lineTo(L.cx-84,ft);ctx.closePath();
  const pg=ctx.createLinearGradient(0,bl,0,ft);
  pg.addColorStop(0,'#e85d22');pg.addColorStop(1,'#f28430');
  ctx.fillStyle=pg;ctx.fill();ctx.stroke();
  ctx.beginPath();ctx.ellipse(L.cx,ft,84,22,0,0,Math.PI);ctx.stroke();
  ctx.beginPath();ctx.ellipse(L.cx,bl,Math.min(LW*.46,190),L.playerY-bl,0,0,Math.PI);ctx.stroke();
}

function drawLaneMarkers(){
  if(mode!=='challenge')return;
  for(let i=0;i<3;i++){
    const x=L.lanes[i],y=L.base+4;
    if(prank.state==='tele'&&i===prank.target){
      const a=.4+.35*Math.sin(time*24);
      ctx.fillStyle=`rgba(255,55,75,${a})`;ell(x,y,38,11);ctx.fill();
      ctx.strokeStyle='#ffd23f';ctx.lineWidth=2.5;ell(x,y,38,11);ctx.stroke();
    }
    ctx.setLineDash([6,5]);ctx.strokeStyle='rgba(255,255,255,.4)';ctx.lineWidth=2;ell(x,y,32,8);ctx.stroke();ctx.setLineDash([]);
  }
}

function drawHoopBack(x){
  const by=L.hoopY,base=L.base;
  ctx.fillStyle='rgba(0,0,0,.3)';ell(x,base+4,36,8);ctx.fill();
  ctx.fillStyle='#5c6784';ctx.fillRect(x-5,by+20,10,base-by-22);
  ctx.fillStyle='#2a3047';rr(x-28,base-13,56,15,5);ctx.fill();
  ctx.fillStyle='#191c2b';circle(x-20,base+2,5.5);ctx.fill();circle(x+20,base+2,5.5);ctx.fill();
  // 街头亚克力发光篮板
  rr(x-44,by-32,88,56,7);
  ctx.fillStyle='rgba(220,248,255,.88)';ctx.fill();
  ctx.lineWidth=3.5;ctx.strokeStyle='#38e8ff';ctx.stroke();
  ctx.strokeStyle='#ff5a1f';ctx.lineWidth=3;ctx.strokeRect(x-16,by-7,32,23);
  ctx.strokeStyle='#d64015';ctx.lineWidth=4.5;
  ctx.beginPath();ctx.ellipse(x,L.rimY,23,6.5,0,Math.PI,Math.PI*2);ctx.stroke();
}

function drawHoopFront(x){
  const ry=L.rimY,st2=netT*11,sw=Math.sin(time*30)*netT*3.5;
  ctx.strokeStyle='rgba(235,248,255,.92)';ctx.lineWidth=1.8;
  for(let i=0;i<7;i++){const a=-1+i*(2/6);line(x+a*22,ry+2,x+a*12+sw,ry+25+st2);}
  for(const k of [.34,.68]){
    ctx.beginPath();ctx.ellipse(x+sw*k,ry+2+(23+st2)*k,lerp(22,12,k),3.2,0,0,Math.PI);ctx.stroke();
  }
  ctx.strokeStyle='#ff5a1f';ctx.lineWidth=4.5;
  ctx.beginPath();ctx.ellipse(x,ry,23,6.5,0,0,Math.PI);ctx.stroke();
}

// ================== 角色绘制 ==================
function drawRaccoon(x,y,mood,t,run,look){
  ctx.save();ctx.translate(x,y+(run?-Math.abs(Math.sin(t*18))*5:Math.sin(t*3)*1.2));
  const angry=mood==='angry',dizzy=mood==='dizzy';
  if(angry)ctx.translate(Math.sin(t*60)*1.8,0);
  ctx.fillStyle='rgba(0,0,0,.25)';ell(0,0,20,5);ctx.fill();
  ctx.save();ctx.translate(13,-16);ctx.rotate(-.6+Math.sin(t*4)*.18);
  for(let i=0;i<4;i++){ctx.fillStyle=i%2?'#2d2d36':'#a6abb5';ell(8+i*7,0,6,7-i*.5);ctx.fill();}
  ctx.restore();
  ctx.fillStyle='#2d2d36';ell(-8,-2,6,4);ctx.fill();ell(8,-2,6,4);ctx.fill();
  ctx.fillStyle=angry?'#b28f8f':'#8f95a0';ell(0,-20,17,19);ctx.fill();
  ctx.fillStyle='#e6e0d2';ell(0,-17,10,12);ctx.fill();
  ctx.strokeStyle='#2d2d36';ctx.lineWidth=5;ctx.lineCap='round';
  if(run||dizzy){line(-12,-28,-24,-34);line(12,-28,22,-34);}
  else if(mood==='laugh'){line(-14,-26,-8,-14);line(14,-26,8,-14);}
  else if(angry){line(-14,-28,-24,-40);line(14,-28,24,-40);}
  else{line(-15,-26,-20,-12);line(15,-26,20,-12);}
  const hc=angry?'#c99b9b':'#a6abb5';
  ctx.fillStyle=hc;circle(-15,-66,7);ctx.fill();circle(15,-66,7);ctx.fill();
  ctx.fillStyle='#2d2d36';circle(-15,-66,3.5);ctx.fill();circle(15,-66,3.5);ctx.fill();
  ctx.fillStyle=hc;circle(0,-50,21);ctx.fill();
  ctx.fillStyle='#eee';ell(0,-43,14,10);ctx.fill();
  ctx.fillStyle='#2d2d36';ell(-8,-53,9,6.5,-.3);ctx.fill();ell(8,-53,9,6.5,.3);ctx.fill();
  if(mood==='laugh'){
    ctx.strokeStyle='#fff';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(-8,-52,3.5,Math.PI,0);ctx.stroke();ctx.beginPath();ctx.arc(8,-52,3.5,Math.PI,0);ctx.stroke();
  }else if(dizzy){
    ctx.strokeStyle='#fff';ctx.lineWidth=2;
    line(-11,-56,-5,-50);line(-5,-56,-11,-50);line(5,-56,11,-50);line(11,-56,5,-50);
  }else{
    ctx.fillStyle='#fff';circle(-8,-53,4);ctx.fill();circle(8,-53,4);ctx.fill();
    ctx.fillStyle='#111';circle(-8+look*1.8,-53,2.2);ctx.fill();circle(8+look*1.8,-53,2.2);ctx.fill();
    if(mood==='sneaky'){ctx.fillStyle='#2d2d36';ctx.fillRect(-13,-58,10,3.5);ctx.fillRect(3,-58,10,3.5);}
  }
  if(angry){
    ctx.strokeStyle='#111';ctx.lineWidth=2.5;line(-13,-62,-4,-58);line(13,-62,4,-58);
    // 气鼓鼓头顶冒烟
    for(let i=0;i<2;i++){const sy=-76-((t*28+i*14)%24);ctx.fillStyle=`rgba(255,255,255,${.7-((t*2+i)%1)*.6})`;circle((i-.5)*14,sy,5);ctx.fill();}
  }
  ctx.fillStyle='#222';circle(0,-44,3);ctx.fill();
  ctx.strokeStyle='#222';ctx.lineWidth=2;
  if(mood==='laugh'){ctx.fillStyle='#c33';ctx.beginPath();ctx.arc(0,-39,6,0,Math.PI);ctx.closePath();ctx.fill();}
  else if(dizzy){ctx.beginPath();circle(0,-38,4);ctx.stroke();}
  else if(angry){ctx.beginPath();ctx.arc(0,-34,5,Math.PI*1.15,Math.PI*1.85);ctx.stroke();}
  else{ctx.beginPath();ctx.moveTo(-5,-39);ctx.quadraticCurveTo(1,-35,7,-41);ctx.stroke();}
  ctx.restore();
}

function bubble(x,y,text,color){
  ctx.font='bold 15px "PingFang SC",sans-serif';
  const w=ctx.measureText(text).width+24,h=32;
  const bx=clamp(x,w/2+8,LW-w/2-8);
  rr(bx-w/2,y-h/2,w,h,12);ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=2.5;ctx.stroke();
  ctx.beginPath();ctx.moveTo(clamp(x,bx-w/2+10,bx+w/2-10)-6,y+h/2-1);ctx.lineTo(clamp(x,bx-w/2+10,bx+w/2-10),y+h/2+9);ctx.lineTo(clamp(x,bx-w/2+10,bx+w/2-10)+6,y+h/2-1);ctx.closePath();ctx.fillStyle='#fff';ctx.fill();
  txt(text,bx,y,15,color);
}

function drawPrankster(){
  const py=L.base+2;
  const px=mode==='easy'?L.cx-L.laneGap*.95:hoopX+52;
  const tele=prank.state==='tele';
  const look=tele?Math.sign(prank.target-hoopLane):0;
  drawRaccoon(px,py,tele?'sneaky':prank.mood,time,prank.state==='move',look);
  if(tele)bubble(px,py-92,prank.target<hoopLane?'◀ 嘿嘿要搬走啦~':'嘿嘿要搬走啦~ ▶','#e03131');
  else if(prank.sayT>0)bubble(px,py-92,prank.say,'#333');
}

function drawPlayerBack(x,y,face,pose){
  const skin='#f0c095';
  let jy=0;
  if(pose==='cheer')jy=-Math.sin((1-player.cheerT/.6)*Math.PI)*24;
  if(pose==='walk')jy=-Math.abs(Math.sin(time*12))*5;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='rgba(0,0,0,.28)';ell(0,0,30,8);ctx.fill();
  if(st.fire&&scene!=='menu'){
    const g=ctx.createRadialGradient(0,-70,10,0,-70,95);
    g.addColorStop(0,`rgba(255,140,0,${.48+.15*Math.sin(time*20)})`);g.addColorStop(1,'rgba(255,80,0,0)');
    ctx.fillStyle=g;circle(0,-70,95);ctx.fill();
  }
  ctx.translate(0,jy);ctx.rotate((face-1)*.13);
  for(const s of [-1,1]){
    const lift=pose==='walk'&&Math.sin(time*12)*s>0?-4:0;
    ctx.fillStyle='#2bd157';rr(s*12-10,-12+lift,20,12,6);ctx.fill();
    ctx.fillStyle='#fff';ctx.fillRect(s*12-9,-3+lift,18,3);
  }
  ctx.fillStyle='#1d2748';rr(-18,-42,36,32,8);ctx.fill();
  ctx.strokeStyle='#141b33';ctx.lineWidth=2;line(0,-30,0,-11);
  ctx.fillStyle='#fff';ctx.fillRect(-14,-37,6,4);
  ctx.fillStyle='#f6f5ef';rr(-23,-76,46,40,12);ctx.fill();ctx.strokeStyle='#d8d6cc';ctx.lineWidth=2;ctx.stroke();
  ctx.lineCap='round';ctx.strokeStyle=skin;ctx.lineWidth=9;
  const up=pose==='hold'||pose==='shoot'||pose==='cheer';
  if(up){
    const hy=pose==='shoot'?-152:pose==='cheer'?-144:-132,hx=pose==='shoot'?6:pose==='cheer'?24:13;
    line(-18,-70,-hx,hy);line(18,-70,hx,hy);
  }else if(pose==='sad'){line(-20,-70,-22,-40);line(20,-70,22,-40);}
  else if(pose==='walk'){const sw=Math.sin(time*12)*8;line(-21,-70,-25,-44+sw);line(21,-70,25,-44-sw);}
  else{line(-21,-70,-27,-44);line(21,-70,27,-44);}
  ctx.fillStyle='#f6f5ef';circle(-20,-70,8);ctx.fill();circle(20,-70,8);ctx.fill();
  if(pose==='hold')drawBall(0,-142,15,0,st.fire);
  ctx.fillStyle=skin;circle(0,-104,30);ctx.fill();
  circle(-29,-102,6);ctx.fill();circle(29,-102,6);ctx.fill();
  ctx.fillStyle='#1b1b22';ctx.beginPath();
  ctx.moveTo(-31,-98);ctx.quadraticCurveTo(-35,-130,-12,-138);
  ctx.lineTo(-9,-147);ctx.lineTo(-2,-139);ctx.lineTo(4,-149);ctx.lineTo(9,-138);ctx.lineTo(19,-143);ctx.lineTo(18,-134);
  ctx.quadraticCurveTo(35,-128,31,-98);ctx.quadraticCurveTo(0,-82,-31,-98);ctx.fill();
  if(pose==='sad')txt('💧',26,-128,16,'#fff');
  ctx.restore();
}

function drawPlayerFront(x,y,sc,mood='happy',o={}){
  const skin='#f0c095';
  ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);
  ctx.fillStyle='rgba(0,0,0,.28)';ell(0,0,30,8);ctx.fill();
  if(mood==='cry')ctx.translate(Math.sin(time*28)*1.6,0);
  const jy=mood==='cheer'?-Math.abs(Math.sin(time*7))*16:0;
  ctx.translate(0,jy);
  // 披风（第1名彩蛋）
  if(o.cape){
    ctx.fillStyle='#e0243c';ctx.beginPath();
    ctx.moveTo(-18,-72);ctx.quadraticCurveTo(-42,-36,-38+Math.sin(time*10)*6,-8);
    ctx.lineTo(38+Math.sin(time*10)*6,-8);ctx.quadraticCurveTo(42,-36,18,-72);ctx.closePath();ctx.fill();
  }
  // 亮绿球鞋
  for(const s of [-1,1]){
    ctx.fillStyle='#2bd157';rr(s*12-10,-12,20,12,6);ctx.fill();
    ctx.fillStyle='#fff';ctx.fillRect(s*12-9,-3,18,3);
    if(mood==='cheer'){circle(s*12,-6,4+Math.sin(time*12+s)*1.5);ctx.fillStyle='rgba(255,255,150,.6)';ctx.fill();}
  }
  // 深蓝运动裤 + 白标
  ctx.fillStyle='#1d2748';rr(-18,-42,36,32,8);ctx.fill();
  ctx.fillStyle='#fff';ctx.fillRect(8,-37,6,4);
  // 白T恤 + 小绿标
  ctx.fillStyle='#f6f5ef';rr(-23,-76,46,40,12);ctx.fill();ctx.strokeStyle='#d8d6cc';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#38c95a';ctx.fillRect(-7,-64,14,4);
  // 手臂
  ctx.lineCap='round';ctx.strokeStyle=skin;ctx.lineWidth=9;
  if(mood==='cheer'){
    line(-20,-70,-34,-116+Math.sin(time*9)*5);line(20,-70,34,-116-Math.sin(time*9)*5);
  }else if(mood==='cry'){
    line(-20,-70,-16,-94);line(20,-70,16,-94);
  }else{
    line(-21,-70,-27,-44);line(21,-70,30,-50);
  }
  ctx.fillStyle='#f6f5ef';circle(-20,-70,8);ctx.fill();circle(20,-70,8);ctx.fill();
  if(mood==='happy'&&!o.noBall)drawBall(34,-44,14,.4);
  // 奖杯（胜利第2-5名）
  if(o.trophy){
    ctx.save();ctx.translate(36,-122-Math.sin(time*9)*3);
    ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.moveTo(-10,-12);ctx.lineTo(10,-12);ctx.lineTo(6,2);ctx.lineTo(-6,2);ctx.closePath();ctx.fill();
    ctx.fillRect(-3,2,6,8);ctx.fillRect(-8,10,16,4);
    ctx.strokeStyle='#a86400';ctx.lineWidth=2;ctx.strokeRect(-10,-12,20,14);
    ctx.restore();
  }
  // 头部
  ctx.fillStyle=skin;circle(0,-104,30);ctx.fill();circle(-29,-102,6);ctx.fill();circle(29,-102,6);ctx.fill();
  // 刺猬短黑发
  ctx.fillStyle='#1b1b22';ctx.beginPath();
  ctx.moveTo(-31,-100);ctx.quadraticCurveTo(-35,-132,-10,-139);
  ctx.lineTo(-7,-148);ctx.lineTo(0,-140);ctx.lineTo(6,-150);ctx.lineTo(10,-139);ctx.lineTo(20,-144);ctx.lineTo(19,-135);
  ctx.quadraticCurveTo(35,-130,31,-100);
  ctx.lineTo(25,-112);ctx.lineTo(17,-105);ctx.lineTo(9,-115);ctx.lineTo(1,-107);ctx.lineTo(-8,-116);ctx.lineTo(-16,-106);ctx.lineTo(-24,-113);ctx.closePath();ctx.fill();
  // 五官
  if(o.shades){
    // 酷炫墨镜
    ctx.fillStyle='#111';rr(-23,-104,20,13,3);ctx.fill();rr(3,-104,20,13,3);ctx.fill();
    ctx.fillRect(-4,-100,8,3);
    ctx.fillStyle='rgba(255,255,255,.6)';ctx.fillRect(-19,-101,7,2.5);ctx.fillRect(7,-101,7,2.5);
  }else if(mood==='cry'){
    // 委屈眯眼 + 瀑布泪流
    ctx.strokeStyle='#1b1b22';ctx.lineWidth=3;
    line(-16,-98,-8,-94);line(-16,-91,-8,-94);
    line(16,-98,8,-94);line(16,-91,8,-94);
    ctx.fillStyle='#59c8ff';
    for(const s of [-1,1]){
      ctx.beginPath();ctx.moveTo(s*11,-92);ctx.quadraticCurveTo(s*24,-70,s*20,-10);
      ctx.lineTo(s*12,-10);ctx.quadraticCurveTo(s*14,-66,s*9,-92);ctx.closePath();ctx.fill();
      // 脚边水花
      const sp=(time*3)%1;
      ell(s*17,-6,8+sp*12,3,0);ctx.fillStyle=`rgba(110,215,255,${1-sp})`;ctx.fill();
      ctx.fillStyle='#59c8ff';
    }
  }else{
    ctx.fillStyle='#1b1b22';ell(-11,-96,4,5.5);ctx.fill();ell(11,-96,4,5.5);ctx.fill();
    ctx.fillStyle='#fff';circle(-10,-98,1.5);ctx.fill();circle(12,-98,1.5);ctx.fill();
  }
  // 腮红与嘴巴
  if(mood!=='cry'){
    ctx.fillStyle='rgba(255,120,120,.45)';ell(-19,-86,5,3);ctx.fill();ell(19,-86,5,3);ctx.fill();
    ctx.fillStyle='#8a3b2a';ctx.beginPath();ctx.arc(0,-87,8,.1,Math.PI-.1);ctx.closePath();ctx.fill();
    ctx.fillStyle='#fff';ctx.fillRect(-5,-87,10,2.5);
  }else{
    ctx.strokeStyle='#8a3b2a';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(0,-79,7,Math.PI*1.15,Math.PI*1.85);ctx.stroke();
  }
  // 金王冠
  if(o.crown){
    ctx.save();ctx.translate(0,-148);
    ctx.fillStyle='#ffd23f';ctx.strokeStyle='#a86400';ctx.lineWidth=2.5;
    ctx.beginPath();ctx.moveTo(-16,6);ctx.lineTo(-19,-10);ctx.lineTo(-7,-2);ctx.lineTo(0,-16);ctx.lineTo(7,-2);ctx.lineTo(19,-10);ctx.lineTo(16,6);ctx.closePath();
    ctx.fill();ctx.stroke();
    circle(0,-17,3);ctx.fillStyle='#ff3b6b';ctx.fill();
    ctx.restore();
  }
  // 头顶乌云下雨（哭泣时）
  if(mood==='cry'){
    ctx.save();ctx.translate(0,-174+Math.sin(time*3)*3);
    ctx.fillStyle='#5c6b8a';circle(-16,0,12);ctx.fill();circle(16,0,12);ctx.fill();circle(0,-7,16);ctx.fill();
    ctx.fillStyle='#7cd6ff';
    for(let i=0;i<5;i++){
      const ry=((time*70+i*11)%26);
      ctx.fillRect(-16+i*8,10+ry,2.5,6);
    }
    ctx.restore();
  }
  ctx.restore();
}

// ================== 瞄准、水平力度条、街头按键 ==================
function drawAim(){
  if(mode!=='challenge'||scene!=='play')return;
  const ok=isDirMatch();
  ctx.setLineDash([7,8]);ctx.lineDashOffset=-time*45;
  ctx.strokeStyle=ok?'rgba(105,255,140,.65)':'rgba(255,95,110,.5)';ctx.lineWidth=3.5;
  const sx=L.cx+(facing-1)*8,sy=L.playerY-150,tx=L.lanes[facing],ty=L.rimY+8;
  ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo((sx+tx)/2,ty-65,tx,ty);ctx.stroke();
  ctx.setLineDash([]);
}

function drawMeter(){
  const m=L.meter,gh=goodHalf(),ph=perfHalf();
  const inPerf=Math.abs(meter.pos-meter.target)<=ph;
  const inGood=Math.abs(meter.pos-meter.target)<=gh;
  // 外框槽（进入完美区时金色高亮发光）
  ctx.save();
  if(inPerf&&scene==='play'){ctx.shadowColor='#ffe600';ctx.shadowBlur=16;}
  rr(m.x-4,m.y-4,m.w+8,m.h+8,16);
  ctx.fillStyle='rgba(10,12,32,.9)';ctx.fill();
  ctx.lineWidth=inPerf?3:2.5;ctx.strokeStyle=inPerf?'#ffe600':'rgba(255,255,255,.5)';ctx.stroke();
  ctx.restore();
  // 内槽底 + 暗红微提示外侧区
  rr(m.x,m.y,m.w,m.h,12);
  ctx.fillStyle='#0f1229';ctx.fill();
  ctx.save();ctx.clip();
  ctx.fillStyle='rgba(255,70,95,.16)';ctx.fillRect(m.x,m.y,m.w,m.h);
  // 进球发光区（高饱和亮青蓝 + 清晰白边刻度）
  const gx=m.x+(meter.target-gh)*m.w,gw=gh*2*m.w;
  ctx.fillStyle='rgba(0,229,255,.88)';ctx.fillRect(gx,m.y,gw,m.h);
  ctx.fillStyle='rgba(255,255,255,.22)';ctx.fillRect(gx,m.y,gw,m.h*.32);
  ctx.fillStyle='rgba(255,255,255,.75)';ctx.fillRect(gx,m.y,2,m.h);ctx.fillRect(gx+gw-2,m.y,2,m.h);
  // 完美核心发光区（耀眼亮金 + 白色高光 + 清晰白边）
  const px=m.x+(meter.target-ph)*m.w,pw=ph*2*m.w;
  ctx.fillStyle='#ffe600';ctx.fillRect(px,m.y,pw,m.h);
  ctx.fillStyle='rgba(255,255,255,.45)';ctx.fillRect(px,m.y,pw,m.h*.35);
  ctx.fillStyle='#fff';ctx.fillRect(px,m.y,2,m.h);ctx.fillRect(px+pw-2,m.y,2,m.h);
  // 中心靶心亮白竖标
  const tx=m.x+meter.target*m.w;
  ctx.fillStyle='rgba(255,255,255,.95)';ctx.fillRect(tx-1.5,m.y,3,m.h);
  ctx.restore();
  // 命中闪光印记
  if(meter.flashT>0){
    const fx=m.x+meter.flashPos*m.w,a=clamp(meter.flashT/.28);
    const fc=meter.flashType==='perfect'?'#ffe600':(meter.flashType==='good'?'#00e5ff':'#ff4d6d');
    ctx.fillStyle=fc;ctx.globalAlpha=a;rr(fx-5,m.y-6,10,m.h+12,5);ctx.fill();ctx.globalAlpha=1;
  }
  // 高辨识度扫动指针（加粗 11px + 上下突出三角）
  const ptrX=m.x+meter.pos*m.w;
  const pc=inPerf?'#ffe600':(inGood?'#00e5ff':'#ffffff');
  ctx.save();
  ctx.shadowColor=pc;ctx.shadowBlur=inGood?16:8;
  rr(ptrX-5.5,m.y-5,11,m.h+10,5);ctx.fillStyle='#ffffff';ctx.fill();
  ctx.lineWidth=2.5;ctx.strokeStyle='#101230';ctx.stroke();
  rr(ptrX-3,m.y-2,6,m.h+4,3);ctx.fillStyle=pc;ctx.fill();
  ctx.fillStyle=pc;
  ctx.beginPath();ctx.moveTo(ptrX-6,m.y-9);ctx.lineTo(ptrX+6,m.y-9);ctx.lineTo(ptrX,m.y-3);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(ptrX-6,m.y+m.h+9);ctx.lineTo(ptrX+6,m.y+m.h+9);ctx.lineTo(ptrX,m.y+m.h+3);ctx.closePath();ctx.fill();
  ctx.restore();
  // 中心小星点视觉引导
  txt('★',tx,m.y+m.h/2,12,'rgba(160,70,0,.75)');
}

function drawControls(){
  if(mode==='challenge'){
    const notes=['♪ 左','♫ 中','♪ 右'];
    L.keys.forEach((k,i)=>{
      const sel=facing===i,oy=sel?3:0;
      rr(k.x,k.y+6,k.w,k.h,13);ctx.fillStyle='rgba(0,0,0,.45)';ctx.fill();
      rr(k.x,k.y+oy,k.w,k.h,13);
      ctx.fillStyle=sel?'#ffd23f':'#f7f3ea';ctx.fill();
      ctx.fillStyle='rgba(255,255,255,.45)';ctx.fillRect(k.x+6,k.y+oy+4,k.w-12,8);
      rr(k.x,k.y+oy,k.w,k.h,13);
      ctx.lineWidth=3;ctx.strokeStyle=sel?'#b86e00':'#b8b0a0';ctx.stroke();
      txt(['◀','▲','▶'][i],k.x+k.w/2,k.y+oy+k.h*.38,24,sel?'#4f2d00':'#444');
      txt(notes[i],k.x+k.w/2,k.y+oy+k.h*.74,15,sel?'#5a3400':'#666');
    });
  }else{
    txt('单指点击屏幕任意空处也可投篮',16,L.shoot.y,13,'rgba(255,255,255,.82)',{align:'left',stroke:'rgba(0,0,0,.45)',sw:3});
  }
  drawMeter();
  // 大号立体篮球街机投篮按钮
  const s=L.shoot,press=meter.cool>.16?3:0;
  const inGood=Math.abs(meter.pos-meter.target)<=goodHalf();
  circle(s.x,s.y+5,s.r);ctx.fillStyle='rgba(0,0,0,.45)';ctx.fill();
  if(inGood&&scene==='play'){
    circle(s.x,s.y+press,s.r+7+Math.sin(time*18)*2);
    ctx.fillStyle='rgba(255,210,63,.32)';ctx.fill();
  }
  drawBall(s.x,s.y+press,s.r,.15,st.fire);
  circle(s.x,s.y+press,s.r);ctx.lineWidth=3.5;ctx.strokeStyle='#fff';ctx.stroke();
  txt('投篮',s.x,s.y+press,19,'#fff',{stroke:'rgba(70,20,0,.85)',sw:5});
}

function drawHUD(){
  const t=L.hudTop;
  // 斜切街头计分牌
  skewPanel(14,t,134,54,-8);
  ctx.fillStyle='rgba(14,17,46,.78)';ctx.fill();
  ctx.lineWidth=2.5;ctx.strokeStyle='#38e8ff';ctx.stroke();
  txt('SCORE',28,t+15,11,'#5ff2ff',{align:'left',weight:'800'});
  txt(String(st.score),28,t+38,26,'#fff',{align:'left'});
  // 实时榜单差距提示
  const lb=getLeaderboard(mode),top1=lb[0].score,top5=lb[4].score;
  let hint=st.score>top1?'👑 已登顶第1名！':(st.score>=top5?`距第1名差 ${top1-st.score+1} 分`:`再拿 ${top5-st.score} 分上榜!`);
  txt(hint,14,t+68,12,st.score>top1?'#ffd23f':'#d8f5ff',{align:'left',stroke:'rgba(0,0,0,.6)',sw:3});
  // 中央 LED 倒计时圆环
  const remain=scene==='intro'?DURATION:Math.max(0,DURATION-playTime);
  const cx=L.cx,cy=t+30;
  circle(cx,cy,30);ctx.fillStyle='rgba(14,17,46,.8)';ctx.fill();
  ctx.beginPath();ctx.arc(cx,cy,30,-Math.PI/2,-Math.PI/2+Math.PI*2*(remain/DURATION));
  ctx.lineWidth=5.5;ctx.strokeStyle=remain<=10?'#ff4d6d':'#52ff88';ctx.stroke();
  const pulse=remain<=10&&scene==='play'?1+.12*Math.max(0,Math.sin(time*Math.PI*2)):1;
  ctx.save();ctx.translate(cx,cy);ctx.scale(pulse,pulse);
  txt(String(Math.ceil(remain)),0,0,25,remain<=10?'#ff6b81':'#fff');ctx.restore();
  // 右侧 COMBO 与着火
  skewPanel(LW-136,t,122,42,-8);
  ctx.fillStyle='rgba(14,17,46,.65)';ctx.fill();
  txt(mode==='easy'?'入门 · 单指':'挑战 · 双手',LW-75,t+21,13,'#ffd23f');
  if(st.combo>=2){
    const sc=1+Math.min(.45,st.combo*.03);
    txt('COMBO',LW-16,t+62,12,'#ffe9a8',{align:'right'});
    txt('×'+st.combo,LW-16,t+88,26*sc,st.combo>=10?'#ff4fd8':'#ffd23f',{align:'right',stroke:'#2a1400'});
  }
  if(st.fire)txt('🔥 着火 ×2',LW-16,t+120,16,'#ff8a00',{align:'right',stroke:'#000',sw:4});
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
    g.addColorStop(0,side<0?'#470614':'#9a142d');
    g.addColorStop(.5,'#7c0e23');
    g.addColorStop(1,side<0?'#9a142d':'#470614');
    ctx.fillStyle=g;ctx.fillRect(x,0,hw+2,LH);
    // 幕布竖褶皱
    ctx.fillStyle='rgba(0,0,0,.2)';
    const n=5;
    for(let i=0;i<n;i++){
      const fx=x+(i+.5)*(hw/n);
      ctx.fillRect(fx-3,0,6,LH);
    }
    // 金色镶边
    const edgeX=side<0?hw-6:LW-hw;
    ctx.fillStyle='#ffd23f';ctx.fillRect(edgeX,0,6,LH);
  }
  if(k>.82){
    const a=clamp((k-.82)/.18);
    ctx.save();ctx.globalAlpha=a;ctx.translate(L.cx,LH*.46);
    const sc=curtain.phase==='hold'?1+.08*Math.sin(curtain.t*25):1;
    ctx.scale(sc,sc);
    drawBall(0,-34,26,time*4,true);
    txt(curtain.label||'GAME START!',0,20,30,'#ffd23f',{stroke:'#380814',sw:7});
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
    txt(p.text,0,0,p.size,p.color,{stroke:p.stroke||'rgba(0,0,0,.65)',sw:Math.max(3,p.size/6)});
    ctx.restore();
  }
}

function drawLeaderboardModal(){
  ctx.fillStyle='rgba(8,8,28,.72)';ctx.fillRect(0,0,LW,LH);
  const w=Math.min(340,LW-28),h=465,x=L.cx-w/2,y=Math.max(L.safeT+20,(LH-h)/2);
  rr(x,y,w,h,22);ctx.fillStyle='#212456';ctx.fill();ctx.lineWidth=3.5;ctx.strokeStyle='#ffd23f';ctx.stroke();
  txt('🏆 街头篮球榜单',L.cx,y+32,23,'#ffd23f',{stroke:'#2a1200',sw:5});
  // 模式切换标签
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
  button(x+24,y+h-98,w-48,44,'关闭','', '#3b4899',()=>{showLB=false;},{size:17,r:12});
  // 重置榜单小按钮
  const rw=110,rx=L.cx-rw/2,ry2=y+h-44;
  rr(rx,ry2,rw,30,15);ctx.fillStyle='rgba(255,255,255,.1)';ctx.fill();
  txt('重置榜单',L.cx,ry2+15,12,'rgba(255,255,255,.72)',{weight:'normal'});
  uiBtns.push({x:rx,y:ry2,w:rw,h:30,act:()=>{resetLeaderboard(lbTab);}});
}

function drawMenu(){
  ctx.fillStyle='rgba(10,12,38,.45)';ctx.fillRect(0,0,LW,LH);
  // 放射街头光束
  ctx.save();ctx.translate(L.cx,LH*.26);ctx.rotate(time*.12);
  for(let i=0;i<12;i++){
    ctx.rotate(Math.PI/6);ctx.fillStyle='rgba(255,210,80,.05)';
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-28,-LH);ctx.lineTo(28,-LH);ctx.closePath();ctx.fill();
  }
  ctx.restore();
  const oy=Math.max(0,(LH-760)/2)+L.safeT*.5;
  const bob=Math.sin(time*3)*4;
  ctx.save();ctx.translate(L.cx,oy+84+bob);ctx.rotate(-.03);
  txt('捣蛋街头篮球',0,0,42,'#ffd23f',{stroke:'#3a1600',sw:9});
  ctx.restore();
  txt('左手钢琴方向 · 右手力度条节奏',L.cx,oy+134,15.5,'#7fdcff',{stroke:'rgba(0,0,0,.6)',sw:3});
  drawPlayerFront(L.cx-48,oy+336,1.22,'happy');
  ctx.save();ctx.translate(L.cx+82,oy+326);ctx.scale(1.28,1.28);drawRaccoon(0,0,'smirk',time,false,-1);ctx.restore();
  const bw=Math.min(308,LW-38),bx=L.cx-bw/2;
  const lbE=getLeaderboard('easy'),lbC=getLeaderboard('challenge');
  const myE=Math.max(0,...lbE.filter(r=>r.isPlayer).map(r=>r.score));
  const myC=Math.max(0,...lbC.filter(r=>r.isPlayer).map(r=>r.score));
  button(bx,oy+362,bw,64,'入门模式',`单指踩条 · 固定篮筐　我的最高 ${myE}分`,'#28c77b',()=>startTransition('入门热身!',()=>startGame('easy')),{dark:'#188d55'});
  button(bx,oy+438,bw,64,'挑战模式',`双手配合 · 捣蛋鬼来捣乱　我的最高 ${myC}分`,'#ff6b2b',()=>startTransition('街头决战!',()=>startGame('challenge')),{dark:'#c93c0e'});
  // 排行榜 & 音效按钮并排
  const half=(bw-12)/2;
  button(bx,oy+514,half,44,'🏆 街头榜单','','#3a4ab0',()=>{lbTab=mode;showLB=true;},{size:15,r:14,dark:'#25317d'});
  button(bx+half+12,oy+514,half,44,muted?'🔇 音效关':'🔊 音效开','','#4b4f78',()=>{muted=!muted;},{size:15,r:14,dark:'#313456'});
  const tips=['盯紧水平力度条：指针进入金区点击「投篮」','左手按 左/中/右 对准篮筐再出手','捣蛋鬼喊「嘿嘿」= 篮筐要搬家！','登上第 1 名有隐藏火箭彩蛋！'];
  tips.forEach((s,i)=>txt(s,L.cx,oy+590+i*24,13.5,i===3?'#ffd23f':'rgba(255,255,255,.88)',{weight:'600',stroke:'rgba(0,0,0,.5)',sw:3}));
  txt('电脑试玩：A / S / D 方向，空格投篮',L.cx,oy+705,12,'rgba(255,255,255,.55)',{weight:'normal'});
  if(showLB)drawLeaderboardModal();
}

// ================== 结算三大动效 ==================
function drawRocket(x,y,sc,flameOn,shakeOn){
  ctx.save();ctx.translate(x+(shakeOn?Math.sin(time*90)*3:0),y);ctx.scale(sc,sc);
  // 喷射火焰尾焰柱
  if(flameOn){
    const fh=95+Math.sin(time*45)*25;
    const fg=ctx.createLinearGradient(0,48,0,48+fh);
    fg.addColorStop(0,'#fff');fg.addColorStop(.3,'#ffd23f');fg.addColorStop(.7,'#ff5500');fg.addColorStop(1,'rgba(255,40,0,0)');
    ctx.fillStyle=fg;
    ctx.beginPath();ctx.moveTo(-22,48);ctx.quadraticCurveTo(0,48+fh*1.2,22,48);ctx.closePath();ctx.fill();
  }
  // 尾翼
  ctx.fillStyle='#ff3b5c';
  ctx.beginPath();ctx.moveTo(-28,15);ctx.lineTo(-50,48);ctx.lineTo(-22,42);ctx.closePath();ctx.fill();
  ctx.beginPath();ctx.moveTo(28,15);ctx.lineTo(50,48);ctx.lineTo(22,42);ctx.closePath();ctx.fill();
  ctx.fillStyle='#c91c3a';ctx.fillRect(-18,40,36,10);
  // 火箭主体（红白金）
  rr(-30,-70,60,112,26);
  const bg=ctx.createLinearGradient(-30,0,30,0);
  bg.addColorStop(0,'#e8ecf5');bg.addColorStop(.5,'#ffffff');bg.addColorStop(1,'#c4cde0');
  ctx.fillStyle=bg;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#222645';ctx.stroke();
  // 红色锥头
  ctx.fillStyle='#ff3b5c';
  ctx.beginPath();ctx.moveTo(-26,-48);ctx.quadraticCurveTo(0,-106,26,-48);ctx.closePath();ctx.fill();ctx.stroke();
  // 侧面篮球徽章
  drawBall(0,18,15,0,true);
  // 舱窗 + 主角探头挥手
  circle(0,-20,22);ctx.fillStyle='#20284e';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#ffd23f';ctx.stroke();
  ctx.save();ctx.beginPath();circle(0,-20,19);ctx.clip();
  drawPlayerFront(0,32,.45,'happy',{shades:true,crown:true,cape:true,noBall:true});
  ctx.restore();
  ctx.restore();
}

function drawCrowd(){
  // 底部蹦跳欢呼人群剪影
  ctx.save();
  for(let i=0;i<14;i++){
    const cx=LW*(i+.5)/14,jump=Math.abs(Math.sin(time*9+i*1.1))*16;
    const cy=LH-18-jump;
    ctx.fillStyle=i%2?'#14122e':'#1d1a45';
    circle(cx,cy-18,11);ctx.fill();
    rr(cx-12,cy-8,24,30,8);ctx.fill();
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
    // 蓝灰色微冷滤镜 + 哭泣主角 + 大笑浣熊
    ctx.fillStyle='rgba(20,35,70,.38)';ctx.fillRect(0,0,LW,LH);
    drawPlayerFront(L.cx-55,L.playerY-10,1.1,'cry');
    drawRaccoon(L.cx+72,L.playerY-15,'laugh',time,false,-1);
    bubble(L.cx+72,L.playerY-110,'嘿嘿，下次再战呀~','#385280');
  }else if(out==='win'){
    // 旋转双色聚光灯 + 跳起欢呼 + 气急败坏浣熊
    ctx.fillStyle='rgba(12,10,36,.35)';ctx.fillRect(0,0,LW,LH);
    for(let i=0;i<2;i++){
      ctx.save();ctx.translate(i?LW*.85:LW*.15,0);ctx.rotate((i?-.4:.4)+Math.sin(time*3+i)*.25);
      ctx.fillStyle=i?'rgba(56,232,255,.16)':'rgba(255,210,63,.16)';
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-90,LH);ctx.lineTo(90,LH);ctx.closePath();ctx.fill();ctx.restore();
    }
    drawPlayerFront(L.cx-48,L.playerY-10,1.15,'cheer',{trophy:true});
    drawRaccoon(L.cx+76,L.playerY-15,'angry',time,false,-1);
    bubble(L.cx+76,L.playerY-110,'可恶！下次守住！','#d63031');
  }else{
    // 第1名隐藏彩蛋：宇宙狂欢 + 火箭起飞！
    const t=time;
    const skyMix=clamp((t-1.4)/1.6);
    if(skyMix>0){
      ctx.fillStyle=`rgba(8,6,34,${.78*skyMix})`;ctx.fillRect(0,0,LW,LH);
      // 弯月 + 远景小火箭绕月巡航彩蛋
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
    // 火箭轨迹（0-1.4s 就位喷气，1.4-3.8s 轰鸣升空）
    const ry=t<1.4?L.playerY-40:lerp(L.playerY-40,-240,ease(clamp((t-1.4)/2.1)));
    if(t<3.9)drawRocket(L.cx,ry,1.15,t>=1.25,t>=1.1&&t<2.4);
    // 捣蛋浣熊被尾气吹飞转圈
    if(t>=1.4&&t<4.2){
      const u=clamp((t-1.4)/2.4);
      ctx.save();ctx.translate(lerp(L.cx+65,LW+60,u),lerp(L.base,90,u));ctx.rotate(t*14);
      drawRaccoon(0,0,'dizzy',t,true,0);ctx.restore();
      if(t<2.6)bubble(clamp(lerp(L.cx+65,LW-60,u),60,LW-60),lerp(L.base-80,100,u),'哇啊啊啊~','#ff4d6d');
    }else if(t<1.4){
      drawRaccoon(L.cx+78,L.base,'dizzy',t,false,-1);
    }
    // 底部欢呼人群 & 弹幕欢呼
    if(t<4.2)drawCrowd();
    if(t<.2||t<3.6){
      const ba=clamp(t/.25)*(t>3.0?clamp(1-(t-3.0)/.6):1);
      if(ba>0){
        ctx.save();ctx.globalAlpha=ba;
        rr(16,L.safeT+18,LW-32,46,14);ctx.fillStyle='#ff2e63';ctx.fill();ctx.strokeStyle='#ffd23f';ctx.lineWidth=3;ctx.stroke();
        txt('✨ 隐藏彩蛋！新·街球王诞生！✨',L.cx,L.safeT+41,17.5,'#ffd23f',{stroke:'#3a0814',sw:4});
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
  // 先全屏展示主角与特效，之后滑入半透明结算卡片
  const delay=endInfo.outcome==='champ'?3.3:1.45;
  const showT=clamp((time-delay)/.45);
  if(showT<=0)return;
  const w=Math.min(336,LW-26),h=470,x=L.cx-w/2;
  const targetY=Math.max(L.safeT+16,(LH-h)/2);
  const y=lerp(LH+40,targetY,ease(showT));
  ctx.save();
  rr(x,y,w,h,24);ctx.fillStyle='rgba(26,28,74,.92)';ctx.fill();
  ctx.lineWidth=3.5;ctx.strokeStyle=endInfo.outcome==='fail'?'#6b82b8':'#ffd23f';ctx.stroke();
  const title=endInfo.outcome==='champ'?'👑 第 1 名 · 宇宙街球王!':(endInfo.outcome==='win'?`🎉 恭喜上榜 第 ${endInfo.rank} 名!`:'😭 差一点上榜，再来！');
  txt(title,L.cx,y+32,20,endInfo.outcome==='fail'?'#a8c4ff':'#ffd23f',{stroke:'#141232',sw:5});
  // 星级
  const thr=STARS[mode],nStar=thr.filter(v=>st.score>=v).length;
  for(let i=0;i<3;i++)star(L.cx+(i-1)*44,y+72,17,i<nStar);
  // 得分与小统计
  txt(String(st.score)+' 分',L.cx,y+118,42,'#fff',{stroke:'#2a1400',sw:6});
  const acc=st.shots?Math.round((st.perfect+st.good)/st.shots*100):0;
  txt(`完美 ${st.perfect}  ·  进球 ${st.good}  ·  命中率 ${acc}%  ·  最高连击 ${st.maxCombo}`,L.cx,y+152,12,'#cde6ff',{weight:'600'});
  // 迷你排行榜 Top 5
  const lb=getLeaderboard(mode);
  lb.forEach((r,i)=>{
    const ry=y+172+i*32;
    const isCur=r.isPlayer&&r.ts===endInfo.ts;
    rr(x+18,ry,w-36,27,7);
    ctx.fillStyle=isCur?'rgba(255,210,63,.26)':'rgba(255,255,255,.07)';ctx.fill();
    if(isCur){ctx.lineWidth=1.5;ctx.strokeStyle='#ffd23f';ctx.stroke();}
    txt(['🥇','🥈','🥉','4','5'][i],x+36,ry+13.5,13,'#fff');
    txt(r.name,x+56,ry+13.5,13,isCur?'#ffd23f':'#eef',{align:'left'});
    txt(r.score+' 分',x+w-28,ry+13.5,13,isCur?'#ffd23f':'#7fdcff',{align:'right'});
  });
  button(x+22,y+h-108,w-44,44,'再来一局','','#ff6b2b',()=>startTransition('冲榜时间!',()=>startGame(mode)),{size:18,r:14,dark:'#c93c0e'});
  button(x+22,y+h-56,w-44,40,'返回首页','','#3f4a96',()=>startTransition('回到街头',()=>{scene='menu';time=0;}),{size:16,r:14,dark:'#2a326e'});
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
  if(scene!=='end'){drawControls();drawHUD();}
  if(feverT>0){ctx.fillStyle=`hsla(${(time*400)%360},90%,60%,${.2*feverT/1.8})`;ctx.fillRect(0,0,LW,LH);}
  drawPops();
  if(scene==='end')drawEnd();
  drawCurtain();
}
